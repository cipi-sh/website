---
title: Run a Laravel app on AWS Lambda behind CloudFront, with your server as fallback
description: Move a whole Laravel app from its Cipi server on EC2 to AWS Lambda with Bref, behind API Gateway and CloudFront, without leaving the server. The certificate, the test address, the cutover of the DNS, and the failback that sends traffic back to the server when you want.
seo_description: Put a Laravel app on AWS Lambda behind CloudFront with Bref, deployed from your EC2 server, which stays the fallback. Certificate, cutover and failback.
category: laravel
order: 24
published: 2026-12-10
updated: 2026-12-10
howto: yes
keywords: laravel lambda cloudfront, laravel serverless bref, laravel api gateway, bref cloudfront laravel, laravel lambda cutover, laravel vapor alternative, laravel serverless ec2 fallback, laravel lambda dns
docs:
  - serverless
  - aws
  - ssl
related:
  - laravel-app-ready-for-lambda
  - laravel-lambda-offload-routes
  - laravel-files-s3-bucket
faq:
  - Does the server keep working after the cutover? | Yes. It still deploys every release, runs the queues and the scheduler, and holds the database and Valkey that the function uses. It also keeps its own certificate up to date, because CloudFront sends Let's Encrypt's challenges to it. It can take the traffic back at any time.
  - Does Cipi change my DNS? | No. `cutover` checks everything and prints the records to change; `failback` prints the records to put back. You change them at your DNS provider, so nothing moves without you.
  - How long can a request take? | 28 seconds at most: API Gateway answers within 30. Longer work goes to a queue, or to a prefix you keep on the server with `--routes-vps`.
  - What about WebSockets and Reverb? | They stay on the server: keep their prefix in `--routes-vps`, or give Reverb a host name of its own that points at the server.
  - Is CloudFront caching my pages? | No: every page reaches the function, with every header, cookie and query string. CloudFront caches only the static files it serves from S3, and each deploy empties that cache. Browsers keep the `build/` of Vite for a year, because its file names change at each build.
  - Can I use Cloudflare in front? | Not as a proxy: leave the records DNS only (grey cloud), because CloudFront is the CDN here and its certificate is the one for your names. Cloudflare's DNS itself is fine, and its flattened CNAME works for an apex name.
  - Is this Laravel Vapor? | No. Vapor is a hosted service; here the app is on your AWS account and your server, deployed by Cipi with Bref, and the server stays the fallback. `sudo cipi serverless eject` writes a plain Bref `serverless.yml` if you ever leave Cipi.
---
In **primary mode** the whole Laravel app runs on **AWS Lambda**, with Bref, behind API Gateway and **CloudFront**. Static files come from S3. The Cipi server on EC2 stays where it is: it deploys every release, runs the queues and the scheduler, holds the database and Valkey, and serves the app as it did before. When the DNS points back at it, it takes the traffic back. This guide moves an app across in steps you can check, and shows how to go back.

## When it's worth it {#use-cases}

| You have | What changes |
| --- | --- |
| **Traffic that comes in spikes**: a launch, a TV spot, a newsletter, a sale | Lambda scales out to the concurrency you allow. The server's CPU no longer decides how many visitors you can take |
| **A public API** with uneven traffic across the day | You pay per request, and the server can be smaller |
| **Visitors in many countries** | CloudFront serves the static files from its edge locations, close to them |
| **A wish to try serverless without betting on it** | The server stays a working copy of the app. Going back is a DNS change |

When it is **not** the right tool:

- **Requests that take longer than 28 seconds.** Queue them, or keep their prefix on the server (`--routes-vps`).
- **WebSockets, server-sent events, streamed downloads.** Keep them on the server.
- **An app that writes to its own disk** and cannot change that: uploads must go to S3.
- **A server that is not on EC2**, or an app that is not Laravel.

## How it works {#how}

