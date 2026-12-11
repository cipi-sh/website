# Cipi vs Easypanel

> Cipi vs Easypanel: a Docker dashboard compared with a native Laravel platform, with pros, cons and how to move apps from Easypanel to Cipi.

URL: https://cipi.sh/alternatives/easypanel · Last updated: 2026-11-23 · Easypanel: Self-hosted Docker PaaS · Free tier, paid plans · Prices and features from public pages; check them before deciding

## Choose Cipi if

- You want Laravel native, with config as code and MCP

## Choose Easypanel if

- You want a GUI over Docker for many stacks

## In 30 seconds

Easypanel is a modern dashboard for running Docker apps and databases on your server, with templates and a free tier. Cipi runs Laravel and PHP natively with the lifecycle built in. Choose Easypanel for a GUI over containers; choose Cipi for Laravel without containers, with `cipi.yml` and MCP.

## At a glance

|  | Cipi | Easypanel |
| --- | --- | --- |
| Price | Free, MIT | Free tier, paid plans |
| Model | Native stack | Docker containers |
| Interface | CLI, optional panel, API | Web dashboard |
| Laravel lifecycle | Built in | Generic containers |
| Server settings in Git | `cipi.yml` | Dashboard |
| AI assistants (MCP) | Built in | Not advertised |

