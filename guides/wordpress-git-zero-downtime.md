# WordPress from Git with zero-downtime deploys on your own VPS

> Run WordPress like an application — code in Git, atomic releases with rollback, deploys on every push, a live preview of any branch, WP-CLI and logs from one command, uploads and wp-config.php kept outside the releases. Classic, Bedrock or Radicle, with Cipi.

URL: https://cipi.sh/guides/wordpress-git-zero-downtime · Last updated: 2026-12-08 · By Andrea Pollastri · 11 min read · Category: PHP, WordPress & e-commerce

WordPress is usually run from its dashboard: plugins installed with a click, updates applied on the live site, files changed in place. That is fine for many sites. A team that reviews code, tries updates on a copy and wants to undo a bad deploy in seconds needs something else: **WordPress kept in Git and deployed as releases**.

Cipi has an app type for exactly that. One command gives a WordPress repository what a Laravel app has: a new release for every deploy, an atomic switch, a rollback, a deploy on every push and a live preview of any branch. This guide takes a site from repository to production, and then through its daily life.

| | This guide: `--wordpress` | [WordPress as a custom app](https://cipi.sh/guides/deploy-wordpress-custom-app) |
| --- | --- | --- |
| Code | In Git | Uploaded, changed from wp-admin |
| Deploy | A new release, switched in one step, on every push | In place |
| Rollback | One command | A backup |
| Plugins and updates | In Git or Composer, then a push | From wp-admin |
| A copy to try changes on | [A preview of the branch](https://cipi.sh/guides/wordpress-git-zero-downtime#preview), one command | A clone of the whole app |

1. **Repository** — classic or Bedrock
2. **Create** — one command, or the panel
3. **Deploy** — the first release
4. **Push** — deploys by itself
5. **Run and read** — WP-CLI, logs
6. **Preview** — any branch, live

## Before you start

| You need | Why |
| --- | --- |
| A server with Cipi ([install](https://cipi.sh/docs/installation)) | Ubuntu 24.04 or 26.04, 1 GB of RAM is enough for a site, 2 GB for a shop |
| A domain for the site | An `A` record to the server. HTTPS comes in [step 5](https://cipi.sh/guides/wordpress-git-zero-downtime#https) |
| The repository on GitHub, GitLab, Bitbucket, Gitea or Azure DevOps | Every deploy is a release of it |
| *Recommended:* a Git provider token on the server | Cipi adds the deploy key and the webhook for you: `sudo cipi git github-token …` ([Git providers](https://cipi.sh/docs/git)) |
| *Recommended:* [the server's own domain](https://cipi.sh/docs/server-domain) | One wildcard record. It gives every app a webhook on `webhooks.example.com` and makes [previews](https://cipi.sh/guides/wordpress-git-zero-downtime#preview) possible |

## 1. Prepare the repository

Pick the layout your project has. Both work.

**Classic.** WordPress itself at the root of the repository, with your themes and plugins:

```text
blog/
├── index.php  wp-settings.php  wp-load.php …
├── wp-admin/  wp-includes/
└── wp-content/
    ├── themes/my-theme/
    └── plugins/
```

```bash
# .gitignore
/wp-config.php
/wp-content/uploads/
/wp-content/cache/
/wp-content/upgrade/
```

Leave `wp-config.php` out: Cipi writes its own and links it into every release. A `composer.json` at the root is installed at every deploy, so plugins from [WP Packages](https://wp-packages.org) or [WPackagist](https://wpackagist.org) work in a classic layout too.

**Bedrock.** The [roots.io](https://roots.io/bedrock/) layout, where WordPress and plugins are Composer packages:

```text
shop/
├── composer.json  composer.lock
├── config/application.php
└── web/                     # the document root
    ├── app/themes/my-theme/
    └── wp/                  # installed by Composer, not in Git
```

Bedrock's own `.gitignore` is already right: `.env`, `web/wp` and `web/app/uploads` stay out of Git.

**Radicle.** The [roots.io](https://roots.io/radicle/) starter that puts Bedrock's configuration, Sage's theme tooling and Acorn — Laravel's components inside WordPress — in one repository:

```text
studio/
├── composer.json  composer.lock
├── bedrock/application.php  # the configuration, reading .env
├── app/  resources/  routes/  # Acorn
└── public/                  # the document root
    ├── content/themes/
    └── wp/                  # installed by Composer, not in Git
```

Keep `.env`, `public/wp`, `public/content/uploads` and `storage/` out of Git. At every deploy Cipi runs `acorn optimize` in the new release, and keeps Acorn's logs and sessions in `~/shared/storage`.

## 2. Create the app

```bash
# Classic
$ sudo cipi app create --wordpress --user=blog --domain=blog.example.com \
    --repository=git@github.com:acme/blog.git

# Bedrock
$ sudo cipi app create --wordpress --user=shop --domain=shop.example.com \
    --repository=git@github.com:acme/shop.git --docroot=web

# Radicle
$ sudo cipi app create --wordpress --user=studio --domain=studio.example.com \
    --repository=git@github.com:acme/studio.git --docroot=public
```

A WordPress app from Git:

```console
$ sudo cipi app create --wordpress --user=blog --domain=blog.example.com --repository=git@github.com:acme/blog.git
→ Creating 'blog' (wordpress)...
✓ User   ✓ Directories   ✓ Deploy key
✓ Deploy key can read acme/blog (main)
✓ Database blog (MariaDB)
✓ shared/: .env, wp-config.php, wp-content/uploads
✓ PHP-FPM 8.6 (+ Git webhook)   ✓ Nginx → blog.example.com
✓ Deploy trigger + WordPress cron   ✓ Deployer   ✓ Permissions

  Runtime:    WordPress — PHP-FPM, zero-downtime releases
  Docroot:    /home/blog/current  (the release being served)
  Database    blog / kT4…  (MariaDB)
  Shared      ~/shared/.env — DB, salts, WP_HOME; uploads in ~/shared/wp-content/uploads
  Next: cipi deploy blog   then cipi ssl install blog
```

| Flag | What it does |
| --- | --- |
| `--docroot=web` | A Bedrock project: served from `web/`, WordPress in `web/wp` |
| `--docroot=public` | A Radicle project: served from `public/`, WordPress in `public/wp` |
| `--branch=` | The branch to deploy. Left out, Cipi asks the repository: `main` when it has one, else its default branch |
| `--php=8.4` | The PHP version, if not the server's default |
| `--node-build='npm ci && npm run build'` | A theme with a build step (Vite, webpack): runs in every deploy, before the switch |
| `--db=NAME`, `--no-db` | Another name for the database, or none |
| `--public` | A [public repository that is not yours](https://cipi.sh/docs/auto-deploy#public): read over `https`, no deploy key, deploys by hand |
| `--env=staging` | The environment label: `WP_ENVIRONMENT_TYPE` follows it |

Prefer clicking? In the [web panel](https://cipi.sh/docs/gui-overview), **Apps → New app → WordPress**: the same options, with Bedrock as a checkbox and the branch left to the repository.

![The panel's Create app dialog with WordPress chosen among Laravel, Symfony, Laravel Rust, Laravel Go, Node and Custom PHP: app name journal, domain journal.example.org, the Git repository, the branch left to the repository, the environment, PHP 8.5, Project layout set to Classic WordPress, an optional build command and the database](https://cipi.sh/img/gui/create-app-wordpress-light.webp)

*The create form, WordPress chosen: the repository is required, the branch is optional, the layout — classic, Bedrock or Radicle — is in **Project layout**.*

In one step you get the Linux user, a PHP-FPM pool of its own, the Nginx site, a MySQL/MariaDB database named like the app, the Git webhook, and `~/shared` with everything that must survive a deploy:

```text
/home/blog/
├── current -> releases/1     # what Nginx serves
├── releases/                 # one folder per deploy
└── shared/
    ├── .env                  # DB_*, the eight salts, WP_HOME, WP_SITEURL
    ├── wp-config.php         # reads that .env (classic layout)
    └── wp-content/uploads/   # the media library
```

The `.env` is ready: nothing to edit before the first deploy.

| In the `.env` | |
| --- | --- |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PREFIX` | The database made with the app |
| `AUTH_KEY` … `NONCE_SALT` | The eight keys and salts, generated |
| `WP_HOME`, `WP_SITEURL`, `WP_ENVIRONMENT_TYPE` | The domain, on `https://`, and the environment. They follow `sudo cipi app edit blog --domain=…` |
| `DISALLOW_FILE_MODS`, `AUTOMATIC_UPDATER_DISABLED` | `true`: the code comes from Git |
| `DISABLE_WP_CRON` | `true`: cron runs from the app's crontab, every minute |
| `WP_DEBUG`, `WP_DEBUG_LOG`, `WP_DEBUG_DISPLAY` | `false`: errors are neither shown nor logged until you ask ([step 7](https://cipi.sh/guides/wordpress-git-zero-downtime#wp-cli)) |

Save the summary: passwords are shown once. With a provider token, the deploy key and the webhook are already on the repository. Without one, add the deploy key (`sudo cipi deploy blog --key`) as a **read-only** key under the repository's *Deploy keys*.

## 3. Deploy

```bash
$ sudo cipi deploy blog
```

1. **Clone** — releases/2
   The branch's commit, in a folder beside the live one. The live release is not touched.
2. **Shared** — wp-config.php, uploads
   Cipi's `wp-config.php` (or Bedrock's `.env`) and the uploads folder are linked in.
3. **Composer** — when there is a composer.json
   `composer install --no-dev`. Nothing for a WordPress committed whole.
4. **Assets** — --node-build
   Your build command, if the app has one.
5. **Check** — index.php, wp-settings.php
   A release without a WordPress to serve stops here, and the site stays as it was.
6. **Switch** — current → releases/2
   One step. A request is answered by the old release or by the new one, never by half of each.

The first time, open `https://blog.example.com/wp-admin/install.php` (after [step 5](https://cipi.sh/guides/wordpress-git-zero-downtime#https)) and run WordPress's installer: site title, admin user. The database credentials are already in place.

## 4. Push to deploy

Every push to the app's branch is a deploy. Nothing is installed in WordPress: Cipi answers the webhook itself.

| Server | The webhook of the app |
| --- | --- |
| With [its own domain](https://cipi.sh/docs/server-domain) (`sudo cipi server domain set '*.example.com'`) | `https://webhooks.example.com/blog` — works before the site has a certificate, and behind basic auth |
| Without | `https://blog.example.com/cipi/webhook` — on the site itself, once it has HTTPS |

With a provider token Cipi registers it, and moves it if the server's domain changes. To see where a push goes, or to change how it behaves:

Where a push goes:

```console
$ sudo cipi app webhook show blog
Webhook of 'blog'
  URL        https://webhooks.example.com/blog
  Answered   by Cipi, on the server's domain (no cipi/agent needed)
  Secret     3f9c…e1a7
  Automatic  on — a push to 'main' deploys  (off: cipi app webhook auto blog off)
  Provider   github ✓ (hook 498120331)
$ sudo cipi app webhook auto blog off
✓ Automatic deploys off for 'blog': a push is ignored. Deploy with: cipi deploy blog
```

| Command | What it does |
| --- | --- |
| `sudo cipi app webhook show blog` | The URL, who answers it, the secret, whether a push deploys, what the provider has |
| `sudo cipi app webhook auto blog off` | Pushes are ignored: deploy with `sudo cipi deploy blog`, from the panel or from CI. `on` turns it back |
| `sudo cipi app webhook rotate blog` | A new secret, written where the receiver reads it and sent to the provider when Cipi can |

No provider token? Add the URL and the secret from `webhook show` to the repository (GitHub: *Settings → Webhooks*, content type JSON, the push event). The same card is in the panel, under the app's **Deploy** section.

## 5. HTTPS

Point the domain at the server, then:

```bash
$ sudo cipi ssl install blog
```

`WP_HOME` and `WP_SITEURL` were written with `https://` from the start, so there is nothing to change in WordPress.

## 6. Plugins, themes and core updates

All three arrive the way your own code does:

| What | Classic | Bedrock |
| --- | --- | --- |
| A plugin | Commit it to `wp-content/plugins`, or `composer require wp-plugin/<name>` with a `composer.json` at the root that has [WP Packages](https://wp-packages.org) | `composer require wp-plugin/<name>` (`wpackagist-plugin/<name>` in a project still on WPackagist) |
| WordPress itself | Update locally, commit | `composer update roots/wordpress` |
| Then | `git push` | `git push` |

wp-admin shows no installer and no update button. That is deliberate: a plugin added there would live in one release and vanish with the next deploy.

> [!TIP]
> Database changes a plugin makes on update (its own "upgrade routine") run when an administrator next loads wp-admin, or at once with `sudo cipi app run blog wp core update-db` and the plugin's own WP-CLI command.

## 7. WP-CLI and the logs

Install WP-CLI once per server, then run it **through Cipi** — as the app's user, in the live release, on the app's own PHP version — without opening a shell:

```bash
$ sudo cipi package install wp-cli
$ sudo cipi app run blog wp plugin list
$ sudo cipi app run blog wp user create editor editor@example.com --role=editor
$ sudo cipi app run blog wp search-replace 'http://old.example.com' 'https://blog.example.com' --dry-run
$ sudo cipi app run --commands blog        # the commands worth running in a WordPress
```

Interactive commands (`wp shell`, `wp db cli`, anything that opens an editor) are refused there; for those, `sudo su - blog` and run `wp` from any folder.

WordPress writes a log only when asked. Send it **outside the releases**, so it survives a deploy:

```bash
$ sudo cipi app env blog --set=WP_DEBUG=true
$ sudo cipi app env blog --set=WP_DEBUG_LOG=/home/blog/logs/wordpress.log
$ sudo cipi app logs blog --type=wordpress
```

WP-CLI and the logs of a WordPress app:

```console
$ sudo cipi app run blog wp plugin list --status=active
+--------------------+--------+-----------+---------+
| name               | status | update    | version |
+--------------------+--------+-----------+---------+
| cipi-cache         | active | none      | 1.4.0   |
| redis-cache        | active | none      | 2.6.5   |
| woocommerce        | active | available | 10.3.1  |
+--------------------+--------+-----------+---------+
$ sudo cipi app logs blog --type=wordpress
[03-Dec-2026 09:14:02 UTC] PHP Warning:  Undefined array key "sku" in /home/blog/releases/27/wp-content/themes/acme/inc/cart.php on line 88
```

Turn `WP_DEBUG` off again when you are done. `sudo cipi app logs blog --types` lists every log the app has: Nginx, PHP-FPM, deploys and WordPress's own.

In the panel, the app's **Commands** section has the same WP-CLI commands one click away, and **Logs** has WordPress's log as a tab of its own.

![The Commands section of a WordPress app in the panel: one-click WP-CLI commands such as wp core version, wp plugin list, wp cache flush, wp cron event list and wp core verify-checksums, a command line run in /home/journal/current, and a note that interactive commands are refused](https://cipi.sh/img/gui/app-commands-wordpress-light.webp)

*A WordPress app's **Commands**: WP-CLI, run as the app's user in the release being served.*

## 8. Try a change on a live copy first

A plugin update, a new theme, a WooCommerce major: push it to a branch, and give the branch an address of its own with **a copy of the site's database**. It needs [the server's own domain](https://cipi.sh/docs/server-domain).

```bash
$ git switch -c redesign-2027 && git push -u origin redesign-2027
$ sudo cipi preview create blog redesign-2027 --db=copy
```

A few minutes later the branch is live on `https://blog-redesign-2027-x9k2p.example.com`, with its own database, its own salts, its own `WP_HOME` and its own certificate. Every push to the branch deploys it. When the branch is deleted — after the merge — the preview goes, database and all.

| Good to know | |
| --- | --- |
| Links inside posts | They still point at the live site: `sudo cipi app run <preview> wp search-replace 'https://blog.example.com' 'https://blog-redesign-2027-x9k2p.example.com' --all-tables` |
| Media | The preview's `uploads` starts empty. Copy the folder if reviewers need the images, or use a plugin that loads missing media from the live site |
| E-mails | The `.env` is copied, so are SMTP or API keys there: start with `--no-deploy`, change them with `sudo cipi app env <preview>`, then `sudo cipi deploy <preview>` |
| Search engines | Keep previews out: `sudo cipi basicauth enable <preview>` — on the server's domain the webhook still gets through |

The [preview branches guide](https://cipi.sh/guides/preview-branches) has the whole picture: the panel, the API, CI, and a configuration just for previews.

## 9. Moving an existing site in

1. **Code** — into Git
   Put the site's files in a repository in one of the two layouts above, without `wp-config.php` and without the uploads.
2. **Create** — step 2
   The app, its empty database and `~/shared`.
3. **Database** — wp db import
   Export on the old host (`wp db export site.sql`, or phpMyAdmin), copy the file to `/home/blog/` (SFTP as the app's user), then `sudo cipi app run blog wp db import /home/blog/site.sql`. If the table prefix is not `wp_`, set `DB_PREFIX` with `sudo cipi app env blog` first.
4. **Uploads** — into shared
   Copy the old `wp-content/uploads` into `~/shared/wp-content/uploads` (rsync or SFTP, as the app user).
5. **URLs** — search-replace
   If the domain changes: `sudo cipi app run blog wp search-replace 'https://old.example.com' 'https://blog.example.com'`.
6. **Deploy** — step 3
   Then HTTPS, and switch the DNS.

Coming from shared hosting, step by step: [move WordPress from cPanel or Plesk to your own VPS](https://cipi.sh/guides/move-wordpress-from-shared-hosting).

## 10. Cron, caching, backups

- **Cron.** `wp-cron.php` runs every minute from the app's crontab, so scheduled posts and WooCommerce jobs don't wait for a visitor.
- **Page cache.** `sudo cipi cache blog on` has Nginx answer anonymous visitors without PHP ([the guide](https://cipi.sh/guides/wordpress-cache)).
- **Object cache.** `sudo cipi cache blog object on` gives the site a Valkey of its own and writes the `WP_REDIS_*` lines into `~/shared/wp-config.php` (classic layout) or `~/shared/.env` ([Bedrock and Radicle](https://cipi.sh/docs/page-cache#object-cache-bedrock)).
- **Backups.** `~/shared` (uploads, `.env`) and the database; the code comes back from Git:

```bash
$ sudo cipi backup profile add blog-nightly --scope=all --apps=blog --databases=blog \
    --cron='0 2 * * *' --keep-days=14 --dest=local,offsite --encrypt
```

`offsite` is the name of a destination you added — an S3 bucket or an SFTP server ([backups](https://cipi.sh/docs/backups)).

## 11. When a deploy goes wrong

```bash
$ sudo cipi deploy blog --rollback
```

The site is back on the previous release in one step. For deploys that change the database — a plugin update with a migration — take a snapshot first, so the data can go back too:

```bash
$ sudo cipi app deploy-config blog --predeploy-snapshot
```

`sudo cipi deploy blog --log` shows what the last deploy did; `sudo cipi deploy blog --history` lists every deploy with its result and how long it took.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| The deploy stops at *wp-settings.php not found* | The repository has no WordPress core (classic), or `roots/wordpress` is missing from `composer.json` (Bedrock) |
| *The repository has no branch 'main'* | It has another default: `sudo cipi app edit blog --branch=master`, then deploy |
| *Error establishing a database connection* | Check `DB_*` with `sudo cipi app env blog`. `DB_HOST` is `127.0.0.1:3306` |
| A push does not deploy | `sudo cipi app webhook show blog`: the URL the provider must call, whether automatic deploys are on, what is missing (a certificate, a token) |
| A plugin is missing after a deploy | It was installed outside Git. Add it to the repository or to Composer |
| Images are broken after a move | Uploads go in `~/shared/wp-content/uploads` (Bedrock: `~/shared/web/app/uploads`, Radicle: `~/shared/public/content/uploads`), owned by the app user |
| The old domain keeps coming back | `WP_HOME` and `WP_SITEURL` follow `sudo cipi app edit blog --domain=…`; links stored in posts need `wp search-replace` |
| The white screen | `WP_DEBUG=true` and `WP_DEBUG_LOG=/home/blog/logs/wordpress.log`, then `sudo cipi app logs blog --type=wordpress`; turn them off after |

The reference page, with every option: [WordPress apps](https://cipi.sh/docs/wordpress-apps).

## Reference docs

- [WordPress apps](https://cipi.sh/docs/wordpress-apps)
- [Create an app](https://cipi.sh/docs/create-app)
- [Auto-deploy on push](https://cipi.sh/docs/auto-deploy)
- [Preview environments](https://cipi.sh/docs/preview-environments)
- [Server domain](https://cipi.sh/docs/server-domain)
- [Packages](https://cipi.sh/docs/packages)

## Questions

### Can I still install plugins from wp-admin?

Not on this app type. A deploy replaces the release whole, so a plugin added from the dashboard would be gone at the next one — the installers are switched off (`DISALLOW_FILE_MODS`). Add the plugin to the repository or to `composer.json` and push. For a WordPress run from its dashboard, use a [custom app](https://cipi.sh/guides/deploy-wordpress-custom-app).

### What happens to my uploads when I deploy?

Nothing. `wp-content/uploads` lives in `~/shared` and is linked into every release.

### Do I have to use Bedrock?

No. A classic repository with WordPress at its root works the same way. Bedrock is supported with `--docroot=web`, and Radicle with `--docroot=public`.

### Do I need a plugin in WordPress to deploy on push?

No. Cipi answers the Git webhook itself. With the [server's own domain](https://cipi.sh/docs/server-domain) set, it is `https://webhooks.example.com/blog`; without it, `https://blog.example.com/cipi/webhook`.

### Where do the database password and the salts live?

In `~/shared/.env`, generated at creation. Cipi's `wp-config.php` reads them; Bedrock and Radicle read the same file themselves. Edit with `sudo cipi app env blog` or in the panel.

### How do I roll back?

`sudo cipi deploy blog --rollback` points the site at the previous release in one step. The database is not rolled back — turn on the snapshot before deploys that change it.

### Can I try a plugin update before production gets it?

Yes. Push it to a branch and run `sudo cipi preview create blog that-branch --db=copy`: a full copy of the site on its own address, removed when the branch is deleted.

### Can I deploy without Git, over SFTP?

Not with this type: each deploy is a release of the repository. An SFTP-only site is a [custom app](https://cipi.sh/guides/deploy-wordpress-custom-app).

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
