---
title: "Cipi Academy: the shell tour"
seo_title: "Cipi Academy: the shell tour (video, 11 min) | Cipi"
description: An eleven-minute narrated video of the Cipi command line, from the one-line install on a fresh Ubuntu server to a Laravel app on HTTPS, then every command you use afterwards. With chapters, and notes for each part.
seo_description: Watch the Cipi command line in 11 minutes, from a fresh Ubuntu VPS to a Laravel app on HTTPS, then deploys, cipi.yml, backups and the firewall.
lead: Eleven minutes, one terminal. A fresh Ubuntu server becomes a host for a live Laravel app with HTTPS, then the tour walks through every other command Cipi has, one chapter per topic.
category: academy
order: 1
published: 2026-12-08
updated: 2026-12-08
video: shell
keywords: cipi video tour, cipi cli tutorial, laravel vps deploy video, cipi academy, self-hosted laravel deploy walkthrough
related:
  - cipi-academy-gui-tour
  - deploy-laravel-ubuntu-vps
  - what-cipi-can-do
docs:
  - quickstart
  - installation
  - create-app
  - deploying
  - yml
  - backups
faq:
  - Is the server in the video a real one? | Yes: a fresh Ubuntu server, reached over SSH, running the real installer and the real commands. The app names, domains and addresses are examples, like `shop.example.com`.
  - Which version of Cipi does it show? | Cipi 5.26. Newer releases add commands, but everything in the tour still works the same way; `sudo cipi help` lists what your version has.
  - Are there captions? | Yes, in English. Turn them on with the captions button of the player.
  - Can I jump to one part? | Yes. Every chapter under the player is a link, and so is every timestamp on this page. You can also add `#t=` and the seconds to the address of this page, for example `#t=247` for cipi.yml.
  - Can I download it? | Yes: the MP4 link is under the player. It plays offline in any video player, captions aside.
---
Cipi is a command line first: the web panel and the API sit on top of it, and everything they do goes through the same commands. This tour is that command line, start to finish, on a real server. Watch it end to end before your first install, or jump to the chapter you need: each one is a link.

<cipi-academy video="shell"></cipi-academy>

This is course 01 of the [Cipi Academy](/academy): the lessons by module, with a tick for each one you have watched, are on the Academy page.

Below, the tour in six parts, with the minute each topic starts and the page of the docs that goes deeper.

## 1. From a fresh server to HTTPS

The first two minutes are the whole path from a blank VPS to a live app. It is the same path as the [Quickstart](/docs/quickstart).

