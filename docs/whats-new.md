# What's new

> What each Cipi 6 release added: 26 ready-made applications, a database elsewhere or SQLite, queues and cache on Redis, Brevo, servers without a database.

URL: https://cipi.sh/docs/whats-new · Last updated: 2026-12-31 · Section: About

What changed in Cipi, newest first, in a few lines and with where to read more. Every change is in the [changelog](https://github.com/cipi-sh/cipi/blob/latest/CHANGELOG.md). A server updates itself at night; `sudo cipi self-update` does it now, and `cipi version` says where it is.

## 6.3: ready-made applications

31 December 2026. With the API 1.67.0 and the [panel](https://cipi.sh/docs/gui) 5.6.0.

[Video: The marketplace: from the list to the login (0:44)](https://cipi.sh/video/explainers/demo-marketplace.mp4). The list of the marketplace in the shell, and what Kimai needs: its licence, its database and what is on the server already. Then Matomo installed with one command, down to its address, its administrator and a password shown once. Last, the same from the web panel: New app, Marketplace, Kimai, and the box in its Overview that makes a new password and updates it.

| New | What it does | Read, watch |
| --- | --- | --- |
| **Marketplace** | 26 open source applications installed and configured: Matomo, Moodle, Kimai, WordPress and others. Database, settings, cron and administrator are done. From the shell, the panel and the API | [Docs](https://cipi.sh/docs/marketplace) · [Overview](https://cipi.sh/features/marketplace) · [Course](https://cipi.sh/guides/cipi-academy-marketplace-tour) |
| **A database elsewhere** | A Laravel, WordPress, Symfony, Laravel Rust or Laravel Go app on a managed database or on another server. Cipi connects before it makes anything | [Docs](https://cipi.sh/docs/create-app#database-elsewhere) · [Course](https://cipi.sh/guides/cipi-academy-elsewhere-tour) |
| **SQLite** | `--sqlite`: the data in a file of the app, in the backups too | [Docs](https://cipi.sh/docs/databases#sqlite) |
| **Queues on Redis** | `sudo cipi worker redis enable <app>` moves the `.env` and every worker, without Horizon | [Docs](https://cipi.sh/docs/workers#redis) · [Course](https://cipi.sh/guides/cipi-academy-redis-tour) |
| **The cache of a Laravel app** | `sudo cipi cache <app> store redis`, `file` or `database`: tried first, then moved | [Docs](https://cipi.sh/docs/valkey#cache-store) |
| **Your editor** | `sudo cipi app env <app>` opens the one in `$EDITOR`. nano is for when none is set | [Docs](https://cipi.sh/docs/environment) |
| **Brevo in the panel** | Domains with their DNS on Cloudflare, the `.env` lines, the log and the blocked addresses | [Docs](https://cipi.sh/docs/gui-connectors#brevo) · [Course](https://cipi.sh/guides/cipi-academy-brevo-tour) |

[Video: A database elsewhere, queues and cache on Redis (0:42)](https://cipi.sh/video/explainers/demo-data.mp4). A Laravel app created on a server that has no database server: Cipi connects to the database on another machine, then makes the app. The same choice in the web panel, with the connection tried first. Then two commands: one moves the queues of an app to Redis with its workers, the other moves its cache.

**When you update.** On a server with MariaDB, MySQL or PostgreSQL nothing changes. On a server without a database server, a Laravel app that was never deployed goes to SQLite, and `sudo cipi deploy <app>` then works. An app that is live is not touched: if its `.env` names a database that is not there, the update says so.

## 6.2: servers without a database server

28 December 2026.

| New | What it does | Read |
| --- | --- | --- |
| **No database server** | The installer can leave it out, for a server whose apps read their data somewhere else | [Docs](https://cipi.sh/docs/installation#database) |
| **Push to deploy for custom PHP apps** | Their webhook is on the [server's domain](https://cipi.sh/docs/server-domain), with no package in the app | [Docs](https://cipi.sh/docs/auto-deploy) |
| **Hub** | A repository on your own Git host, with its deploy key and its webhook made by Cipi | [Docs](https://cipi.sh/docs/git) |

## 6.1: what the panel may do to the server

23 December 2026.

| New | What it does | Read |
| --- | --- | --- |
| **Access commands** | `sudo cipi api access-commands off`: the panel can no longer add an SSH key, send an app to another server or change where backups go. The shell still can | [Docs](https://cipi.sh/docs/api#access-commands) |
| **Who may call the API** | `--allow-ips=` from the first minute | [Docs](https://cipi.sh/docs/api#cipi-api-ip-whitelist) |
| **Cloudflare Tunnel** | The panel and the API open through it, and each visitor has their own address in the logs and in the limits | [Docs](https://cipi.sh/docs/zero-trust) |

## 6.0: in front of the public

18 December 2026. A firewall for each app with a WAF, a security scanner, encryption at rest, a balancer, analytics, point-in-time recovery, an SMTP service, S3 storage, Docker services and a new panel. Each one is off until you ask for it: [Cipi 6, what's new and how to upgrade](https://cipi.sh/guides/cipi-6-whats-new-upgrade).

## Hear about the next one

Releases are announced on the [Telegram channel](https://t.me/cipicloud) and on [GitHub](https://github.com/cipi-sh/cipi/releases). The [history](https://cipi.sh/docs/history) has the versions before 6.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
