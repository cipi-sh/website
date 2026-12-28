# The Cipi ecosystem: one core, every way in

> Everything that makes up Cipi, and how it fits together: the server core, cipi.yml, the Cipi Agent, two MCP servers, the REST API, the web panel, the desktop app, cipi-cli, the PHP SDK and the WHMCS module.

URL: https://cipi.sh/features/ecosystem · Last updated: 2026-12-28

Ecosystem · 10 pieces, 1 core

## One core. Every way in.

Cipi starts as one command on a server. Around it grows a set of open-source pieces: settings in Git, an agent inside your app, MCP for your AI assistant, a REST API, a web panel, a desktop app, a CLI for your laptop, a PHP SDK and a WHMCS module. Use one, or all of them. They all end in the same place.

`wget -O - https://cipi.sh/setup.sh | bash`

[Explore the pieces](https://cipi.sh/features/ecosystem#pieces) [What do I need?](https://cipi.sh/features/ecosystem#pick)

- Free, MIT
- Self-hosted, no account
- Every client, one code path

- **10** Pieces, from the server to your billing system
- **1** Code path: every client ends in the same `cipi` commands
- **0** SaaS, accounts or data sent anywhere
- **MIT** Every repository, on github.com/cipi-sh

The pieces

### Every piece, and what it does

Four layers. The core does the work; everything else is a way to reach it, from your repository, your app, your browser, your desktop, your terminal, your code or your billing system.

[Cipi core](https://cipi.sh/features/ecosystem#core) [cipi.yml](https://cipi.sh/features/ecosystem#yml) [Cipi Agent](https://cipi.sh/features/ecosystem#agent) [MCP servers](https://cipi.sh/features/ecosystem#mcp) [REST API](https://cipi.sh/features/ecosystem#api) [Web panel](https://cipi.sh/features/ecosystem#gui) [Cipi Desktop](https://cipi.sh/features/ecosystem#desktop) [cipi-cli](https://cipi.sh/features/ecosystem#cli) [PHP SDK](https://cipi.sh/features/ecosystem#sdk) [WHMCS module](https://cipi.sh/features/ecosystem#whmcs)

01

### The core

Runs on every server. Free, MIT, no account, nothing phoning home.

#### Cipi core

`cipi`

Required

The server, in one command.

A CLI that installs a hardened Nginx, PHP, MariaDB or PostgreSQL, Valkey and Supervisor stack on Ubuntu, then creates and runs isolated apps on it. Everything else in the ecosystem ends here.

- Every app sealed off: its own Linux user, PHP pool, database, vhost and deploy key
- Zero-downtime releases, one-command rollback, health-checked auto-rollback
- Let's Encrypt over HTTP or Cloudflare DNS, wildcards included
- Encrypted backups to S3, `sudo cipi sync` between servers, monitor and alerts
- UFW, Fail2ban, CrowdSec, Cloudflare Zero Trust, nightly PHP patches

`wget -O - https://cipi.sh/setup.sh | bash`

[How it works](https://cipi.sh/docs/how-cipi-works) [Quickstart](https://cipi.sh/docs/quickstart) [cipi-sh/cipi](https://github.com/cipi-sh/cipi)

#### cipi.yml

`sudo cipi yml`

Built in

Server settings, in your repository.

One file next to your code describes how the server runs the app. Change it in a pull request: Cipi shows the plan and applies it, all or nothing.

- PHP version and ini, workers, Horizon, Reverb, scheduler
- Domains, redirects, proxies, extra databases, crons, backups
- `plan` before `apply`, or auto-apply on every deploy
- Refuses anything outside the app's own namespace

`sudo cipi yml plan shop`

[cipi.yml](https://cipi.sh/features/cipi-yml) [Reference](https://cipi.sh/docs/yml) [cipi-sh/cipi](https://github.com/cipi-sh/cipi)

02

### Inside your app

Optional packages that connect a Laravel app to its server and to your AI assistant.

#### Cipi Agent

`cipi/agent`

Laravel 12, 13

The app, connected to its server.

A Laravel package that gives your app what the server can't see from outside: a health endpoint, an MCP server, a GDPR-safe anonymizer and, if you want it inside the app, the signed push-to-deploy webhook — which Cipi also answers by itself on the server's own domain.

- Optional push-to-deploy webhook in the app (GitHub, GitLab, Bitbucket, Gitea, Azure DevOps)
- `/cipi/health`: database, cache, queue, storage, live release
- `cipi.yml` validation in CI and in your editor
- Anonymized database dumps for developers, staging and AI

`composer require cipi/agent`

[Docs](https://cipi.sh/docs/agent-install) [Guide](https://cipi.sh/guides/cipi-agent-laravel-mcp) [cipi-sh/agent](https://github.com/cipi-sh/agent)

#### MCP servers

`/cipi/mcp + /mcp`

Optional

AI on your real apps, with guardrails.

Two self-hosted MCP servers: one inside each app, one per server. Claude, Cursor or VS Code read real logs and schema, run safe commands and deploy.

- App MCP: health, logs, schema, capped queries, Artisan, deploy
- Server MCP: create apps, SSL, databases, backups
- SQL and Artisan guards, read-only mode, secrets redacted
- Every deploy recorded with who asked

`php artisan cipi:mcp`

[MCP for AI](https://cipi.sh/features/mcp) [Docs](https://cipi.sh/docs/mcp) [cipi-sh/agent](https://github.com/cipi-sh/agent)

03

### The automation layer

One API per server. Everything below talks to it, and it talks only to the core.

#### REST API

`cipi/api`

Optional

Every server, scriptable.

One command adds a REST API and an MCP endpoint to a server, on its own subdomain. The panel, cipi-cli, the SDK, WHMCS and your CI all speak to it.

- 100+ endpoints: apps, deploys, domains, SSL, data, `cipi.yml`
- Sanctum tokens with 40+ abilities, expiry and an IP allowlist
- Async jobs you can poll, OpenAPI and Swagger UI at `/docs`
- Calls an allowlist of `cipi` commands: destructive host operations stay on SSH

`sudo cipi api api.example.com`

[REST API](https://cipi.sh/features/api) [Reference](https://cipi.sh/docs/api) [cipi-sh/api](https://github.com/cipi-sh/api)

04

### Clients

Pick the ones that fit how you work. Skip them all and Cipi stays a lean CLI.

#### Cipi Desktop

`macOS · Linux`

API for servers only

Your sites here, your servers there.

One app for your computer. It runs your projects at `https://shop.test`, manages the Cipi servers they go live on, and keeps the passwords and connections in between.

- PHP, Node and databases per site, without Docker
- Every Cipi server and app: deploys, `.env`, logs, domains
- An encrypted vault with one-time codes, SSH, SFTP and a database client
- A toolbox: site and project checks, DNS, certificates, converters
- Imports from Herd, Valet, 1Password, Bitwarden and `~/.ssh/config`

![Cipi Desktop: local sites, their PHP versions and the services that run](https://cipi.sh/img/gui/desktop-overview-light.webp)

[Install](https://cipi.sh/docs/desktop-install) [Docs](https://cipi.sh/docs/desktop-overview) [Only for local sites](https://desktop.cipi.sh/) [Coming from Herd or Valet](https://cipi.sh/docs/desktop-clean-mac) [cipi-sh/desktop](https://github.com/cipi-sh/desktop)

#### Web panel

`cipi/gui`

Needs the API

Your whole fleet, in the browser.

A self-hosted Laravel panel for your team, your clients or you on a phone. Many servers under one login, through each server's API.

- Apps, deploys with live logs, databases, backups, logs and jobs
- Admins and users, per-server and per-app permissions, invite links
- TOTP two-factor and OpenID Connect single sign-on
- Light and dark themes, phone layout

`sudo cipi gui panel.example.com`

[Web panel](https://cipi.sh/features/web-panel) [Docs](https://cipi.sh/docs/gui-overview) [cipi-sh/gui](https://github.com/cipi-sh/gui)

#### cipi-cli

`cipi-cli`

Needs the API

Every server, from your laptop.

A single Go binary that manages your Cipi servers without SSH. One profile per server, so a fleet is one command away.

- Apps, deploys, `cipi.yml`, SSL, databases, PHP, services
- Profiles per server, tokens stored `0600`
- Linux and macOS, amd64 and arm64, SHA-256 checksums
- Anonymized dumps piped straight into your local database

`cipi-cli prod deploy shop`

[Docs](https://cipi.sh/docs/cli-client) [Download](https://github.com/cipi-sh/cli/releases) [cipi-sh/cli](https://github.com/cipi-sh/cli)

#### PHP SDK

`cipi/sdk`

Needs the API

Cipi, from your own PHP code.

A typed PHP client for the API. Build your own dashboard, onboarding flow or release tool from Laravel, Symfony or a plain script.

- Apps, deploys, `cipi.yml`, domains, databases, backups, server
- Writes return jobs: `$cipi->wait($job)` until done
- Laravel facade and config, auto-discovered on 11, 12 and 13
- Next to the agent, adds `panel_*` tools to the app's MCP

`composer require cipi/sdk`

[Docs](https://cipi.sh/docs/php-sdk) [REST API](https://cipi.sh/features/api) [cipi-sh/sdk](https://github.com/cipi-sh/sdk)

#### WHMCS module

`cipi-sh/whmcs`

Needs the API

Sell Laravel and PHP hosting on your servers.

The official provisioning module maps the WHMCS lifecycle to Cipi: orders create isolated apps, suspensions take them offline, terminations remove them.

- Create, suspend, unsuspend, change package, terminate
- Laravel or custom apps (WordPress, static, any PHP)
- Optional Let's Encrypt right after creation
- Drop-in for WHMCS 8.x, no Composer dependencies

`cp -r modules/servers/cipi ~/whmcs/modules/servers/`

[Docs](https://cipi.sh/docs/whmcs) [REST API](https://cipi.sh/features/api) [cipi-sh/whmcs](https://github.com/cipi-sh/whmcs)

Pick yours

### Which pieces do you need?

Pick how you work. The pieces you need light up; the rest can wait until you do.

[Cipi core](https://cipi.sh/features/ecosystem#core) [cipi.yml](https://cipi.sh/features/ecosystem#yml) [Cipi Agent](https://cipi.sh/features/ecosystem#agent) [MCP servers](https://cipi.sh/features/ecosystem#mcp) [REST API](https://cipi.sh/features/ecosystem#api) [Web panel](https://cipi.sh/features/ecosystem#gui) [Cipi Desktop](https://cipi.sh/features/ecosystem#desktop) [cipi-cli](https://cipi.sh/features/ecosystem#cli) [PHP SDK](https://cipi.sh/features/ecosystem#sdk) [WHMCS module](https://cipi.sh/features/ecosystem#whmcs)

Integrations

### Around the ecosystem

Companion projects by the same author that cover the jobs Cipi deliberately leaves out. Open source, all optional: Cipi depends on none of them.

[**Boogle** Exception tracking and uptime](https://boogle.web.ap.it/) [**Johnny** S3 storage on your own VPS](https://johnny.web.ap.it/) [**Checkpoint** Laravel security audit in CI](https://checkpoint.web.ap.it/) [**Hackly** Attack-surface and code scanning](https://hackly.web.ap.it/) [**IndieStats** Cookie-free web analytics](https://indiestats.web.ap.it/) [**conn** SSH connection manager](https://conn.web.ap.it/) [**Larapilot** Spec-driven AI workflow](https://larapilot.web.ap.it/) [**Studio** Claude Code hub for Laravel teams](https://studio.web.ap.it/)

[How each one works with Cipi](https://cipi.sh/docs/community)

FAQ

### Questions

#### Do I need every piece?

No. The core is the only required part, and on its own it's a complete server tool. Add the API when you want a panel, cipi-cli, the SDK or WHMCS; add the agent when you want push-to-deploy, health checks or MCP inside an app.

#### Do I need the web panel or Cipi Desktop?

The panel is for a team: it runs on a server, with users, roles and single sign-on. Cipi Desktop is for you: it runs on your Mac or Linux computer, next to your local sites, passwords and SSH connections. Both drive the same API, so you can use both.

#### What does it cost?

Nothing. Every piece is open source under the MIT license and runs on servers you own. There's no account, no subscription and no hosted control plane.

#### Which pieces need the REST API?

The web panel, cipi-cli, the PHP SDK and the WHMCS module are all clients of the API, so a server needs `sudo cipi api <domain>` and a token first. So is the Servers area of Cipi Desktop; its local sites and its vault need nothing on a server. The core, cipi.yml and the Cipi Agent work without it.

#### What's the difference between the agent and the API?

The agent (`cipi/agent`) lives inside one Laravel app and sees that app: its logs, schema, deploys and health. The API (`cipi/api`) runs on its own domain and manages the whole server: every app, domains, certificates, databases and backups. See [Agent vs API](https://cipi.sh/docs/mcp#agent-vs-api).

#### Can a client do something the CLI can't?

No. Every client ends in the same `cipi` commands you'd run over SSH, through an allowlist. Installing software, monitor thresholds and Zero Trust changes stay on the CLI by design.

#### Does anything send data to Cipi?

No. The core, the API, the panel and both MCP servers run on your machines. Nothing reports home.

Related

### Also part of Cipi

[Cipi **Web panel** A browser view of your whole fleet, with roles and SSO.](https://cipi.sh/features/web-panel) [Cipi **REST API** Every server, scriptable: tokens, abilities, jobs.](https://cipi.sh/features/api) [Cipi **MCP for AI** Claude, Cursor and VS Code on your apps, with guardrails.](https://cipi.sh/features/mcp) [Cipi **Ecosystem** Every piece of Cipi, from the core to WHMCS, and how they fit.](https://cipi.sh/features/ecosystem)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
