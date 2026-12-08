# Cipi Academy: the shell tour

> An eleven-minute narrated video of the Cipi command line, from the one-line install on a fresh Ubuntu server to a Laravel app on HTTPS, then every command you use afterwards. With chapters, and notes for each part.

URL: https://cipi.sh/guides/cipi-academy-shell-tour · Last updated: 2026-12-08 · By Andrea Pollastri · 7 min read · Category: Cipi Academy

Cipi is a command line first: the web panel and the API sit on top of it, and everything they do goes through the same commands. This tour is that command line, start to finish, on a real server. Watch it end to end before your first install, or jump to the chapter you need: each one is a link.

**Video: [Cipi Academy: the shell tour](https://cipi.sh/video/cipi-academy-shell.mp4)** (10:51, English captions: https://cipi.sh/video/cipi-academy-shell.vtt)

From a fresh Ubuntu server to a live Laravel app with HTTPS, then every other command: apps, deploys, cipi.yml, domains, databases, cache, backups, the firewall, Zero Trust, monitoring and updates.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-shell-tour#t=0) Install on a fresh server
- [1:07](https://cipi.sh/guides/cipi-academy-shell-tour#t=67) Create an app
- [1:35](https://cipi.sh/guides/cipi-academy-shell-tour#t=95) First deploy
- [1:46](https://cipi.sh/guides/cipi-academy-shell-tour#t=106) HTTPS with Let's Encrypt
- [1:54](https://cipi.sh/guides/cipi-academy-shell-tour#t=114) cipi help
- [2:06](https://cipi.sh/guides/cipi-academy-shell-tour#t=126) Manage apps
- [2:20](https://cipi.sh/guides/cipi-academy-shell-tour#t=140) WordPress, Symfony, Node, Rust, Go
- [2:42](https://cipi.sh/guides/cipi-academy-shell-tour#t=162) Env, Artisan, commands, logs
- [2:57](https://cipi.sh/guides/cipi-academy-shell-tour#t=177) Queues, Horizon, Reverb, scheduler
- [3:10](https://cipi.sh/guides/cipi-academy-shell-tour#t=190) Octane on FrankenPHP
- [3:32](https://cipi.sh/guides/cipi-academy-shell-tour#t=212) Releases, rollback, audit
- [3:49](https://cipi.sh/guides/cipi-academy-shell-tour#t=229) Deploy key and webhook
- [4:07](https://cipi.sh/guides/cipi-academy-shell-tour#t=247) cipi.yml
- [4:27](https://cipi.sh/guides/cipi-academy-shell-tour#t=267) Server domain and previews
- [4:48](https://cipi.sh/guides/cipi-academy-shell-tour#t=288) Domains and certificates
- [5:08](https://cipi.sh/guides/cipi-academy-shell-tour#t=308) Redirects, proxies, Nginx
- [5:31](https://cipi.sh/guides/cipi-academy-shell-tour#t=331) Databases
- [5:49](https://cipi.sh/guides/cipi-academy-shell-tour#t=349) PHP and Node versions
- [6:10](https://cipi.sh/guides/cipi-academy-shell-tour#t=370) Page cache
- [6:35](https://cipi.sh/guides/cipi-academy-shell-tour#t=395) Backups
- [6:58](https://cipi.sh/guides/cipi-academy-shell-tour#t=418) Firewall and CrowdSec
- [7:21](https://cipi.sh/guides/cipi-academy-shell-tour#t=441) Zero Trust and mesh
- [7:42](https://cipi.sh/guides/cipi-academy-shell-tour#t=462) Monitor and metrics
- [8:09](https://cipi.sh/guides/cipi-academy-shell-tour#t=489) Notifications
- [8:30](https://cipi.sh/guides/cipi-academy-shell-tour#t=510) Move a server: cipi sync
- [8:55](https://cipi.sh/guides/cipi-academy-shell-tour#t=535) Packages
- [9:17](https://cipi.sh/guides/cipi-academy-shell-tour#t=557) Services, patches, compliance
- [9:40](https://cipi.sh/guides/cipi-academy-shell-tour#t=580) REST API and web panel
- [10:03](https://cipi.sh/guides/cipi-academy-shell-tour#t=603) Updates
- [10:27](https://cipi.sh/guides/cipi-academy-shell-tour#t=627) Wrap-up

This is course 01 of the [Cipi Academy](https://cipi.sh/academy): the lessons by module, with a tick for each one you have watched, are on the Academy page.

Below, the tour in six parts, with the minute each topic starts and the page of the docs that goes deeper.

## 1. From a fresh server to HTTPS

The first two minutes are the whole path from a blank VPS to a live app. It is the same path as the [Quickstart](https://cipi.sh/docs/quickstart).

- [0:00](https://cipi.sh/guides/cipi-academy-shell-tour#t=0) **Install.** One line, run as root on a fresh Ubuntu server. The installer checks that it is on Ubuntu, on a real machine, then installs the stack: Nginx, MariaDB, Valkey, PHP, Composer, Deployer, Node, Supervisor, Certbot. SSH is locked to your key: the `cipi` user is the only way in, root can't log in over SSH and passwords are off. Before it changes anything, it shows the plan and waits. → [Install Cipi](https://cipi.sh/docs/installation)
- [0:55](https://cipi.sh/guides/cipi-academy-shell-tour#t=55) **Credentials.** The generated passwords are printed once, and nothing goes on until you confirm you saved them. Later, `sudo cipi credentials` shows them again.
- [1:07](https://cipi.sh/guides/cipi-academy-shell-tour#t=67) **Create an app.** With no flags, `sudo cipi app create` asks: the type (Laravel, then PHP-FPM), the username, the domain, the repository. Cipi builds the app's cell: its own user, database and Valkey, the `.env`, the PHP pool, the site, a queue worker and the scheduler, and it tests the deploy key. → [Create an app](https://cipi.sh/docs/create-app)
- [1:35](https://cipi.sh/guides/cipi-academy-shell-tour#t=95) **Deploy.** A release is built and swapped in; the last line names the release and how long it took. If a deploy fails, nothing is published and the previous release keeps serving. → [Deploy and roll back](https://cipi.sh/docs/deploying)
- [1:46](https://cipi.sh/guides/cipi-academy-shell-tour#t=106) **HTTPS.** A Let's Encrypt certificate, requested over HTTP and installed for you. → [SSL certificates](https://cipi.sh/docs/ssl)

## 2. Living with an app

- [1:54](https://cipi.sh/guides/cipi-academy-shell-tour#t=114) **`cipi help`** lists every command; `cipi help` and a topic shows every option of that command.
- [2:06](https://cipi.sh/guides/cipi-academy-shell-tour#t=126) **Manage apps.** List them, open one, change its branch or its environment, check the scheduler and the workers, suspend it, or make it the default site of the server. → [Manage apps](https://cipi.sh/docs/manage-apps)
- [2:20](https://cipi.sh/guides/cipi-academy-shell-tour#t=140) **Other kinds of app.** The same `create` makes [WordPress](https://cipi.sh/docs/wordpress-apps) and [Symfony](https://cipi.sh/docs/symfony-apps) apps from Git with zero-downtime releases, [Node](https://cipi.sh/docs/node-apps) apps as a single-page app, a static site or a server, and [Laravel Rust](https://cipi.sh/docs/laravel-rust) and [Laravel Go](https://cipi.sh/docs/laravel-go) apps.
- [2:42](https://cipi.sh/guides/cipi-academy-shell-tour#t=162) **Day to day.** Edit the environment file, run Artisan, open Tinker, run the whitelisted commands (Composer, npm, WP-CLI, the Symfony console), and read the logs of that app. → [Environment](https://cipi.sh/docs/environment) · [Artisan and logs](https://cipi.sh/docs/artisan-logs)
- [2:57](https://cipi.sh/guides/cipi-academy-shell-tour#t=177) **Queues, Horizon, Reverb, scheduler.** A worker is one queue; Horizon and Reverb turn on and off; the scheduler runs `schedule:run` on cron for that app. → [Workers](https://cipi.sh/docs/workers) · [Reverb](https://cipi.sh/docs/reverb) · [Scheduler](https://cipi.sh/docs/scheduler)
- [3:10](https://cipi.sh/guides/cipi-academy-shell-tour#t=190) **Octane.** FrankenPHP instead of PHP-FPM: create with `--octane`, or convert an app that already exists. → [Octane](https://cipi.sh/docs/octane)
- [3:32](https://cipi.sh/guides/cipi-academy-shell-tour#t=212) **Releases.** Snapshot the database before a deploy, roll back, list releases and history, see whether a deploy is running now, whoever started it, and read the hash-chained audit. → [Deploy audit](https://cipi.sh/docs/deploy-audit)

## 3. Git, cipi.yml and previews

- [3:49](https://cipi.sh/guides/cipi-academy-shell-tour#t=229) **Deploy key and webhook.** The deploy key reads a private repository; the webhook is where a push arrives. Automatic deploys are on by default; rotate the secret or register the hook again. → [Git](https://cipi.sh/docs/git) · [Auto-deploy](https://cipi.sh/docs/auto-deploy)
- [4:07](https://cipi.sh/guides/cipi-academy-shell-tour#t=247) **cipi.yml.** Workers, cron, domains, redirects and backups can live in the repository. `plan` shows what would change, `apply` writes it, and auto-apply runs it after every successful deploy. → [cipi.yml](https://cipi.sh/docs/yml)
- [4:27](https://cipi.sh/guides/cipi-academy-shell-tour#t=267) **The server's own domain.** One wildcard DNS name answers every app's Git webhook, so a Laravel app deploys on push without the agent package. The same name makes previews: a branch on its own hostname. → [Server domain](https://cipi.sh/docs/server-domain) · [Previews](https://cipi.sh/docs/preview-environments)
- [4:48](https://cipi.sh/guides/cipi-academy-shell-tour#t=288) **Names and certificates.** Aliases, `www` to the bare domain or the other way round, Let's Encrypt or a certificate of your own. → [Domains](https://cipi.sh/docs/domains)
- [5:08](https://cipi.sh/guides/cipi-academy-shell-tour#t=308) **Routing.** Redirect the whole app or one path; a reverse proxy sends one prefix to another service; Nginx directives are this app's own headers and limits. → [Redirects and proxies](https://cipi.sh/docs/redirects-proxies) · [Nginx](https://cipi.sh/docs/nginx)

## 4. The server

- [5:31](https://cipi.sh/guides/cipi-academy-shell-tour#t=331) **Databases.** MariaDB comes with Cipi, PostgreSQL is a command away. Create one for an app, link one that exists, back up, restore, rotate the password. → [Databases](https://cipi.sh/docs/databases)
- [5:49](https://cipi.sh/guides/cipi-academy-shell-tour#t=349) **PHP and Node.** Install a PHP version and switch the default; an app's PHP is set on the app. Node is installed by major version, checksum checked. → [PHP](https://cipi.sh/docs/php) · [Node.js](https://cipi.sh/docs/nodejs)
- [6:10](https://cipi.sh/guides/cipi-academy-shell-tour#t=370) **Page cache.** Nginx keeps the page PHP already made. Not the same as OPcache, which is already on: with OPcache PHP still runs. Signed-in visitors, carts and the admin are never cached. → [Page cache](https://cipi.sh/docs/page-cache)
- [6:35](https://cipi.sh/guides/cipi-academy-shell-tour#t=395) **Backups.** A nightly profile, to an S3 bucket or an SFTP server. For SFTP, Cipi makes a key on the server and shows you the public half. → [Backups](https://cipi.sh/docs/backups)
- [6:58](https://cipi.sh/guides/cipi-academy-shell-tour#t=418) **Firewall.** On from the install. Open a port, block an address on every port, set how many failed SSH logins earn a ban, lift a ban. CrowdSec is optional. → [Firewall](https://cipi.sh/docs/firewall) · [CrowdSec](https://cipi.sh/docs/crowdsec)
- [7:21](https://cipi.sh/guides/cipi-academy-shell-tour#t=441) **Zero Trust.** Cloudflare's tunnel, plus a mesh: Tailscale or NetBird. A database can be a TCP service on the tunnel, with its port closed. → [Zero Trust](https://cipi.sh/docs/zero-trust) · [Mesh network](https://cipi.sh/docs/mesh-network)

## 5. Watching it, and moving it

- [7:42](https://cipi.sh/guides/cipi-academy-shell-tour#t=462) **Monitor and metrics.** Every five minutes the monitor checks disk, load, certificates and HTTP errors. Metrics keep CPU, memory, requests and uptime per app for thirty days, and a heartbeat URL tells you the server is alive. → [Monitor](https://cipi.sh/docs/monitor) · [Metrics](https://cipi.sh/docs/metrics)
- [8:09](https://cipi.sh/guides/cipi-academy-shell-tour#t=489) **Notifications.** Email through SMTP, Resend or Amazon SES; Slack, Discord, Mattermost, Google Chat, Telegram, ntfy, Pushover and a signed webhook. → [Notifications](https://cipi.sh/docs/notifications)
- [8:30](https://cipi.sh/guides/cipi-academy-shell-tour#t=510) **Move a server.** `cipi sync` copies Laravel, custom, WordPress, Symfony, Laravel Rust and Laravel Go apps: check first, then push. The archive is encrypted on the source. → [Sync](https://cipi.sh/docs/sync)
- [8:55](https://cipi.sh/guides/cipi-academy-shell-tour#t=535) **Packages.** A closed list, each entry pinned and verified: Browsershot's Chrome, ffmpeg, OCR, the scanners, WP-CLI, and Meilisearch for Laravel Scout. → [Packages](https://cipi.sh/docs/packages)
- [9:17](https://cipi.sh/guides/cipi-academy-shell-tour#t=557) **Services, patches, compliance.** Restart or patch Nginx, the databases, Supervisor, fail2ban and PHP-FPM; the same patches can run every night. Compliance collects the evidence for your audits. → [Services](https://cipi.sh/docs/services) · [Compliance](https://cipi.sh/docs/compliance)

## 6. On top of the command line

- [9:40](https://cipi.sh/guides/cipi-academy-shell-tour#t=580) **API and panel.** `sudo cipi api` and a domain installs the REST API, checks DNS and can create a token. `sudo cipi gui` and a domain installs the web panel. → [REST API](https://cipi.sh/docs/api) · [Install the panel](https://cipi.sh/docs/gui-install)
- [10:03](https://cipi.sh/guides/cipi-academy-shell-tour#t=603) **Updates.** Check, or install. A policy can wait before a new release and require a signature; both are off by default. The first time you trust the key, compare its fingerprint with the one on cipi.sh. → [Self-update](https://cipi.sh/docs/self-update)
- [10:27](https://cipi.sh/guides/cipi-academy-shell-tour#t=627) **Wrap-up.** Install, apps and deploys, domains and HTTPS, databases, PHP and Node, cache, backups, the firewall, Zero Trust, notifications, and a way to move the server.

## Try it on your own server

Bring a fresh Ubuntu 24.04 or 26.04 VPS and a domain. The first command of the tour is the only one you need to start:

```bash
$ wget -O - https://cipi.sh/setup.sh | bash
```

The [Quickstart](https://cipi.sh/docs/quickstart) follows the same steps as the first two minutes, with every prompt explained. Prefer a browser for the day-to-day? The [GUI tour](https://cipi.sh/guides/cipi-academy-gui-tour) shows the web panel the same way, screen by screen.

## Reference docs

- [Quickstart](https://cipi.sh/docs/quickstart)
- [Install Cipi](https://cipi.sh/docs/installation)
- [Create an app](https://cipi.sh/docs/create-app)
- [Deploy & roll back](https://cipi.sh/docs/deploying)
- [cipi.yml](https://cipi.sh/docs/yml)
- [Backups to S3 & SFTP](https://cipi.sh/docs/backups)

## Questions

### Is the server in the video a real one?

Yes: a fresh Ubuntu server, reached over SSH, running the real installer and the real commands. The app names, domains and addresses are examples, like `shop.example.com`.

### Which version of Cipi does it show?

Cipi 5.26. Newer releases add commands, but everything in the tour still works the same way; `sudo cipi help` lists what your version has.

### Are there captions?

Yes, in English. Turn them on with the captions button of the player.

### Can I jump to one part?

Yes. Every chapter under the player is a link, and so is every timestamp on this page. You can also add `#t=` and the seconds to the address of this page, for example `#t=247` for cipi.yml.

### Can I download it?

Yes: the MP4 link is under the player. It plays offline in any video player, captions aside.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
