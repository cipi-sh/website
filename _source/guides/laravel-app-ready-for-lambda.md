---
title: Make a Laravel app ready for AWS Lambda
description: What a Laravel app on a Cipi server needs before some of its routes, or all of it, can run on AWS Lambda with Bref. Sessions, cache, uploads, logs, queues, maintenance mode, Livewire, trusted hosts and the size of vendor, with the change to make for each and the doctor that checks them.
seo_description: Prepare a Laravel app for AWS Lambda and Bref: sessions and cache in the database or Valkey, uploads on S3, logs, queues, Livewire and vendor size.
category: laravel
order: 25
published: 2026-12-10
updated: 2026-12-31
howto: yes
keywords: laravel lambda checklist, bref laravel requirements, laravel lambda sessions, laravel lambda file uploads, laravel lambda read-only filesystem, livewire lambda upload s3, laravel serverless ready, bref secrets loader
docs:
  - serverless
  - aws
  - environment
related:
  - laravel-lambda-offload-routes
  - laravel-lambda-primary-cloudfront
  - laravel-valkey-cache-sessions
faq:
  - Will these changes break the app on the server? | No. Sessions and cache in the database or Valkey, files on S3 and a shared maintenance flag work the same on the server. Bref's packages do nothing outside Lambda. The app stays one codebase for both.
  - Why can't the function write to storage/? | A function's code is read-only, and only `/tmp` can be written, by each instance for itself, and lost when it stops. Bref's bridge points Laravel's storage directory at `/tmp/storage`, which is fine for compiled views and the config cache, never for anything that must last or be shared.
  - Do I need to change the .env for Lambda? | No. Cipi builds the function's environment from the app's `.env` at each deploy: values to SSM, `127.0.0.1` to the server's private address, the log to CloudWatch. You keep one `.env`.
  - What about dev dependencies? | The package is the release on the server, built with `composer install --no-dev` like every Cipi deploy. A class from a dev package used at runtime fails on Lambda as it would in production on the server.
  - Can a function call artisan? | Yes, through `Artisan::call()` inside a request, within its timeout. For artisan from the shell, `sudo cipi serverless run <app> -- <command>` runs it in a function made for commands. Migrations don't need it: they run on the server at each deploy.
  - Does Octane work on Lambda? | Cipi deploys the FPM runtime of Bref. An app on Octane on the server can still use Lambda: the function runs it with PHP-FPM, as Bref does by default.
---
A Lambda function is not a server. Each instance starts from the code alone, has its own `/tmp` and nothing else to write to, and may be stopped at any time. Most Laravel apps need a few changes before **any** of their routes can run there. The same changes keep working on the server, so the app stays one codebase. This guide goes through each of them. `sudo cipi serverless doctor` checks most of them for you.

```bash
$ sudo cipi serverless doctor shop                  # offload mode
$ sudo cipi serverless doctor shop --mode=primary   # the whole app on Lambda
```

## The checklist {#checklist}

| Area | On the server today | Ready for Lambda |
| --- | --- | --- |
| Bref | — | `bref/bref` 3, `bref/laravel-bridge`, `bref/secrets-loader` |
| Sessions | `file` | `database`, `redis` or `cookie` |
| Cache | `file` | `database` or `redis` |
| Uploads and generated files | `storage/app` | S3: `sudo cipi aws storage <app> on` |
| Logs | `storage/logs` | Nothing to do: Cipi sends them to CloudWatch on Lambda |
| Queues | `database` or `redis` | The same: the server's workers run them |
| Maintenance mode | `php artisan down` writes a file | `APP_MAINTENANCE_DRIVER=cache`, on a shared store |
| Database | MariaDB, MySQL or PostgreSQL on the server | The same, reached on the server's private address. Not SQLite |
| `vendor/` | Any size | Under about 220 MB unzipped |
| Environment | Any size | Under 4 KB once values are moved to SSM |

## 1. Add Bref {#bref}

```bash
$ composer require bref/bref:^3 bref/laravel-bridge:^3 bref/secrets-loader
```

- **`bref/bref`** brings the runtime, and the list of its PHP layers that Cipi reads to pick the one for the app's PHP version and the server's architecture.
- **`bref/laravel-bridge`** adapts Laravel to Lambda. It moves storage to `/tmp/storage`, caches the config at an instance's start, trusts API Gateway's headers and turns Lambda events into requests.
- **`bref/secrets-loader`** reads the values Cipi puts in SSM Parameter Store when an instance starts. The function's own settings hold only their names.

Commit `composer.json` and `composer.lock`, and deploy. Laravel 10 or later.

## 2. Sessions and cache in a shared store {#sessions}

Each instance of the function has its own `/tmp`. With sessions on `file`, a user signed in on the server, or on another instance, is a stranger. Cached values have the same problem. Use the database, or Valkey, which the function reaches on the server:

```ini
SESSION_DRIVER=redis
CACHE_STORE=redis
REDIS_HOST=127.0.0.1
```

