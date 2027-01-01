# Every Cipi feature, on one page

> Everything Cipi does on your own servers: zero-downtime deploys, Laravel, WordPress, Symfony, Rust and Go apps, AWS Lambda, security and compliance, backups and monitoring, a web panel, a REST API and MCP for AI.

URL: https://cipi.sh/features · Last updated: 2026-12-31

Features

## One platform for every PHP app you run.

Provisioning, deploys, domains, databases, backups, monitoring and security, on servers you own. Everything below ships in the same free, open-source project: no tiers, no add-ons.

[Get started](https://cipi.sh/quickstart) [Compare with Forge and Ploi](https://cipi.sh/alternatives)

- MIT, every feature
- CLI, panel, API, MCP
- Ubuntu 24.04 & 26.04

[Video: What is Cipi? (0:53)](https://cipi.sh/video/explainers/what-is-cipi.mp4). Meet Cipi, the self-hosted deploy platform for Laravel and PHP. You built the app; now it needs a home. One command turns a fresh Ubuntu VPS into a production server: Nginx, PHP 8.6, MariaDB, Valkey, Supervisor, a firewall and Fail2ban. Every app lives in its own isolated cell, with its own Linux user, PHP pool, database and Valkey: Laravel, WordPress, Symfony, Node, Laravel Rust and Laravel Go. Push to deploy: the new release is built next to the live one and swapped in one step, with zero downtime and instant rollback. HTTPS, encrypted backups, alerts, a web panel, a REST API and AI assistants through MCP are built in. Laravel and PHP? Consider it deployed.

- **7** App types: Laravel, WordPress, Symfony, PHP, Node, Laravel Rust, Laravel Go
- **26** Ready-made applications in the marketplace
- **34** Connectors: clouds, DNS, storage, e-mail, monitoring
- **$0** For every feature, on every server

Highlights

### Start where it matters to you

Each area has its own page, with the explainer video, real screens and the commands behind it.

- [Zero-downtime deploys](https://cipi.sh/features/deploys): Signed push-to-deploy webhooks or your CI, atomic releases, health-checked rollbacks and previews per branch. Deploys

- [Runtimes: PHP, Rust & Go](https://cipi.sh/features/runtimes): Laravel first, then WordPress, Symfony, any PHP and Node, plus Laravel Rust and Laravel Go, compiled on deploy. Runtimes

- [New](https://cipi.sh/features/marketplace): Marketplace Matomo, Moodle, Kimai, WordPress and 22 more open source applications, installed and configured, down to the login. Marketplace

- [New](https://cipi.sh/features/serverless): Serverless on AWS Lambda for a few routes or for the whole app, and RDS, ElastiCache, SQS, SES and S3 when an app needs them. Serverless

- [Security & compliance](https://cipi.sh/security): Isolation, encryption, patching, Zero Trust, tamper-evident audit trails and compliance evidence. Security

- [Backups & monitoring](https://cipi.sh/features/operations): Encrypted backups to S3 and SFTP, migrations between servers, metrics, uptime history and alerts. Operations

- [Web panel](https://cipi.sh/features/web-panel): Every server and every app in the browser, with roles, SSO and passkeys. Hosted by you, on a server of yours. Web panel

- [Configuration as code](https://cipi.sh/features/cipi-yml): PHP, workers, domains and backups in a `cipi.yml` next to your code, reviewed in pull requests. cipi.yml

- [Panel, API, MCP & more](https://cipi.sh/features/ecosystem): The web panel, the desktop app, the REST API, the PHP SDK, cipi-cli, MCP for AI and the WHMCS module, around one core. Ecosystem

Feature index

### Everything Cipi does

Every item links to its documentation.

[Deploy](https://cipi.sh/features#f-deploy) [Apps & runtimes](https://cipi.sh/features#f-apps) [Domains & SSL](https://cipi.sh/features#f-domains) [Data](https://cipi.sh/features#f-data) [Operations](https://cipi.sh/features#f-ops) [Security](https://cipi.sh/features#f-security) [Interfaces](https://cipi.sh/features#f-interfaces)

#### Deploy

Releases built next to the live one, switched in one step, rolled back in one.

[Deploys overview →](https://cipi.sh/features/deploys)

- [**Push to deploy** Signed webhooks from six Git providers](https://cipi.sh/docs/auto-deploy)
- [**CI/CD recipes** GitHub Actions, GitLab, Bitbucket, Azure, CircleCI](https://cipi.sh/docs/ci-pipelines)
- [**Zero-downtime releases** Atomic switch, instant rollback, release history](https://cipi.sh/docs/deploying)
- [**Health-checked rollback** A failing release goes back on its own](https://cipi.sh/docs/health-checks)
- [**Preview environments** A live URL for every branch or pull request](https://cipi.sh/docs/preview-environments)
- [**Safe deploy** Backups and database snapshots before migrations](https://cipi.sh/docs/safe-deploy)
- [**Deploy audit ledger** Hash-chained: who deployed what, from where](https://cipi.sh/docs/deploy-audit)
- [**Jenkins & CodeDeploy** Ready-made Jenkinsfile and AWS CodeDeploy](https://cipi.sh/docs/jenkins)
- [**Deploy notifications** Hear about successes and failures](https://cipi.sh/docs/deploy-notifications)

#### Apps & runtimes

Each app is a cell: its own Linux user, PHP pool, database and Valkey.

[Runtimes overview →](https://cipi.sh/features/runtimes)

- [**Laravel** Queues, scheduler, the full treatment](https://cipi.sh/docs/create-app)
- [**Octane on FrankenPHP** Next to PHP-FPM apps, pinned builds](https://cipi.sh/docs/octane)
- [**Queues & Horizon** Supervisor workers per app](https://cipi.sh/docs/workers)
- [**Queues on Redis** The .env and every worker, in one command](https://cipi.sh/docs/workers#redis)
- [**Reverb WebSockets** Behind Nginx, one flag](https://cipi.sh/docs/reverb)
- [**WordPress from Git** Classic, Bedrock or Radicle, zero downtime](https://cipi.sh/docs/wordpress-apps)
- [**Symfony** Composer, AssetMapper, Doctrine migrations](https://cipi.sh/docs/symfony-apps)
- [**Laravel Rust** Compiled on deploy, switched blue/green](https://cipi.sh/docs/laravel-rust)
- [**Laravel Go** go build on deploy, switched blue/green](https://cipi.sh/docs/laravel-go)
- [**Marketplace** Matomo, Moodle, Kimai, WordPress: ready-made, installed](https://cipi.sh/features/marketplace)
- [**Node apps** SPA, static and SSR frontends](https://cipi.sh/docs/node-apps)
- [**Custom PHP & static** Any PHP app or CMS, SFTP sites](https://cipi.sh/docs/custom-apps)
- [**PHP versions** 8.3 to 8.6 side by side, php.ini per app](https://cipi.sh/docs/php)
- [**Page cache** Nginx answers without PHP, per app](https://cipi.sh/docs/page-cache)
- [**Limits & suspension** CPU, memory and disk caps per app](https://cipi.sh/docs/limits)
- [**PHP JIT per app** On or off, app by app](https://cipi.sh/docs/php-jit)
- [**Shared directories** What survives a deploy](https://cipi.sh/docs/shared-directories)

#### Domains & SSL

Certificates that renew themselves, and every way to route a name.

[Domains docs →](https://cipi.sh/docs/domains)

- [**Let's Encrypt** Issued and renewed automatically](https://cipi.sh/docs/ssl)
- [**Wildcard domains** Tenant subdomains, one certificate](https://cipi.sh/docs/wildcard-domains)
- [**Aliases & www** Primary domains, aliases, redirects](https://cipi.sh/docs/domains)
- [**HTTP/2 & HTTP/3** Opt-in, per server](https://cipi.sh/docs/nginx)
- [**Redirects & proxies** Per app, without editing Nginx](https://cipi.sh/docs/redirects-proxies)
- [**Server domain** Webhooks, previews and the API on one name](https://cipi.sh/docs/server-domain)

#### Data

A database and a cache of their own for every app, on the server or on AWS.

[Databases docs →](https://cipi.sh/docs/databases)

- [**MariaDB & PostgreSQL** Create, back up, restore, rotate passwords](https://cipi.sh/docs/databases)
- [**A database elsewhere** A managed one or another server, tried first](https://cipi.sh/docs/create-app#database-elsewhere)
- [**SQLite** A file per app, in the backups](https://cipi.sh/docs/databases#sqlite)
- [**Cache on Redis or file** Moved in one command, back in another](https://cipi.sh/docs/valkey#cache-store)
- [**Valkey per app** Cache, sessions and queues, isolated](https://cipi.sh/docs/valkey)
- [**Meilisearch** Opt-in, for Laravel Scout](https://cipi.sh/docs/search)
- [**Database anonymizer** Production data without personal data](https://cipi.sh/docs/anonymizer)
- [**RDS, ElastiCache, SQS** On AWS, per app, when you want them](https://cipi.sh/docs/aws)
- [**MySQL** Instead of MariaDB, if you prefer](https://cipi.sh/guides/laravel-mysql-instead-of-mariadb)

#### Operations

Backups you can restore, numbers you can trust, alerts that reach someone.

[Operations overview →](https://cipi.sh/features/operations)

- [**Backups to S3 & SFTP** Scheduled, encrypted, verified](https://cipi.sh/docs/backups)
- [**Server sync & migration** Move or replicate apps between servers](https://cipi.sh/docs/sync)
- [**Metrics & uptime** Every minute for 7 days, 30 days in rollups](https://cipi.sh/docs/metrics)
- [**Server monitor** Disk, certificates, services, 5xx](https://cipi.sh/docs/monitor)
- [**Notifications** E-mail, Resend, SES, Slack, Telegram, webhooks](https://cipi.sh/docs/notifications)
- [**Log retention** Per class of log, sealed against edits](https://cipi.sh/docs/log-retention)
- [**Stack upgrades** Nginx, databases, Valkey, Node](https://cipi.sh/docs/stack-upgrades)
- [**Disk usage** For the server and every app](https://cipi.sh/docs/disk)
- [**Packages** Browsershot, ffmpeg, OCR, WP-CLI, Claude Code](https://cipi.sh/docs/packages)

#### Security

Secure by default, with the receipts to prove it.

[Security overview →](https://cipi.sh/security)

- [**Security model** What Cipi isolates, hardens and encrypts](https://cipi.sh/docs/security-model)
- [**Firewall & bans** UFW, Fail2ban, blocked addresses](https://cipi.sh/docs/firewall)
- [**CrowdSec** Community blocklists, opt-in](https://cipi.sh/docs/crowdsec)
- [**Vault & encryption** AES-256 at rest](https://cipi.sh/docs/vault)
- [**Cloudflare Zero Trust** Tunnel, Access, closed ports](https://cipi.sh/docs/zero-trust)
- [**Tailscale & NetBird** A private way in for your team](https://cipi.sh/docs/mesh-network)
- [**Malware scan** Nightly, on app files](https://cipi.sh/docs/malware-scan)
- [**Compliance evidence** ISO 27001, SOC 2, NIS2](https://cipi.sh/docs/compliance)
- [**SBOM** CycloneDX and SPDX for every app](https://cipi.sh/docs/sbom)

#### Interfaces

One engine, many ways in. Use the ones you like.

[Ecosystem →](https://cipi.sh/features/ecosystem)

- [**The CLI** Every feature over SSH](https://cipi.sh/docs/quickstart)
- [**Web panel** Many servers, roles, SSO, passkeys](https://cipi.sh/features/web-panel)
- [**REST API** Scoped tokens, jobs, audit trail](https://cipi.sh/features/api)
- [**PHP SDK** cipi/sdk for Laravel and any PHP](https://cipi.sh/docs/php-sdk)
- [**Cipi Desktop** Local sites, servers and a vault, on your computer](https://cipi.sh/docs/desktop-overview)
- [**cipi-cli** Your servers from your own terminal](https://cipi.sh/docs/cli-client)
- [**MCP for AI** Claude, Cursor, VS Code, with guardrails](https://cipi.sh/features/mcp)
- [**WHMCS module** Sell hosting from your billing panel](https://cipi.sh/docs/whmcs)
- [**cipi.yml** Configuration as code, per environment](https://cipi.sh/features/cipi-yml)
- [**34 connectors** Clouds, DNS, storage, e-mail, monitoring](https://cipi.sh/docs/gui-connectors)

Videos

### See it run, or see it drawn

Demos of the real terminal and panel, and hand-drawn explainers a minute at a time. Click one to watch, with the sound on.

[Narrated courses in the Academy](https://cipi.sh/academy)

#### Product demos The real terminal and the real panel, step by step

[*0:36* Demo · Terminal **From a fresh VPS to production** A real terminal session: install Cipi, create an app, deploy it and turn on HTTPS.](https://cipi.sh/quickstart) [*0:41* Demo · Terminal **Deploy, roll back, preview** Releases kept on disk, a push that deploys, a preview for a branch and health checks, in the shell.](https://cipi.sh/features/deploys) [*0:43* Demo · Terminal **Every app type, one server** WordPress from Git, Symfony with PostgreSQL, and blue/green deploys of Laravel Rust and Laravel Go.](https://cipi.sh/features/runtimes) [*0:50* Demo · Terminal **Operate and secure** Backups to S3, per-minute metrics, alert channels and the firewall, from the shell.](https://cipi.sh/features/operations) [*0:53* Demo · Web panel **Create and ship an app in the panel** The real web panel: create an app, deploy it with its audit, and manage domains and HTTPS.](https://cipi.sh/features/web-panel) [*1:11* Demo · Web panel **Watch your servers in the panel** Fleet health, per-minute metrics with deploys marked, and alerts per channel, in the browser.](https://cipi.sh/features/operations) [*0:40* Demo · Web panel **Environment, data and team in the panel** Masked secrets in .env, databases across servers, and invites with per-app abilities.](https://cipi.sh/features/web-panel) [*0:44* Demo · Terminal and panel **The marketplace: from the list to the login** What an application needs, Matomo installed from the shell, and Kimai from the web panel.](https://cipi.sh/features/marketplace) [*0:42* Demo · Terminal and panel **A database elsewhere, queues and cache on Redis** An app on a database of another machine, then its queues and its cache moved to Redis.](https://cipi.sh/docs/create-app)

#### Explainers What Cipi does, drawn in a minute

[*0:53* Explainer **What is Cipi?** The whole platform in under a minute: one command, isolated apps, zero-downtime deploys and everything around them.](https://cipi.sh/features) [*1:01* Explainer **Secure by default** Firewall and bans, isolated apps, an encrypted vault, nightly patches, Zero Trust and an audit trail your auditor accepts.](https://cipi.sh/security) [*0:46* Explainer **Serverless, when it pays off** Offload heavy routes of a Laravel app to AWS Lambda, or run the whole app behind CloudFront with your server as the fallback.](https://cipi.sh/features/serverless) [*0:45* Explainer **AI on production, with guardrails** Claude, Cursor or VS Code read your real logs, schema and deploys through two MCP servers that run on your own machines.](https://cipi.sh/features/mcp) [*0:46* Explainer **Deploys nobody notices** Push to deploy with a signed webhook, atomic releases, health-checked rollbacks and a live preview for every branch.](https://cipi.sh/features/deploys) [*0:45* Explainer **Laravel first. Not only PHP.** Laravel with queues, Horizon, Reverb and Octane; WordPress, Symfony and any PHP; Laravel Rust and Laravel Go, compiled and switched blue/green.](https://cipi.sh/features/runtimes) [*0:36* Explainer **For developers and freelancers** From a fresh VPS to a live app on HTTPS in about fifteen minutes, with no panel subscription.](https://cipi.sh/solutions/developers) [*0:38* Explainer **For agencies** Many clients on one server, each walled off; team roles, two-factor login, SSO and alerts where your team lives.](https://cipi.sh/solutions/agencies) [*0:37* Explainer **For IT admins and DevOps teams** A fleet behind your identity provider, compliance evidence in one command and no telemetry.](https://cipi.sh/solutions/it-admins) [*0:38* Explainer **For web hosters** WHMCS orders become isolated apps with SSL; suspend, upgrade and terminate from billing, with no per-account fees.](https://cipi.sh/solutions/web-hosters) [*0:39* Explainer **A tour of the web panel** Real screens of the optional, self-hosted panel: dashboard, apps, deploys, metrics, firewall and alerts.](https://cipi.sh/features/web-panel) [*0:36* Explainer **Server settings in your repository** cipi.yml ships with each release, is reviewed in pull requests and is applied all or nothing.](https://cipi.sh/features/cipi-yml)

FAQ

### Questions about features

#### Are any features paid?

No. Every feature on this page is in the same MIT-licensed project, on every server. There is no paid tier, no add-on and no per-server fee.

#### Do I need the web panel to use these features?

No. Cipi is CLI-first: every feature works over SSH. The [web panel](https://cipi.sh/features/web-panel), the [REST API](https://cipi.sh/features/api) and [MCP](https://cipi.sh/features/mcp) are optional ways into the same features.

#### Which operating systems are supported?

Ubuntu 24.04 LTS and Ubuntu 26.04 LTS, on any provider: a VPS, a dedicated server, a cloud instance or a machine in your own rack.

#### Is anything installed that I didn't ask for?

The installer sets up a standard, hardened stack (Nginx, PHP, MariaDB, Valkey, Supervisor, a firewall and Fail2ban). Everything else, such as PostgreSQL, Meilisearch, CrowdSec or the panel, is opt-in.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
