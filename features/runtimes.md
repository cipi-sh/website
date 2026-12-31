# Laravel first. Not only PHP.

> One server, every app you run: Laravel with Octane, Horizon and Reverb; WordPress and Symfony from Git; any PHP app; Node frontends; and Laravel Rust and Laravel Go, compiled on deploy and switched blue/green.

URL: https://cipi.sh/features/runtimes · Last updated: 2026-12-31

Runtimes

## Laravel first. Not only PHP.

Laravel gets the full treatment. WordPress, Symfony, any PHP app and your Node frontends run beside it, each in its own cell. And Laravel for Rust and for Go are compiled on every deploy and switched with zero downtime too.

[Create an app](https://cipi.sh/docs/create-app) [Laravel Rust docs](https://cipi.sh/docs/laravel-rust)

- PHP 8.3 to 8.6
- MariaDB or PostgreSQL
- Rust and Go, blue/green

[Video: Laravel first. Not only PHP. (0:45)](https://cipi.sh/video/explainers/not-only-php.mp4). Laravel first, not only PHP. Laravel gets the full treatment, ready before the first deploy: queues, Horizon, the scheduler, Reverb, Octane on FrankenPHP, zero-downtime deploys and cipi.yml. WordPress, Symfony and any PHP app run beside it, each in its own cell, on PHP versions side by side. And not only PHP: Laravel for Rust and Laravel for Go are compiled on every deploy; the new binary starts beside the old one and Nginx moves only once it answers. Node frontends such as Next.js, Nuxt and Astro too. Every app gets a database and a Valkey of its own, on MariaDB or PostgreSQL.

App types **Laravel** **WordPress** **Symfony** **Custom PHP** **Node** **Laravel Rust** **Laravel Go**

Engines **PHP-FPM** **Octane · FrankenPHP** **MariaDB** **PostgreSQL** **Valkey** **Meilisearch**

One server

### Every PHP app you run, side by side

Laravel is where Cipi goes deepest. Everything else gets the same isolation, the same HTTPS and the same backups.

#### Laravel

The full treatment. Cipi knows the framework, so the release, the `.env`, the queue and the scheduler are ready before your first deploy.

- Zero-downtime releases, instant and automatic rollback
- Queues, Horizon, Reverb and the scheduler
- Octane on FrankenPHP, next to PHP-FPM apps
- Push to deploy, previews per branch, `cipi.yml`

[Laravel on a VPS in 15 minutes](https://cipi.sh/guides/deploy-laravel-ubuntu-vps)

#### WordPress & WooCommerce

Fast, and walled off. A plugin that gets hacked can't read the app next door: its own Linux user, PHP pool and database.

- Nginx page cache: public pages answered without PHP
- From Git with zero-downtime releases (Bedrock and Radicle too), or by SFTP with updates from the dashboard as usual
- A database with the app, backups as often as every 30 minutes
- Nightly malware scans, PHP patched overnight

[WordPress from Git](https://cipi.sh/guides/wordpress-git-zero-downtime) [WordPress by SFTP](https://cipi.sh/guides/deploy-wordpress-custom-app) [WooCommerce](https://cipi.sh/guides/woocommerce-vps)

#### Symfony & any PHP

Your framework, your rules. Pick the PHP version and the document root: Cipi serves it and stays out of the way.

- Symfony, Drupal, Joomla, PrestaShop, plain PHP
- Symfony with zero-downtime releases: Composer, cache, Doctrine migrations
- Any other PHP app: build steps from `cipi.yml`, releases with a recipe of a few lines
- Cron, PHP settings and limits per app

[Symfony](https://cipi.sh/guides/deploy-symfony) [Zero-downtime for any PHP app](https://cipi.sh/guides/zero-downtime-php-deploys)

#### Node & static sites

The frontend lives here too: built on the server at every deploy, served by Nginx, switched without a dropped request.

- React, Vue, Svelte, Astro: SPA and static builds
- Next.js, Nuxt, SvelteKit, Remix: SSR with blue/green restarts
- Laravel Rust and Laravel Go (beta): compiled on deploy, switched blue/green
- Its own Node version per app; plain HTML over SFTP works too

[Node apps](https://cipi.sh/docs/node-apps) [Laravel Rust](https://cipi.sh/guides/deploy-laravel-rust) [Laravel Go](https://cipi.sh/docs/laravel-go) [Static sites and CMSs](https://cipi.sh/guides/custom-apps-php-static-cms)

Product demo

### Four app types on one server, in the shell

WordPress from Git and Symfony with PostgreSQL, then blue/green deploys of Laravel Rust and Laravel Go.

[All videos](https://cipi.sh/help#videos)

Demo · Terminal · 0:43

#### Every app type, one server

WordPress from Git, Symfony with PostgreSQL, and blue/green deploys of Laravel Rust and Laravel Go.

1. A WordPress app from Git
2. A Symfony app with PostgreSQL
3. A Laravel Rust deploy, blue/green
4. A Laravel Go deploy, blue/green

[Video: Every app type, one server (0:43)](https://cipi.sh/video/explainers/demo-runtimes.mp4). Creating a WordPress app from Git and a Symfony app with PostgreSQL with the app wizard; then deploying a Laravel Rust app and a Laravel Go app: compiled on the server, started beside the running binary, switched by Nginx only once the new one answers.

Laravel

#### The framework, understood

Cipi knows Laravel, so the release, the `.env`, the queue worker and the scheduler are ready before your first deploy. Octane runs on FrankenPHP next to PHP-FPM apps, Horizon and Reverb are one flag away, and `cipi.yml` keeps it all in your repository.

- Queues and Horizon under Supervisor
- Reverb WebSockets behind Nginx
- Octane on FrankenPHP, pinned per app
- Wildcard domains for multi-tenant apps

[Laravel on a VPS in 15 minutes](https://cipi.sh/guides/deploy-laravel-ubuntu-vps) [Octane](https://cipi.sh/docs/octane)

```
$ sudo cipi app create
```

Not only PHP

### Laravel for Rust and for Go

The same Laravel conventions, compiled to a single binary that serves HTTP by itself. Cipi builds it on the server at every deploy, starts the new binary beside the old one, and moves Nginx only once it answers.

```
$ sudo cipi deploy blog
```

```
$ sudo cipi deploy blog
```

#### Compiled on deploy

Cargo or `go build` on the server, with the frontend built by Node when the app has one, Inertia SSR included.

#### Blue/green switch

Two slots per app. The new binary must answer before Nginx moves to it; the old one stays for an instant rollback.

#### Everything else included

A database, a queue worker and the scheduler, HTTPS, backups and an SBOM of Cargo and Go modules.

Laravel for Rust and for Go are in beta, so these app types are experimental. [Laravel Rust apps](https://cipi.sh/docs/laravel-rust) · [Laravel Go apps](https://cipi.sh/docs/laravel-go) · [Guide: deploy Laravel Rust](https://cipi.sh/guides/deploy-laravel-rust)

WordPress & WooCommerce

#### Fast, and walled off

A plugin that gets hacked can't read the site next door. Deploy WordPress from Git with zero-downtime releases (classic, Bedrock or Radicle), or host it over SFTP and update from the dashboard as usual. Either way, Nginx answers public pages from its page cache, without PHP.

- Page cache on disk or in memory, purged by the Cipi plugin
- Object cache on the app's own Valkey
- WP-CLI on the app's own PHP version
- Updates with a snapshot, and back by themselves if the site stops answering
- A one-time link into wp-admin: no shared passwords
- Nightly malware scans

[WordPress from Git](https://cipi.sh/guides/wordpress-git-zero-downtime) [WooCommerce](https://cipi.sh/guides/woocommerce-vps)

![Creating a WordPress app in the Cipi web panel](https://cipi.sh/img/gui/create-app-wordpress-light.webp)

Symfony & any PHP

#### Your framework, your rules

Symfony gets an app type of its own: Composer, AssetMapper, a warm cache, Doctrine migrations and Messenger workers, with zero-downtime releases. Drupal, Craft, PrestaShop or plain PHP run as custom apps with their own PHP version and document root.

- Symfony on MariaDB or PostgreSQL
- Build steps from `cipi.yml` for any PHP app
- Cron, php.ini and resource limits per app

[Deploy Symfony](https://cipi.sh/guides/deploy-symfony) [Custom apps](https://cipi.sh/docs/custom-apps)

![Creating a Symfony app in the Cipi web panel](https://cipi.sh/img/gui/create-app-symfony-light.webp)

Beside the apps

### Mail, storage and services of your own

What an app needs next to it usually means another subscription and another company holding your customers’ data. Three of them can live on the server you already have.

Cipi Mailer

#### Send from your own server, signed

A send-only SMTP service for any number of domains. Every message is signed with the domain’s DKIM key; one command tells you which DNS records to publish and whether each one is right, and checks what decides delivery before you start — outbound port 25, reverse DNS, blocklists. A custom port for apps whose provider blocks 587, and a relay when yours blocks 25.

[Mailer](https://cipi.sh/docs/mailer) [SMTP with DKIM, SPF and DMARC](https://cipi.sh/guides/self-hosted-smtp-dkim-spf-dmarc)

```
$ sudo cipi mailer install --hostname=mail.example.com
$ sudo cipi mailer domain add example.com
$ sudo cipi mailer test hello@example.com you@gmail.com
```

Cipi Storage

#### One bucket, several apps, a key each

S3 object storage on the server, reached by your apps without leaving it. A shop, its back office and its workers — or every tenant of a multi-tenant project — share a bucket, each with a key of its own that can be taken back alone. Quotas, lifecycle rules for temporary files, uploads straight from the browser, a public media domain, and the buckets in your backups.

[Storage](https://cipi.sh/docs/storage) [S3 shared between apps](https://cipi.sh/guides/self-hosted-s3-storage-laravel)

```
$ sudo cipi storage install
$ sudo cipi storage bucket create media --quota=20G
$ sudo cipi storage link media shop
$ sudo cipi storage link media backoffice --scope=read
$ sudo cipi storage lifecycle media --expire-days=7 --prefix=tmp/
```

Docker services

#### What only ships as an image

Your apps stay native. A mail catcher for staging, a PDF engine, any image — a private registry's too — or a whole Compose project of your own, from Git or a file, run next to them as containers. A project's file is read and checked before anything runs: no privileged container, no host network, nothing mounted from outside its folder. Every port on 127.0.0.1 only, so the firewall still means what it says, with a memory, CPU and process limit on each.

[Docker services](https://cipi.sh/docs/docker-services) [Your own Compose projects](https://cipi.sh/guides/docker-compose-projects-beside-laravel)

```
$ sudo cipi docker presets
$ sudo cipi docker add mail --preset=mailpit --app=staging
```

Optimizer

#### Change what a site answers, without touching the site

A title and a description for a page the CMS won’t let you edit, three hundred redirects for a migration, a canonical tag, a banner, a dead script removed, lazy images — and a whole site served in another language from a translation memory. Rules in one JSON file in the app’s home, a preview that shows the difference before anyone sees it, every apply a version you can roll back.

[Optimizer](https://cipi.sh/docs/optimizer) [Fix SEO without code](https://cipi.sh/guides/fix-seo-translate-site-without-code)

```
$ sudo cipi optimizer shop init
$ sudo cipi optimizer shop preview /products/red-shoes
$ sudo cipi optimizer shop apply
$ sudo cipi optimizer shop rollback
```

The stack

### Standard parts, kept up to date

No containers to learn and no proprietary runtime: a standard Ubuntu stack, configured for production and patched every night.

| Web server | Nginx, with HTTP/2 and HTTP/3 opt-in, TLS 1.2 and 1.3, a page cache per app |
| --- | --- |
| PHP | 8.3, 8.4, 8.5 and 8.6 side by side with PHP-FPM, one pool per app; Octane on FrankenPHP; JIT per app |
| Databases | MariaDB by default, PostgreSQL opt-in, MySQL instead of MariaDB if you prefer; RDS on AWS |
| Cache & queues | Valkey, one instance per app; Supervisor workers and Horizon; SQS and ElastiCache on AWS |
| Node | Node 22 or 24 per app, for builds and SSR |
| Search & tools | Meilisearch; optional packages such as Browsershot, ffmpeg, LibreOffice, OCR, WP-CLI and Claude Code |

Docs & guides

### Go deeper

[Docs **Create an app** The wizard and every flag, for every app type.](https://cipi.sh/docs/create-app) [Docs **WordPress apps** Git, Bedrock, Radicle, shared uploads, WP-CLI.](https://cipi.sh/docs/wordpress-apps) [Docs **Symfony apps** Composer, AssetMapper, Doctrine, Messenger.](https://cipi.sh/docs/symfony-apps) [Docs **Laravel Go apps** go build on deploy, blue/green.](https://cipi.sh/docs/laravel-go) [Docs **Node apps** SPA, static and SSR frontends.](https://cipi.sh/docs/node-apps) [Docs **Marketplace** 26 ready-made applications, installed and configured.](https://cipi.sh/docs/marketplace) [Docs **PHP versions & php.ini** Install, switch per app, tune.](https://cipi.sh/docs/php)

FAQ

### Questions about runtimes

#### Is Cipi only for Laravel?

No. Laravel gets the most automation, and WordPress and Symfony have app types of their own with zero-downtime releases from Git. Any other PHP app, a Node frontend or a static site runs as a custom or Node app, and Laravel Rust and Laravel Go have app types of their own.

#### Are Laravel Rust and Laravel Go production-ready?

The frameworks are in beta, so these app types are marked experimental: commands and defaults may still change with the frameworks. Use them for new projects and staging before you rely on them.

#### Can apps use different PHP versions?

Yes. PHP 8.3, 8.4, 8.5 and 8.6 can be installed side by side, and each app picks its own; switching an app is zero-downtime.

#### MariaDB or PostgreSQL?

Either, per app. MariaDB is installed by default; PostgreSQL is an opt-in engine, and MySQL can replace MariaDB if you prefer it. Every app gets its own database user.

#### Can WordPress still update from its dashboard?

Yes, if you host it as a custom app uploaded over SFTP. A WordPress app deployed from Git is updated through Git, with zero-downtime releases, Bedrock or Radicle included.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
