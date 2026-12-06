# Deploy a Symfony app on an Ubuntu VPS with Cipi

> Deploy Symfony from Git with zero downtime — releases, Composer, AssetMapper, a warm cache, Doctrine migrations, a ready .env.local with its database and Valkey, push-to-deploy, Messenger workers, the console and logs from one command, and a live preview of any branch.

URL: https://cipi.sh/guides/deploy-symfony · Last updated: 2026-12-03 · By Andrea Pollastri · 8 min read · Category: PHP, WordPress & e-commerce

Symfony has an app type of its own in Cipi. One flag gives it what a Laravel app has: releases from Git, a switch with no downtime, rollback, a deploy on every push, a live preview of any branch — and the steps a Symfony deploy needs, in the right order. Here is an app end to end, the invoicing app `billing`.

1. **Create** — app, database, Valkey, .env.local
2. **Deploy** — Composer, assets, cache, migrations
3. **Push** — deploys by itself
4. **Workers** — Messenger, Scheduler
5. **Console** — and logs, one command
6. **Preview** — any branch, live

## Before you start

| You need | Why |
| --- | --- |
| A server with Cipi ([install](https://cipi.sh/docs/installation)) | Ubuntu 24.04 or 26.04. 2 GB of RAM is comfortable with Composer and a front-end build |
| The PHP your app needs | `sudo cipi php install 8.4`, if it is not the server's default |
| A domain for the app | An `A` record to the server, for HTTPS in [step 4](https://cipi.sh/guides/deploy-symfony#https) |
| The repository on GitHub, GitLab, Bitbucket, Gitea or Azure DevOps | Every deploy is a release of it |
| *Recommended:* a Git provider token on the server | Cipi adds the deploy key and the webhook itself: `sudo cipi git github-token …` ([Git providers](https://cipi.sh/docs/git)) |
| *Recommended:* [the server's own domain](https://cipi.sh/docs/server-domain) | One wildcard record: a webhook address for every app, and [previews](https://cipi.sh/guides/deploy-symfony#preview) |

## 1. Create the app and its database

```bash
$ sudo cipi app create --symfony --user=billing --domain=billing.example.com \
    --repository=git@github.com:acme/billing.git --php=8.4 --worker --scheduler
```

What the command prints, here for an app named `api` on PostgreSQL:

A Symfony app with PostgreSQL:

```console
$ sudo cipi app create --symfony --user=api --domain=api.example.com --repository=git@github.com:acme/api.git --engine=pgsql
→ Creating 'api' (symfony)...
✓ User   ✓ Directories   ✓ Deploy key
✓ Database api (PostgreSQL)
✓ shared/: .env (the release's .env.local) with DATABASE_URL, Valkey, var/log,var/sessions
✓ PHP-FPM 8.6 (+ Git webhook)   ✓ Nginx → api.example.com
✓ Deploy trigger   ✓ Deployer   ✓ Permissions

  Runtime:    Symfony — PHP-FPM, zero-downtime releases
  Docroot:    /home/api/current/public
  Shared      ~/shared/.env — each release's .env.local; ~/shared/var/log, ~/shared/var/sessions
  Next: cipi deploy api   then cipi ssl install api
```

| Flag | What it does | Default |
| --- | --- | --- |
| `--engine=pgsql` | PostgreSQL instead of MySQL/MariaDB | the server's default |
| `--db=NAME`, `--no-db` | Another name for the database, or none | named like the app |
| `--valkey=shared` | The server's shared Valkey instead of one of the app's own | its own |
| `--worker[=async,high]` | [Messenger workers](https://cipi.sh/guides/deploy-symfony#workers), made with the app | none |
| `--scheduler[=NAME]` | A worker for the Scheduler component | none |
| `--node-build='npm ci && npm run build'` | Webpack Encore or Vite, in every deploy | none |
| `--branch=` | The branch to deploy. Left out, `main` when the repository has one, else its default | |
| `--public` | A [public repository that is not yours](https://cipi.sh/docs/auto-deploy#public): no key, no webhook | |

In the [web panel](https://cipi.sh/docs/gui-overview): **Apps → New app → Symfony** — the same options, Messenger and the Scheduler as two checkboxes.

![The panel's Create app dialog with Symfony chosen: app name billing, domain billing.example.com, the Git repository, the branch left to the repository, PHP, the database engine, a Messenger worker and the Scheduler ticked, and an optional build command](https://cipi.sh/img/gui/create-app-symfony.webp)

*The create form, Symfony chosen: a database, a Valkey of the app's own, and Messenger and the Scheduler made with the app.*

The app comes with a database named like it, a user of the same name and a password, a Valkey instance of its own, and `DATABASE_URL` and `REDIS_URL` written for you. The summary is shown once: save the SSH password and the database password. With a provider token, the deploy key and the webhook are on the repository already; without one, add the deploy key (`sudo cipi deploy billing --key`) as a **read-only** key.

A repository is required: every deploy is a release of it.

## 2. Check the environment

```bash
$ sudo cipi app env billing
```

The file is `~/shared/.env`, and every release sees it as `.env.local`. It already has what production needs:

```bash
APP_ENV=prod
APP_DEBUG=0
APP_SECRET=…                 # generated
DEFAULT_URI=https://billing.example.com

DATABASE_URL="mysql://billing:…@127.0.0.1:3306/billing?serverVersion=11.4.5-MariaDB&charset=utf8mb4"
MESSENGER_TRANSPORT_DSN=doctrine://default      # messages wait in that database

REDIS_HOST=127.0.0.1                            # a Valkey instance of this app alone
REDIS_PASSWORD=…
REDIS_PORT=6401
REDIS_URL=redis://${REDIS_PASSWORD}@${REDIS_HOST}:${REDIS_PORT}

MAILER_DSN=null://null                          # nothing is sent until you set a transport
```

| To use it | In your app |
| --- | --- |
| The database | Nothing: `doctrine.yaml` reads `DATABASE_URL` |
| Valkey for the cache, sessions or locks | `%env(REDIS_URL)%` where the adapter is configured |
| Real mail | `sudo cipi app env billing --set=MAILER_DSN=…` with your provider's DSN |
| Another Messenger transport (AMQP, Redis) | Replace `MESSENGER_TRANSPORT_DSN` |

Add your own keys too: API tokens, feature flags. The `.env` committed in the repository keeps its defaults; what is here wins. `DEFAULT_URI` follows `sudo cipi app edit billing --domain=…`.

> [!WARNING]
> Remove `.env.local.php` from Git if it is there. Symfony reads it instead of `.env` and `.env.local`, so the server's values would never be used. The deploy warns when it finds one.

## 3. Deploy

```bash
$ sudo cipi deploy billing
```

1. **Clone** — a new release
   The branch's commit, in a folder beside the live one.
2. **Composer** — --no-dev
   With the production `.env.local` already linked, so Symfony's scripts run in `prod`.
3. **Assets** — optional
   Your build command, then AssetMapper (`importmap:install`, `asset-map:compile`) when it is installed.
4. **Cache** — cache:clear
   Built for the new release while the old one keeps serving.
5. **Migrations** — Doctrine
   `doctrine:migrations:migrate`, when the bundle is installed.
6. **Switch** — current
   One step. A failed deploy never gets here.

An app with Webpack Encore or Vite needs a build command, and a team that runs migrations by hand turns them off:

```bash
$ sudo cipi app deploy-config billing --node-build='npm ci && npm run build'
$ sudo cipi app deploy-config billing --no-migrate
```

> [!TIP]
> Migrations run while the previous release is still serving. Add columns in one release and remove them in a later one, so both versions of the code work on the schema in between — and try them on a [preview](https://cipi.sh/guides/deploy-symfony#preview) first.

## 4. HTTPS

Point the domain's `A` record at the server, then:

```bash
$ sudo cipi ssl install billing
```

## 5. Push to deploy

Every push to the app's branch deploys. Nothing is installed in the Symfony project: Cipi answers the webhook itself, checks the provider's signature and queues the deploy, so a slow build never times out a webhook.

| Server | The webhook of the app |
| --- | --- |
| With [its own domain](https://cipi.sh/docs/server-domain) | `https://webhooks.example.com/billing` |
| Without | `https://billing.example.com/cipi/webhook`, once the app has HTTPS |

```bash
$ sudo cipi app webhook show billing         # the URL, the secret, whether a push deploys
$ sudo cipi app webhook auto billing off     # pushes ignored: deploy from CI or by hand
$ sudo cipi app webhook rotate billing       # a new secret, sent to the provider when Cipi can
```

Deploys gated on tests? Turn automatic deploys off and let the pipeline call `sudo cipi deploy billing` over SSH or the [API](https://cipi.sh/docs/api) when the tests pass ([CI/CD](https://cipi.sh/guides/laravel-ci-cd-git-workflow) — the recipe is the same for Symfony).

## 6. Messenger and the Scheduler

Made with `--worker --scheduler` in step 1, or added later:

```bash
$ sudo cipi worker add billing --queue=async
$ sudo cipi worker add billing --queue=scheduler_default
$ sudo cipi worker list billing
```

Each runs `messenger:consume <transport>` of the live release under Supervisor, and writes to `~/logs/worker-<transport>.log`. After every deploy — and a rollback — each worker finishes the message in hand and starts again on the new release, so none stays on old code. `--processes=`, `--timeout=` (Messenger's `--time-limit`) and `--memory=` tune them.

A plain cron job still goes in the app's crontab (`sudo su - billing`, then `crontab -e`):

```text
0 3 * * * php /home/billing/current/bin/console app:nightly-report
```

## 7. The console and the logs

Run the console **through Cipi**: as the app's user, in the live release, on the app's own PHP — no shell, no `sudo su`:

```bash
$ sudo cipi app run billing php bin/console doctrine:migrations:status
$ sudo cipi app run billing php bin/console messenger:failed:show
$ sudo cipi app run --commands billing        # the commands worth running in a Symfony app
$ sudo cipi app logs billing --type=symfony   # var/log, the app's own log
```

The console and the log of a Symfony app:

```console
$ sudo cipi app run billing php bin/console doctrine:migrations:status
 Versions          Current     DoctrineMigrations\Version20261201093015
                   Latest      DoctrineMigrations\Version20261201093015
                   Executed    41
                   New         0
$ sudo cipi app logs billing --type=symfony
[2026-12-03T09:20:11.402+00:00] messenger.INFO: Message App\Message\SendInvoice handled by App\MessageHandler\SendInvoiceHandler
```

> [!NOTE]
> Symfony's production log goes to `stderr` unless Monolog is told otherwise, so `var/log` can stay empty. Point Monolog's main handler at a file (`%kernel.logs_dir%/%kernel.environment%.log`) to read it here; until then those lines are under `--type=php`.

Interactive commands stay in the app's shell, where `console` is `php ~/current/bin/console`. In the panel, **Commands** has the usual console commands one click away and **Logs** has Symfony's `var/log` as a tab of its own.

![The Commands section of a Symfony app in the panel: one-click console commands such as php bin/console about, cache:clear, doctrine:migrations:status, messenger:stats and debug:router, and a command line run in the release being served](https://cipi.sh/img/gui/app-commands-symfony.webp)

*A Symfony app's **Commands**: the console, run as the app's user in the release being served.*

## 8. Try a branch on a live copy

A migration, a Symfony upgrade, a new bundle: push it to a branch and give the branch an address of its own. It needs [the server's own domain](https://cipi.sh/docs/server-domain).

```bash
$ sudo cipi preview create billing upgrade-symfony-8 --db=copy
```

The preview is a Symfony app made like `billing` — same PHP, same build — with its own database (here a copy of the live one, so the migration runs on real data), its own `APP_SECRET` and `DEFAULT_URI`, and its own certificate. A push to the branch deploys it; deleting the branch removes it.

| Good to know | |
| --- | --- |
| Messenger | Messages wait in the preview's own database. No worker is made for it: `sudo cipi worker add <preview> --queue=async` if reviewers need them handled |
| Mail and third parties | The `.env` is copied with your API keys and `MAILER_DSN`: create with `--no-deploy`, change them with `sudo cipi app env <preview>`, then `sudo cipi deploy <preview>` |
| Its name | Shown by the command and by `sudo cipi preview list billing`; every `sudo cipi` command works on it |

The whole picture — the panel, the API, opening one per pull request from CI: [preview branches](https://cipi.sh/guides/preview-branches).

## 9. Roll back, backups, health

```bash
$ sudo cipi deploy billing --rollback            # the previous release, in one step
$ sudo cipi backup profile add billing-nightly --scope=all --apps=billing --databases=billing \
    --cron='0 2 * * *' --keep-days=14 --dest=local,offsite --encrypt
$ sudo cipi health set billing --url=https://billing.example.com/ --expect=200
```

A rollback moves the code, not the schema: for deploys with migrations, turn on the snapshot before deploy — `sudo cipi app deploy-config billing --predeploy-snapshot`. Backups take `shared/` (the `.env`, logs, sessions) and the database; the code comes back from Git. `offsite` is a destination you added ([backups](https://cipi.sh/docs/backups)).

## Troubleshooting

| Problem | Fix |
| --- | --- |
| The deploy stops at *bin/console not found* | The repository's root is not a Symfony project. Move the app to the root, or deploy the sub-folder from its own repository |
| *The repository has no branch 'main'* | It has another default: `sudo cipi app edit billing --branch=master`, then deploy |
| `An exception occurred in the driver` | `DATABASE_URL` is missing or wrong. An app created with `--no-db` has none: `sudo cipi db create --name=billing --app=billing`, then add the URL with `sudo cipi app env billing` |
| *No transport supports the given Messenger DSN* | `symfony/doctrine-messenger` is not installed: add it, or set the DSN of your own transport in `sudo cipi app env billing` |
| A worker shows `FATAL` | `~/logs/worker-<transport>.log` has the error: usually a transport that doesn't exist, or Messenger missing from the release |
| Composer runs out of memory | Raise the CLI memory limit for the app's PHP ([php.ini per version](https://cipi.sh/docs/php)), or commit `composer.lock` so nothing has to be resolved |
| The build times out | `sudo cipi app deploy-config billing --build-timeout=2700` ([time limits](https://cipi.sh/docs/deploying#time-limits)) |
| A push does not deploy | `sudo cipi app webhook show billing` says what the provider must call and what is missing |
| A 500 after the switch | `sudo cipi app logs billing --type=symfony`, then `sudo cipi deploy billing --rollback` while you look |
| A value changed in the `.env` has no effect | It was resolved when the container was compiled: `sudo cipi app run billing php bin/console cache:clear`, or deploy again |
| Sessions lost at every deploy | Keep them in `var/sessions` (shared between releases), the database or Valkey — not in `var/cache` |

The reference page, with every option: [Symfony apps](https://cipi.sh/docs/symfony-apps).

## Reference docs

- [Symfony apps](https://cipi.sh/docs/symfony-apps)
- [Create an app](https://cipi.sh/docs/create-app)
- [Auto-deploy on push](https://cipi.sh/docs/auto-deploy)
- [Preview environments](https://cipi.sh/docs/preview-environments)
- [Queues & Horizon](https://cipi.sh/docs/workers)
- [Databases](https://cipi.sh/docs/databases)

## Questions

### Are Symfony deploys zero-downtime?

Yes, with the Symfony app type (`--symfony`). Each deploy builds a new release beside the live one — Composer, assets, cache, migrations — and switches in one step. `sudo cipi deploy billing --rollback` goes back one release.

### Do I need a Deployer recipe?

No: the type has its own. Keep yours only if it does something the built-in one does not, on a [custom app](https://cipi.sh/guides/zero-downtime-php-deploys).

### Where is my .env.local?

It is `~/shared/.env`, linked into every release as `.env.local`. Edit it with `sudo cipi app env billing` or in the panel's Environment section.

### Do I need to install anything in the project to deploy on push?

No. Cipi answers the Git webhook itself — on `https://webhooks.example.com/billing` when the server has [its own domain](https://cipi.sh/docs/server-domain), on the app's domain otherwise.

### Messenger workers?

`sudo cipi worker add billing --queue=async` runs `messenger:consume async` under Supervisor. Every deploy lets each worker finish its message and starts it again on the new release. The Scheduler is one more worker, on `scheduler_default`.

### How do I run the console without SSH?

`sudo cipi app run billing php bin/console <command>`: as the app's user, in the live release, on the app's own PHP. The panel's Commands section does the same, with the usual commands one click away.

### Can I try a migration before production?

Yes: push it to a branch and `sudo cipi preview create billing that-branch --db=copy`. The migration runs on a copy of the database, on an address of its own.

### Can I deploy over SFTP, without Git?

Not with this type: each deploy is a release of the repository. Without Git, create a custom app and upload to `~/htdocs`.

### Will this affect other apps on the server?

No. Each app has its own user, PHP pool, database and Valkey.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
