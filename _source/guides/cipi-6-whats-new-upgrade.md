---
title: "Cipi 6: what's new, and how to upgrade a server and its panel"
seo_title: "Cipi 6: what's new and how to upgrade from Cipi 5 | Cipi"
description: "Cipi 6 adds what a server in front of the public needs and used to take another product: a firewall and a WAF per app, a security scanner with a register of issues, encryption at rest, balancers across servers, the Optimizer, analytics, point-in-time recovery, an SMTP service, S3 storage, Docker services with your own Compose projects — and a new panel in React. What each one is for, what changes when a server updates (nothing, until you ask), and the order to update servers, the panel and API tokens."
seo_description: "What Cipi 6 adds — WAF, scanner, encryption, balancer, analytics, PITR, SMTP, S3, Docker projects, a React panel — and how to upgrade from Cipi 5."
lead: "Cipi 6 is the release that brings in what used to sit beside it: a WAF, a scanner, a balancer, a mail service, object storage. None of it turns itself on. Here is what there is, and how to get your servers and your panel onto it."
category: start
order: 1
published: 2026-12-19
updated: 2026-12-19
howto: yes
keywords: cipi 6, cipi 6 upgrade, cipi self-update major version, cipi panel 5 react, cipi api 1.63 abilities, waf per app nginx coraza, self-hosted security scanner php, point in time recovery mariadb, self-hosted smtp server, self-hosted s3 garage, docker compose next to laravel
docs:
  - server-commands
  - self-update
  - gui-maintenance
  - api
  - shield
  - security-scanner
  - encryption
  - balancer
  - optimizer
  - analytics
  - point-in-time-recovery
  - mailer
  - storage
  - docker-services
related:
  - what-cipi-can-do
  - waf-rate-limiting-laravel-wordpress
  - security-scan-laravel-wordpress-apps
  - docker-compose-projects-beside-laravel
faq:
  - Will updating to Cipi 6 change how my apps run? | No. Every new feature is off until you turn it on, for the server or for one app. The only thing the update writes is a rule of the page cache, so that WordPress kept in /wp/ (Bedrock, Radicle) never has its back office cached.
  - Do I have to update the panel at the same time? | No: the old panel keeps working with a Cipi 6 server, it just doesn't show the new features. The new panel works with Cipi 5 servers too, and says on each new page what a server needs to show it.
  - Why does my API token get 403 on the new routes? | A token made from a list of abilities has exactly that list. Add the new ones (shield-view, secscan-manage, docker-manage…), or use a --full-access token, which gets the abilities of every new release by itself.
  - Is Cipi 6 on Caddy now? | No, nginx stays. Caddy was weighed for this release: its automatic TLS is what Cipi already does with certbot, and the page cache, Shield, the WAF, the Optimizer and the balancer are written for nginx.
  - Can I hold a server back? | Yes: sudo cipi self-update policy --delay=12h waits that long before installing a new release; servers that should stay put can be updated by hand only.
---
> [!tip] This guide is about 6.0. The marketplace, a database elsewhere and the queues on Redis came with 6.3: [what each version added](/docs/whats-new).

## Nothing changes until you ask {#opt-in}

A Cipi server updates itself every night (03:50), so most servers will be on 6 without anyone logging in. That's safe because **every feature of Cipi 6 is off until it's asked for** — for the server, or for one app. The update installs the commands, extends the panel API's whitelist, and writes one thing: a page-cache rule so that WordPress kept in `/wp/` (Bedrock, Radicle) never has its back office cached ([#646](https://github.com/cipi-sh/cipi/issues/646)).

To see where a server is, or to update one now:

```bash
$ cipi version
$ sudo cipi self-update                       # now, instead of tonight
$ sudo cipi self-update policy --delay=12h    # or: new releases wait 12 hours on this server
```

## What's in it {#whats-new}

### In front of the apps {#security}