Prices as published by Easypanel in November 2026; check [their site](https://easypanel.io) for the current ones.

## What Easypanel is

Easypanel is a server control panel built on Docker: you create projects with app services (from Git, images or Dockerfiles) and database services, with automatic HTTPS through its proxy.

## Pros and cons, honestly

**Where Easypanel is strong**

| Point | What it means for you |
| --- | --- |
| Clean dashboard | Easy to use for people who prefer a GUI. |
| Templates | Many apps in a few clicks. |
| Any stack | Through containers. |

**Where Easypanel falls short**

| Point | What it means for you |
| --- | --- |
| Containers for PHP | Extra layer and wiring for workers and scheduler. |
| Paid features | Some features need a paid plan. |

**Where Cipi is strong**

| Point | What it means for you |
| --- | --- |
| Free and open source | MIT licence, no subscription, no per-server or per-site fees. You pay only the server. |
| Lives on your server | No external control plane: nothing stops working if a vendor changes plans, prices or goes down. |
| Laravel built in | Zero-downtime releases, rollback, queues, Horizon, scheduler, Reverb, Octane, Meilisearch, health checks with auto-rollback. |
| Isolation by default | Every app has its own Linux user, PHP pool, database user and Valkey instance. |
| Configuration as code | `cipi.yml` keeps PHP, workers, domains, backups and deploy steps in the repository, planned and applied all or nothing. |
| Security on autopilot | PHP patched nightly, Nginx and services via autoupdate, firewall, Fail2ban, optional CrowdSec, malware integrity scans, encrypted secrets. |
| Built for automation and AI | Full CLI, REST API, PHP SDK, cipi-cli and two MCP servers for AI assistants, with guardrails and an audit trail. |

**Where Cipi falls short**

| Point | What it means for you |
| --- | --- |
| Not for every stack | Cipi runs Laravel, PHP and Node front ends natively. Go, Python, Rails or arbitrary Docker images aren't its job. |
| You create the server yourself | Cipi installs on a VPS you rent (Hetzner, DigitalOcean, AWS…). It doesn't create servers on cloud accounts for you. |
| Ubuntu LTS only | Ubuntu 24.04 or 26.04, on a full virtual machine. No other distributions, no containers. |
| Focused on apps | Laravel, PHP, Node front ends and static sites. No e-mail hosting, DNS server or reseller accounts. |
| No paid support desk | Help comes from the docs, GitHub and the Telegram channel. You (or your team) own the server. |

## Why teams choose Cipi instead

**No container layer for PHP.** Nginx and PHP-FPM (or Octane) run directly on the server: less memory, simpler debugging, logs where you expect them.

**Laravel's lifecycle built in.** Releases with rollback, workers, scheduler, Horizon, Reverb, Octane and health checks without writing Dockerfiles or compose files.

**Server care included.** Firewall, Fail2ban, nightly PHP patches, encrypted backups to S3 and monitoring.

## Where everything goes in Cipi

Every Easypanel feature you use today, and its place in Cipi. Use it as your migration checklist.

| In Easypanel | In Cipi | Docs |
| --- | --- | --- |
| App service | `sudo cipi app create` | [Create an app](https://cipi.sh/docs/create-app) |
| Environment | `sudo cipi app env` | [Environment](https://cipi.sh/docs/environment) |
| Database service | `sudo cipi db` | [Databases](https://cipi.sh/docs/databases) |
| Mounts / volumes | `/home/<app>/shared/storage` |  |
| Domains and HTTPS | `sudo cipi alias add`, `sudo cipi ssl install` | [SSL](https://cipi.sh/docs/ssl) |

## Moving to Cipi, step by step

Rebuild each Laravel app natively, dump databases from their containers, switch DNS.

**Before you start**

- Access to the Easypanel dashboard and SSH to the server.

Click a step to jump to it; the map follows you down the page.

1. **Take inventory** — apps, env, volumes
2. **Install Cipi** — on a new server
3. **Create the app** — natively, not in a container
4. **Copy the environment** — variables → .env
5. **Copy the data** — dump and volumes
6. **Workers and schedules** — Supervisor, cron
7. **Cut-over day** — DNS, HTTPS, done

### 1. Take inventory

For each app on Easypanel, note: the Git repository and branch, the build or Dockerfile, environment variables (the app service's **Environment** tab), attached databases, persistent volumes (uploads), workers and scheduled commands, domains. 

### 2. Install Cipi

Create a new VPS with Ubuntu 24.04 or 26.04 and run `wget -O - https://cipi.sh/setup.sh | bash`. Cipi runs PHP, Nginx and databases natively: no Docker needed. For PostgreSQL apps add `sudo cipi db install pgsql`.

### 3. Create the app

```bash
$ sudo cipi app create --user=shop --domain=shop.example.com \
    --repository=git@github.com:you/shop.git --branch=main --php=8.6
```

What the Dockerfile did, Cipi already does: PHP extensions, Composer, `npm run build` (`--node-build`), migrations. Commands specific to your image go in `deploy.post` of [cipi.yml](https://cipi.sh/features/cipi-yml). Node front ends become [Node apps](https://cipi.sh/docs/node-apps).

### 4. Copy the environment

Copy your variables from the app service's **Environment** tab into the app's `.env` with `sudo cipi app env shop`. Keep Cipi's `DB_*` and `REDIS_*` values: the database is now local.

> [!WARNING]
> Copy the **old `APP_KEY`** into the new app (`sudo cipi app env <app> --set=APP_KEY=base64:…`). With a different key, everyone is logged out and anything encrypted with `Crypt` (tokens, settings) can't be read any more.

### 5. Copy the data

Database:

```bash
# on the Easypanel server
$ docker ps --format '{{.Names}}' | grep -i -E 'postgres|mysql|mariadb'
$ docker exec CONTAINER pg_dump -U USER --no-owner --no-acl DBNAME > shop.sql
$ scp shop.sql cipi@NEW_IP:/tmp/ && ssh cipi@NEW_IP "sudo cipi db restore shop /tmp/shop.sql"
```

Files: copy files from the service's mounts (shown in the service settings) and `rsync` them to `/home/shop/shared/storage/app/`.

### Test before anyone sees it

You can open the new copy with your real domain **only on your computer**, before changing DNS. Add one line to your hosts file (`/etc/hosts` on macOS and Linux, `C:\Windows\System32\drivers\etc\hosts` on Windows):

```text
203.0.113.20   shop.example.com
```

Browse the site, log in, place a test order, check e-mails and queued jobs. Remove the line when you're done. (HTTPS will warn until the certificate is issued after the DNS switch; that's expected.)

### 6. Workers and schedules

Worker containers become Supervisor workers (`sudo cipi worker add shop --queue=…`), a Horizon container becomes `sudo cipi worker horizon enable shop`, and the scheduler container isn't needed: Cipi runs `schedule:run` every minute for every Laravel app.

### 7. Cut-over day

1. **Lower the DNS TTL** — a day before
   At your DNS provider, set the TTL of the domain's records to 300 seconds a day before the move. When you switch, the world follows within minutes instead of hours.
2. **Freeze the old app** — maintenance mode
   Put the old site in maintenance mode (`php artisan down` for Laravel) so nobody writes to the old database during the final copy.
3. **Final data copy** — last dump + files
   Dump the database again, copy it over and restore it with `sudo cipi db restore <app> <file>`. Re-run the files sync (`rsync`): only changes are copied, so it's quick.
4. **Switch DNS** — A record → new IP
   Point the domain's `A` (and `AAAA`) records at the Cipi server. Check with `dig +short yourdomain.com`.
5. **HTTPS** — cipi ssl install
   As soon as DNS answers with the new IP, run `sudo cipi ssl install <app>`. The certificate is issued in seconds and renews by itself.
6. **Keep the old one** — a week, then cancel
   Leave the old server stopped but intact for a week: going back is one DNS change. Then cancel the subscription and delete it.

### What doesn't move to Cipi

| Thing | What to do instead |
| --- | --- |
| Non-PHP services | Keep them on a container platform. |

## Questions

### Can I keep using a GUI?

Yes: Cipi's [web panel](https://cipi.sh/features/web-panel) is optional and self-hosted.

### How do I export a database from a container?

`docker exec CONTAINER pg_dump …` (or `mariadb-dump`), then `sudo cipi db restore`.

### Is Cipi really free?

Yes. Cipi is MIT licensed with no subscription, no per-server and no per-site fees. You pay only for the VPS, to the provider you choose.

### What do I need to run Cipi?

A VPS (full virtual machine) with Ubuntu 24.04 or 26.04, a public IPv4 and ports 22, 80 and 443. 2 GB of RAM is comfortable for a few apps. See [Installation](https://cipi.sh/docs/installation).

### Can I try Cipi without moving anything?

Yes. Install it on a new, cheap VPS, deploy a copy of one app and compare. Your current setup stays untouched until you change DNS.

### Is there a web dashboard?

Optional and self-hosted: the [Cipi web panel](https://cipi.sh/features/web-panel) manages several servers, with roles and SSO. Everything also works from the CLI and the [API](https://cipi.sh/features/api).

### Where do I get help?

The [docs](https://cipi.sh/docs/), the [guides](https://cipi.sh/guides/), GitHub issues, and the [Telegram channel](https://t.me/cipicloud) for releases and security notes. There's no paid support desk.

### Can Cipi host WordPress or non-Laravel PHP?

Yes, as [custom apps](https://cipi.sh/docs/custom-apps), each isolated with its own user, PHP pool and database. [WordPress guide](https://cipi.sh/guides/deploy-wordpress-custom-app).

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
