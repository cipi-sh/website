# Serverless, when it pays off

> Run a Laravel app on AWS Lambda with Bref, driven by Cipi: offload heavy routes such as PDFs and exports, or put the whole app behind CloudFront with your server as the fallback. One deploy moves both. RDS, ElastiCache, SQS, SES and S3 per app.

URL: https://cipi.sh/features/serverless · Last updated: 2026-12-11

Serverless on AWS · New

## Serverless, when it pays off.

Keep your server, and let AWS Lambda take what it does best: bursts of PDFs, exports and webhooks, or a whole app behind CloudFront on launch day. Cipi deploys both with every release, and brings everything back with one command.

`sudo cipi serverless enable shop --mode=offload`

[Read the docs](https://cipi.sh/docs/serverless) [Offload your first route](https://cipi.sh/guides/laravel-lambda-offload-routes)

- Laravel + Bref
- One deploy, both sides
- No lock-in: eject anytime

[Video: Serverless, when it pays off (0:46)](https://cipi.sh/video/explainers/serverless.mp4). Serverless, when it pays off: AWS Lambda for your Laravel app, driven by Cipi. A burst of PDFs and exports no longer slows the server down. In offload mode, heavy routes such as /pdf/ and /exports/ run on Lambda, one function per request, and the rest of the app stays on the server. In primary mode the whole app runs on Lambda behind CloudFront, static files come from S3, and the server stays as the fallback: failback is one command. It is all in cipi.yml, and one deploy moves the server and Lambda together; a rollback moves both too. Per app, you can also turn on RDS for the database, ElastiCache, SQS for queues, SES for e-mail and S3 for files.

- **2** Modes: offload a few routes, or run the whole app
- **1** Deploy and one rollback move the server and Lambda together
- **5** AWS services per app: RDS, ElastiCache, SQS, SES, S3
- **0** Lock-in: `eject` writes a plain Bref config

Two modes

### A few routes, or the whole app

Start with one route, check it with real traffic, then move the whole app if it pays off. Each step goes back with one command.

#### Offload mode

Nginx sends a few URL prefixes to a function; the rest of the app stays on the server. Ideal for work that takes seconds of CPU per request.

Requests

Nginx, on the server

On Lambda

The prefixes you list, such as `/pdf/` and `/exports/`

Time limit

Up to 15 minutes

Basic auth

Kept: Nginx checks it first

DNS

Unchanged

Going back

`sudo cipi serverless disable`

#### Primary mode

The whole app runs behind CloudFront and API Gateway, static files come from S3, and the server stays ready as the fallback.

Requests

CloudFront, then API Gateway

On Lambda

Everything except the prefixes you keep on the server

Time limit

28 seconds

Certificate

From ACM, for the app's domains

DNS

Moved to CloudFront by you, at cutover

Going back

`sudo cipi serverless failback`

When to use it

### The right tool, for the right work

Lambda shines on spiky, CPU-heavy, short requests. Cipi tells you plainly when it doesn't.

| PDF invoices, reports, thumbnails | **Offload.** Each request gets its own function instance; a burst of exports doesn't slow down everyone else's pages. |
| --- | --- |
| Imports and webhook storms | **Offload.** Lambda scales to the concurrency you allow, then answers `503` with `Retry-After`. Your PHP-FPM pool is never filled by them. |
| A launch, a TV spot, a newsletter | **Primary.** CloudFront and Lambda take the peak; the server serves only what you keep on it. |
| Trying Lambda without leaving your server | **Offload, then primary.** One route with real traffic first, then the whole app. |
| Not for | Long work (queue it for the server's workers), WebSockets and streamed responses, large uploads, apps that write to their own disk, and app types other than Laravel. |

Turn it on

#### In your repository, like everything else

Set up AWS once per server, add Bref to the app, then turn Lambda on from the shell, the panel, the API or `cipi.yml`. The doctor tells you what the app still needs, with what to do for each check.

#### Set up AWS and Lambda

`sudo cipi aws install`, then `sudo cipi serverless setup`: a private subnet, a way out and a bucket.

#### Prepare the app

`composer require bref/bref bref/laravel-bridge bref/secrets-loader`, then `sudo cipi serverless doctor shop`.

#### Deploy as usual

Every deploy puts the release on Lambda too; every rollback moves Lambda back with it.

cipi.yml

```
serverless:
  mode: offload
  web:
    memory: 1024
    timeout: 60
    concurrency: 20
  offload:
    routes: [/pdf/, /exports/]

# the whole app behind CloudFront instead:
# serverless:
#   mode: primary
#   primary:
#     routes_vps: [/exports/]
```

AWS services, per app

### Turn on what an app needs

On a server in EC2, an app's database, cache, jobs, mail and files can move to AWS one by one, with its own user and password on a shared instance, or an instance of its own.

#### RDS

MariaDB, MySQL or PostgreSQL on RDS, for Laravel, Symfony and WordPress.

#### ElastiCache

Cache and sessions for Laravel and Symfony apps.

#### SQS

Laravel queues and Symfony Messenger on SQS.

#### SES

An app's mail through Amazon SES, with its own identity.

#### S3

The app's files on a bucket of its own, shared by the server and Lambda.

#### Least privilege

IAM policies Cipi documents, an app boundary, functions in a private subnet, secrets in SSM Parameter Store.

RDS and ElastiCache instances are billed by AWS by the hour while they exist. [Database, cache and jobs on AWS](https://cipi.sh/docs/aws#data)

Docs & guides

### Go deeper

[Docs **Lambda (serverless)** Both modes, requirements, deploys, logs, cutover.](https://cipi.sh/docs/serverless) [Docs **AWS: SES, S3, RDS, SQS** Setup, policies and every service per app.](https://cipi.sh/docs/aws) [Guide **Offload PDF and export routes** The first route, checked with real traffic.](https://cipi.sh/guides/laravel-lambda-offload-routes) [Guide **The whole app behind CloudFront** Primary mode, cutover and failback.](https://cipi.sh/guides/laravel-lambda-primary-cloudfront) [Guide **Make a Laravel app ready for Lambda** Sessions, cache, files, logs and queues.](https://cipi.sh/guides/laravel-app-ready-for-lambda) [Guide **RDS, ElastiCache and SQS** Move an app's data to AWS.](https://cipi.sh/guides/laravel-rds-elasticache-sqs)

FAQ

### Questions about serverless

#### Which apps can run on Lambda?

Laravel apps (Laravel 10 or later) with Bref 3, `bref/laravel-bridge` and `bref/secrets-loader`. Symfony, WordPress and the other app types stay on the server, though Symfony and WordPress can still use RDS and the other AWS services.

#### Do I need my server to be on AWS?

Yes: serverless works on a Cipi server running on Amazon EC2, with the IAM policies Cipi documents attached to its role. Only AWS is supported.

#### What happens to my database?

It stays where it is: the functions run in a private subnet of the server's VPC and reach its MariaDB or PostgreSQL, Valkey and mail on its private address. You can move the database to RDS when you want.

#### How do I go back?

In offload mode, `sudo cipi serverless disable`. In primary mode, `sudo cipi serverless failback`, then point the DNS back at the server. `sudo cipi serverless eject` writes the plain Bref `serverless.yml` of what Cipi made, so there is no lock-in.

#### Where do secrets go?

Every value of the app's `.env` goes to SSM Parameter Store as an encrypted parameter. The function's settings hold only the parameter names, and `bref/secrets-loader` reads the values when an instance starts.

#### What does it cost?

Cipi is free. AWS bills Lambda, CloudFront, API Gateway and any RDS or ElastiCache instance you create; RDS and ElastiCache are billed by the hour as long as they exist.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
