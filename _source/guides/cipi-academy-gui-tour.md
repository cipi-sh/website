---
title: "Cipi Academy: the GUI tour"
seo_title: "Cipi Academy: the web panel tour (video, 30 min) | Cipi"
description: A thirty-minute narrated video of Cipi GUI, the free self-hosted web panel for one Cipi server or a whole fleet, screen by screen. With chapters, and notes for each part.
seo_description: Watch the Cipi web panel in 30 minutes, screen by screen: fleet, apps and deploys, metrics, backups, the firewall, Zero Trust, your team and SSO.
lead: Thirty minutes in the browser. The real panel, on the demo it ships with: three fictional servers and realistic apps, from the fleet dashboard to deploys, backups, Zero Trust and your team.
category: academy
order: 2
published: 2026-12-08
updated: 2026-12-27
video: gui
keywords: cipi gui video, cipi web panel tour, laravel server panel demo, self-hosted laravel dashboard video, cipi academy
related:
  - cipi-academy-shell-tour
  - cipi-gui-and-api
  - preview-branches
docs:
  - gui-overview
  - gui-install
  - gui-connectors
  - gui-sso
  - metrics
  - backups
faq:
  - Is that the panel I get when I install it? | Yes. The tour runs the real panel, on the demo it ships with: three fictional servers and realistic apps. The interface is the one `sudo cipi gui` installs.
  - Do I need the panel? | No. Everything in this tour can be done with Cipi over SSH, as the [shell tour](/guides/cipi-academy-shell-tour) shows. The panel is optional, and removing it leaves every server as it was.
  - Does the panel keep my servers' data? | No. It keeps an encrypted API token per server and talks to each server through its REST API. Secrets you type for backups and notifications go to the server and are never sent back to the page.
  - Are there captions? | Yes, in English. Turn them on with the captions button of the player.
  - Can I jump to one part? | Yes. Every chapter under the player is a link, and so is every timestamp on this page. You can also add `#t=` and the seconds to the address of this page, for example `#t=994` for backups.
---
Cipi GUI is the web control panel for Cipi: a Laravel app that drives your servers through their [REST API](/docs/api). Cipi itself stays on the command line; the panel is a client of it, for your team, your clients, or you on a phone. This tour is every screen of it, in order.

For a case on the current React panel, [follow a missing deploy](/guides/cipi-academy-paneldeploy-tour), [read a week of traffic](/guides/cipi-academy-panelanalytics-tour) or [find a failing backend](/guides/cipi-academy-panelbalancers-tour). Each pairs the screen with a shell check.

> [!note] **The video shows the panel before Cipi 6.** Panel 5 is rewritten in React and adds the pages of Cipi 6 — Shield and the WAF, the Security Scanner, balancers, the Optimizer, analytics, Docker services and your own Compose projects, the mail service, the storage — in the same places: an app's tabs and a server's sections. Everything in this tour is still where it says. What's new is in [Cipi 6: what's new](/guides/cipi-6-whats-new-upgrade) and the [panel overview](/docs/gui-overview).

<cipi-academy video="gui"></cipi-academy>

This is course 02 of the [Cipi Academy](/academy): the lessons by module, with a tick for each one you have watched, are on the Academy page.

Below, the tour in eight parts, with the minute each topic starts and the page of the docs that goes deeper.

## 1. What the panel is, and signing in

