# Cipi — Laravel & PHP? Consider it deployed.

> Cipi is a free, open-source (MIT) deploy platform that turns a fresh Ubuntu 24.04 or 26.04 VPS into a hardened hosting server for PHP. Laravel first — zero-downtime Git deploys, queues, Horizon, Reverb, Octane — and not Laravel only: WordPress, Symfony, any PHP app, Node frontends and static sites run beside it, each isolated. With an optional self-hosted web panel, a REST API and MCP servers for AI assistants. A self-hosted alternative to Laravel Forge, Ploi and Vito Deploy: no subscription, nothing leaves your server.

URL: https://cipi.sh/ · Last updated: 2026-12-31

The self-hosted deploy platform for PHP

## Laravel & PHP? Consider it deployed.

Cipi turns any Ubuntu server into a secure, production-grade platform for Laravel, WordPress, Symfony and any PHP app, with Laravel Rust and Laravel Go beside them. Zero-downtime deploys, isolation per app, backups, monitoring, a web panel, an API and AI assistants. On servers you own, free and open source.

[**New in 6.3** 26 applications, installed for you](https://cipi.sh/features/marketplace)

[Video: What is Cipi? (0:53)](https://cipi.sh/video/explainers/what-is-cipi.mp4). Meet Cipi, the self-hosted deploy platform for Laravel and PHP. You built the app; now it needs a home. One command turns a fresh Ubuntu VPS into a production server: Nginx, PHP 8.6, MariaDB, Valkey, Supervisor, a firewall and Fail2ban. Every app lives in its own isolated cell, with its own Linux user, PHP pool, database and Valkey: Laravel, WordPress, Symfony, Node, Laravel Rust and Laravel Go. Push to deploy: the new release is built next to the live one and swapped in one step, with zero downtime and instant rollback. HTTPS, encrypted backups, alerts, a web panel, a REST API and AI assistants through MCP are built in. Laravel and PHP? Consider it deployed.

`wget -O - https://cipi.sh/setup.sh | bash`

[Get started](https://cipi.sh/quickstart)

- Free, MIT licensed
- No account, no telemetry
- Any Ubuntu VPS

Runs

- Laravel
- WordPress
- Symfony
- Any PHP app
- Matomo, Moodle, Kimai New
- Node
- Laravel Rust New
- Laravel Go New
- Octane
- Horizon & Reverb
- Laravel
- WordPress
- Symfony
- Any PHP app
- Matomo, Moodle, Kimai New
- Node
- Laravel Rust New
- Laravel Go New
- Octane
- Horizon & Reverb

On

- Hetzner
- DigitalOcean
- AWS
- Vultr
- Linode
- OVHcloud
- Any Ubuntu server
- Your own rack
- Hetzner
- DigitalOcean
- AWS
- Vultr
- Linode
- OVHcloud
- Any Ubuntu server
- Your own rack

One platform

### Four ways in. The same engine underneath.

Every action goes through the same code path, whoever asks: you on the command line, your team in the browser, your CI through the API, or an AI assistant through MCP.

[How the pieces fit](https://cipi.sh/features/ecosystem)

#### A whole platform in one CLI

Install the stack, create apps, deploy, issue certificates, back up and restore over SSH. Each command does one thing, checks it, and tells you what happened.

- Hardened Ubuntu with Nginx, PHP 8.6, MariaDB or PostgreSQL, Valkey
- Seven app types and a marketplace, each app in its own isolated cell
- Shell completion, JSON output, scriptable

[Five-command quickstart](https://cipi.sh/docs/quickstart) [Watch the shell course](https://cipi.sh/academy)

See it run

### The terminal and the panel, exactly as they are.

No mock-ups: real sessions, filmed step by step. Press play, with the sound on.

[All videos](https://cipi.sh/help#videos)

Demo · Terminal · 0:36

#### From a fresh VPS to production

A real terminal session: install Cipi, create an app, deploy it and turn on HTTPS.

1. Install on a fresh Ubuntu server
2. Create the app
3. Deploy
4. Turn on HTTPS

[Video: From a fresh VPS to production (0:36)](https://cipi.sh/video/explainers/demo-first-app.mp4). The terminal on a fresh Ubuntu server. First the installer: one command, an SSH key pasted in, the stack installed. Then the app wizard: type, domain and repository, with the deploy key added to the Git provider. Then the first deploy, built beside the live release and switched in one step. Last, a Let’s Encrypt certificate, renewed automatically.

Demo · Web panel · 0:53

#### Create and ship an app in the panel

The real web panel: create an app, deploy it with its audit, and manage domains and HTTPS.

1. Create an app
2. Deploy and audit
3. Domains and HTTPS

[Video: Create and ship an app in the panel (0:53)](https://cipi.sh/video/explainers/demo-panel-apps.mp4). The Apps screen of the web panel; a new app with its type, domain and repository; the job that checks the deploy key and shows one-time credentials; the Deploy tab, the deploy log and the hash-chained audit; then the domains of the app, its certificate and the canonical host.

New in Cipi 6.3

### 26 applications, ready to sign in

Matomo, Moodle, Kimai, WordPress: choose one, give it a domain, read its password at the end. The database, the settings and the administrator are done. Open source, on your server.

[See the marketplace](https://cipi.sh/features/marketplace)

![Matomo, signed in after the installation](https://cipi.sh/img/marketplace/matomo.webp)

***Matomo** Full web analytics*

![Kanboard, signed in after the installation](https://cipi.sh/img/marketplace/kanboard.webp)

***Kanboard** Projects on a Kanban board*

![Kimai, signed in after the installation](https://cipi.sh/img/marketplace/kimai.webp)

***Kimai** Time tracking and invoices*

Demo · Terminal and panel · 0:44

#### The marketplace: from the list to the login

What an application needs, Matomo installed from the shell, and Kimai from the web panel.

1. What there is, and what it needs
2. Matomo, installed
3. The same, from the panel

[Video: The marketplace: from the list to the login (0:44)](https://cipi.sh/video/explainers/demo-marketplace.mp4). The list of the marketplace in the shell, and what Kimai needs: its licence, its database and what is on the server already. Then Matomo installed with one command, down to its address, its administrator and a password shown once. Last, the same from the web panel: New app, Marketplace, Kimai, and the box in its Overview that makes a new password and updates it.

- [**A database elsewhere, or SQLite** A managed one or another server, tried before the app is made](https://cipi.sh/docs/create-app#database-elsewhere)
- [**Queues and cache on Redis** One command each: the .env, the workers, the cached config](https://cipi.sh/docs/workers#redis)
- [**Brevo in the panel** Domains with their DNS, the log and what came back](https://cipi.sh/docs/gui-connectors#brevo)

[Everything in 6.3, and in the versions before](https://cipi.sh/docs/whats-new)

Features

### Everything a production server needs

Installed, wired together and kept up to date by Cipi, on your server. No add-ons to buy, no tier to unlock.

[All features](https://cipi.sh/features)

- [Zero-downtime deploys](https://cipi.sh/features/deploys): Push to deploy through a signed webhook, or deploy from CI. Atomic releases, health checks, automatic rollback, a preview per branch. Deploys

- [Laravel first. Not only PHP.](https://cipi.sh/features/runtimes): Laravel with queues, Horizon, Reverb and Octane; WordPress, Symfony and any PHP; Node frontends; Laravel Rust and Laravel Go. Runtimes

- [New](https://cipi.sh/features/serverless): Serverless on AWS Send heavy routes of a Laravel app to Lambda, or run all of it behind CloudFront with your server as the fallback. RDS, SQS, SES and S3 on demand. Serverless

- [Security & compliance](https://cipi.sh/security): Isolation per app, an AES-256 vault, nightly patches, Zero Trust, hash-chained audit trails and evidence for ISO 27001, SOC 2 and NIS2. Security

- [Backups & monitoring](https://cipi.sh/features/operations): Encrypted backups to S3 or SFTP, server-to-server sync, metrics and uptime history, health checks and alerts where your team lives. Operations

- [Configuration as code](https://cipi.sh/features/cipi-yml): PHP, workers, domains, health checks and backups in a `cipi.yml` next to your code: reviewed in pull requests, applied all or nothing. cipi.yml

Security

### Secure by default. Not an add-on.

A fresh Cipi server has no admin panel exposed, three open ports and every app walled off from the others. Then it keeps itself patched, and keeps the receipts.

- Firewall on 22, 80 and 443 only; Fail2ban and optional CrowdSec
- One Linux user, PHP pool, database and Valkey per app
- Configs, tokens and keys encrypted at rest with AES-256
- PHP and the stack patched every night, with a CVE report
- Zero Trust: Cloudflare Tunnel, Tailscale or NetBird
- Hash-chained ledgers of every deploy and every change

[Security & compliance](https://cipi.sh/security) [Read the security model](https://cipi.sh/docs/security-model)

[Video: Secure by default (1:01)](https://cipi.sh/video/explainers/security.mp4). Security on Cipi is the default, not an add-on or a paid tier. Only ports 22, 80 and 443 are open, and Fail2ban bans attackers after three attempts. If one app is hacked, a vulnerable plugin for example, it can't read the app next door: each app has its own Linux user, PHP-FPM pool, database user and Valkey. Secrets are encrypted at rest with AES-256, and backups are encrypted before they leave the server for S3 or SFTP. PHP and the whole stack are patched every night, with a CVE report. With Zero Trust no inbound port is left open: visitors come through a Cloudflare Tunnel, your team through a Tailscale or NetBird mesh. Every change is on the record, in hash-chained ledgers, and sudo cipi compliance collects evidence for ISO 27001, SOC 2 and NIS2.

**TLS 1.2 / 1.3** Modern ciphers, auto-renewed Let's Encrypt certificates

**AES-256 vault** Secrets, backups and sync archives encrypted

**ISO 27001 · SOC 2** Evidence reports with sudo cipi compliance

**NIS2 · GDPR** Controls mapped; data stays in your region

**Hash-chained audit** Deploys and admin actions, tamper-evident

**CVE patched nightly** PHP, Nginx, databases, one at a time

**SBOM** CycloneDX and SPDX for every app

**No telemetry** Nothing is sent anywhere, ever

Runtimes

#### Laravel first. Not only PHP.

Laravel gets the full treatment: queues, Horizon, Reverb, the scheduler and Octane on FrankenPHP, ready before the first deploy. WordPress, Symfony and any PHP app run beside it on their own PHP version. And Laravel for Rust and for Go are compiled on every deploy and switched blue/green, with zero downtime too.

- PHP 8.3 to 8.6, side by side
- MariaDB or PostgreSQL per app, Valkey per app
- Next.js, Nuxt, Astro and SPAs, built on deploy

[Explore runtimes](https://cipi.sh/features/runtimes) [Laravel Go docs](https://cipi.sh/docs/laravel-go)

[Video: Laravel first. Not only PHP. (0:45)](https://cipi.sh/video/explainers/not-only-php.mp4). Laravel first, not only PHP. Laravel gets the full treatment, ready before the first deploy: queues, Horizon, the scheduler, Reverb, Octane on FrankenPHP, zero-downtime deploys and cipi.yml. WordPress, Symfony and any PHP app run beside it, each in its own cell, on PHP versions side by side. And not only PHP: Laravel for Rust and Laravel for Go are compiled on every deploy; the new binary starts beside the old one and Nginx moves only once it answers. Node frontends such as Next.js, Nuxt and Astro too. Every app gets a database and a Valkey of its own, on MariaDB or PostgreSQL.

Serverless · new

#### Your server, plus the cloud when it pays off.

On a server in AWS, a Laravel app can run on Lambda too. Offload PDFs, exports and webhook storms to functions, or put the whole app behind CloudFront with your server as the fallback. One deploy moves both; one command goes back.

- Offload or primary mode, from the CLI, the panel or `cipi.yml`
- RDS, ElastiCache, SQS, SES and S3 per app
- `sudo cipi serverless eject` writes a plain Bref config: no lock-in

[Serverless on AWS](https://cipi.sh/features/serverless) [Offload your first route](https://cipi.sh/guides/laravel-lambda-offload-routes)

[Video: Serverless, when it pays off (0:46)](https://cipi.sh/video/explainers/serverless.mp4). Serverless, when it pays off: AWS Lambda for your Laravel app, driven by Cipi. A burst of PDFs and exports no longer slows the server down. In offload mode, heavy routes such as /pdf/ and /exports/ run on Lambda, one function per request, and the rest of the app stays on the server. In primary mode the whole app runs on Lambda behind CloudFront, static files come from S3, and the server stays as the fallback: failback is one command. It is all in cipi.yml, and one deploy moves the server and Lambda together; a rollback moves both too. Per app, you can also turn on RDS for the database, ElastiCache, SQS for queues, SES for e-mail and S3 for files.

### From a fresh VPS to HTTPS in five steps

Pick a step to watch it run. These are the real commands; the full walkthrough is in the [quickstart guide](https://cipi.sh/docs/quickstart).

Click the terminal to skip to the end of a step.

**New to servers, or after something else?** The Quickstart has guided paths, step by step: a VPS from zero, Laravel, WordPress, Symfony, backups, alerts, the panel, Cloudflare and more.

[Open the Quickstart](https://cipi.sh/quickstart)

Solutions

### Built for the people who ship PHP for a living

One platform, four ways of working. Each starts from a different problem.

[All solutions](https://cipi.sh/solutions)

- [Developers **Developers & freelancers** From a fresh VPS to a live app on HTTPS in about fifteen minutes, without a panel subscription.For developers](https://cipi.sh/solutions/developers)

- [Agencies **Many clients, one platform** Clients walled off from each other, team roles per server and per app, SSO and alerts.For agencies](https://cipi.sh/solutions/agencies)

- [IT & DevOps **A fleet you control** Your identity provider, Zero Trust, audit trails and compliance evidence in one command.For IT admins](https://cipi.sh/solutions/it-admins)

- [Hosting **Sell Laravel & PHP hosting** WHMCS orders become isolated apps with SSL. No fee per server or per account.For web hosters](https://cipi.sh/solutions/web-hosters)

**The same job as a server panel, without the panel bill.**

Monthly plan prices, before the server itself.

#### Laravel Forge

**$12–39**

SaaS, runs on forge.laravel.com

#### Ploi

**€8–30**

SaaS, plans by number of servers

#### Cipi

**$0**

Runs on your VPS. MIT licensed.

[See all comparisons](https://cipi.sh/alternatives) Forge, Ploi, Vito Deploy, Laravel Cloud, Coolify and 15 more, feature by feature.

### Learn Cipi by watching it run.

35 free video courses. Deploy an app from the shell or the panel, then follow one issue through both. Seven paths pair short videos with exercises you can try on a test server.

- **35** courses
- **81** minutes
- **312** lessons

[Open the Academy](https://cipi.sh/academy)

[Course 01 · 10:51 **The core**](https://cipi.sh/academy#shell) [Course 02 · 29:53 **The web panel**](https://cipi.sh/academy#gui) [Course 03 · 1:15 **Server settings in Git**](https://cipi.sh/academy#yml)

- **2019** In production since, now in its sixth major version
- **1.2k** Stars on GitHub, servers around the world
- **$0** MIT licensed: no subscription, no per-server fee
- **0** Telemetry: no account, no control plane, no phone-home

### Questions people ask before installing

#### What is Cipi?

Cipi is a free, open-source deploy platform you run on your own Ubuntu VPS. It is Laravel first — zero-downtime deploys, queues, Horizon, Reverb and Octane out of the box — and not Laravel only: WordPress, Symfony, any PHP app, Node frontends and static sites run beside it, each isolated. A single command installs the complete production stack (Nginx, PHP-FPM or Laravel Octane, MariaDB, Valkey, Supervisor).

#### Is Cipi only for Laravel?

No. Laravel apps get the most automation, and [WordPress](https://cipi.sh/docs/wordpress-apps) and [Symfony](https://cipi.sh/docs/symfony-apps) have app types of their own, deployed from Git with zero-downtime releases. A [custom app](https://cipi.sh/docs/custom-apps) hosts any other PHP site — or a WordPress uploaded over SFTP — with its own Linux user, PHP pool, database, HTTPS, page cache and backups, and a [Node app](https://cipi.sh/docs/node-apps) builds and serves a frontend. For custom apps, [a short guide](https://cipi.sh/guides/zero-downtime-php-deploys) sets up atomic releases with Deployer, GitHub Actions or GitLab CI.

#### Is Cipi free?

Yes. Cipi is 100% free and open source under the MIT license. You self-host it on your own server with no subscription or per-server fees.

#### How do I install Cipi?

Run a single command on a fresh Ubuntu VPS: `wget -O - https://cipi.sh/setup.sh | bash`. It installs and configures the full LEMP production stack automatically. The [quickstart](https://cipi.sh/docs/quickstart) walks through every step.

#### Is Cipi an alternative to Laravel Forge?

Yes. Cipi is a free, self-hosted, open-source alternative to Laravel Forge and similar deployment tools, giving you full control over your servers with zero recurring cost. See the [Laravel Forge comparison](https://cipi.sh/alternatives/laravel-forge).

#### Which servers does Cipi support?

Cipi runs on any Ubuntu VPS from providers like DigitalOcean, Hetzner, Vultr, Linode, AWS, and more, turning a single server into a multi-app LEMP hosting platform.

#### Does Cipi support Laravel Octane?

Yes. Cipi runs Laravel Octane on FrankenPHP natively: create Octane apps with `sudo cipi app create --octane` or convert existing apps with `sudo cipi app convert --to=octane`, running alongside classic PHP-FPM apps on the same server.

#### Does Cipi have a web control panel?

Yes, optionally. Cipi is CLI-first, but `sudo cipi gui yourdomain.com` installs a free, self-hosted web dashboard that manages one or more Cipi servers from the browser — apps, databases, SSL, deploys and logs.

#### Does Cipi send my data to external services?

No. Cipi is self-hosted and has no telemetry or phone-home: it runs on your VPS and never sends your apps, domains, keys or database credentials anywhere. It is open source (MIT), built in the EU, and stores configs, tokens and keys encrypted with AES-256-CBC through the Vault.

#### Can AI agents manage a Cipi server?

Yes. Cipi ships a dual MCP (Model Context Protocol) server, so MCP-compatible IDEs and AI agents can create apps, run deployments, manage SSL and databases through a structured API. See the [MCP server docs](https://cipi.sh/docs/mcp).

#### Is it safe for production?

Yes. Each app is isolated (own Linux user, PHP pool, database user and Valkey), PHP is patched every night, the firewall and Fail2ban are on by default, secrets are encrypted at rest, and deploys switch atomically with rollback. See the [security model](https://cipi.sh/docs/security-model).

#### How big a server do I need?

2 vCPU and 4 GB of RAM comfortably run several Laravel apps; 1–2 GB is enough for a small one. Any provider works: [Hetzner](https://cipi.sh/guides/cipi-hetzner), [DigitalOcean](https://cipi.sh/guides/cipi-digitalocean), [AWS](https://cipi.sh/guides/cipi-aws-ec2) and more.

#### Can I keep server settings in Git?

Yes, with [cipi.yml](https://cipi.sh/features/cipi-yml): PHP version, workers, domains, backups and deploy steps live next to your code, are reviewed in pull requests and applied all or nothing.

#### Is there a lock-in?

No. Your apps run on a standard Ubuntu stack (Nginx, PHP-FPM, MariaDB or PostgreSQL). You can move them anywhere with a Git checkout and a database dump.

#### Where do I hear about new releases?

On the [Telegram channel](https://t.me/cipicloud): releases and security notes first. Every release is also on GitHub and in the [history](https://cipi.sh/docs/history).

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
