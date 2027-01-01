# Cipi documentation

> Install Cipi, create and deploy apps, and run them in production.

URL: https://cipi.sh/docs/

Commands are written the way the cipi user types them, `sudo cipi …`; from a root shell, leave out `sudo`.

## [Start here](https://cipi.sh/docs/getting-started)

Install Cipi on a fresh Ubuntu VPS, create your first app and put it online.

- [Quickstart](https://cipi.sh/docs/quickstart): From a fresh Ubuntu 24.04 or 26.04 VPS to a Laravel app on HTTPS in about fifteen minutes: install Cipi, create the app, connect Git and deploy. Real commands.
- [Install Cipi](https://cipi.sh/docs/installation): Install Cipi with one command on a fresh Ubuntu 24.04 or 26.04 VPS: server requirements, SSH keys, what the installer sets up and how to log in afterwards.
- [How Cipi works](https://cipi.sh/docs/how-cipi-works): The open-source stack Cipi installs on your VPS (Nginx, PHP-FPM, MariaDB, Valkey, Supervisor) and how each app is isolated in its own Linux user and database.

## [Apps](https://cipi.sh/docs/apps)

Laravel, WordPress, Symfony, Laravel Rust, any PHP app, Node frontends: each gets its own Linux user, PHP pool and vhost. Create, change and operate them here.

- [Create an app](https://cipi.sh/docs/create-app): One command creates an isolated app: Linux user, PHP pool or Octane, Nginx vhost, database, worker, scheduler, deploy key and .env, for Laravel, Node or PHP.
- [Laravel Octane](https://cipi.sh/docs/octane): Run Laravel on Octane with FrankenPHP: create Octane apps, convert existing PHP-FPM apps, pin FrankenPHP builds and run both kinds side by side on one server.
- [PHP JIT per app](https://cipi.sh/docs/php-jit): Turn PHP's OPcache JIT on or off for a single app, on PHP-FPM or Octane, with checks before and after, and learn when JIT actually helps a Laravel or PHP app.
- [Page cache](https://cipi.sh/docs/page-cache): Serve public pages from Nginx without running PHP: per-app page cache on disk or in memory, TTL, excluded paths, purging and the WordPress object cache.
- [Optimizer](https://cipi.sh/docs/optimizer): Cipi Optimizer changes what an app answers without touching its code: titles and meta tags, redirect maps, any element by CSS selector, translations and lazy images.
- [Node apps](https://cipi.sh/docs/node-apps): Build and serve SPA, static and SSR frontends (Next.js, Nuxt, SvelteKit, Astro, Remix, Vite) with releases, rollback, webhooks, SSL and immutable asset caching.
- [WordPress apps](https://cipi.sh/docs/wordpress-apps): Deploy WordPress from Git with atomic releases and rollback: classic, Bedrock or Radicle, generated salts and config, shared uploads, real cron and WP-CLI.
- [WordPress updates & login](https://cipi.sh/docs/wordpress-updates): Update WordPress core, plugins and themes with a snapshot first and an automatic rollback if the site stops answering, and sign in to wp-admin with a one-time link.
- [Symfony apps](https://cipi.sh/docs/symfony-apps): Deploy Symfony from Git with atomic releases and rollback: composer install, AssetMapper, a warm prod cache, Doctrine migrations and a shared .env.local.
- [Laravel Rust apps](https://cipi.sh/docs/laravel-rust): Run Laravel for Rust on your own VPS: cargo build on every deploy, blue/green releases with no downtime, migrations, a queue worker, the scheduler and rollback.
- [Laravel Go apps](https://cipi.sh/docs/laravel-go): Run Laravel for Go on your own VPS: go build on every deploy, blue/green releases with no downtime, migrations, a queue worker, the scheduler and rollback.
- [Custom PHP & static sites](https://cipi.sh/docs/custom-apps): Custom apps host plain PHP, a WordPress run from its dashboard, other CMSs and static sites from Git or SFTP: how Cipi serves them and deploys into ~/htdocs.
- [Marketplace](https://cipi.sh/docs/marketplace): 26 open source PHP applications on your own server, installed with their database, settings, cron and administrator: Matomo, Moodle, Kimai, WordPress and more.
- [Manage apps](https://cipi.sh/docs/manage-apps): After creating an app: list and inspect it, change domain or PHP version, convert, clone, set a default app and delete, with zero downtime where possible.
- [Environment variables](https://cipi.sh/docs/environment): Each Laravel app has one .env shared by every release. Read and change environment variables safely from the CLI, the API or the panel; rotate DB passwords.
- [Queues & Horizon](https://cipi.sh/docs/workers): Run Laravel queue workers and Horizon per app with Supervisor: add queues, scale processes, restart workers on deploy and keep each app's jobs isolated.
- [Scheduler & cron](https://cipi.sh/docs/scheduler): Every Laravel app runs schedule:run every minute as its own user, with its own PHP version. Turn the scheduler on or off and add cron jobs to the app's crontab.
- [Reverb WebSockets](https://cipi.sh/docs/reverb): Enable Laravel Reverb WebSockets behind the app's own domain and certificate: no extra port to open, no second certificate, credentials generated for you.
- [Limits & suspension](https://cipi.sh/docs/limits): Cap CPU, memory, PHP-FPM processes, Octane and queue workers and disk per app so one busy app can't starve the others, and suspend or resume an app.
- [Basic auth](https://cipi.sh/docs/basic-auth): Put a staging site, an internal tool or a client preview behind HTTP basic auth at the Nginx level, while Cipi Agent webhooks and health checks keep working.
- [Artisan, commands & logs](https://cipi.sh/docs/artisan-logs): Run Artisan, Tinker and shell commands as the app user with the app's PHP version, and read the app's logs from the CLI, the API or the web panel.
- [SSH as the app user](https://cipi.sh/docs/app-ssh): Each app is its own Linux user. Give SSH or SFTP access per app to inspect files, run scripts or upload code, with exactly that app's permissions.

## [Deploy](https://cipi.sh/docs/deploy)

Zero-downtime releases from Git for Laravel, WordPress, Symfony, Node and Laravel Rust apps, triggered by you, a push or your CI — and how a custom PHP app deploys.

- [How deploys work](https://cipi.sh/docs/how-deploys-work): A Cipi deploy always runs on your server as the app user. Compare push-to-deploy through the Cipi Agent with deploys from your CI pipeline, and pick one.
- [Deploy & roll back](https://cipi.sh/docs/deploying): How cipi deploy ships a Laravel app with zero downtime: Deployer releases, one atomic symlink switch, instant rollback to the last five releases, and logs.
- [Shared directories](https://cipi.sh/docs/shared-directories): Keep what a Laravel, Symfony, WordPress or Node app writes — uploads, an SQLite database — between zero-downtime releases. A deploy that would lose it stops first.
- [Git providers & deploy keys](https://cipi.sh/docs/git): Connect a repository on GitHub, GitLab, Bitbucket, Azure DevOps or any Git server: read-only deploy keys and signed webhooks, created and rotated for you.
- [Auto-deploy on push](https://cipi.sh/docs/auto-deploy): Push to your branch and the app is live a minute later: the signed webhook Cipi sets up, how the deploy runs on the server, and why CI needs no SSH key.
- [CI/CD pipelines](https://cipi.sh/docs/ci-pipelines): Deploy Laravel from CI after the tests pass: ready-to-copy pipelines for GitHub Actions, GitLab CI, Bitbucket, Azure, Forgejo, CircleCI and Envoy.
- [Jenkins](https://cipi.sh/docs/jenkins): A Jenkinsfile that runs your Laravel tests, asks the Cipi server to deploy and checks the release, without copying files or knowing where the app lives.
- [AWS CodeDeploy](https://cipi.sh/docs/aws-codedeploy): Let AWS CodeDeploy orchestrate releases across Cipi servers, on EC2 or anywhere, with CodePipeline and approvals, while Cipi builds and switches each release.
- [cipi.yml](https://cipi.sh/docs/yml): cipi.yml keeps an app's server settings in its repository: PHP version, workers, Horizon, Reverb, crons, health check and deploy steps, with plan and apply.
- [Customize the pipeline](https://cipi.sh/docs/deploy-script): Deploy options for Laravel apps, kept safely across updates, and how to add your own Deployer tasks and Artisan hooks to the deploy recipe.
- [Safe deploy & DB snapshots](https://cipi.sh/docs/safe-deploy): Take a restore point before every Laravel release: a backup before the deploy and a database snapshot before migrations, so a bad release is easy to undo.
- [Deploy audit ledger](https://cipi.sh/docs/deploy-audit): Every deploy, rollback and failure is written to a hash-chained, tamper-evident ledger, whoever started it: CLI, panel, webhook, AI agent, cron or SSH.
- [Preview environments](https://cipi.sh/docs/preview-environments): A live copy of your app for a branch or a pull request, with its own URL, HTTPS and database: one command on the server, or a script in GitHub, GitLab or Jenkins.
- [Deploy notifications](https://cipi.sh/docs/deploy-notifications): Get notified about every successful or failed deploy on Slack, Telegram, email or a webhook, with app, branch, commit, author, duration and health verdict.

## [Domains & SSL](https://cipi.sh/docs/domains-ssl)

Domains, aliases, certificates, redirects and Nginx.

- [Domains & aliases](https://cipi.sh/docs/domains): Give an app a primary domain and any number of aliases, redirect www to the apex or the other way round, and cover every name with one certificate.
- [SSL certificates](https://cipi.sh/docs/ssl): Free Let's Encrypt certificates for every app, renewed automatically: HTTP and Cloudflare DNS validation, every alias in one certificate, and how renewals work.
- [Wildcard domains](https://cipi.sh/docs/wildcard-domains): Serve tenant subdomains from one Laravel app with a wildcard domain and a wildcard Let's Encrypt certificate issued through Cloudflare DNS validation.
- [Server domain](https://cipi.sh/docs/server-domain): Point one wildcard DNS record at the server and Cipi answers every app's Git webhook itself, gives each branch a preview URL and suggests a name for the API.
- [Redirects & proxies](https://cipi.sh/docs/redirects-proxies): Move pages or whole sites with redirects in one hop and route a path to another service with prefix reverse proxies, kept across every vhost change.
- [Nginx](https://cipi.sh/docs/nginx): Nginx mainline from nginx.org on Cipi: security report, upgrades, the default server, HTTP/2 and HTTP/3, the visitor IP behind Cloudflare, per-app directives.
- [The visitor's real IP](https://cipi.sh/docs/real-ip): Get the real visitor IP in Nginx behind Cloudflare, Fastly, bunny.net, CloudFront, a load balancer, a tunnel or the PROXY protocol — for logs, rate limits and bans.
- [Load balancer](https://cipi.sh/docs/balancer): Balance one app across several servers with Nginx: health checks, sticky sessions, weights, canary releases, rolling deploys without downtime, and TCP balancing.

## [Server & runtime](https://cipi.sh/docs/infrastructure)

PHP, Node, databases and the services that run on the server.

- [PHP versions & php.ini](https://cipi.sh/docs/php): Run several PHP versions side by side on one server, give each app its own, tune php.ini and keep every version patched from packages.sury.org.
- [Node.js](https://cipi.sh/docs/nodejs): Official, checksum-verified Node.js LTS builds for Node apps and Laravel asset builds: pick a version per app and upgrade every app on a major at once.
- [Databases](https://cipi.sh/docs/databases): Each app gets its own database and user. Create, back up, restore and rotate passwords on MariaDB (default), PostgreSQL or MySQL, per app or per database.
- [Point-in-time recovery](https://cipi.sh/docs/point-in-time-recovery): Recover a MariaDB or MySQL database to the minute before a bad migration or a DELETE without WHERE: nightly bases and the binary log, always into a new database.
- [Slow queries](https://cipi.sh/docs/slow-queries): Turn on the slow query log without a restart and read a digest of the queries that cost the most time, by database and app, with missing-index hints.
- [Valkey](https://cipi.sh/docs/valkey): Valkey, the open-source continuation of Redis, with one instance per app: move Laravel cache, sessions and queues to it, and give WordPress an object cache.
- [Search (Meilisearch)](https://cipi.sh/docs/search): Opt-in, self-hosted Meilisearch for Laravel Scout: localhost only, one key per app that touches only its own indexes, no Algolia account, no per-record billing.
- [Services](https://cipi.sh/docs/services): See, start, stop and restart every service Cipi runs on the server, such as Nginx, PHP-FPM, MariaDB, Valkey and Supervisor, from the CLI, the API or the panel.
- [Docker services](https://cipi.sh/docs/docker-services): Run auxiliary services in Docker beside PHP and Node apps — Mailpit, Gotenberg, RabbitMQ, MongoDB or any image — with limits and ports on 127.0.0.1 only.
- [Mailer (SMTP)](https://cipi.sh/docs/mailer): Cipi Mailer is a send-only SMTP service for your domains: DKIM signing, SPF, DMARC and reverse DNS checks, a custom port, daily limits, a relay when port 25 is blocked.
- [Storage (S3)](https://cipi.sh/docs/storage): Cipi Storage is S3 object storage on your own server: one bucket for several apps, each with its own key, quotas, lifecycle rules, CORS, public buckets and backups.
- [Swap](https://cipi.sh/docs/swap): See and resize the swap file of a Cipi server and set swappiness: how much swap a web and database server needs, and what it can and cannot do.
- [Packages](https://cipi.sh/docs/packages): Tools some Laravel packages need on the host, from a closed allowlist: Browsershot, ffmpeg, LibreOffice, OCR and security scanners, pinned and verified.
- [AWS: SES and S3](https://cipi.sh/docs/aws): Send an app's mail through Amazon SES and keep its files on an S3 bucket of its own: one IAM user per app, a boundary you own, no access keys to paste.
- [Lambda (serverless)](https://cipi.sh/docs/serverless): Run some routes of a Laravel app on AWS Lambda, or the whole app behind CloudFront, deployed with each release on your EC2 server: Bref, cutover, failback.
- [Stack upgrades](https://cipi.sh/docs/stack-upgrades): Security patches for the whole stack without surprise restarts: Cipi upgrades Nginx, MariaDB, PostgreSQL, Valkey and Node.js one at a time, at a quiet hour.
- [Server commands & updates](https://cipi.sh/docs/server-commands): Everyday commands for a Cipi server: cipi status, credentials export, the nightly self-update and shell completion, with every sensitive action logged.
- [Safer self-updates](https://cipi.sh/docs/self-update): Optional safeguards for Cipi's nightly self-update: a delay before a new release is installed, and signed-release checks, which are not available yet.
- [Uninstall](https://cipi.sh/docs/uninstall): Why there is no uninstall command, how to move apps to a fresh server with cipi sync or backups, and how to remove Cipi when you must keep the machine.

## [Backups & monitoring](https://cipi.sh/docs/operations)

Backups to S3 and SFTP, server-to-server sync, health checks, metrics and alerts.

- [Backups to S3 & SFTP](https://cipi.sh/docs/backups): Scheduled, encrypted backups of databases and app files to local disk, any S3-compatible bucket or SFTP (e.g. a Hetzner Storage Box), with retention and alerts.
- [Server sync & migration](https://cipi.sh/docs/sync): Move, copy or replicate whole apps between Cipi servers: configuration, deploy keys, workers, crontab, database and storage, in AES-256 encrypted archives.
- [Health checks](https://cipi.sh/docs/health-checks): HTTP health checks per app, including right after every deploy: with automatic rollback, a bad Laravel release can undo itself within seconds.
- [Server monitor](https://cipi.sh/docs/monitor): The server checks itself every 5 minutes (disk, certificates, services, workers, 5xx errors) and alerts you on your notification channels. No agent, no SaaS.
- [Metrics & uptime history](https://cipi.sh/docs/metrics): CPU, memory, requests, 5xx and uptime per app, recorded every minute for 7 days and in rollups for 30 days, with heartbeats and OpenMetrics.
- [Traffic](https://cipi.sh/docs/traffic): See what is hitting each app from Nginx access logs: requests, bandwidth, top and heaviest URLs, 404s and 5xx, bots, client addresses and slow requests.
- [Analytics](https://cipi.sh/docs/analytics): Cipi Analytics counts visits per app on your own server for up to 24 months: visitors new and returning, countries, pages and referrers, with no cookie or script.
- [Disk usage](https://cipi.sh/docs/disk): Find out who is filling the disk: usage for the server, each app's files and each database, with soft per-app disk limits that alert before space runs out.
- [Notifications](https://cipi.sh/docs/notifications): Alerts for failed deploys and backups, health, monitor and security events by email, Resend, SES, Slack, Telegram or webhook, with a different mix per channel.
- [Log retention](https://cipi.sh/docs/log-retention): Security, admin, HTTP and app logs rotate and expire on their own, kept for the days you set per class, with rotated logs sealed in a hash chain every night.
- [Log forwarding](https://cipi.sh/docs/log-forwarding): Forward Nginx, app, deploy and system logs from a Cipi server to Graylog, Papertrail, Loki or a SIEM over syslog with TLS and a disk queue.

## [Security](https://cipi.sh/docs/security)

Isolation, firewall, bans, encryption and audits.

- [Security model](https://cipi.sh/docs/security-model): What Cipi isolates, hardens and encrypts on a VPS, and why: per-app Linux users, SSH keys only, a firewall, encrypted secrets and a trace of privileged actions.
- [Firewall & bans](https://cipi.sh/docs/firewall): UFW allows only SSH, HTTP and HTTPS; Fail2ban bans repeated failed logins. Manage rules, blocked addresses and the ban threshold from the CLI or the web panel.
- [Shield & WAF](https://cipi.sh/docs/shield): Cipi Shield protects each app in Nginx: rate limits on login forms, IP allow and deny rules, blocked paths, AI and SEO bots, and an OWASP Coraza WAF with the Core Rule Set.
- [SSH keys](https://cipi.sh/docs/ssh-keys): The cipi admin user is key-only: no passwords, no root login. Add, list and remove SSH keys from the CLI, the API or the panel, with guards against lock-out.
- [SSH port](https://cipi.sh/docs/ssh-port): Change the SSH port of a server at install or later: both ports answer until you confirm from the new one, and an unconfirmed change reverts by itself.
- [Vault & encryption](https://cipi.sh/docs/vault): Every configuration file holding a secret (database passwords, API and Git tokens, SMTP and backup credentials) is encrypted at rest with AES-256.
- [Encryption at rest](https://cipi.sh/docs/encryption): Encrypt apps, databases and logs at rest on a Cipi server with LUKS2 and AES: same paths and permissions, a key file or a passphrase, and almost no performance cost.
- [CrowdSec](https://cipi.sh/docs/crowdsec): Opt-in CrowdSec: read Nginx logs, recognise scanners, credential stuffing and exploit probes, share a community blocklist and drop bad IPs at the firewall.
- [Cloudflare Zero Trust](https://cipi.sh/docs/zero-trust): Serve sites through a Cloudflare Tunnel, put Cloudflare Access in front of what is private, and leave no inbound port open on your server.
- [Tailscale & NetBird](https://cipi.sh/docs/mesh-network): Put your server on a Tailscale or NetBird network and reach SSH, the panel and the API over the mesh, with port 22 and 80/443 closed to the rest of the world.
- [Malware scan](https://cipi.sh/docs/malware-scan): A nightly check of each app: files changed outside a deploy, PHP isolation drift and ClamAV scans of upload folders, with alerts when something looks wrong.
- [Security Scanner](https://cipi.sh/docs/security-scanner): Cipi's Security Scanner tests each app over HTTP and from the inside, with Trivy, Nuclei, Gitleaks, WPScan, Semgrep and ZAP: scheduled scans, reports and an issue register.
- [Compliance evidence](https://cipi.sh/docs/compliance): Read-only evidence for ISO 27001, SOC 2 and NIS2 with one command: 23 controls, an SBOM per app, sealed logs and an incident timeline with its deadlines.
- [SBOM](https://cipi.sh/docs/sbom): A software bill of materials of every app, read from what is deployed: Composer, Cargo, Go, npm and WordPress, as CycloneDX 1.6 or SPDX 2.3 documents.

## [Cipi Agent & AI](https://cipi.sh/docs/agent)

A Laravel package that adds auto-deploys, health checks and an MCP server to your app.

- [Install the agent](https://cipi.sh/docs/agent-install): Add cipi/agent to a Laravel app with Composer: push-to-deploy, a health endpoint, an MCP server for AI assistants, cipi.yml tooling and a database anonymizer.
- [Webhook & health check](https://cipi.sh/docs/agent-webhook): The /cipi/webhook deploy endpoint and /cipi/health check Cipi Agent adds to a Laravel app: how they verify requests, which branch deploys, what they return.
- [MCP server](https://cipi.sh/docs/mcp): Manage a Laravel app in production from Claude, Cursor or VS Code: the Cipi Agent MCP server exposes health, logs and deploys, with a token and guardrails.
- [cipi.yml tooling](https://cipi.sh/docs/agent-yml): Cipi Agent ships the server's own cipi.yml parser and validator: the same verdict on your laptop and in CI, plus a generator that writes a first file.
- [Database anonymizer](https://cipi.sh/docs/anonymizer): Copy production data without real people: Cipi Agent replaces names, e-mails, phones and addresses with Faker values, on MySQL, MariaDB and PostgreSQL.
- [Agent security & ENV](https://cipi.sh/docs/agent-config): Configure Cipi Agent: a token per feature, IP rules, routes you can switch off (they answer 404) and every environment variable the Laravel package reads.

## [Web panel](https://cipi.sh/docs/gui)

An optional, self-hosted panel that manages one or many Cipi servers from the browser.

- [Panel overview](https://cipi.sh/docs/gui-overview): Cipi's optional, self-hosted web panel for one or many servers: what it does, who it is for, and a tour of every screen, from apps and deploys to metrics.
- [Install the panel](https://cipi.sh/docs/gui-install): Install Cipi's web panel on its own domain: requirements, the installer, SSL, domain changes and two-factor login. It talks to servers only through the API.
- [Connectors](https://cipi.sh/docs/gui-connectors): 30 provider connectors in the panel: create Droplets or EC2 instances, manage Cloudflare DNS, buckets and keys, mail domains, Sentry, Oh Dear and scanners.
- [Single sign-on](https://cipi.sh/docs/gui-sso): Sign in to the panel through Microsoft Entra ID, Google Workspace, Okta, Keycloak, Authentik or any OpenID Connect provider, configured from the server.
- [Update & remove](https://cipi.sh/docs/gui-maintenance): Keep the web panel current with Composer and migrations, upgrade it, repair an install or remove it, and keep each server's API in step with it.
- [Panel architecture](https://cipi.sh/docs/gui-architecture): How the panel works: a Laravel app (cipi/gui) that holds no state about your servers, authenticates to each server's API, submits jobs and polls them.

## [Cipi Desktop](https://cipi.sh/docs/desktop)

One app for macOS and Linux: local sites, your Cipi servers, and a vault for passwords, SSH and databases.

- [Overview](https://cipi.sh/docs/desktop-overview): Cipi Desktop runs your PHP sites on a Mac or Linux computer, manages your Cipi servers, and keeps passwords, SSH connections and databases. Free and MIT.
- [Clean your Mac first](https://cipi.sh/docs/desktop-clean-mac): Uninstall Laravel Herd, Valet, Yerd, Flock, Lerd or EnvKit from a Mac completely: databases saved first, then ports, .test resolver, certificates and PATH.
- [Install](https://cipi.sh/docs/desktop-install): Install Cipi Desktop on an Apple silicon Mac, Ubuntu, Debian, Fedora or Arch: the download, the three first-run steps, what the password is for, the checks.
- [Local sites](https://cipi.sh/docs/desktop-local): Serve every project at its own .test address with HTTPS: PHP and Node per site, MySQL, PostgreSQL and Redis without Docker, mail capture, Xdebug, public links.
- [Suite packages](https://cipi.sh/docs/desktop-suite): Install Larapilot, Partitura, Checkpoint, the Cipi agent and other packages in your local sites from Cipi Desktop, then update, run or remove them there.
- [Servers & Git](https://cipi.sh/docs/desktop-servers): Connect Cipi servers to the desktop app with an API token: deploys, .env, domains, databases, logs, 33 providers, and Git with what each server runs.
- [Vault, SSH & databases](https://cipi.sh/docs/desktop-vault): An encrypted vault on your computer: passwords with TOTP codes, an SSH terminal and SFTP, a client for MySQL, PostgreSQL and Redis, projects, import, export.
- [Toolbox](https://cipi.sh/docs/desktop-toolbox): Check a site for security, speed and SEO, and a project for vulnerable packages. DNS, certificates, ports, JSON, hashes, JWT and cron, on your computer.
- [Update & uninstall](https://cipi.sh/docs/desktop-maintenance): Update Cipi Desktop, find out what is wrong with Doctor, move from Cipi for Mac 2 with its sites and databases, or uninstall it with nothing left behind.

## [API & integrations](https://cipi.sh/docs/integrations)

Drive Cipi from code: REST API, a CLI for your laptop, a PHP SDK and WHMCS.

- [REST API](https://cipi.sh/docs/api): Install the optional Cipi REST API, create Sanctum tokens with abilities and an IP allowlist, and call every endpoint for apps, deploys and databases.
- [CLI client (cipi-cli)](https://cipi.sh/docs/cli-client): cipi-cli is one Go binary for Linux and macOS that manages Cipi servers through their API, without SSH: apps, deploys, SSL, databases, a profile per server.
- [PHP SDK](https://cipi.sh/docs/php-sdk): cipi/sdk is the PHP client for the Cipi API: manage apps, deploys, cipi.yml, domains, databases and backups from Laravel, Symfony or any PHP script, over HTTPS.
- [WHMCS module](https://cipi.sh/docs/whmcs): The Cipi WHMCS module creates, suspends and terminates apps from your billing panel, so a hosting company can sell Laravel and PHP hosting on Cipi servers.

## [About](https://cipi.sh/docs/about)

Where Cipi comes from, the choices behind it and how it compares.

- [Cipi vs alternatives](https://cipi.sh/docs/vs-alternatives): Where Cipi fits: an honest comparison with Laravel Forge, Ploi, Vito Deploy, Coolify, managed platforms and hosting panels, and when each is the better pick.
- [Design decisions](https://cipi.sh/docs/design-decisions): Why Cipi provisions real servers instead of Docker, keeps a closed package catalog, defaults to MariaDB, offers PostgreSQL and Valkey, and puts Laravel first.
- [What's new](https://cipi.sh/docs/whats-new): What each Cipi 6 release added: 26 ready-made applications, a database elsewhere or SQLite, queues and cache on Redis, Brevo, servers without a database.
- [History](https://cipi.sh/docs/history): How Cipi grew from a few shell scripts in 2019 into an open-source deploy platform for Laravel and PHP, built by Andrea Pollastri, and where its changelog is.
- [Brand & logo](https://cipi.sh/docs/brand): Download the Cipi logo, mark, app icons, favicons and social images in SVG and PNG, with the official colours, the typefaces and how to use them.
- [Deployed with Cipi badges](https://cipi.sh/docs/badges): Show that your project runs on Cipi: badges in four sizes and five themes, in SVG and PNG, with code to copy for Markdown, HTML, e-mail, rST and AsciiDoc.
- [Companion tools & community](https://cipi.sh/docs/community): Open-source tools that cover the gaps around a Cipi server, such as error tracking, analytics and object storage, and the Telegram channel for releases.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