```text
visitor → CloudFront ─┬─ build/, favicon.ico, …          → S3 (the server's bucket, assets/shop/)
                      ├─ /.well-known/acme-challenge/    → the server, over HTTP (Let's Encrypt)
                      ├─ the prefixes in --routes-vps    → the server, over HTTPS
                      └─ everything else                 → API Gateway → AWS Lambda (cipi-shop-web, "live")
                                                           Lambda → the server's MariaDB, Valkey and mail
```

## Before you start {#before}

- The app is ready for Lambda: sessions and cache in the database or Valkey, uploads on S3, nothing written to the app's disk. See [make a Laravel app ready for Lambda](/guides/laravel-app-ready-for-lambda), and `sudo cipi serverless doctor shop --mode=primary`.
- AWS and Lambda are set up on the server, with the `cipi-server-lambda` policy **including** its statements whose `Sid` starts with `Primary` (steps 1 and 2 of [the offload guide](/guides/laravel-lambda-offload-routes#iam)).
- You can change the app's DNS records.
- Trying [offload mode](/guides/laravel-lambda-offload-routes) on one route first is a good way to learn how the app behaves on Lambda.

## 1. Check the app {#doctor}

```bash
$ sudo cipi serverless doctor shop --mode=primary
```

Besides the checks of offload mode, primary mode makes sessions and cache on `file` an error, and reminds you of two things in the code:

- **Livewire uploads** must go to S3: the default disk, once `FILESYSTEM_DISK=s3`, or `'temporary_file_upload' => ['disk' => 's3']` in `config/livewire.php`;
- **trusted hosts**: API Gateway answers on an address of its own too. `->trustHosts(at: ['shop.example.com'])` in `bootstrap/app.php` keeps it from serving the app. Add the CloudFront address to the list while you test on it, then remove it after the cutover.

## 2. Turn primary mode on {#enable}

```bash
$ sudo cipi serverless enable shop --mode=primary --routes-vps=/exports/
```

`enable` deploys the release to the function and creates the HTTP API in front of it. It also asks ACM, in `us-east-1` as CloudFront requires, for a certificate covering the app's domain and aliases. Then it prints one `CNAME` record per name:

```text
  Certificate: PENDING_VALIDATION for shop.example.com, www.shop.example.com
  Add these DNS records, then run sudo cipi serverless enable shop again:
    CNAME  _3f9c….shop.example.com.  →  _8a1d….acm-validations.aws.
    CNAME  _77b2….www.shop.example.com.  →  _c04e….acm-validations.aws.
```

**Add them at your DNS.** They only prove you own the names: no traffic moves. On Cloudflare, add them DNS only.

| Option | |
| --- | --- |
| `--assets=build,favicon.ico,robots.txt` | What CloudFront serves from S3, as named at the top of `public/`. Left out, Cipi takes everything there but PHP files, dotfiles, `hot`, `storage` and links (20 at most) |
| `--routes-vps=/exports/` | Up to 4 prefixes CloudFront sends to the server instead: exports over 28 seconds, WebSockets, large uploads |
| `--origin=origin.shop.example.com` | The name CloudFront reaches the server at for those prefixes, if not the instance's public name |
| `--timeout` | At most 28 seconds |

## 3. Create CloudFront {#cloudfront}

```bash
$ sudo cipi serverless status shop             # Certificate: ISSUED
$ sudo cipi serverless enable shop             # creates the distribution
```

ACM usually issues the certificate within minutes of the records being in place. The second `enable` creates the distribution with four behaviours (the drawing above), copies the static files to S3, and prints its address. A deploy does the same once the certificate is issued, so with auto-deploy you may find CloudFront already there. CloudFront takes a few minutes to deploy a new distribution everywhere.

## 4. Try it before moving anything {#try}

```bash
$ curl -sI https://d111abcdef8.cloudfront.net/
$ curl -sI https://d111abcdef8.cloudfront.net/build/assets/app-4f1c2a.js
$ sudo cipi serverless logs shop --since=10m
```

Open the address in a browser and go through the app: sign in, submit a form, upload a file. The app sees the CloudFront address as its host while you test. Signed URLs, redirects and `TrustHosts` follow it, and after the cutover they follow your domain. Real visitors are still on the server.

## 5. Cut over {#cutover}

Lower the TTL of the app's records a day before, if it is long. Then:

```bash
$ sudo cipi serverless cutover shop
```

`cutover` checks that the certificate is issued, that the distribution is deployed, and that the app's health URL answers through CloudFront. That URL is the app's [health check](/docs/health-checks) path, or `/up`. An app without `/up` sets one with `sudo cipi health set shop --url=https://shop.example.com/health`. Only when the answer is the one expected does it print:

```text
Point the app's names at CloudFront (lower the TTL first if it is long):
  CNAME  shop.example.com      →  d111abcdef8.cloudfront.net
  CNAME  www.shop.example.com  →  d111abcdef8.cloudfront.net
```

**Change the records at your DNS.** An apex name (`shop.com`) cannot be a `CNAME`: use an `ALIAS` or `ANAME` record, Route 53's alias, or Cloudflare's flattened `CNAME`, DNS only. Visitors move as their cached records expire.

## 6. Live on Lambda {#live}

```bash
$ sudo cipi serverless status shop
$ sudo cipi serverless logs shop --follow
```

Nothing changes in how you work. Every deploy goes to the server first, then to Lambda, after its check. A failed check leaves Lambda on the version it had, and the deploy says so. A rollback moves Lambda back at once. Static files are copied to S3 at each deploy before the new version goes live, without deleting the old ones, so pages still open in browsers keep finding theirs; then CloudFront's cache is emptied. Queued jobs run on the server's workers, the scheduler on the server's cron.

Two things to watch in the first days:

- **`--concurrency`** caps the requests at once, and so the connections to the database. Past it, visitors get errors: raise it, and the account's Lambda quota, before a launch.
- **Cold starts.** A new instance takes a moment to start, more with a large `vendor/`. `--memory` makes it faster: Lambda gives CPU in proportion.

## Failback {#failback}

```bash
$ sudo cipi serverless failback shop
```

It prints the `A` and `AAAA` records of the server. Put them back at your DNS. The server already runs the current release, because each deploy updated it, and its certificate is up to date. Visitors who still hold the old records keep reaching CloudFront until their TTL ends, so leave the distribution in place for a day. `cutover` again when you want to return.

## Turning it off {#off}

```bash
$ sudo cipi serverless failback shop            # then wait for the DNS
$ sudo cipi serverless disable shop
```

`disable` is refused while the app is cut over. Once the DNS is back on the server, it disables and deletes the distribution, which takes CloudFront a quarter of an hour, then the API, the certificate, the function, its role and its parameters. A move to offload mode (`enable --mode=offload --routes=…`) is refused while cut over, too.

## In cipi.yml {#yml}

```yaml
serverless:
  mode: primary
  web:
    memory: 2048
    timeout: 28
    concurrency: 50
  primary:
    routes_vps: [/exports/]
```

The first apply stops at the certificate's records, like `enable`; the next one, once they are in place, creates CloudFront. The cutover stays a command: the DNS is yours.

## Troubleshooting {#troubleshooting}

| What you see | What to do |
| --- | --- |
| The certificate stays `PENDING_VALIDATION` | A record is missing or proxied: `sudo cipi serverless status shop` lists them; on Cloudflare, DNS only |
| `cutover` says the test URL answered `404` | No `/up` route: `sudo cipi health set shop --url=…` with a path that exists |
| `cutover` says `400` or `419` | `TrustHosts`, or a session cookie bound to the domain: allow the CloudFront address while testing |
| An error page from CloudFront or API Gateway | `sudo cipi serverless logs shop`: the function failed, ran out of time or memory, or is at its concurrency |
| Errors on the same long requests, after about 28 seconds | Too long for API Gateway: queue the work, or keep its prefix on the server with `--routes-vps` |
| Styles or scripts missing | The file isn't under an asset CloudFront serves: `--assets=build,…`, then `enable` again |
| Uploads vanish | They were written to the function's disk: `sudo cipi aws storage shop on`, and the Livewire disk on `s3` |
