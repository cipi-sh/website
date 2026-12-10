---
title: Offload PDF and export routes of a Laravel app to AWS Lambda
description: Keep a Laravel app on its Cipi server on EC2 and send only its heaviest routes, such as PDF invoices, exports and imports, to AWS Lambda with Bref. Prepare the app, turn on offload mode for a few URL prefixes, deploy, check it with real traffic and go back with one command.
seo_description: Run only some routes of a Laravel app on AWS Lambda with Bref, the rest on your EC2 server under nginx. PDFs, exports, imports, deployed with every release.
category: laravel
order: 23
published: 2026-12-10
updated: 2026-12-10
howto: yes
keywords: laravel lambda routes, laravel bref offload, laravel pdf lambda, laravel export lambda, bref laravel ec2, laravel serverless hybrid, laravel lambda nginx, bref laravel bridge
docs:
  - serverless
  - aws
  - deploying
related:
  - laravel-app-ready-for-lambda
  - laravel-lambda-primary-cloudfront
  - aws-ses-s3-ec2-setup
faq:
  - Do I deploy twice? | No. You deploy the app as always. Once the release is live on the server and has passed its health check, Cipi packages that same release, checks it on Lambda and only then makes it live there. A rollback moves Lambda back too.
  - What happens if the Lambda part of a deploy fails? | The release stays live on the server, the Lambda routes keep the version they had, and the deploy ends with an error and an urgent notification. `sudo cipi serverless deploy <app>` tries again and says why it failed.
  - Do the routes keep the app's sessions and login? | Yes, when sessions are in the database or in Valkey: both sides read the same store. With `SESSION_DRIVER=file`, a user signed in on the server is a stranger on Lambda; the doctor says so.
  - Do my bearer tokens and basic auth still work? | Yes. nginx checks the app's basic auth before the request leaves the server, and the proxy invokes the function through the Lambda API, so every header, `Authorization` included, reaches the app as sent.
  - How long can a Lambda route run? | Up to the timeout you set, at most 15 minutes. nginx waits 15 seconds longer. For work that takes longer, dispatch a job: the server's workers run it.
  - What does it cost? | Lambda bills per request and per GB-second of memory and time, so a route called a few thousand times a day costs a few dollars a month at most, often nothing within Lambda's monthly free tier. The way out through the server costs nothing; a NAT gateway is billed by the hour.
  - Can I move a route back? | Yes. `enable` with the other routes sends that one back to nginx at the next reload. `sudo cipi serverless disable <app>` sends them all back and removes the functions.
---
Most Laravel apps have a few routes that use far more CPU than the rest: a PDF invoice, a CSV export of the whole catalog, an import that resizes a thousand images. When they run on the same PHP-FPM pool as everything else, a burst of them makes every page slow. On a Cipi server on EC2, **offload mode** sends those prefixes to **AWS Lambda**, with Bref. The rest of the app stays where it is, under nginx. The app is still deployed once, on the server, and Lambda follows every deploy and rollback.

## When it's worth it {#use-cases}

| You have | What changes |
| --- | --- |
| **PDF invoices or reports** made with Browsershot, Dompdf or Snappy, each taking seconds of CPU | Each request gets an instance of its own. A month-end batch no longer fills PHP-FPM |
| **Exports** of large tables to CSV or Excel | They run in parallel on Lambda, up to the concurrency you allow, with up to 10 GB of memory |
| **Imports and webhooks** that arrive in bursts | Lambda scales out, and past its concurrency answers `503` with `Retry-After`, which webhook senders retry |
| **Image or video thumbnails** made on the fly | The CPU they need is billed per request, not kept idle on the server all day |

When it is **not** the right tool:

- **The route takes longer than 15 minutes**, streams its answer, or holds a WebSocket. Queue the work instead, and let the server's [workers](/docs/workers) run it.
- **The request or the answer is large**: about 4 MB in, about 6 MB out. Have the route write the file to S3 and redirect to a signed URL, which is what this guide does.
- **The app is not Laravel.**

## How it works {#how}

```text
visitor → nginx (the server) ─┬─ /pdf/, /exports/ → proxy → AWS Lambda (cipi-shop-web, version "live")
                              └─ everything else   → PHP-FPM, as today
         Lambda → the server's MariaDB, Valkey and mail, on its private address
```

nginx sends each Lambda prefix to a small proxy on the server. The proxy invokes the function through the Lambda API, with a key that may only invoke this server's functions. The function runs in a private subnet of the server's VPC and reaches the server's database, Valkey and mail on its private address, on those ports only.

## Before you start {#before}

- A Laravel app (Laravel 10 or later) on a Cipi server that runs on **EC2**, deployed at least once.
- **AWS set up on the server**: [SES and S3 for your apps on EC2](/guides/aws-ses-s3-ec2-setup) walks through it.
- Sessions and cache in the database or in Valkey, and files on S3 when the routes write any: [make a Laravel app ready for Lambda](/guides/laravel-app-ready-for-lambda).

## 1. Give the role what Lambda needs {#iam}

```bash
$ sudo cipi aws policy
```

It prints three documents. In the IAM console:

1. **Policies → `cipi-app-boundary` → Edit → JSON**: paste the first document as it is now. It lets a function write its logs, join the private subnet and read its own parameters.
2. **Policies → Create policy → JSON**: paste the third document and name it `cipi-server-lambda`. Its statements whose `Sid` starts with `Primary` are for primary mode only: you may leave them out for now.
3. **Roles → `cipi-server` → Add permissions → Attach policies**: `cipi-server-lambda`.

## 2. Set up Lambda on the server {#setup}

```bash
$ sudo cipi serverless setup
$ sudo cipi serverless status
```