```bash
$ sudo cipi app env shop --set=SESSION_DRIVER=redis
$ sudo cipi cache shop store redis            # Cipi 6.3.0+; rebuilds the cached config too
```

Leave `127.0.0.1` as it is: on Lambda, Cipi writes the server's private address in its place. [Valkey for cache and sessions](/guides/laravel-valkey-cache-sessions) explains how to set it up per app. `SESSION_DRIVER=database` works too, with the `sessions` table. Users stay signed in when you switch only if you copy the sessions table or Valkey keys, so do it at a quiet hour.

## 3. Files on S3 {#files}

A function can't keep a file. An upload saved to `storage/app`, a PDF written there to be linked later, an image resized in place: all of them vanish with the instance. Move the app's files to an S3 bucket of its own:

```bash
$ sudo cipi aws storage shop on --public=avatars/
```

[Laravel uploads on an S3 bucket of the app's own](/guides/laravel-files-s3-bucket) covers the code to change and how to move existing files. The function's role gets the app's S3 permissions too, so the same `Storage::` calls work on both sides. For files the app only needs during the request, `/tmp` is fine.

**Livewire** keeps temporary uploads on the default disk, under `livewire-tmp/`. With `FILESYSTEM_DISK=s3`, which `sudo cipi aws storage` sets, that is S3 already. If the app names another disk for them, make it S3:

```php
// config/livewire.php
'temporary_file_upload' => [
    'disk' => 's3',
],
```

**Large uploads** (over about 4 MB) can't go through Lambda at all. Upload them from the browser straight to S3 with a presigned URL, then send the app the key.

## 4. Logs {#logs}

Nothing to change. On Lambda, Cipi sets `LOG_CHANNEL=stderr`, which CloudWatch collects with PHP's errors and each request's duration. On the server the app keeps its own channel.

```bash
$ sudo cipi serverless logs shop --since=1h
```

A log channel that writes to a file of its own (`daily`, `single` with another path) writes to `/tmp` on Lambda and is lost: keep such channels off what runs there.

## 5. Queues and the scheduler {#queues}

A Lambda route can dispatch jobs as before: with `QUEUE_CONNECTION=database` or `redis`, they land in the server's database or Valkey, and the server's [workers](/docs/workers) run them. Horizon too. The [scheduler](/docs/scheduler) keeps running on the server's cron.

With `QUEUE_CONNECTION=sync`, a job runs inside the request, within its timeout. The doctor points it out.

## 6. Maintenance mode {#maintenance}

`php artisan down` on the server writes a file in its `storage/`, which the function never sees. To take both sides down with one command, keep the flag in the shared cache:

```ini
APP_MAINTENANCE_DRIVER=cache
APP_MAINTENANCE_STORE=redis
```

Laravel 11 and later read these from the `.env`. In Laravel 10, set the `maintenance` key of `config/app.php` to the same.

## 7. The database {#database}

MariaDB, MySQL and PostgreSQL on the server work unchanged. The function reaches them on the server's private address, through a socket that forwards to `127.0.0.1`, where the app's database user already exists. SQLite doesn't work: the file is on the server's disk, which the function can't reach. Neither does `DB_SOCKET`, for the same reason. The doctor fails on both.

Each instance serves one request at a time. So `--concurrency` caps the connections the function opens: keep it under what the database allows, with room for the server's own PHP-FPM and workers.

## 8. Hosts, URLs and headers {#hosts}

- **`APP_URL`** stays the app's domain. Signed URLs and redirects use the host of the request, which Bref's bridge reads from what CloudFront or the proxy sends.
- **Trusted hosts.** In primary mode, API Gateway answers on an address of its own too. `->trustHosts(at: ['shop.example.com'])` in `bootstrap/app.php` keeps it from serving the app. Allow the CloudFront address as well while you test on it, or the test request and the cutover's check fail.
- **Trusted proxies**: when the app doesn't configure them, Bref's bridge trusts the proxies in front of the function, so the visitor's address and HTTPS are seen right.

## 9. Size {#size}

The function's code is the release, without `.git`, `node_modules`, `tests/`, `storage/` and links, and may be at most about 220 MB unzipped. The doctor gives the size of `vendor/`. If it is close:

- check for packages only the server needs, such as a bundled browser or large binaries;
- keep Chromium out: Browsershot works on the server, not in the function;
- `composer install --no-dev` is what Cipi deploys already.

## 10. The environment {#env}

Lambda gives a function 4 KB of settings. Cipi moves every value to SSM Parameter Store, except settings that are never secrets and empty ones. The function's settings then hold only the names, so most `.env` files fit with room to spare. When one doesn't, `enable` and the deploy say which keys are the largest: remove from the `.env` what the app no longer uses.

After changing the `.env` without a deploy:

```bash
$ sudo cipi serverless env sync shop
```

## What's next {#next}

- [Offload PDF and export routes to Lambda](/guides/laravel-lambda-offload-routes): a few routes, the rest on the server.
- [Run the whole app on Lambda behind CloudFront](/guides/laravel-lambda-primary-cloudfront), with the server as fallback.
- The [Lambda](/docs/serverless) docs: every command and setting.