- [0:00](#t=0) **A client of the API.** From the browser you manage one server, or a whole fleet. The panel keeps nothing about those servers except an encrypted API token: remove the panel, and every server is left as it was. → [Panel overview](/docs/gui-overview) · [Architecture](/docs/gui-architecture)
- [0:23](#t=23) **Install and sign in.** On a Cipi server, `sudo cipi gui` and a domain installs it: the host app, the PHP pool, the site, the scheduler and the first admin. You sign in with an email and a password; the theme follows the system, or the switch in the corner. → [Install the panel](/docs/gui-install)
- [0:45](#t=45) **Passkeys.** Face ID, Touch ID, Windows Hello, a phone or a security key: as the only step, or as the second step after the password. Where an admin requires two-factor, a passkey counts.

## 2. The fleet and the apps

- [1:11](#t=71) **The dashboard is the fleet.** Each server shows whether it answers, the name you gave it in the panel and its hostname. Addresses copy with a click.
- [1:31](#t=91) **Apps, on every server, in one list.** Laravel on PHP-FPM or Octane, Laravel Rust, Symfony, WordPress, Node with Next, Nuxt, SvelteKit, Astro, Remix or Vite. Filter by server and type (the address remembers), search by name, domain, alias, server or environment, and deploy from the row. Environment badges keep staging apart from production, and a branch preview sits under its app.
- [3:06](#t=186) **Create an app.** Pick the type and the server. A Laravel app can take a build command, run on every deploy before the release goes live. The environment can be any lowercase word, a wildcard can be the primary domain, and a public repository that isn't yours deploys over HTTPS, when you ask.
- [3:56](#t=236) **Work that takes time** runs in an overlay with live status and the command-line output. One-time secrets are listed with copy buttons, and the overlay tells you whether the deploy key can read the repository, or shows Git's error and the command that fixes it.

## 3. One app, tab by tab

- [4:26](#t=266) **Overview.** The user it runs as, the server's IP, the SSH command; PHP, Node, repository, branch, environment, domain; an HTTP health check and Meilisearch. Every tab is part of the address, so a view can be bookmarked.
- [4:53](#t=293) **Octane.** The PHP inside the FrankenPHP build next to the PHP of Composer, Artisan, cron and the workers, with one button to put them on the same version. → [Octane](/docs/octane)
- [5:22](#t=322) **Deploy.** Deploy, roll back, unlock, recreate the webhook and rotate its secret. The audit is a hash chain: who, from where, which commit, how long, and the log. A deploy already running shows its phase and a live tail, whoever started it. → [Deploy audit](/docs/deploy-audit)
- [5:51](#t=351) **cipi.yml.** The repository's file against the server: which file is read first, whether it's valid, the plan, the blockers, whether it's in sync. Apply it here, and turn auto-apply on or off. → [cipi.yml](/docs/yml)
- [6:09](#t=369) **Webhook and pipeline.** Where a push goes and who answers it, automatic deploys on or off, the secret on request. With one wildcard DNS name on the server, a Laravel app deploys on push without the agent package. → [Server domain](/docs/server-domain)
- [6:53](#t=413) **Routing, domains and SSL.** Redirects of the app or of a path, reverse proxies on a prefix, Nginx directives tested with `nginx -t` before the reload. Aliases, Let's Encrypt or your own certificate, force HTTPS, `www` or the bare domain. → [Redirects and proxies](/docs/redirects-proxies) · [Domains](/docs/domains)
- [7:46](#t=466) **Environment.** Edit the `.env` row by row, with secrets masked, or as text: paste a block and it splits into rows. Changed rows are highlighted before you save. → [Environment](/docs/environment)
- [8:14](#t=494) **Commands and logs.** Composer's `auth.json`, Artisan, a whitelist of one-click commands the admins edit, HTTP basic auth. Logs open on the app's own log, then Nginx, PHP-FPM, the workers and deploys; refresh live, or copy the view as Markdown. → [Artisan and logs](/docs/artisan-logs)
- [9:33](#t=573) **Metrics.** Requests per minute, server errors, health-check time, CPU and memory of the app's processes, PHP-FPM children, workers, and thirty days of uptime that read like a status page. → [Metrics](/docs/metrics)
- [10:10](#t=610) **Page cache and object cache.** Nginx keeps the page PHP made and answers the next visitor without running PHP; signed-in visitors, carts and the admin are never cached. WordPress can add a Valkey object cache of its own, and a Laravel app can get its own Valkey. → [Page cache](/docs/page-cache) · [Valkey](/docs/valkey)

## 4. Databases

- [12:00](#t=720) MariaDB and PostgreSQL of every server in one list. Create one, optionally for an app; back up, restore and rotate the password; link and unlink. A restore can upload a dump from your computer, SQL or gzipped, with a progress bar. Dropping a database stays on the command line, on purpose. → [Databases](/docs/databases)

## 5. One server

- [12:41](#t=761) **Overview.** Disk per app and per database, the hostname next to the panel's name. PHP versions and Node runtimes installed from here; database engines, services, health checks, SSH keys, Meilisearch and packages from a closed catalog. → [PHP](/docs/php) · [Packages](/docs/packages)
- [13:38](#t=818) **Server domain and previews.** One wildcard DNS name answers webhooks, offers a hostname for the API, and makes previews: a branch on its own hostname, with its own database and HTTPS, removed when the branch is deleted. → [Previews](/docs/preview-environments)
- [14:20](#t=860) **Metrics and monitor.** CPU, memory, load and network from an hour to thirty days, deploys and incidents on the charts, and the system monitor's checks with their thresholds. → [Monitor](/docs/monitor)
- [15:24](#t=924) **Notifications.** Every channel of the server: add, test, pause; choose what each one receives, and switch each trigger on or off. A secret is never sent back. → [Notifications](/docs/notifications)

## 6. Backups

- [16:34](#t=994) **Profiles and the matrix.** Every app and database against the profiles: what is taken, by which profile, where it goes, when it last ran, and what nobody backs up. Create, pause, run and verify a profile.
- [17:04](#t=1024) **S3 and SFTP.** AWS, Hetzner, Cloudflare R2, DigitalOcean Spaces, Backblaze, Scaleway or any S3 service, checked before anything is saved. SFTP to a VPS, a Hetzner Storage Box or a NAS, with a key made on the server. No password and no secret passes through the panel. → [Backups](/docs/backups)

## 7. Firewall and Zero Trust

- [18:35](#t=1115) **Firewall.** UFW, fail2ban and CrowdSec together: rules in UFW's order with the feature that owns each one, open and block, bans with what is left of each, lifted one at a time or all at once, Cloudflare real IP, HTTP/2 and HTTP/3. What keeps the server reachable is never closed from here. → [Firewall](/docs/firewall)
- [20:11](#t=1211) **Zero Trust.** The Cloudflare tunnel as Cloudflare sees it, read-only, and the mesh you manage: join Tailscale or NetBird, sign in once over the network, then close SSH and ports 80 and 443 to the world. A button the server would refuse is grey, with its reason. → [Zero Trust](/docs/zero-trust) · [Mesh network](/docs/mesh-network)

## 8. Moving apps, providers and people

- [22:06](#t=1326) **Transfer.** The same job as `cipi sync`: apps, databases and uploads to another server, in an archive encrypted on the source that never passes through the panel. → [Sync](/docs/sync)
- [23:00](#t=1380) **Updates, allow-list and connections.** Signed releases and a delay before installing; the IP allow-list of the server's API; servers added with a name, an address and a token, tested before they're saved. → [Self-update](/docs/self-update)
- [24:18](#t=1458) **Integrations.** Clouds, DNS, object storage, email, monitoring and security providers, any number of accounts each. Cloudflare from the panel: zones, records (a record's value can be one of your servers, by name), cache, SSL, tunnels, and mail DNS published in one click. → [Connectors](/docs/gui-connectors)
- [26:19](#t=1579) **Team.** Admins see everything; a user gets only what an admin grants, per server or per app: view, deploy, edit, environment, logs, commands, delete. Two-factor can be required for everyone, and invites are links that work once and expire in seven days.
- [27:28](#t=1648) **Settings and single sign-on.** Password, time zone, two-factor and passkeys; Microsoft Entra, Google Workspace, Okta, Keycloak and any OpenID Connect provider, beside the password or instead of it. → [Single sign-on](/docs/gui-sso)
- [29:06](#t=1746) **On a phone.** The apps list becomes cards, an app's tabs stack, and the navigation opens as a drawer.

## Install it on your server

The panel runs on one of your Cipi servers, on its own subdomain, and manages that server and any other you connect:

```bash
$ sudo cipi gui panel.example.com
```

[Install the panel](/docs/gui-install) covers DNS, the first admin and adding more servers; the [web panel page](/features/web-panel) has the screens side by side. And if you'd rather see the commands underneath, the [shell tour](/guides/cipi-academy-shell-tour) does the same job from SSH.