`setup` creates a small private subnet for the functions in the server's availability zone, two security groups, a bucket for the packages, the invoke-only key and the proxy. By default the functions reach the internet **through the server** (`--nat=instance`), which costs nothing more. `--nat=gateway` uses an AWS NAT gateway instead, billed by the hour, so that functions keep reaching the internet while the server is down.

## 3. Add Bref to the app {#bref}

```bash
$ composer require bref/bref:^3 bref/laravel-bridge:^3 bref/secrets-loader
$ git commit -am "Bref" && git push            # or deploy the way you always do
$ sudo cipi serverless doctor shop
```

Nothing changes on the server: Bref is only read on Lambda. `doctor` lists what is still in the way, each with what to do. Typical first findings:

```text
  ✓ bref/bref 3, bref/laravel-bridge, bref/secrets-loader
  ! SESSION_DRIVER=file — each Lambda instance has its own /tmp: a user signed in on the server is a stranger there — database or redis
  ✓ DB_CONNECTION=mysql (reached on the server's private address)
  ✓ vendor/ is 74 MB
```

In offload mode a session on `file` is a warning: a webhook route needs no session. In primary mode it is an error.

## 4. Make the route Lambda-friendly {#code}

A function's disk is read-only, apart from `/tmp`, which each instance has to itself. A route that saves a file and links to it must save it where the visitor can fetch it. With the app's files on S3 (`sudo cipi aws storage shop on`):

```php
use Illuminate\Support\Facades\Storage;

Route::get('/pdf/invoices/{invoice}', function (Invoice $invoice) {
    $path = "invoices/{$invoice->id}.pdf";
    if (! Storage::exists($path)) {
        Storage::put($path, Pdf::loadView('pdf.invoice', compact('invoice'))->output());
    }
    return redirect(Storage::temporaryUrl($path, now()->addMinutes(10)));
})->middleware('auth');
```

A small answer (a PDF of a few hundred KB) can also be returned directly, as before. For anything above a few MB, use the redirect.

> [!tip]
> **Browsershot on Lambda** needs Chromium in the function: `sudo cipi package install browsershot` installs it on the server, not there. Use a Lambda layer that brings Chromium, a PDF library in PHP (Dompdf, mPDF), or keep that route on the server.

## 5. Turn it on {#enable}

```bash
$ sudo cipi serverless enable shop --mode=offload --routes=/pdf/,/exports/ --memory=2048 --timeout=120
```

`enable` creates the app's role and function and deploys the release live on the server to it. It then checks the function on the app's health URL (or `/`, accepting any answer below 500), publishes a version, and only then adds the two `location` blocks to nginx and reloads it. If anything fails before that, the routes stay on the server.

| Setting | Pick |
| --- | --- |
| `--memory` | What the route uses at peak, with a margin. CPU grows with it: 1769 MB is one full vCPU. 2048 is a good start for PDFs |
| `--timeout` | The slowest request you accept, in seconds (up to 900) |
| `--concurrency` | How many at once, at most (10 by default). Past it, `503` with `Retry-After`. It also caps the connections to the database |

## 6. Check it with real traffic {#check}

```bash
$ curl -sI https://shop.example.com/pdf/invoices/42 -b "laravel_session=…"
$ sudo cipi serverless logs shop --since=10m
$ sudo cipi serverless status shop
$ journalctl -u cipi-lambda-proxy --since "10 min ago"
```

The proxy's log has one line per request it forwarded, with the status and the duration. `logs` has the app's own log (Cipi sets `LOG_CHANNEL=stderr` on Lambda), PHP's errors, and the duration and memory of each request. Use those to set `--memory` and `--timeout` right.

## 7. Deploy as always {#deploy}

```bash
$ sudo cipi deploy shop
```

From now on every deploy (a push, the panel, your pipeline) puts the release on Lambda too, after it passed the health check on the server. A rollback moves the function back to the version of that release, at once. When the Lambda part fails, the deploy says so and exits with an error: the release is live on the server, and the routes keep the version they had.

After changing the `.env` without a deploy:

```bash
$ sudo cipi app env shop --set=PDF_FOOTER="Shop Ltd"
$ sudo cipi serverless env sync shop
```

## In cipi.yml {#yml}

```yaml
serverless:
  mode: offload
  web:
    memory: 2048
    timeout: 120
  offload:
    routes: [/pdf/, /exports/]
```

With [auto-apply](/docs/yml#auto) on, the file turns offload mode on at the next deploy, and keeps the routes and settings as the file says. `serverless: false` turns it off.

## Going back {#off}

```bash
$ sudo cipi serverless enable shop --routes=/exports/      # /pdf/ back on the server
$ sudo cipi serverless disable shop                         # everything back, functions removed
```

`disable` sends the routes back to nginx first, then deletes the function, its role, its parameters and its logs. The app runs on the server as it did before.

## Troubleshooting {#troubleshooting}

| What you see | What to do |
| --- | --- |
| `502` on a Lambda route | `sudo cipi serverless logs shop --since=15m`. Often a class missing from `vendor/` because it was a dev dependency, or a write outside `/tmp` |
| `503` on a Lambda route | The function is at its concurrency: raise `--concurrency`, or ask AWS for a higher Lambda quota |
| `413` | The upload is over about 4 MB: upload to S3 from the browser with a signed URL |
| The route doesn't know the user | Sessions on `file`: move them to `database` or `redis` |
| The function cannot reach the database | `sudo cipi serverless status` lists the open ports. After changing `DB_HOST` or `DB_PORT`: `sudo cipi serverless env sync shop` |
| A call to Stripe or S3 times out | With `--nat=instance` the server must be up: `sudo cipi serverless setup` puts the route back |