| | What it does | Start with |
| --- | --- | --- |
| [**Shield**](/docs/shield) | Rate limits by path, IP rules, blocked paths, refused bots — per app, inside nginx, before PHP runs | [WAF and rate limiting](/guides/waf-rate-limiting-laravel-wordpress) |
| [**The WAF**](/docs/shield) | OWASP Coraza with the Core Rule Set, per app, in `detect` (it writes down what it would block) or `block` | `sudo cipi shield shop waf detect` |
| [**Security Scanner**](/docs/security-scanner) | Checks written for the kind of app (Laravel, WordPress, Symfony, Node, Rust, Go), Trivy, Gitleaks, Nuclei, WPScan, ZAP on request; reports, a register of issues, the app's errors from its logs | [Scan your apps](/guides/security-scan-laravel-wordpress-apps) |
| [**Encryption at rest**](/docs/encryption) | The apps, the databases and the logs on a LUKS2 volume | [Encrypt a VPS disk](/guides/encrypt-vps-disk-at-rest) |
| [**SSH port**](/docs/ssh-port) | Moved in two steps: both ports answer until you confirm from the new one | [Change the SSH port](/guides/change-ssh-port-safely) |
| [**The visitor's real address**](/docs/real-ip) | Behind Cloudflare, another CDN, a load balancer, a tunnel, Tailscale or NetBird | [Real visitor IP](/guides/real-visitor-ip-behind-cdn-load-balancer) |

### Traffic {#traffic}

| | | |
| --- | --- | --- |
| [**Balancer**](/docs/balancer) | One name, several Cipi servers (or any backend) behind it — HTTP and TCP, health checks, drain, canary | [Two servers behind one name](/guides/load-balance-laravel-two-servers) |
| [**Optimizer**](/docs/optimizer) | Redirects, SEO tags, any element of a page, translations, performance rules — applied by nginx, without touching the code | [Fix SEO and translate without code](/guides/fix-seo-translate-site-without-code) |
| [**Traffic and analytics**](/docs/analytics) | What nginx served, now and for up to 24 months, per app — no cookie, no script | [Cookieless analytics](/guides/cookieless-analytics-nginx-logs) |

### Data, mail, storage, containers {#data}

| | | |
| --- | --- | --- |
| [**Point-in-time recovery**](/docs/point-in-time-recovery) and [**slow queries**](/docs/slow-queries) | A MariaDB or MySQL database as it was at any minute of the last days, into a new one beside it; the queries that cost the time | [Undo a bad migration](/guides/mysql-point-in-time-recovery-slow-queries) |
| [**WordPress updates**](/docs/wordpress-updates) | Core, plugins and themes with a snapshot first, and a way back | [Updates with rollback](/guides/wordpress-updates-rollback-agencies) |
| [**Cipi Mailer**](/docs/mailer) | An SMTP service for your domains: DKIM, the checks a recipient makes, a port of your choice | [SMTP with DKIM, SPF, DMARC](/guides/self-hosted-smtp-dkim-spf-dmarc) |
| [**Cipi Storage**](/docs/storage) | S3 object storage beside the apps (Garage), one bucket shared by several apps, buckets in a backup profile | [Self-hosted S3 for Laravel](/guides/self-hosted-s3-storage-laravel) |
| [**Docker services**](/docs/docker-services) | Presets, any image, or a Compose project of your own from Git or a file — checked before it runs, on `127.0.0.1` only | [Your own Compose projects](/guides/docker-compose-projects-beside-laravel) |
| [**Log forwarding**](/docs/log-forwarding) | Every app's logs and the server's, copied to a syslog server or a SIEM as they're written | [Logs to your SIEM](/guides/send-server-logs-to-siem) |
| [**PHP settings**](/docs/php#ini) | `php.ini` per server and per app, from the shell and the panel | [Upload size and memory per app](/guides/php-ini-upload-size-memory-per-app) |

### The panel {#panel}

The [web panel](/docs/gui-overview) is rewritten in React (Inertia, shadcn/ui), with every feature above in it, as far as a panel should reach: what can't be undone or would hand a server to someone else — a disk's key, the WAF's removal, where logs are sent — stays at the server's shell. Each person picks their own time zone and language. The panel works with Cipi 5 servers too: a new page says what a server needs to show it.

## Upgrading, in order {#upgrade}

**1. The servers.** They update themselves tonight; to do one now, `sudo cipi self-update`. Nothing of your apps changes. To keep a few servers back while you look at one, set a delay on them (`sudo cipi self-update policy --delay=24h`) or update that one by hand first.

**2. Each server's API**, if you use the panel, an SDK or an agent — it's what the new features are reached through:

```bash
$ sudo cipi api update
```

**3. The panel**, on the server that hosts it:

```bash
$ sudo cipi gui update            # the panel 5 and its migrations
$ sudo cipi gui upgrade           # instead, if anything looks off: rebuilt from scratch
```

**4. API tokens made from a list.** A token created with `--full-access` gets the abilities of a new release by itself. A token made from a list has exactly that list, so it gets `403` on the new routes until you add what it should reach:

| Area | Abilities |
| --- | --- |
| Shield and the WAF, the Security Scanner, balancers, the Optimizer, analytics | `shield-view` `shield-manage`, `secscan-view` `secscan-manage`, `balancer-view` `balancer-manage`, `optimizer-view` `optimizer-manage`, `analytics-view` `analytics-manage` |
| WordPress, Docker, the mail service, the storage | `wordpress-view` `wordpress-manage`, `docker-view` `docker-manage`, `mailer-view` `mailer-manage`, `storage-view` `storage-manage` |

The panel's own tokens are made by the panel; this is for the ones you made for scripts, CI and agents (`sudo cipi api token list`).

**5. cipi-cli and the PHP SDK**, if you use them: the new commands and methods need cipi-cli and `cipi/sdk` releases for Cipi 6, against an API 1.63 or later.

## Turning things on, a sensible first week {#first-week}

None of this is required; it's an order that pays for itself quickly on a server with public sites:

```bash
$ sudo cipi shield shop harden                    # the rules that fit the kind of app
$ sudo cipi waf install && sudo cipi shield shop waf detect   # watch what it would block for a few days
$ sudo cipi secscan shop on --profile=standard --schedule=weekly
$ sudo cipi db pitr on --days=7                    # a bad migration becomes a 15-minute problem
$ sudo cipi analytics shop on --retention=12 --anonymize
```

After a few days, `sudo cipi shield shop waf events` says what the WAF would have refused; when nothing in there is a real visitor, `waf block`.

## What isn't in 6 {#not-in}

Said so you don't look for it: downloading a database dump from the panel; a database shared between the servers behind a balancer (each backend needs its own data — Cipi doesn't replicate one); log forwarding to anything but syslog; point-in-time recovery for PostgreSQL; in the storage, a file browser, users and roles (that's [Johnny](/guides/johnny-s3-storage), a storage server of its own). And nginx stays: Caddy was weighed, and everything above is written for nginx.
