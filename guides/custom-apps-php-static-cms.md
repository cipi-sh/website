# Host plain PHP, static sites and other CMSs as custom apps

> Run a legacy PHP site, a static site built by Hugo, Astro or Eleventy, or a CMS such as Joomla, Drupal, Grav or Kirby on the same server as your Laravel apps — from Git or SFTP, with its own user, database, HTTPS, page cache and backups.

URL: https://cipi.sh/guides/custom-apps-php-static-cms · Last updated: 2026-12-28 · By Andrea Pollastri · 3 min read · Category: PHP, WordPress & e-commerce

Not everything on a server is Laravel. The marketing site from 2014, the client's Joomla, a static site built by Astro, a PHP script that just works: Cipi hosts them as **custom apps** — each with its own Linux user, PHP-FPM pool, Nginx vhost, certificate and (if wanted) database, isolated from your Laravel apps on the same machine.

> [!NOTE]
> WordPress and Symfony projects kept in Git have app types of their own, with zero-downtime releases: [WordPress from Git](https://cipi.sh/guides/wordpress-git-zero-downtime), [Symfony](https://cipi.sh/guides/deploy-symfony). A custom app is for everything else — and the one type that works with no repository at all, over SFTP.

## Key ideas, in plain words

| Term | Meaning |
| --- | --- |
| **Custom app** | A folder (`~/htdocs`) served by Nginx and PHP, with no Laravel pipeline |
| **Document root** | The folder the domain serves: `htdocs` itself, or `public`, `dist`, `web`… inside it |
| **SFTP-only** | No repository: you upload the files as the app's user |
| **Coming soon page** | What the domain shows until the first files arrive |

## 1. Pick the shape

| Site | Create it with |
| --- | --- |
| Plain PHP, uploaded | `--custom` |
| Plain PHP in Git | `--custom --repository=…` |
| A CMS with a database (Joomla, Drupal, PrestaShop) | `--custom --db=NAME` (plus `--docroot=web` for Drupal from Composer) |
| A flat-file CMS (Grav, Kirby) | `--custom` |
| A static site built in CI and committed | `--custom --repository=… --docroot=dist` |
| A static site to build on the server | A [Node app](https://cipi.sh/docs/node-apps) (static), not a custom one |

## 2. Create it

```bash
# A legacy PHP site, uploaded over SFTP, with a database
$ sudo cipi app create --custom --user=legacy --domain=old.example.com --db=legacy --php=8.3

# A static site from Git, serving dist/
$ sudo cipi app create --custom --user=docs --domain=docs.example.com \
    --repository=git@github.com:acme/docs.git --docroot=dist

# Drupal from Composer, PostgreSQL
$ sudo cipi app create --custom --user=portal --domain=portal.example.com \
    --repository=git@github.com:acme/portal.git --docroot=web --db=portal --engine=pgsql
```

The summary prints the app user's SSH/SFTP password and, with `--db`, the database password — once. The [web panel](https://cipi.sh/docs/gui-overview)'s *New app* → *Custom* does the same, with *New database* in the form.

Until files arrive, the domain shows a neutral **Coming soon** page with the site's own name — nothing loaded from elsewhere, nothing mentioning Cipi. It disappears by itself when an `index.php` or `index.html` is in the document root ([Coming soon](https://cipi.sh/docs/custom-apps#coming-soon)).

## 3. Put the files there

**SFTP** (FileZilla, Transmit, `scp`, `rsync`) as the app user, into `~/htdocs` — or the document root inside it:

```bash
$ rsync -avz ./site/ legacy@203.0.113.10:htdocs/
```

**Git**: the deploy key is in the summary (`sudo cipi deploy docs --key`); add it to the repository, then:

```bash
$ sudo cipi deploy docs
```

To deploy on every push, give the server [a domain of its own](https://cipi.sh/docs/server-domain#which), once: `sudo cipi server domain set '*.example.net'`, best on a domain no app uses. An app made after it has its webhook; for one made before, `sudo cipi app webhook auto docs on`. Without a server domain a custom app has no webhook: deploy it with `sudo cipi deploy docs`, the panel's **Deploy** button, or from your pipeline ([CI/CD](https://cipi.sh/docs/ci-pipelines)). Steps to run after a pull — `composer install`, a cache clear, a migration — go in `deploy.post` of a `cipi.yml` in the repository:

```yaml
version: 1
deploy:
  post:
    - composer install --no-dev --optimize-autoloader --no-interaction
    - php vendor/bin/drush cache:rebuild
```

## 4. HTTPS, PHP and settings

```bash
$ sudo cipi ssl install legacy
$ sudo cipi app edit legacy --php=8.4               # when the code is ready for it
$ sudo cipi ini set memory_limit=256M --app=legacy
```

Each app picks its own PHP among those installed on the server — 8.3 to 8.6 (`sudo cipi php install 8.5`). A site that only runs on an older PHP has to be brought to 8.3 first: Cipi doesn't install older ones, which no longer get security fixes. Behaviours of your own in Nginx — headers, a redirect, `location` blocks — go in the app's [own directives](https://cipi.sh/docs/nginx#custom).

## 5. Make it fast

Static files are served by Nginx directly. PHP pages that are the same for every visitor can skip PHP entirely with the page cache:

```bash
$ sudo cipi cache legacy on --ttl=30m
$ sudo cipi cache legacy purge /news/ '/news/*'     # after an edit
```

What it never caches, how to purge on change from code, and the [`cipi/cache`](https://cipi.sh/docs/page-cache#php) package for plain PHP: [Nginx page cache and purging](https://cipi.sh/guides/nginx-page-cache-purge).

## 6. Cron, backups, logs

```bash
$ sudo su - legacy -c 'crontab -e'                   # */10 * * * * php ~/htdocs/cron.php
$ sudo cipi backup profile add legacy-nightly --scope=all --apps=legacy --cron='0 3 * * *' --keep-days=14 --dest=s3 --encrypt
$ sudo cipi app logs legacy
```

`--scope=all` takes the files and the database. Big upload folders can be left out with `--exclude-paths`; backups can go to [S3](https://cipi.sh/guides/backup-vps-s3) or a [Storage Box over SFTP](https://cipi.sh/guides/sftp-backups-hetzner-storage-box).

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Still *Coming soon* after the upload | The files aren't in the document root: `sudo cipi app show legacy` says which folder it is |
| 404 on pretty URLs | The vhost already routes unknown paths to `/index.php`; check the CMS's base URL setting |
| A blank page | PHP errors: `sudo cipi app logs legacy`. Code written for an older PHP than 8.3 is the usual reason |
| `Permission denied` writing files | Upload as the app user, not root; `sudo cipi app fix-permissions legacy` repairs ownership |
| `cipi.yml` downloaded by visitors | It can't be: every vhost refuses `/cipi.yml` and `/cipi-*.yml` |

## Reference docs

- [Custom PHP & static sites](https://cipi.sh/docs/custom-apps)
- [Create an app](https://cipi.sh/docs/create-app)
- [Page cache](https://cipi.sh/docs/page-cache)
- [Databases](https://cipi.sh/docs/databases)

## Questions

### What can a custom app run?

Anything PHP-FPM and Nginx can serve from a folder: plain PHP, a WordPress run from its dashboard, Drupal, Joomla, Grav, Kirby, PrestaShop, or static files.

### Git or SFTP?

Git when the site lives in a repository (`sudo cipi deploy` pulls it); SFTP when files are uploaded or the CMS updates itself.

### Are deploys zero-downtime?

Not the built-in one: zero-downtime releases are built into the Laravel, WordPress, Symfony, Node and Laravel Rust types, and a custom app pulls into `htdocs` in place. To give another PHP app atomic releases with rollback, with Deployer, GitHub Actions or GitLab CI: [zero-downtime deploys for any PHP app](https://cipi.sh/guides/zero-downtime-php-deploys).

### Can it have a database?

Yes: `--db=NAME` when creating it, or `sudo cipi db create --name=… --app=…` later. MariaDB, MySQL or PostgreSQL.

### Can it run cron jobs?

Yes, in the app user's crontab. Long-running workers are for Laravel and Symfony apps.

### Does a push deploy it?

Yes, on a server with [its own domain](https://cipi.sh/docs/server-domain): Cipi answers the webhook of a custom app there. Without one, deploy with `sudo cipi deploy docs`, from the panel, or from your pipeline over SSH or the [API](https://cipi.sh/docs/api).

### Does Node build a static site here?

A custom app doesn't build. Build in CI and push the output, or use a Node app (SPA or static), which builds on every deploy.

### What if a step fails?

Read the troubleshooting table below first. Then check the matching [docs](https://cipi.sh/docs/) page, open a GitHub issue, or ask in the community.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
