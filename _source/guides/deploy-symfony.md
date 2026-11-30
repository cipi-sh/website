---
title: Deploy a Symfony app on an Ubuntu VPS with Cipi
description: Host Symfony as a custom app with the public/ document root, Composer and cache warm-up after each deploy, a database, Messenger workers via cron, HTTPS and backups.
category: php
order: 2
published: 2026-11-23
updated: 2026-11-30
howto: yes
keywords: deploy symfony vps, symfony nginx php-fpm ubuntu, symfony hosting self-hosted, symfony git deploy
related:
  - zero-downtime-php-deploys
  - php-ecommerce-vps
  - deploy-wordpress-custom-app
  - backup-vps-s3
docs:
  - custom-apps
  - databases
  - git
  - php
faq:
  - Are Symfony deploys zero-downtime? | Not the built-in one: Cipi's zero-downtime releases with Deployer are for Laravel apps, and a custom app pulls from Git into `~/htdocs`. For atomic releases like Laravel's, with a Deployer recipe of your own or from GitHub Actions and GitLab CI, follow [zero-downtime deploys for Symfony, WordPress and any PHP app](/guides/zero-downtime-php-deploys).
  - Messenger workers? | Run `messenger:consume` from the app user's crontab with a time limit, or as a Supervisor program you add as root.
  - Doctrine migrations? | Add `bin/console doctrine:migrations:migrate --no-interaction` to your deploy steps.
  - What if a step fails? | Read the troubleshooting table above first. Then check the matching [docs](/docs/) page, open a GitHub issue, or ask in the community. Most commands print the fix when they refuse something.
  - Do I need the web panel for this? | No. Every step works from the CLI. The optional [web panel](/web-panel) shows the same things in a browser.
  - Can I run these commands from my laptop? | Many of them, through [cipi-cli](/docs/cli-client) and the [API](/api), with a scoped token. Otherwise `ssh cipi@your-server` and use `sudo cipi …`.
  - Will this affect other apps on the server? | No, unless the step says it's server-wide (installing a PHP version, firewall, Cloudflare tunnel). Each app has its own user, PHP pool, database and Valkey.
---
Cipi is Laravel-first, but any PHP framework runs as a **custom app**: Nginx serves the document root you pick, PHP-FPM runs in the app's own pool, and Git deploys pull into `~/htdocs`. Here's a Symfony app end to end.

## 1. Create the app and the database

```bash
$ sudo cipi app create --custom --user=billing --domain=billing.example.com \
    --repository=git@github.com:acme/billing.git --branch=main --docroot=public --php=8.4 \
    --db=billing                                     # add --engine=pgsql for PostgreSQL
```

`--db=billing` makes the database, a user of the same name and its password with the app, shown once in the summary (save it). On an app that already exists: `sudo cipi db create --name=billing --app=billing`. Add the deploy key from the summary to the repository (read-only) — or let Cipi add it for you with a [provider token](/docs/git).

## 2. Configure the environment

As the app user, create `~/htdocs/.env.local` (never committed):

```bash
APP_ENV=prod
APP_SECRET=change-me
DATABASE_URL="mysql://billing:PASSWORD@127.0.0.1:3306/billing?serverVersion=mariadb-11.4.0"
```

## 3. Build after every deploy

Custom apps pull the code; `cipi.yml` runs the build steps from the live folder:

```yaml
# cipi.yml
version: 1
deploy:
  post:
    - composer install --no-dev --optimize-autoloader --no-interaction
    - php bin/console doctrine:migrations:migrate --no-interaction
    - php bin/console cache:clear
  post_on_failure: abort
```

```bash
$ sudo cipi deploy billing
```

> [!note] Custom apps deploy in place (a pull into `htdocs`), not as atomic releases like Laravel apps: Deployer's releases are built in for Laravel only. Keep migrations backward compatible and deploy at quiet times — or give the app releases of its own, with rollback: [zero-downtime deploys for Symfony, WordPress and any PHP app](/guides/zero-downtime-php-deploys).

## 4. Messenger and scheduled tasks

As the app user (`crontab -e`):

```text
* * * * * php ~/htdocs/bin/console messenger:consume async --time-limit=55 --quiet
```

Each run consumes for 55 seconds and exits, so a deploy never leaves an old worker running for long.

## 5. HTTPS, backups, alerts

```bash
$ sudo cipi ssl install billing
$ sudo cipi backup profile add billing-nightly --scope=all --cron='0 2 * * *' --keep-days=14 --dest=s3 --encrypt
$ sudo cipi health set billing --url=https://billing.example.com/ --expect=200
```

Everything else (firewall, PHP patches, monitoring) is server-wide and already on.

## Troubleshooting {#troubleshooting}

| Problem | Fix |
| --- | --- |
| 500 with no details | Check `var/log/prod.log`; `APP_ENV=prod` hides errors on screen |
| Database connection refused | Wrong `DATABASE_URL`; MariaDB on 3306 or PostgreSQL on 5432, both localhost |
| Cache permission errors | `var/` must belong to the app user: `sudo cipi app fix-permissions billing` |