- [0:00](#t=0) **Install.** One line, run as root on a fresh Ubuntu server. The installer checks that it is on Ubuntu, on a real machine, then installs the stack: Nginx, MariaDB, Valkey, PHP, Composer, Deployer, Node, Supervisor, Certbot. SSH is locked to your key: the `cipi` user is the only way in, root can't log in over SSH and passwords are off. Before it changes anything, it shows the plan and waits. → [Install Cipi](/docs/installation)
- [0:55](#t=55) **Credentials.** The generated passwords are printed once, and nothing goes on until you confirm you saved them. Later, `sudo cipi credentials` shows them again.
- [1:07](#t=67) **Create an app.** With no flags, `sudo cipi app create` asks: the type (Laravel, then PHP-FPM), the username, the domain, the repository. Cipi builds the app's cell: its own user, database and Valkey, the `.env`, the PHP pool, the site, a queue worker and the scheduler, and it tests the deploy key. → [Create an app](/docs/create-app)
- [1:35](#t=95) **Deploy.** A release is built and swapped in; the last line names the release and how long it took. If a deploy fails, nothing is published and the previous release keeps serving. → [Deploy and roll back](/docs/deploying)
- [1:46](#t=106) **HTTPS.** A Let's Encrypt certificate, requested over HTTP and installed for you. → [SSL certificates](/docs/ssl)

## 2. Living with an app

- [1:54](#t=114) **`cipi help`** lists every command; `cipi help` and a topic shows every option of that command.
- [2:06](#t=126) **Manage apps.** List them, open one, change its branch or its environment, check the scheduler and the workers, suspend it, or make it the default site of the server. → [Manage apps](/docs/manage-apps)
- [2:20](#t=140) **Other kinds of app.** The same `create` makes [WordPress](/docs/wordpress-apps) and [Symfony](/docs/symfony-apps) apps from Git with zero-downtime releases, [Node](/docs/node-apps) apps as a single-page app, a static site or a server, and [Laravel Rust](/docs/laravel-rust) and [Laravel Go](/docs/laravel-go) apps.
- [2:42](#t=162) **Day to day.** Edit the environment file, run Artisan, open Tinker, run the whitelisted commands (Composer, npm, WP-CLI, the Symfony console), and read the logs of that app. → [Environment](/docs/environment) · [Artisan and logs](/docs/artisan-logs)
- [2:57](#t=177) **Queues, Horizon, Reverb, scheduler.** A worker is one queue; Horizon and Reverb turn on and off; the scheduler runs `schedule:run` on cron for that app. → [Workers](/docs/workers) · [Reverb](/docs/reverb) · [Scheduler](/docs/scheduler)
- [3:10](#t=190) **Octane.** FrankenPHP instead of PHP-FPM: create with `--octane`, or convert an app that already exists. → [Octane](/docs/octane)
- [3:32](#t=212) **Releases.** Snapshot the database before a deploy, roll back, list releases and history, see whether a deploy is running now, whoever started it, and read the hash-chained audit. → [Deploy audit](/docs/deploy-audit)

## 3. Git, cipi.yml and previews

- [3:49](#t=229) **Deploy key and webhook.** The deploy key reads a private repository; the webhook is where a push arrives. Automatic deploys are on by default; rotate the secret or register the hook again. → [Git](/docs/git) · [Auto-deploy](/docs/auto-deploy)
- [4:07](#t=247) **cipi.yml.** Workers, cron, domains, redirects and backups can live in the repository. `plan` shows what would change, `apply` writes it, and auto-apply runs it after every successful deploy. → [cipi.yml](/docs/yml)
- [4:27](#t=267) **The server's own domain.** One wildcard DNS name answers every app's Git webhook, so a Laravel app deploys on push without the agent package. The same name makes previews: a branch on its own hostname. → [Server domain](/docs/server-domain) · [Previews](/docs/preview-environments)
- [4:48](#t=288) **Names and certificates.** Aliases, `www` to the bare domain or the other way round, Let's Encrypt or a certificate of your own. → [Domains](/docs/domains)
- [5:08](#t=308) **Routing.** Redirect the whole app or one path; a reverse proxy sends one prefix to another service; Nginx directives are this app's own headers and limits. → [Redirects and proxies](/docs/redirects-proxies) · [Nginx](/docs/nginx)

## 4. The server

- [5:31](#t=331) **Databases.** MariaDB comes with Cipi, PostgreSQL is a command away. Create one for an app, link one that exists, back up, restore, rotate the password. → [Databases](/docs/databases)
- [5:49](#t=349) **PHP and Node.** Install a PHP version and switch the default; an app's PHP is set on the app. Node is installed by major version, checksum checked. → [PHP](/docs/php) · [Node.js](/docs/nodejs)
- [6:10](#t=370) **Page cache.** Nginx keeps the page PHP already made. Not the same as OPcache, which is already on: with OPcache PHP still runs. Signed-in visitors, carts and the admin are never cached. → [Page cache](/docs/page-cache)
- [6:35](#t=395) **Backups.** A nightly profile, to an S3 bucket or an SFTP server. For SFTP, Cipi makes a key on the server and shows you the public half. → [Backups](/docs/backups)
- [6:58](#t=418) **Firewall.** On from the install. Open a port, block an address on every port, set how many failed SSH logins earn a ban, lift a ban. CrowdSec is optional. → [Firewall](/docs/firewall) · [CrowdSec](/docs/crowdsec)
- [7:21](#t=441) **Zero Trust.** Cloudflare's tunnel, plus a mesh: Tailscale or NetBird. A database can be a TCP service on the tunnel, with its port closed. → [Zero Trust](/docs/zero-trust) · [Mesh network](/docs/mesh-network)

## 5. Watching it, and moving it

- [7:42](#t=462) **Monitor and metrics.** Every five minutes the monitor checks disk, load, certificates and HTTP errors. Metrics keep CPU, memory, requests and uptime per app for thirty days, and a heartbeat URL tells you the server is alive. → [Monitor](/docs/monitor) · [Metrics](/docs/metrics)
- [8:09](#t=489) **Notifications.** Email through SMTP, Resend or Amazon SES; Slack, Discord, Mattermost, Google Chat, Telegram, ntfy, Pushover and a signed webhook. → [Notifications](/docs/notifications)
- [8:30](#t=510) **Move a server.** `cipi sync` copies Laravel, custom, WordPress, Symfony, Laravel Rust and Laravel Go apps: check first, then push. The archive is encrypted on the source. → [Sync](/docs/sync)
- [8:55](#t=535) **Packages.** A closed list, each entry pinned and verified: Browsershot's Chrome, ffmpeg, OCR, the scanners, WP-CLI, and Meilisearch for Laravel Scout. → [Packages](/docs/packages)
- [9:17](#t=557) **Services, patches, compliance.** Restart or patch Nginx, the databases, Supervisor, fail2ban and PHP-FPM; the same patches can run every night. Compliance collects the evidence for your audits. → [Services](/docs/services) · [Compliance](/docs/compliance)

## 6. On top of the command line

- [9:40](#t=580) **API and panel.** `sudo cipi api` and a domain installs the REST API, checks DNS and can create a token. `sudo cipi gui` and a domain installs the web panel. → [REST API](/docs/api) · [Install the panel](/docs/gui-install)
- [10:03](#t=603) **Updates.** Check, or install. A policy can wait before a new release and require a signature; both are off by default. The first time you trust the key, compare its fingerprint with the one on cipi.sh. → [Self-update](/docs/self-update)
- [10:27](#t=627) **Wrap-up.** Install, apps and deploys, domains and HTTPS, databases, PHP and Node, cache, backups, the firewall, Zero Trust, notifications, and a way to move the server.

## Try it on your own server

Bring a fresh Ubuntu 24.04 or 26.04 VPS and a domain. The first command of the tour is the only one you need to start:

```bash
$ wget -O - https://cipi.sh/setup.sh | bash
```

The [Quickstart](/docs/quickstart) follows the same steps as the first two minutes, with every prompt explained. Prefer a browser for the day-to-day? The [GUI tour](/guides/cipi-academy-gui-tour) shows the web panel the same way, screen by screen.
