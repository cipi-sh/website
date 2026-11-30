# Companion tools & community

> Open-source tools that cover the gaps around a Cipi server, such as error tracking, analytics and object storage, and the Telegram channel for releases.

URL: https://cipi.sh/docs/community · Last updated: 2026-11-28 · Section: About

## Companion tools

Cipi deploys and runs your apps. Exception tracking, analytics or object storage are separate jobs, better done by separate tools. These projects cover the gaps around a Cipi server: same author, open source, all optional. Cipi depends on none of them.

### Around the server

| Tool | What it does | With Cipi |
| --- | --- | --- |
| [**conn**](https://conn.web.ap.it/) | SSH connection manager: save connections under aliases, connect with `conn to <alias>` | One alias for the `cipi` admin user and one per app user, instead of remembering hosts and ports |
| [**Johnny**](https://johnny.web.ap.it/) | S3-compatible object storage on your own VPS (Garage + Caddy), with a web panel, CLI and API | On a **separate** VPS, as the S3 destination for [`sudo cipi backup`](https://cipi.sh/docs/backups) or a Laravel disk: off-site, still yours |

### Monitoring and analytics

| Tool | What it does | With Cipi |
| --- | --- | --- |
| [**Boogle**](https://boogle.web.ap.it/) | Self-hosted exception tracker and uptime monitor for Laravel | [`sudo cipi monitor`](https://cipi.sh/docs/monitor) watches the server, Boogle the application from outside. Error payloads stay on your infrastructure |
| [**IndieStats**](https://indiestats.web.ap.it/) | Privacy-friendly web analytics on Laravel: no cookies, no consent banner | Deploy it with `sudo cipi app create` on a subdomain and track every site without sending visitor data anywhere |

### Application security

| Tool | What it does | With Cipi |
| --- | --- | --- |
| [**Checkpoint**](https://checkpoint.web.ap.it/) | Laravel security audit in one Artisan command: vulnerable dependencies, leaked secrets, injection risks | Cipi hardens the server, Checkpoint the code. Run it in CI before the deploy |
| [**Hackly**](https://hackly.web.ap.it/) | Authorized attack-surface and code scanning (Laravel/PHP SAST and SCA) with a Filament panel | A continuous vulnerability view across projects; runs on a Cipi server, pairs with [`sudo cipi compliance`](https://cipi.sh/docs/compliance) |

### Building Laravel apps

| Tool | What it does | With Cipi |
| --- | --- | --- |
| [**init**](https://init.web.ap.it/) | One command for a complete local Laravel + Filament stack on macOS, with Docker, SSL and a real subdomain | Start locally, push to Git, and let Cipi take over: [Git setup](https://cipi.sh/docs/git), [`cipi.yml`](https://cipi.sh/docs/yml), zero-downtime deploys |
| [**Larapilot**](https://larapilot.web.ap.it/) | Spec-driven AI workflow for Laravel via Laravel Boost: from product idea to reviewed code | Larapilot shapes the code; the [agent's MCP server](https://cipi.sh/docs/mcp) and the [Cipi API](https://cipi.sh/docs/api) let the same AI see and operate the running app |
| [**Studio**](https://studio.web.ap.it/) | Self-hosted, browser-based hub for teams building Laravel: each person's Claude Code writes and ships code, admins decide per project who sees and approves what, with previews, Git repositories, connectors, passwords and backups | Runs on its own Ubuntu VPS. Studio is where the team writes and reviews code; Cipi is where it goes live |

## Telegram channel

**Cipi on Telegram**

Releases, security notes and new guides land there first. GitHub stays the place for issues and pull requests; the channel isn't a support inbox.

[Join t.me/cipicloud](https://t.me/cipicloud)

## Contribute

| Where | For |
| --- | --- |
| [github.com/cipi-sh/cipi](https://github.com/cipi-sh/cipi) | Issues, pull requests, the changelog |
| [github.com/cipi-sh](https://github.com/cipi-sh) | Agent, API, panel, CLI client, SDK, WHMCS module, this website |
| [Telegram](https://t.me/cipicloud) | News and announcements |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
