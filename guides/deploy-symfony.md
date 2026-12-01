# Deploy a Symfony app on an Ubuntu VPS with Cipi

> Deploy Symfony from Git with zero downtime — releases, Composer, AssetMapper, a warm cache, Doctrine migrations, a shared .env.local, HTTPS, Messenger workers and backups.

URL: https://cipi.sh/guides/deploy-symfony · Last updated: 2026-12-01 · By Andrea Pollastri · 3 min read · Category: PHP, WordPress & e-commerce

Symfony has an app type of its own in Cipi. One flag gives it what a Laravel app has: releases from Git, a switch with no downtime, rollback — and the steps a Symfony deploy needs, in the right order. Here is an app end to end.

## 1. Create the app and its database

```bash
$ sudo cipi app create --symfony --user=billing --domain=billing.example.com \
    --repository=git@github.com:acme/billing.git --branch=main --php=8.4 \
    --db                                             # add --engine=pgsql for PostgreSQL
```

What the command prints, here for an app named `api` on PostgreSQL:

A Symfony app with PostgreSQL:

```console
$ sudo cipi app create --symfony --user=api --domain=api.example.com --repository=git@github.com:acme/api.git --db --engine=pgsql
→ Creating 'api' (symfony)...
✓ User   ✓ Directories   ✓ Deploy key
✓ Database api (PostgreSQL)
✓ shared/: .env (the release's .env.local), var/log,var/sessions
✓ PHP-FPM 8.5 (+ Git webhook)   ✓ Nginx → api.example.com
✓ Deploy trigger   ✓ Deployer   ✓ Permissions

  Runtime:    Symfony — PHP-FPM, zero-downtime releases
  Docroot:    /home/api/current/public
  Shared      ~/shared/.env — each release's .env.local; ~/shared/var/log, ~/shared/var/sessions
  Next: cipi deploy api   then cipi ssl install api
```

`--db` makes a database named like the app, a user of the same name and a password, and writes `DATABASE_URL` for you. The summary is shown once: save the SSH password and the database password. Add the deploy key from the summary to the repository, read-only — or let Cipi add it with a [provider token](https://cipi.sh/docs/git).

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
DATABASE_URL="mysql://billing:…@127.0.0.1:3306/billing?charset=utf8mb4"
```

Add your own keys here: `MAILER_DSN`, `MESSENGER_TRANSPORT_DSN`, API tokens. The `.env` committed in the repository keeps its defaults; what is here wins.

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

An app with Webpack Encore or Vite needs a build command:

```bash
$ sudo cipi app deploy-config billing --node-build='npm ci && npm run build'
```

And if migrations are run by hand in your team:

```bash
$ sudo cipi app deploy-config billing --no-migrate
```

> [!TIP]
> Migrations run while the previous release is still serving. Add columns in one release and remove them in a later one, so both versions of the code work on the schema in between.

## 4. HTTPS

Point the domain's `A` record at the server, then:

```bash
$ sudo cipi ssl install billing
```

## 5. Push to deploy

The summary of step 1 shows a webhook URL and its secret. Add them to the repository (GitHub: *Settings → Webhooks*, content type JSON) and every push to the branch deploys. With a provider token saved, Cipi registered the webhook already. Nothing is installed in the Symfony project.

## 6. Messenger and scheduled commands

As the app user (`sudo su - billing`, then `crontab -e`):

```text
* * * * * php /home/billing/current/bin/console messenger:consume async --time-limit=55 --quiet
0 3 * * * php /home/billing/current/bin/console app:nightly-report
```

Each `messenger:consume` runs for 55 seconds and exits, so a deploy never leaves a worker on old code for long. `current` always points at the live release.

## 7. Roll back, logs, backups

```bash
$ sudo cipi deploy billing --rollback            # the previous release, in one step
$ sudo cipi app logs billing --type=laravel      # var/log, the app's own log
$ sudo cipi backup profile add billing-nightly --scope=all --cron='0 2 * * *' --keep-days=14 --dest=s3 --encrypt
$ sudo cipi health set billing --url=https://billing.example.com/ --expect=200
```

As the app user, `console` is `php ~/current/bin/console`:

```bash
$ console doctrine:migrations:status
$ console debug:router
```

## Troubleshooting

| Problem | Fix |
| --- | --- |
| The deploy stops at *bin/console not found* | The repository's root is not a Symfony project. Move the app to the root, or deploy the sub-folder from its own repository |
| `An exception occurred in the driver` | `DATABASE_URL` is missing or wrong. An app created without `--db` has none: `sudo cipi db create --name=billing --app=billing`, then add the URL with `sudo cipi app env billing` |
| Composer runs out of memory | Raise the CLI memory limit for the app's PHP ([php.ini per version](https://cipi.sh/docs/php)), or commit `composer.lock` so nothing has to be resolved |
| The build times out | `sudo cipi app deploy-config billing --build-timeout=2700` ([time limits](https://cipi.sh/docs/deploying#time-limits)) |
| A 500 after the switch | `sudo cipi app logs billing --type=laravel`, then `sudo cipi deploy billing --rollback` while you look |
| Sessions lost at every deploy | Keep them in `var/sessions` (shared between releases), the database or Valkey — not in `var/cache` |

The reference page, with every option: [Symfony apps](https://cipi.sh/docs/symfony-apps).

## Reference docs

- [Symfony apps](https://cipi.sh/docs/symfony-apps)
- [Create an app](https://cipi.sh/docs/create-app)
- [Deploy & roll back](https://cipi.sh/docs/deploying)
- [Databases](https://cipi.sh/docs/databases)

## Questions

### Are Symfony deploys zero-downtime?

Yes, with the Symfony app type (`--symfony`). Each deploy builds a new release beside the live one — Composer, assets, cache, migrations — and switches in one step. `sudo cipi deploy billing --rollback` goes back one release.

### Do I need a Deployer recipe?

No: the type has its own. Keep yours only if it does something the built-in one does not, on a [custom app](https://cipi.sh/docs/custom-apps#deploys).

### Where is my .env.local?

It is `~/shared/.env`, linked into every release as `.env.local`. Edit it with `sudo cipi app env billing`.

### Messenger workers?

Run `messenger:consume` from the app user's crontab with a time limit, or as a Supervisor program you add as root. Stop them after a deploy with `messenger:stop-workers`.

### Can I deploy over SFTP, without Git?

Not with this type: each deploy is a release of the repository. Without Git, create a custom app and upload to `~/htdocs`.

### What if a step fails?

The deploy stops and the live release keeps serving. Read the troubleshooting table first, then `sudo cipi deploy billing --log`.

### Will this affect other apps on the server?

No. Each app has its own user, PHP pool and database.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
