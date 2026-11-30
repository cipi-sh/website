# Deploy a Symfony app on an Ubuntu VPS with Cipi

> Host Symfony as a custom app with the public/ document root, Composer and cache warm-up after each deploy, a database, Messenger workers via cron, HTTPS and backups.

URL: https://cipi.sh/guides/deploy-symfony · Last updated: 2026-11-30 · By Andrea Pollastri · 2 min read · Category: PHP, WordPress & e-commerce

Cipi is Laravel-first, but any PHP framework runs as a **custom app**: Nginx serves the document root you pick, PHP-FPM runs in the app's own pool, and Git deploys pull into `~/htdocs`. Here's a Symfony app end to end.

## 1. Create the app and the database

```bash
$ sudo cipi app create --custom --user=billing --domain=billing.example.com \
    --repository=git@github.com:acme/billing.git --branch=main --docroot=public --php=8.4 \
    --db=billing                                     # add --engine=pgsql for PostgreSQL
```

`--db=billing` makes the database, a user of the same name and its password with the app, shown once in the summary (save it). On an app that already exists: `sudo cipi db create --name=billing --app=billing`. Add the deploy key from the summary to the repository (read-only) — or let Cipi add it for you with a [provider token](https://cipi.sh/docs/git).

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

> [!NOTE]
> Custom apps deploy in place (a pull into `htdocs`), not as atomic releases like Laravel apps: Deployer's releases are built in for Laravel only. Keep migrations backward compatible and deploy at quiet times — or give the app releases of its own, with rollback: [zero-downtime deploys for Symfony, WordPress and any PHP app](https://cipi.sh/guides/zero-downtime-php-deploys).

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

## Troubleshooting

| Problem | Fix |
| --- | --- |
| 500 with no details | Check `var/log/prod.log`; `APP_ENV=prod` hides errors on screen |
| Database connection refused | Wrong `DATABASE_URL`; MariaDB on 3306 or PostgreSQL on 5432, both localhost |
| Cache permission errors | `var/` must belong to the app user: `sudo cipi app fix-permissions billing` |

## Reference docs

- [Custom PHP & static sites](https://cipi.sh/docs/custom-apps)
- [Databases](https://cipi.sh/docs/databases)
- [Git providers & deploy keys](https://cipi.sh/docs/git)
- [PHP versions & php.ini](https://cipi.sh/docs/php)

## Questions

### Are Symfony deploys zero-downtime?

Not the built-in one: Cipi's zero-downtime releases with Deployer are for Laravel apps, and a custom app pulls from Git into `~/htdocs`. For atomic releases like Laravel's, with a Deployer recipe of your own or from GitHub Actions and GitLab CI, follow [zero-downtime deploys for Symfony, WordPress and any PHP app](https://cipi.sh/guides/zero-downtime-php-deploys).

### Messenger workers?

Run `messenger:consume` from the app user's crontab with a time limit, or as a Supervisor program you add as root.

### Doctrine migrations?

Add `bin/console doctrine:migrations:migrate --no-interaction` to your deploy steps.

### What if a step fails?

Read the troubleshooting table above first. Then check the matching [docs](https://cipi.sh/docs/) page, open a GitHub issue, or ask in the community. Most commands print the fix when they refuse something.

### Do I need the web panel for this?

No. Every step works from the CLI. The optional [web panel](https://cipi.sh/web-panel) shows the same things in a browser.

### Can I run these commands from my laptop?

Many of them, through [cipi-cli](https://cipi.sh/docs/cli-client) and the [API](https://cipi.sh/api), with a scoped token. Otherwise `ssh cipi@your-server` and use `sudo cipi …`.

### Will this affect other apps on the server?

No, unless the step says it's server-wide (installing a PHP version, firewall, Cloudflare tunnel). Each app has its own user, PHP pool, database and Valkey.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
