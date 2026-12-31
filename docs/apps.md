# Apps

> Create isolated apps: Laravel on PHP-FPM or Octane, WordPress, Symfony, Laravel Rust, any PHP site and Node frontends, each with its own Linux user and vhost.

URL: https://cipi.sh/docs/apps

Laravel, WordPress, Symfony, Laravel Rust, any PHP app, Node frontends: each gets its own Linux user, PHP pool and vhost. Create, change and operate them here.

- [Create an app](https://cipi.sh/docs/create-app): One command creates an isolated app: Linux user, PHP pool or Octane, Nginx vhost, database, worker, scheduler, deploy key and .env, for Laravel, Node or PHP.
- [Laravel Octane](https://cipi.sh/docs/octane): Run Laravel on Octane with FrankenPHP: create Octane apps, convert existing PHP-FPM apps, pin FrankenPHP builds and run both kinds side by side on one server.
- [PHP JIT per app](https://cipi.sh/docs/php-jit): Turn PHP's OPcache JIT on or off for a single app, on PHP-FPM or Octane, with checks before and after, and learn when JIT actually helps a Laravel or PHP app.
- [Page cache](https://cipi.sh/docs/page-cache): Serve public pages from Nginx without running PHP: per-app page cache on disk or in memory, TTL, excluded paths, purging and the WordPress object cache.
- [Optimizer](https://cipi.sh/docs/optimizer): Cipi Optimizer changes what an app answers without touching its code: titles and meta tags, redirect maps, any element by CSS selector, translations and lazy images.
- [Node apps](https://cipi.sh/docs/node-apps): Build and serve SPA, static and SSR frontends (Next.js, Nuxt, SvelteKit, Astro, Remix, Vite) with releases, rollback, webhooks, SSL and immutable asset caching.
- [WordPress apps](https://cipi.sh/docs/wordpress-apps): Deploy WordPress from Git with atomic releases and rollback: classic, Bedrock or Radicle, generated salts and config, shared uploads, real cron and WP-CLI.
- [WordPress updates & login](https://cipi.sh/docs/wordpress-updates): Update WordPress core, plugins and themes with a snapshot first and an automatic rollback if the site stops answering, and sign in to wp-admin with a one-time link.
- [Symfony apps](https://cipi.sh/docs/symfony-apps): Deploy Symfony from Git with atomic releases and rollback: composer install, AssetMapper, a warm prod cache, Doctrine migrations and a shared .env.local.
- [Laravel Rust apps](https://cipi.sh/docs/laravel-rust): Run Laravel for Rust on your own VPS: cargo build on every deploy, blue/green releases with no downtime, migrations, a queue worker, the scheduler and rollback.
- [Laravel Go apps](https://cipi.sh/docs/laravel-go): Run Laravel for Go on your own VPS: go build on every deploy, blue/green releases with no downtime, migrations, a queue worker, the scheduler and rollback.
- [Custom PHP & static sites](https://cipi.sh/docs/custom-apps): Custom apps host plain PHP, a WordPress run from its dashboard, other CMSs and static sites from Git or SFTP: how Cipi serves them and deploys into ~/htdocs.
- [Marketplace](https://cipi.sh/docs/marketplace): 26 open source PHP applications on your own server, installed with their database, settings, cron and administrator: Matomo, Moodle, Kimai, WordPress and more.
- [Manage apps](https://cipi.sh/docs/manage-apps): After creating an app: list and inspect it, change domain or PHP version, convert, clone, set a default app and delete, with zero downtime where possible.
- [Environment variables](https://cipi.sh/docs/environment): Each Laravel app has one .env shared by every release. Read and change environment variables safely from the CLI, the API or the panel; rotate DB passwords.
- [Queues & Horizon](https://cipi.sh/docs/workers): Run Laravel queue workers and Horizon per app with Supervisor: add queues, scale processes, restart workers on deploy and keep each app's jobs isolated.
- [Scheduler & cron](https://cipi.sh/docs/scheduler): Every Laravel app runs schedule:run every minute as its own user, with its own PHP version. Turn the scheduler on or off and add cron jobs to the app's crontab.
- [Reverb WebSockets](https://cipi.sh/docs/reverb): Enable Laravel Reverb WebSockets behind the app's own domain and certificate: no extra port to open, no second certificate, credentials generated for you.
- [Limits & suspension](https://cipi.sh/docs/limits): Cap CPU, memory, PHP-FPM processes, Octane and queue workers and disk per app so one busy app can't starve the others, and suspend or resume an app.
- [Basic auth](https://cipi.sh/docs/basic-auth): Put a staging site, an internal tool or a client preview behind HTTP basic auth at the Nginx level, while Cipi Agent webhooks and health checks keep working.
- [Artisan, commands & logs](https://cipi.sh/docs/artisan-logs): Run Artisan, Tinker and shell commands as the app user with the app's PHP version, and read the app's logs from the CLI, the API or the web panel.
- [SSH as the app user](https://cipi.sh/docs/app-ssh): Each app is its own Linux user. Give SSH or SFTP access per app to inspect files, run scripts or upload code, with exactly that app's permissions.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
