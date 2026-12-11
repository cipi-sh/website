# Lambda (serverless)

> Run some routes of a Laravel app on AWS Lambda, or the whole app behind CloudFront, deployed with each release on your EC2 server: Bref, cutover, failback.

URL: https://cipi.sh/docs/serverless · Last updated: 2026-12-11 · Section: Server & runtime

On a Cipi server that runs on **Amazon EC2**, a Laravel app can run on **AWS Lambda** too, with [Bref](https://bref.sh). It works in two modes. In **offload** mode, a few URL prefixes (a PDF, an export, an import) go to a function, and the rest of the app stays on the server, under nginx. In **primary** mode, the whole app runs behind CloudFront and API Gateway, and the server stays as the fallback the DNS can go back to. Either way the app is deployed once, on the server, and every deploy and rollback moves Lambda with it. Its database, Valkey and mail stay on the server.

[Video: Serverless, when it pays off (0:46)](https://cipi.sh/video/explainers/serverless.mp4). Serverless, when it pays off: AWS Lambda for your Laravel app, driven by Cipi. A burst of PDFs and exports no longer slows the server down. In offload mode, heavy routes such as /pdf/ and /exports/ run on Lambda, one function per request, and the rest of the app stays on the server. In primary mode the whole app runs on Lambda behind CloudFront, static files come from S3, and the server stays as the fallback: failback is one command. It is all in cipi.yml, and one deploy moves the server and Lambda together; a rollback moves both too. Per app, you can also turn on RDS for the database, ElastiCache, SQS for queues, SES for e-mail and S3 for files.

```bash
$ sudo cipi serverless setup                                  # once per server
$ sudo cipi serverless doctor shop                            # what the app still needs
$ sudo cipi serverless enable shop --mode=offload --routes=/pdf/,/exports/
$ sudo cipi deploy shop                                       # deploys on the server and on Lambda
$ sudo cipi serverless status shop
```

1. **Set up AWS** — once per server
   `sudo cipi aws install` on an EC2 server, with the third IAM policy, `cipi-server-lambda`, attached to its role. See [AWS](/docs/aws#setup).
2. **Set up Lambda** — once per server
   `sudo cipi serverless setup`: a private subnet for the functions, their way out to the internet, a bucket, and the proxy nginx sends offloaded routes to.
3. **Prepare the app** — in its composer.json
   `bref/bref`, `bref/laravel-bridge` and `bref/secrets-loader`, deployed. `sudo cipi serverless doctor` says what is missing.
4. **Turn it on** — offload or primary
   `sudo cipi serverless enable`, from the shell, from [cipi.yml](#yml) or from the [panel](#panel). Then every deploy is a deploy on Lambda too.

## When to use it

| Use case | Mode | What you get |
| --- | --- | --- |
| **PDF invoices, reports, image or video thumbnails** that take seconds of CPU each | offload | Each request gets its own function instance. A burst of exports doesn't slow the pages of everyone else, and the server needs no extra CPU for a few busy minutes a day |
| **Imports and webhooks that arrive in bursts** (a Stripe or Shopify webhook storm, a CSV upload) | offload | Lambda scales out to the concurrency you allow, then answers `503` with `Retry-After`. The server's PHP-FPM pool is never filled by them |
| **A public API or a marketing site with spiky traffic**: a launch, a TV spot, a newsletter | primary | CloudFront and Lambda take the peak. The server only serves what you keep on it, and stays ready as the fallback |
| **An app you want to try on Lambda without leaving your server** | offload, then primary | Start with one route, check it with real traffic, then move the whole app. Each step goes back with one command |
| **Leaving Cipi for plain Bref one day** | either | `sudo cipi serverless eject` writes the `serverless.yml` of what Cipi made |

It is **not** the right tool for:

- **Long work**: a request on Lambda ends after its timeout (at most 15 minutes in offload mode, 28 seconds in primary mode). Queue the work and let the server's [workers](https://cipi.sh/docs/workers) run it.
- **WebSockets** ([Reverb](https://cipi.sh/docs/reverb)), **server-sent events** and **streamed responses**: keep them on the server (`routes_vps` in primary mode).
- **Large uploads and downloads**: a request body up to about 4 MB and an answer up to about 6 MB. Upload straight to S3 with a signed URL instead.
- **Apps that write to their own disk**: a function's disk is read-only apart from `/tmp`. Sessions, cache and uploads must live somewhere both sides reach: the database, Valkey or [S3](https://cipi.sh/docs/aws#s3).
- **Apps other than Laravel**: Symfony, WordPress and the other types stay on the server.

**Step by step:**
- [Offload PDF and export routes of a Laravel app to Lambda](https://cipi.sh/guides/laravel-lambda-offload-routes): the first route, checked with real traffic;
- [Run a Laravel app on Lambda behind CloudFront, with the server as fallback](https://cipi.sh/guides/laravel-lambda-primary-cloudfront): primary mode, cutover and failback;
- [Make a Laravel app ready for AWS Lambda](https://cipi.sh/guides/laravel-app-ready-for-lambda): sessions, cache, files, logs, queues, in the app's code.

## How it works

| | Offload | Primary |
| --- | --- | --- |
| Who receives the request | nginx, on the server | CloudFront, then API Gateway |
| What runs on Lambda | The prefixes in `--routes` | Everything except the prefixes in `--routes-vps` |
| Static files | nginx, as today | S3, through CloudFront |
| The request's time limit | The timeout you set, up to 15 minutes | 28 seconds (API Gateway answers within 30) |
| Basic auth of the app | Kept: nginx checks it before Lambda | Not available: protect the app in its code |
| DNS | Unchanged | Moved to CloudFront by you, at [cutover](https://cipi.sh/docs/serverless#cutover) |
| Going back | `sudo cipi serverless disable` | `sudo cipi serverless failback`, then the DNS |

**In offload mode**, nginx sends each Lambda prefix to a small proxy on the server. The proxy turns the request into the event Bref reads and invokes the app's function, signed with a key that may only invoke the functions of this server. Every header reaches the app, `Authorization` included, and the app sees the request's real host and address. When the function is at its concurrency, the visitor gets a `503` with `Retry-After: 1`; when it fails, a `502`. Both are in the proxy's log: `journalctl -u cipi-lambda-proxy`.

**In primary mode**, Cipi creates an HTTP API in API Gateway and a CloudFront distribution in front of it, with a certificate from ACM for the app's domains. CloudFront sends the app's static files (`build/`, `favicon.ico`…) to S3. It sends the prefixes you keep on the server, and Let's Encrypt's `/.well-known/acme-challenge/`, to the server. Everything else goes to the function. The server keeps its own certificate up to date, so it can take the traffic back at any time.

**In both modes** the function runs in a private subnet of the server's VPC. It reaches the server's MariaDB or PostgreSQL, Valkey and mail on the server's private address, and nothing else on the server. An app whose database, cache or jobs are [on RDS, ElastiCache or SQS](https://cipi.sh/docs/aws#data) reaches them there instead. It reaches the internet (AWS APIs, payment providers…) through the way out you chose at [setup](https://cipi.sh/docs/serverless#setup).

## What the app needs

```bash
$ composer require bref/bref:^3 bref/laravel-bridge:^3 bref/secrets-loader
$ sudo cipi serverless doctor shop                 # --mode=primary for the checks of primary mode
```

- **A Laravel app** (Laravel 10 or later), deployed at least once: Lambda runs the release that is live on the server.
- **Bref 3, `bref/laravel-bridge` and `bref/secrets-loader`** in `composer.lock`. Cipi reads the Bref layer for the app's PHP version and the server's architecture (x86 or Graviton) from the release's `vendor/bref/bref/layers.json`. A PHP version Bref has no layer for is refused.
- **Sessions and cache that both sides reach**: `SESSION_DRIVER` and `CACHE_STORE` on `database`, `redis` or `cookie`, not `file`. The doctor says when they are not.
- **A database on the server**, MariaDB, MySQL or PostgreSQL, through `DB_HOST=127.0.0.1` as Cipi writes it, or [on RDS](https://cipi.sh/docs/aws#rds). SQLite and `DB_SOCKET` are refused: a function has no access to the server's disk.
- **Files on S3** when Lambda routes write them: `sudo cipi aws storage <app> on` ([AWS](https://cipi.sh/docs/aws#s3)). The function's role gets the app's S3 and SES permissions too.
- **`vendor/` under about 220 MB** unzipped, the most a function's code can be. The doctor gives the size.
- **An environment under 4 KB** once secrets are moved out of it ([below](https://cipi.sh/docs/serverless#env)).

Each check of `doctor` comes with what to do when it fails. `--json` prints them for scripts, and `cipi-cli serverless doctor` exits with 1 when something fails.

## Set up the server

First set up [AWS on the server](https://cipi.sh/docs/aws#setup). Then:

1. **Update the boundary.** `sudo cipi aws policy` prints the documents again. Replace the JSON of `cipi-app-boundary` in the IAM console with the one it prints now: it adds what a function may do (write its logs, join the private subnet, read its own parameters).
2. **Create the third policy.** IAM → Policies → Create policy → JSON: paste the third document and name it `cipi-server-lambda`. Attach it to the role of the instance, next to `cipi-server`.
3. **Set up Lambda** on the server:

```bash
$ sudo cipi serverless setup                    # --nat=gateway for a NAT gateway
$ sudo cipi serverless status                   # the subnet, the way out, the proxy, the ports, the apps
```

`setup` creates, in the server's VPC and availability zone:

- a **private subnet** for the functions, a `/26` at the end of the VPC's free space;
- two **security groups**: one for the functions, and one on the server that lets only the functions in;
- the functions' **way out to the internet**. `--nat=instance` (the default) sends it through the server itself. It costs nothing extra and the server's firewall still applies, but a function has no internet while the server is down. `--nat=gateway` creates a NAT gateway, which AWS bills by the hour and by the GB;
- a **bucket**, `cipi-lambda-<random>`, for the packages of the functions (removed after 14 days) and the static files of apps in primary mode;
- an **IAM user that may only invoke** this server's functions, for the proxy. Its key is in `/etc/cipi-lambda/credentials`, readable by root only;
- the **proxy**, a systemd service that runs as a user of its own and listens on a Unix socket only nginx can reach.

Run `setup` again at any time: it puts back what is missing. With another `--nat`, the subnet's route changes. The first `enable` runs `setup` by itself if it has not run.

## Offload: some routes on Lambda

```bash
$ sudo cipi serverless enable shop --mode=offload --routes=/pdf/,/exports/
$ sudo cipi serverless enable shop --routes=/pdf/,/exports/,/api/reports/ --memory=2048 --timeout=120
```

A route is a **prefix**: it starts and ends with `/` (`/pdf/` covers `/pdf/invoice/42`), and it may not be `/` alone. Up to 10. A prefix already used by a [proxy, a redirect](https://cipi.sh/docs/redirects-proxies) or a static route of the app is refused. Cipi adds one nginx `location` per prefix, with the app's [basic auth](https://cipi.sh/docs/basic-auth) if it has one, and checks nginx before reloading.

`enable` creates the app's role and function, deploys the release live on the server, checks it ([below](https://cipi.sh/docs/serverless#deploys)) and only then sends the routes to it. Run it again with other values to change them: what you give replaces the setting, and what you leave out keeps it.

| Setting | Default | |
| --- | --- | --- |
| `--memory` | `1024` | MB, 128 to 10240. Lambda gives CPU in proportion: 1769 MB is one full vCPU |
| `--timeout` | `30` | Seconds, up to 900. nginx waits 15 seconds more before giving up |
| `--concurrency` | `10` | How many requests the function serves at once. It also caps the connections the function opens to the server's database |

> [!NOTE]
>  When the AWS account's concurrency quota is too low to reserve it (new accounts often have 10 in all), Cipi says so and runs the function without a reserved cap. `sudo cipi serverless status <app>` shows it. Ask AWS for a higher quota in Service Quotas → Lambda.

## Primary: the whole app on Lambda

```bash
$ sudo cipi serverless enable shop --mode=primary
$ sudo cipi serverless status shop             # the certificate's DNS records, then the CloudFront address
```

Primary mode takes three steps, because AWS issues a certificate only once you prove you own the domains:

1. **`enable`** deploys the function and creates the API. It also asks ACM for a certificate for the app's domain and aliases, and prints one `CNAME` record per name. Add those records at your DNS. They only prove you own the names, and **move no traffic**.
2. When `status` says the certificate is issued (minutes, sometimes an hour), run **`enable` again**: it creates the CloudFront distribution. A deploy does the same once the certificate is issued. CloudFront takes a few minutes to deploy it. Then try the app on its address, `https://dXXXXXXXX.cloudfront.net`.
3. **[Cut over](https://cipi.sh/docs/serverless#cutover)** when that address works.

| Setting | Default | |
| --- | --- | --- |
| `--assets` | Found by Cipi | The files and folders at the top of `public/` that CloudFront serves from S3: `build`, `favicon.ico`, `robots.txt`… Up to 20. Found by Cipi: everything at the top of `public/` but PHP files, dotfiles, `hot`, `storage` and links. `build/` is cached for a year (its file names change at each build) |
| `--routes-vps` | None | Up to 4 prefixes CloudFront sends to the server rather than to the function: WebSockets, exports that take longer than 28 seconds, large uploads. `none` removes them |
| `--origin` | The instance's public name | A name of the server that answers with the app's certificate, for those prefixes |
| `--timeout` | `28` | At most 28 seconds |
| `--memory`, `--concurrency` | `1024`, `10` | As in offload mode |

CloudFront doesn't cache the app's pages: each request reaches the function, with every header, cookie and query string. At each deploy, the static files of the release are copied to S3 before the new version goes live, and the old ones stay, so pages still open in browsers keep finding theirs. CloudFront's cache is then emptied. The request's `Host` reaches the app as `X-Forwarded-Host`, which Bref's Laravel bridge reads, so URLs, signed routes and redirects use the app's domain.

> [!WARNING]
>  **Uploads in primary mode go to S3**, never to the function's disk: `sudo cipi aws storage <app> on`, and Livewire's `temporary_file_upload.disk` on `s3` if the app sets it. The API Gateway address answers too: restricting hosts with `trustHosts(at: ['your-domain'])` keeps it from serving the app, as long as you also allow the CloudFront address while you test on it. `doctor --mode=primary` reminds you of both.

## Cutover and failback

```bash
$ sudo cipi serverless cutover shop
$ sudo cipi serverless failback shop
```

**`cutover`** checks that the certificate is issued and the distribution deployed. It then requests the app's health URL through CloudFront. That is the [health check](https://cipi.sh/docs/health-checks) path, or `/up`: set it with `sudo cipi health set shop --url=…` if the app has no `/up`. Only when the answer is the one expected does it print the records to change:

```text
Point the app's names at CloudFront (lower the TTL first if it is long):
  CNAME  shop.example.com      →  d111abcdef8.cloudfront.net
  CNAME  www.shop.example.com  →  d111abcdef8.cloudfront.net
```

**Cipi doesn't change your DNS**: you do, at your DNS provider. An apex name (`example.com`) cannot be a `CNAME`. Use an `ALIAS` or `ANAME` record, Route 53's alias, or Cloudflare's flattened `CNAME`. On Cloudflare, leave the records **DNS only** (grey cloud): CloudFront is the CDN here.

**`failback`** prints the `A` and `AAAA` records that send the names back to the server. The server serves the current release already: each deploy updated it too. Visitors who still hold the old records keep reaching CloudFront until their TTL ends, so leave the distribution in place.

While the app is cut over, `disable` and a change to offload mode are refused: fail back first, and wait for the DNS.

## Deploys and rollbacks

Nothing changes in how you deploy. `sudo cipi deploy`, a push through the [webhook](https://cipi.sh/docs/auto-deploy), the panel, the API or your [pipeline](https://cipi.sh/docs/ci-pipelines) deploy the app on the server. Once the release is live there and has passed its health check, Cipi puts it on Lambda:

1. it packages the release: no `.git`, `node_modules`, `tests/`, `.env`, `storage/` or links, and a `php.ini` that turns on `intl`, `apcu` and `redis` when the app uses them;
2. it gives the function the new code and the [environment](https://cipi.sh/docs/serverless#env), and checks it by invoking it: on the app's health URL when it has one, or on `/` accepting any answer below 500;
3. only if the check passes, it publishes a version and moves the alias `live` to it. The routes, or CloudFront, call `live`: a release that fails its check never takes traffic. One warm request follows.

A **rollback** on the server moves the alias back to the version of that release, at once, without building it again. Cipi keeps the last five versions.

When the Lambda part fails, the release stays live on the server, the routes keep the version they had, and **the deploy exits with an error**. It says why, and so does the `serverless_deploy_fail` [notification](https://cipi.sh/docs/notifications#triggers), an urgent one. Fix the cause and run `sudo cipi serverless deploy shop`. `--force` publishes again a release that already has a version.

## The environment and secrets

```bash
$ sudo cipi serverless env sync shop
```

At each deploy, Cipi reads the app's `.env` with the app's own `vlucas/phpdotenv`, as the app's user, so quotes and `${VAR}` mean what they mean to Laravel. Then:

- **every value goes to SSM Parameter Store**, as an encrypted parameter under `/cipi/<app>/`, written from files only root can read and never on a command line. The function's settings hold only its name (`bref-ssm:/cipi/<app>/APP_KEY`), and `bref/secrets-loader` reads the values when an instance starts;
- **except settings that are never secrets** and empty values, which stay in the function's settings as they are: `APP_ENV`, `APP_DEBUG`, `DB_CONNECTION`, `DB_PORT`, `SESSION_DRIVER`, `CACHE_STORE`, `QUEUE_CONNECTION`, `MAIL_MAILER` and the like. Only parameters that changed are written again;
- the function's settings are **limited by Lambda to 4 KB** in all, names of the parameters included. A larger environment is refused, with its largest keys: remove from the `.env` what the app doesn't use;
- **`127.0.0.1` and `localhost`** in `DB_HOST`, `REDIS_HOST`, `MEMCACHED_HOST` and, for the `smtp` mailer, `MAIL_HOST` become the server's private address. The same goes for `DB_URL`, `DATABASE_URL` and `REDIS_URL`, which stay secret;
- Cipi sets `LOG_CHANNEL=stderr`, so the app's log goes to [CloudWatch](https://cipi.sh/docs/serverless#logs).

`env sync` does the same without a deploy, after you change the `.env` with `sudo cipi app env`. `doctor` says when the `.env` changed since the last sync. A function that is running keeps the values it read when it started: a new version, which `env sync` publishes, reads the new ones.

## The database, Valkey and mail

A function reaches the server on its private address, on the ports the app's `.env` uses: MariaDB or MySQL `3306`, PostgreSQL `5432`, Valkey `6379`, Memcached `11211`, and the mail port when the mailer is SMTP on the server. For each port, a systemd socket on the private address forwards to `127.0.0.1`, so the database and Valkey keep listening where they always have. The firewall opens each port only to the functions' subnet. `sudo cipi serverless status` lists them.

**On RDS and ElastiCache.** When the app's database is [on RDS](https://cipi.sh/docs/aws#rds) or its cache [on ElastiCache](https://cipi.sh/docs/aws#elasticache), the function goes there directly: the instances' security group lets in the functions' subnet as well as the server, from `setup` on. The RDS certificate authorities travel in the package, so the TLS that Laravel uses on the server works on Lambda too. Jobs [on SQS](https://cipi.sh/docs/aws#sqs) are dispatched from Lambda with the function's role, which gets the app's queues. Workers still run on the server: Lambda doesn't consume the queues.

The app's database users don't change: a forwarded connection arrives from `127.0.0.1`, where they already exist. An instance of the function serves one request at a time, so `--concurrency` also caps the connections Lambda opens to the database.

## Logs, status and artisan

```bash
$ sudo cipi serverless status shop             # live version, release, settings, environment, CloudFront
$ sudo cipi serverless logs shop --since=30m --follow
$ sudo cipi serverless logs shop --function=artisan
$ sudo cipi serverless run shop -- about
```

- **`status`** shows the version that is live and the release it came from, and warns when the server runs a release Lambda doesn't have. It also shows the settings, how many secrets are in SSM, the routes or, in primary mode, the certificate and CloudFront. Without an app it shows the server: subnet, way out, proxy, ports, apps. `--json` for scripts.
- **`logs`** reads CloudWatch: the app's log, PHP's errors and the duration and memory of each request. Logs are kept 14 days.
- **`run`** runs artisan on Lambda, in a second function made for commands (`cipi-<app>-artisan`, created the first time, 15 minutes at most). Migrations don't need it: they run on the server at each deploy, against the same database.
- The proxy of offloaded routes logs each request it forwards, with its status and duration: `journalctl -u cipi-lambda-proxy`.

## In cipi.yml

```yaml
serverless:
  mode: offload
  web:
    memory: 1024
    timeout: 60
    concurrency: 20
  offload:
    routes: [/pdf/, /exports/]
```

```yaml
serverless:
  mode: primary
  web:
    timeout: 28
  primary:
    assets: [build, favicon.ico, robots.txt]
    routes_vps: [/exports/]
```

- **Without a `serverless:` key nothing changes.** With one, the file decides the mode and settings, and `serverless: false` turns Lambda off. A setting left out takes its default, so a change made with `enable` is undone at the next apply: change the file instead.
- `runtime: bref` may be written; it is the only runtime.
- The plan blocks when AWS is not set up, when the app is not Laravel, when a prefix is not one, and while the app is cut over (for `false` or offload mode).
- `queues` and `previews` under `serverless:` are refused for now.
- The first apply in primary mode stops at the certificate, like `enable`. The next apply, once the records are in place, creates CloudFront.

`sudo cipi yml plan shop` shows what would change. See [cipi.yml](https://cipi.sh/docs/yml#cli-yml-serverless).

## How it is kept safe

- **Root only.** Everything runs as root with the role of the instance, which the [metadata guard](https://cipi.sh/docs/aws#security) keeps from every other user of the server. Neither the app's code nor a package in `vendor/` ever runs with the role.
- **Every role Cipi creates carries your boundary.** The app's execution role, `cipi-<app>-lambda`, is created under `/cipi/` with `cipi-app-boundary`, which the role of the instance may not change or remove. It may write its own logs, use the private subnet, read `/cipi/<app>/*` in SSM, and use the app's own SES identity and bucket. Nothing else.
- **Cipi touches only what it created.** Functions, roles and parameters are named `cipi-…`. Network resources carry a `cipi:server` tag with the instance's id, and Cipi changes or deletes only those that carry this server's.
- **The proxy may only invoke.** Its IAM user can call `lambda:InvokeFunction` on this server's functions and nothing else, and its key never leaves `/etc/cipi-lambda/`.
- **No secret in the function's settings, the panel or the API**: they hold the names of the parameters, and `status` leaves out even those.
- **The functions reach only the server**, on the ports the app uses, and the server lets in only them; and RDS and ElastiCache, when the app is there, which let in only the server and the functions.

## Costs

All of it is billed by AWS to your account; Cipi charges nothing. What it creates:

- **Lambda**, per request and per GB-second of memory and time. A function that is not called costs nothing.
- **CloudWatch Logs**, per GB written and stored. They are kept 14 days.
- **SSM parameters**: standard parameters are free.
- With `--nat=gateway`, a **NAT gateway**, billed by the hour even when idle, and per GB. `--nat=instance` costs nothing.
- In primary mode, **API Gateway** per request and **CloudFront** per request and per GB. ACM certificates are free.
- The **bucket**, per GB: packages expire after 14 days.

## Turn off, eject, uninstall

```bash
$ sudo cipi serverless disable shop
$ sudo cipi serverless eject shop > serverless.yml
$ sudo cipi serverless uninstall
```

- **`disable`** sends the routes back to the server first. It then deletes the app's functions, log groups, role and parameters, and in primary mode the distribution, the function of CloudFront, the API and the certificate. The app keeps running on the server, as it did before. CloudFront takes several minutes to disable a distribution before Cipi can delete it.
- **`eject`** writes a `serverless.yml` for [plain Bref](https://bref.sh/docs/laravel/getting-started) with the same function, memory, timeout, subnet, security group and environment. Secrets stay in SSM, referenced as `bref-ssm:/cipi/<app>/KEY` for `bref/secrets-loader`: none is written out. Nothing changes on AWS, and a stack deployed from that file creates functions of its own.
- **`uninstall`** removes what `setup` made: the proxy, the forwarding sockets, the firewall rules, the bucket, the invoke-only user, the NAT, the security groups and the subnet. It is refused while an app is on Lambda. Lambda can hold on to the network interfaces of deleted functions for about 20 minutes. When that stops a step, `uninstall` says so and finishes when run again later.

After `uninstall`, `sudo cipi aws uninstall` removes AWS from the server, and the three policies and the role can be deleted in the IAM console.

## From the panel, the API and the CLI

- **Web panel**: **Server → Lambda** (Stack) shows the subnet, the way out, the proxy, the ports open to the functions and the apps on Lambda. **Set up Lambda** runs `setup`. **App → Lambda** turns Lambda on in either mode and changes its settings. It shows the live version and the certificate's records, and offers the CloudFront address to try, **Cutover** and **Failback** (the job's output gives the records). It also deploys on Lambda, syncs the environment, runs the doctor, reads the function's logs, shows the `serverless.yml` of `eject`, and turns Lambda off. **Server → AWS** shows the third policy.
- **[REST API](https://cipi.sh/docs/api#endpoints-serverless)**: `GET /api/serverless`, `GET /api/apps/{name}/serverless` and the routes that change it, as jobs, with the abilities `serverless-view` and `serverless-manage`. MCP: `Serverless`.
- **[cipi-cli](https://cipi.sh/docs/cli-client#serverless)**: `cipi-cli serverless status|setup|enable|disable|deploy|env sync|doctor|logs|eject|cutover|failback`.
- **[PHP SDK](https://cipi.sh/docs/php-sdk#serverless)**: `$cipi->serverless()`.

`run` and `uninstall` are for the server's shell only. Everything is logged in the server's [ledger of who changed what](https://cipi.sh/docs/compliance#audit), and the [notifications](https://cipi.sh/docs/notifications#triggers) `serverless_change` and `serverless_deploy_fail` say when Lambda is turned on or off, cut over, failed back or not deployed.

## Troubleshooting

| What you see | What to do |
| --- | --- |
| `enable` says Bref is missing, or has no layer for the app's PHP | `composer require bref/bref:^3 bref/laravel-bridge:^3 bref/secrets-loader`, commit, deploy, then `enable` again |
| A Lambda route answers `502` | `sudo cipi serverless logs <app> --since=15m`: the function failed. `journalctl -u cipi-lambda-proxy` says what the proxy saw |
| A Lambda route answers `503` | The function is at its concurrency. Raise `--concurrency`, or check the account's quota |
| A Lambda route answers `413` | The request body is over about 4 MB: upload to S3 with a signed URL instead |
| The function cannot reach the database | `sudo cipi serverless status` lists the open ports; `sudo cipi serverless env sync <app>` after changing `DB_HOST` or `DB_PORT` |
| The function cannot reach the internet (Stripe, SES, S3) | With `--nat=instance`, the server must be up; `sudo cipi serverless setup` puts the route back. Or set up with `--nat=gateway` |
| `status` says the server runs a release Lambda doesn't have | The last deploy on Lambda failed: `sudo cipi serverless deploy <app>` says why |
| The certificate stays pending | The `CNAME` records are missing or wrong at the DNS: `sudo cipi serverless status <app>` lists them again |
| `cutover` refuses: the test URL didn't answer as expected | Open the CloudFront address: often `TrustHosts`, or no `/up` route (`sudo cipi health set <app> --url=…`) |
| `uninstall` stops at the subnet or a security group | Lambda still holds network interfaces of deleted functions: run it again in about 20 minutes |

## Commands

| Command | Does |
| --- | --- |
| `sudo cipi serverless setup [--nat=instance\|gateway]` | Once per server: subnet, way out, bucket, invoke-only user, proxy |
| `sudo cipi serverless enable <app> --mode=offload --routes=/a/,/b/` | Some prefixes on Lambda; `[--memory] [--timeout] [--concurrency]` |
| `sudo cipi serverless enable <app> --mode=primary` | The whole app behind CloudFront; `[--assets] [--routes-vps=…\|none] [--origin]` |
| `sudo cipi serverless status [<app>] [--json]` | The server, or the app on Lambda |
| `sudo cipi serverless doctor <app> [--mode=primary] [--json]` | What the app still needs |
| `sudo cipi serverless deploy <app> [--force]` | The release live on the server, on Lambda (a deploy does it) |
| `sudo cipi serverless env sync <app>` | The `.env` to SSM and the function |
| `sudo cipi serverless logs <app> [--since=1h] [--follow] [--function=web\|artisan]` | The function's logs |
| `sudo cipi serverless run <app> -- <artisan arguments>` | Artisan on Lambda |
| `sudo cipi serverless cutover <app>` | Primary: checks, then the DNS records to move to CloudFront |
| `sudo cipi serverless failback <app>` | Primary: the DNS records back to the server |
| `sudo cipi serverless eject <app>` | A `serverless.yml` for plain Bref |
| `sudo cipi serverless disable <app>` | Lambda off for the app: what Cipi made on AWS removed |
| `sudo cipi serverless uninstall` | Lambda off the server, once no app is on it |

`sudo cipi lambda` is the same command. `sudo cipi help serverless` lists it on the server.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
