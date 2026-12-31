@section whats-new

What changed in Cipi, newest first, in a few lines and with where to read more. Every change is in the [changelog](https://github.com/cipi-sh/cipi/blob/latest/CHANGELOG.md). A server updates itself at night; `sudo cipi self-update` does it now, and `cipi version` says where it is.

## 6.3: ready-made applications {#v6-3}

31 December 2026. With the API 1.67.0 and the [panel](/docs/gui) 5.6.0.

<cipi-xv name="demo-marketplace"></cipi-xv>

| New | What it does | Read, watch |
| --- | --- | --- |
| **Marketplace** | 26 open source applications installed and configured: Matomo, Moodle, Kimai, WordPress and others. Database, settings, cron and administrator are done. From the shell, the panel and the API | [Docs](/docs/marketplace) · [Overview](/features/marketplace) · [Course](/guides/cipi-academy-marketplace-tour) |
| **A database elsewhere** | A Laravel, WordPress, Symfony, Laravel Rust or Laravel Go app on a managed database or on another server. Cipi connects before it makes anything | [Docs](/docs/create-app#database-elsewhere) · [Course](/guides/cipi-academy-elsewhere-tour) |
| **SQLite** | `--sqlite`: the data in a file of the app, in the backups too | [Docs](/docs/databases#sqlite) |
| **Queues on Redis** | `sudo cipi worker redis enable <app>` moves the `.env` and every worker, without Horizon | [Docs](/docs/workers#redis) · [Course](/guides/cipi-academy-redis-tour) |
| **The cache of a Laravel app** | `sudo cipi cache <app> store redis`, `file` or `database`: tried first, then moved | [Docs](/docs/valkey#cache-store) |
| **Your editor** | `sudo cipi app env <app>` opens the one in `$EDITOR`. nano is for when none is set | [Docs](/docs/environment) |
| **Brevo in the panel** | Domains with their DNS on Cloudflare, the `.env` lines, the log and the blocked addresses | [Docs](/docs/gui-connectors#brevo) · [Course](/guides/cipi-academy-brevo-tour) |

<cipi-xv name="demo-data"></cipi-xv>

**When you update.** On a server with MariaDB, MySQL or PostgreSQL nothing changes. On a server without a database server, a Laravel app that was never deployed goes to SQLite, and `sudo cipi deploy <app>` then works. An app that is live is not touched: if its `.env` names a database that is not there, the update says so.

## 6.2: servers without a database server {#v6-2}

28 December 2026.

| New | What it does | Read |
| --- | --- | --- |
| **No database server** | The installer can leave it out, for a server whose apps read their data somewhere else | [Docs](/docs/installation#database) |
| **Push to deploy for custom PHP apps** | Their webhook is on the [server's domain](/docs/server-domain), with no package in the app | [Docs](/docs/auto-deploy) |
| **Hub** | A repository on your own Git host, with its deploy key and its webhook made by Cipi | [Docs](/docs/git) |

## 6.1: what the panel may do to the server {#v6-1}

23 December 2026.

| New | What it does | Read |
| --- | --- | --- |
| **Access commands** | `sudo cipi api access-commands off`: the panel can no longer add an SSH key, send an app to another server or change where backups go. The shell still can | [Docs](/docs/api#access-commands) |
| **Who may call the API** | `--allow-ips=` from the first minute | [Docs](/docs/api#cipi-api-ip-whitelist) |
| **Cloudflare Tunnel** | The panel and the API open through it, and each visitor has their own address in the logs and in the limits | [Docs](/docs/zero-trust) |

## 6.0: in front of the public {#v6-0}

18 December 2026. A firewall for each app with a WAF, a security scanner, encryption at rest, a balancer, analytics, point-in-time recovery, an SMTP service, S3 storage, Docker services and a new panel. Each one is off until you ask for it: [Cipi 6, what's new and how to upgrade](/guides/cipi-6-whats-new-upgrade).

## Hear about the next one {#follow}

Releases are announced on the [Telegram channel](https://t.me/cipicloud) and on [GitHub](https://github.com/cipi-sh/cipi/releases). The [history](/docs/history) has the versions before 6.
