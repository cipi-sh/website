# cipi.yml

> cipi.yml keeps an app's server settings in its repository: PHP version, workers, Horizon, Reverb, crons, health check and deploy steps, with plan and apply.

URL: https://cipi.sh/docs/yml · Last updated: 2026-12-11 · Section: Deploy

`cipi.yml` describes, in your repository, how the server should run the app: aliases, PHP settings, databases, workers, scheduler, health check, backups, routes, deploy options, crons. Server configuration gets reviewed, versioned and deployed like code.

[Video: Server settings in your repository (0:36)](https://cipi.sh/video/explainers/cipi-yml.mp4). Server settings, in your repository: cipi.yml ships with each release. PHP, workers, the scheduler, the health check and backups are all in one file, reviewed in pull requests like the rest of your code. The server shows the plan first, then applies every change or none of them, and a file can't touch other apps. Infrastructure, reviewed like code: cipi.yml for production, cipi-staging.yml for staging, one repository for every environment.

cipi.yml:

```console
$ sudo cipi yml plan shop
 
Plan for 'shop' (/home/shop/current/cipi.yml)
 
  Would change
    → PHP 8.5 → 8.6
    → workers: add queue 'emails' (2 processes)
    → alias add: shop.example.org
    → backup profile 'nightly': every 1d to s3, keep 14 days
 
$ sudo cipi yml apply shop
✓ Applied 4 change(s) from cipi.yml
$ sudo cipi yml auto shop on
✓ cipi.yml will be applied after every successful deploy of 'shop'
! Anyone who can commit to the repository can now change this app's
```

1. **Commit cipi.yml** — next to your code
   Put `cipi.yml` at the root of the repository, next to `composer.json`, and commit it like code.
2. **Deploy** — the file ships with the release
   Deploy as usual: the file arrives on the server inside the release.
3. **Plan** — see exactly what would change
   `sudo cipi yml plan myapp` lists every change it would make and every blocker. Nothing changes yet.
4. **Apply** — all or nothing, never half
   `sudo cipi yml apply myapp` makes all the changes, or none if any fails. With `sudo cipi yml auto myapp on`, this happens after every deploy.

## Commands

| Command | Does |
| --- | --- |
| `sudo cipi yml generate myapp [--save]` | Write the app's current setup as a ready-to-commit file |
| `sudo cipi yml example myapp` | A commented template that validates as is |
| `sudo cipi yml validate myapp` | Parse and check; change nothing |
| `sudo cipi yml plan myapp [--json]` | Show every change that would be made |
| `sudo cipi yml apply myapp [--yes]` | Apply it |
| `sudo cipi yml auto myapp on\|off\|status` | Apply automatically after every successful deploy |
| `sudo cipi yml post-deploy myapp` | Run the `deploy.post` steps now |

Start from what you have: `sudo cipi yml generate myapp > cipi.yml`, commit, and `plan` reports nothing to do. Validate locally or in CI with [Cipi Agent](https://cipi.sh/docs/agent-yml): `php artisan cipi:yml validate`.

The file is read from the live release (`current/` or, for custom apps, `htdocs/`), then `shared/`. Every vhost refuses to serve it.

## The file

```yaml
version: 1

app:
  php: "8.6"                       # must be installed
  aliases: ["www.myapp.com", "*.myapp.com"]   # replaces the current list
  ini: { upload_max_filesize: 50M, memory_limit: 512M }
  limits: { memory_limit: 512M, fpm_max_children: 10 }

databases:                         # extra databases: myapp or myapp_*
  - name: myapp_reporting
  - name: myapp_analytics
    engine: pgsql

workers:
  horizon: false                   # true replaces the queues below
  reverb: false
  queues:
    - { queue: default, processes: 2 }
    - { queue: emails, processes: 1, tries: 5, timeout: 300 }

schedule: true
search: false                      # Meilisearch for Scout

health:
  url: "https://myapp.com/up"      # must be one of the app's domains
  expect: 200
  rollback_on_unhealthy: true

deploy:
  branch: main
  keep_releases: 5
  predeploy_snapshot: true
  node_build: "npm ci && npm run build"
  build_timeout: 2700              # seconds the front-end build may run (60-3600; 1800 unless set)
  step_timeout: 600                # seconds every other command may run (60-1800; 300 unless set)
  shared_dirs: [public/uploads]    # kept between releases, beyond what the type shares
  post:
    - artisan cache:clear

ssl: { force_https: true }
env: { required: [STRIPE_KEY, MAIL_HOST] }   # names only, never values

crons:
  - { every: 30m, run: artisan queue:prune-batches }

backup:
  profiles:                        # names: myapp or myapp-*
    - { name: myapp-db, scope: db, every: 30m, keep: 48, destinations: [local] }
    - { name: myapp-nightly, scope: all, cron: "0 2 * * *", keep_days: 14, destinations: [s3], encrypt: true }
    - { name: myapp-files, scope: files, every: 6h, keep: 8, destinations: [s3], exclude_paths: [storage/app/uploads] }
```

| Section | Same as | Notes |
| --- | --- | --- |
| `app.php`, `app.ini` | [cipi php / ini](https://cipi.sh/docs/php) | Per-app; server-wide ini stays with `sudo cipi ini` |
| `app.aliases` | [cipi alias](https://cipi.sh/docs/domains) | Authoritative: a removed alias is removed |
| `app.limits` | [cipi app limits](https://cipi.sh/docs/limits) | Out-of-range values block the plan instead of being clamped |
| `databases` | [cipi db](https://cipi.sh/docs/databases) | Credentials go to `shared/cipi-databases.env`, never to the repo |
| `workers`, `schedule` | [Queues](https://cipi.sh/docs/workers), [Reverb](https://cipi.sh/docs/reverb), [Scheduler](https://cipi.sh/docs/scheduler) | Laravel (PHP) apps only |
| `search` | [cipi search](https://cipi.sh/docs/search) | Needs `sudo cipi search install` by root first |
| `health` | [Health checks](https://cipi.sh/docs/health-checks) | Probed every 5 minutes and after every deploy |
| `deploy` | [deploy-config](https://cipi.sh/docs/deploy-script) | `branch` takes effect from the next deploy. `build_timeout` and `step_timeout` are [how long a step may take](https://cipi.sh/docs/deploying#time-limits), in seconds: a number outside the range blocks the plan. `shared_dirs` is the whole list of [shared directories](https://cipi.sh/docs/shared-directories) (`[]` for only what the type shares); a folder the type cannot share blocks the plan |
| `ssl.force_https` | `sudo cipi ssl force` | Can only be turned on from the file |
| `env.required` | | A missing variable blocks the plan |
| `crons` | | Allowlisted runners only; your other cron lines are untouched |
| `backup.profiles` | [cipi backup](https://cipi.sh/docs/backups) | The file owns the profiles it created; [`exclude_paths`](https://cipi.sh/docs/backups#exclude-paths) is validated like `--exclude-paths` |
| `aws` | [cipi aws](https://cipi.sh/docs/aws) | SES, S3, RDS, ElastiCache and SQS on a server on EC2; [below](https://cipi.sh/docs/yml#cli-yml-aws) |
| `serverless` | [cipi serverless](https://cipi.sh/docs/serverless) | A Laravel app on AWS Lambda, offload or primary; [below](https://cipi.sh/docs/yml#cli-yml-serverless) |

## Routes: www, basic auth, redirects, proxies

```yaml
app:
  aliases: ["www.myapp.com"]
  www: to-root                     # to-root | from-root | none
  basic_auth:
    users:
      - admin                      # keeps the password set on the server
      - { name: preview, password_hash: "$2y$12$…" }   # bcrypt or SHA-512 only
redirect: { to: "https://new.example.com", code: 301, keep_path: true }
redirects:
  - { from: /old-page, to: /new-page }
  - { from: /blog/, to: "https://blog.myapp.com/", code: 308 }
proxies:
  - { prefix: /api/, upstream: "http://127.0.0.1:3000", strip_prefix: true }
```

Routes apply as one change: one vhost rewrite, one `nginx -t`, reverted as a whole if Nginx refuses it. **No passwords in the repository**: users are names or strong hashes.

## Staging and production from one repository

Each app has an environment label (`production` by default; set with `--env` on create, clone or edit). An app reads `cipi-<env>.yml` first and falls back to `cipi.yml`.

| File | Read by | Typically |
| --- | --- | --- |
| `cipi-staging.yml` | apps with `--env=staging` | `deploy: { branch: develop }` |
| `cipi-preview.yml` | the [preview of a branch](https://cipi.sh/docs/preview-environments#yml) | fewer workers, no scheduled jobs |
| `cipi.yml` (or `cipi-production.yml`) | production apps | `deploy: { branch: main }` |

```bash
$ sudo cipi app clone shop --domain=staging.shop.com --name=shopstg --env=staging
$ sudo cipi yml plan shopstg  # deploy branch: main → develop (from the next deploy)
```

The **server** decides which file an app reads, never the file itself: a commit cannot point production at the staging file. An invalid `cipi-<env>.yml` does not fall back silently; the error names it.

## Node apps: `node:`

```yaml
node:
  framework: next                  # next nuxt sveltekit astro remix vite
  mode: ssr                        # spa | static | ssr
  version: 22
  start: npx next start -H 127.0.0.1
  shared_dirs: [media]             # kept between releases (not the build output)
```

Applied by the deploy itself, from the release being deployed, so the commit that changes the build is built with it. Requires `sudo cipi yml auto myapp on`.

Under `deploy:`, a Node app takes `branch`, `keep_releases`, `build_timeout`, `step_timeout`, `predeploy_snapshot` and `post`; its shared directories are `node.shared_dirs`. The artisan hooks (`migrate`, `optimize`, `storage_link`, `queue_restart`, `horizon_terminate`, `extra_artisan`) and `node_build` are for Laravel apps: in a Node app's file they block the plan, with a line that says which (its build is `node.build`).

## Post-deploy steps: `deploy.post`

Commands run from the live release after every successful deploy, webhook included. They need no auto-apply.

```yaml
deploy:
  post:
    - artisan scout:import --force
    - composer dump-autoload -o
    - node scripts/warm-cache.mjs
    - { run: artisan, command: view:cache }
  post_on_failure: warn            # or abort: cipi deploy fails too
```

| Allowed runners | Refused |
| --- | --- |
| `artisan`, `composer`, `npm`, `npx`, `yarn`, `pnpm`, `php`/`node` + a script inside the release | shells, pipes, `;`, `..`, `artisan tinker`, unknown commands |

Order of a deploy: build → swap → `sudo cipi yml apply` (if auto) → `deploy.post` → health check → notification.

## AWS: `aws:`

On a server that runs on EC2 and where [`sudo cipi aws install`](https://cipi.sh/docs/aws#setup) has run, the file turns on an app's mail through Amazon SES and its files on an S3 bucket of its own, for Laravel, Symfony and WordPress apps. With the `cipi-server-data` policy on the server's role, it also moves the app's database to RDS (Laravel, Symfony, WordPress), its cache to ElastiCache and its jobs to SQS (Laravel, Symfony).

```yaml
aws:
  mail:
    domain: example.com          # one of the app's domains, or a parent of one
  storage:
    public: [avatars/, media/]   # prefixes anyone may read; storage: true for a private bucket
  database: true                 # the server's shared RDS instance
  cache:
    dedicated: true              # an ElastiCache instance of the app's own
    class: cache.t4g.small       # for an instance created now
    sessions: true               # Laravel's sessions too
  queues: [default, pdf]         # SQS queues of the app's own; the first is the default
```

| Key | Takes |
| --- | --- |
| `database` | `true` (the server's shared instance), or `dedicated` (`true` for an instance of the app's own) and `class` (`db.t4g.micro` by default) |
| `cache` | `true`, or `dedicated`, `class` (`cache.t4g.micro` by default) and `sessions` |
| `queues` | 1 to 10 names: lower case letters, digits, `-` and `_` |

- **Without an `aws:` key nothing changes.** With one, the file decides: what it declares is turned on, and what it leaves out is turned off. Turning off detaches; it never deletes the identity, the bucket or its files, the database, the cache or the queues.
- Changing `public` updates the bucket's public prefixes. Changing `mail.domain` blocks the plan while the app has an identity for another domain: delete it first with `sudo cipi aws mail <app> destroy --confirm=<app>`.
- **A database is moved only by you.** The database is copied with Laravel in maintenance, so `database` is applied by `sudo cipi yml apply <app>`. The apply after a deploy blocks on it, and on any instance that is not there yet, since one takes minutes to create. A database left out of the file while the app uses RDS blocks the plan: going back would leave behind what the app wrote on RDS. Turn it off yourself, with `sudo cipi aws database <app> off --yes`.
- Changing `dedicated` blocks the plan while the app has its database or cache on the other kind of instance: delete it on AWS first (`sudo cipi aws database|cache <app> destroy --confirm=<app>`).
- The plan blocks when AWS is not set up on the server, when the app is not Laravel, Symfony or WordPress (Laravel or Symfony for `cache` and `queues`), and for `queues` on an app that runs Horizon.
- A Symfony or WordPress app has no maintenance mode for the copy: move its database with `sudo cipi aws database <app> on --force` when the site is quiet, and the file then keeps it there.
- `php artisan cipi:yml validate` (Cipi Agent) doesn't know the `aws` key yet: check it with `sudo cipi yml plan` on the server.

What is written into the app, the DNS records to add, the SES sandbox and the instances are on the [AWS page](https://cipi.sh/docs/aws).

## Lambda: `serverless:`

On a server where [AWS is set up](https://cipi.sh/docs/aws#setup), with the `cipi-server-lambda` policy on its role, the file puts a Laravel app on [AWS Lambda](https://cipi.sh/docs/serverless) with Bref: some routes (offload) or the whole app behind CloudFront (primary).

```yaml
serverless:
  mode: offload                  # offload | primary
  runtime: bref                  # optional: the only runtime
  web:
    memory: 1024                 # MB, 128 to 10240
    timeout: 60                  # seconds: up to 900, 28 in primary mode
    concurrency: 20              # at once, at most: it also caps the connections to the database
  offload:
    routes: [/pdf/, /exports/]   # 1 to 10 prefixes, each with both slashes
```

```yaml
serverless:
  mode: primary
  primary:
    assets: [build, favicon.ico]   # of public/, served from S3; left out: found by the server
    routes_vps: [/exports/]        # up to 4 prefixes kept on the server
    origin: origin.example.com     # optional: a name of the server with the app's certificate
```

- **Without a `serverless:` key nothing changes.** With one, the file decides: the mode and every setting, a setting left out taking its default (memory 1024, timeout 30 or 28, concurrency 10). `serverless: false` turns Lambda off: the routes come back to the server, and what Cipi made on AWS is removed.
- `offload.routes` is required in offload mode; `primary:` only in primary mode. A prefix that is `/`, that has `..`, `//` or `%`, or that is under `/.well-known/` blocks the plan.
- The plan blocks when AWS is not set up on the server, when the app is not Laravel, and while the app is cut over to CloudFront (for `false` or a move to offload): `sudo cipi serverless failback` first.
- The first apply in primary mode stops at the certificate's DNS records, as `enable` does. The next apply, once AWS has issued it, creates CloudFront. The [cutover](https://cipi.sh/docs/serverless#cutover) stays a command: the DNS is yours.
- `queues` and `previews` under `serverless:` are refused for now.
- `php artisan cipi:yml validate` (Cipi Agent) doesn't know the `serverless` key yet: check it with `sudo cipi yml plan` on the server.

Each deploy puts the release on Lambda too, whether or not the file changed: see [deploys and rollbacks](https://cipi.sh/docs/serverless#deploys).

## Auto-apply

Nothing on the server changes from the file until you run `sudo cipi yml auto myapp on`. Then every successful deploy (CLI, panel, API or webhook) reconciles. A release without the file is a no-op; an invalid or blocked file is reported (`yml_fail`) and **never partially applied**, and the deploy itself still succeeds.

## Why it is safe to accept over Git

Anyone who can push controls the file, so it is fail-closed:

| Guard | Effect |
| --- | --- |
| Configure only | It can never create, rename or delete an app |
| Namespaced | Databases and backup profiles must belong to the app |
| Own domains only | The health check can't aim the server at internal addresses |
| No shell | Only allowlisted runners; unknown keys are errors |
| Small YAML subset | Anchors, aliases, tags, merges and block scalars are refused |
| Strict proxies | Cipi's own ports, link-local and cloud-metadata addresses are refused |
| Server-only settings | Disk limit and which environment file is read can't be changed from the file |

> [!WARNING]
> With auto-apply on, push access to the repository means control over this app's configuration. Treat write access accordingly.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
