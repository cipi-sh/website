# Manage apps

> After creating an app: list and inspect it, change domain or PHP version, convert, clone, set a default app and delete, with zero downtime where possible.

URL: https://cipi.sh/docs/manage-apps · Last updated: 2026-12-31 · Section: Apps

Everything you do to an app after creating it: inspect, change, convert, clone, delete. Every change is applied in place, with zero downtime where the runtime allows it.

## Inspect

| Command | Shows |
| --- | --- |
| `sudo cipi app list` | Every app: domain, PHP, status (`suspended` when offline) |
| `sudo cipi app show myapp` | Domain, PHP or Node mode, environment, workers, deploy key, webhook, redirects, proxies, shared directories |
| `sudo cipi app deploy-key myapp` | The key the repository is read with, its fingerprint, whether it's on the repository; `--regenerate` for a new one ([The deploy key](https://cipi.sh/docs/git#deploy-key)) |
| `sudo cipi app status myapp` | How it is doing inside: the scheduler's last run, its processes, the size of its databases and Valkey, what is wrong in its `.env` ([App status](https://cipi.sh/docs/health-checks#app-status)) |

## Change

`sudo cipi app edit` flags can be combined in one call.

| Command | What happens |
| --- | --- |
| `sudo cipi app edit myapp --php=8.6` | Moves pool, vhost, workers, cron, deploy recipe and `.env` to the new PHP. No downtime |
| `sudo cipi app edit myapp --domain=new.example.com` | New primary domain; the old one becomes an alias; vhost, `APP_URL`, webhook and certificate follow |
| `sudo cipi app edit myapp --branch=develop` | Deploy another branch (also updates `CIPI_DEPLOY_BRANCH`) |
| `sudo cipi app edit myapp --env=staging` | New environment label: `APP_ENV`, `CIPI_ENV`, and reads `cipi-staging.yml` |
| `sudo cipi app edit myapp --repository=git@…` | Attach or change the repository (e.g. turn an SFTP site into a Git one) |
| `sudo cipi app edit myapp --node-build='npm ci && npm run build'` | Front-end build in every deploy, with [30 minutes](https://cipi.sh/docs/deploying#time-limits) to finish; `--no-node-build` removes it |
| `sudo cipi app edit myapp --node-version=24` | Pin Node for this app's builds; `default` follows the server |
| `sudo cipi app edit myapp --predeploy-snapshot` | Dump the database before every deploy ([Safe deploy](https://cipi.sh/docs/safe-deploy)) |
| `sudo cipi app edit myapp --shared-dirs=public/uploads` | Folders kept between releases beyond what the type shares; `none` for only those ([Shared directories](https://cipi.sh/docs/shared-directories)) |
| `sudo cipi app edit myapp --switch=recreate` | Node SSR, Laravel Rust, Laravel Go: the serving release stops before the new one starts ([Stop, then start](https://cipi.sh/docs/node-apps#recreate)) |
| `sudo cipi app convert myapp --to=octane\|fpm` | Switch runtime ([Laravel Octane](https://cipi.sh/docs/octane)) |
| `sudo cipi app jit myapp on\|off` | PHP JIT for this app ([PHP JIT](https://cipi.sh/docs/php-jit)) |

On an Octane app, changing PHP moves CLI, cron and workers at once; web workers follow when you pin a matching [FrankenPHP build](https://cipi.sh/docs/octane#cli-frankenphp).

## Credentials

| Command | Effect |
| --- | --- |
| `sudo cipi app reset-password myapp` | New SSH/SFTP password for the app user, shown once |
| `sudo cipi app reset-db-password myapp` | New database password, written to `.env` in the same step. Not for a database [elsewhere](https://cipi.sh/docs/create-app#database-elsewhere): change it there, then in the `.env` |
| `sudo cipi app webhook recreate myapp --rotate-secret` | Recreate the Git webhook with a new secret |

## Delete

```bash
$ sudo cipi app delete myapp       # asks for confirmation
$ sudo cipi app delete myapp --force  # for scripts
```

Removes the user, files, database, vhost, PHP pool, workers, search keys and every rule Cipi created for the app. Back up first if you might need the data.

## A default app: `sudo cipi use`

Working on one app for a while? Set it once and leave the name out.

```bash
$ sudo cipi use shop
$ sudo cipi deploy  # → shop (default app — sudo cipi use)
$ sudo cipi app logs --type=php
$ sudo cipi use --clear
```

It is stored on the server; `CIPI_APP=shop` sets it for one shell only. For safety, destructive commands (`app delete`, password resets, `convert`, `clone`, `db …`) always require the name, and commands that mean "all apps" without a name keep that meaning.

## Clone an app

A staging or demo copy of an app, with its own domain, user and data.

```bash
$ sudo cipi app clone myapp --domain=staging.myapp.com --name=myappstg \
    --branch=develop --env=staging
```

| Flag | Meaning |
| --- | --- |
| `--domain` | Required. The clone's domain |
| `--name` | Linux user for the clone (from the domain when omitted) |
| `--branch` / `--env` | Deploy branch (Laravel apps) and environment (default: the source's) |
| `--with-db` / `--no-db` | A copy of the data (default), or empty databases |

**A Laravel app** gets its own database with a copy of the data, the source's `.env` without its keys, Octane, Reverb, search and the [shared directories](https://cipi.sh/docs/shared-directories). Deploy it when ready: `sudo cipi deploy myappstg`. An app on SQLite has a clone on SQLite, with a copy of the file. An app on [a database elsewhere](https://cipi.sh/docs/create-app#database-elsewhere) never shares it with its clone: the clone gets a new one on this server, or SQLite where there is no database server, and `--db-host=` gives it one elsewhere.

**A custom app** gets a copy of its `htdocs` and, for each of its databases, one of its own:

```bash
$ sudo cipi app clone blog --domain=demo.blog.com --name=blogdemo
```

- The clone's database user signs in with **the source's password**, so the copied configuration keeps working.
- The lines of the copied files that name the database and its user — `wp-config.php`'s `DB_NAME` and `DB_USER`, an `.env`'s `DB_DATABASE`, a DSN — are **pointed at the clone's**: the copy never writes into the source's data. What still names the source's database is listed at the end, to check by hand.
- A WordPress copy answers on its new domain once [WP-CLI](https://cipi.sh/docs/packages#dev-tools) is on the server (`wp search-replace` runs for you); without it, the command to run is shown.

Node, Laravel Rust, Laravel Go, WordPress and Symfony apps are releases of a repository: their copy is the [preview of a branch](https://cipi.sh/docs/preview-environments) (`sudo cipi preview create myapp feature-x --db=copy`).

> [!IMPORTANT]
> A clone never talks to production by accident: it gets its own Reverb credentials, its own search key and prefix (production search keys are not copied), its own database user, and no webhook or Git IDs from the source.

## Repair permissions

```bash
$ sudo cipi app fix-permissions myapp  # one app
$ sudo cipi app fix-permissions    # every app
```

Restores the layout Cipi created, after an archive unpacked as root or a careless `chmod`:

| Path | Mode | Why |
| --- | --- | --- |
| Home | `750` | Nginx (in the app group) can read; other apps cannot |
| `.ssh` | `700` | SSH refuses a deploy key with looser permissions |
| `shared/.env` | `640` | Secrets readable by the app only |
| `logs/` | `2775` setgid | Nginx writes logs as `www-data` |
| `storage/` | `775` | Laravel writes cache and uploads |

Also available as a button in the [web panel](https://cipi.sh/docs/gui-overview).

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
