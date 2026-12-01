# Cipi guides

> Practical guides for Laravel, WordPress and any PHP app on your own server.

URL: https://cipi.sh/guides/

## Get started

From a fresh server to a live app.

- [VPS, SSH and DNS for Laravel developers who never ran a server](https://cipi.sh/guides/vps-ssh-dns-basics): The words and the three skills you need before deploying to your own server, explained from zero: what a VPS is, choosing one, creating an SSH key, logging in, pointing a domain with DNS records, checking it worked, and what Cipi takes care of so you don't have to.
- [Deploy Laravel on an Ubuntu VPS with zero downtime](https://cipi.sh/guides/deploy-laravel-ubuntu-vps): From a fresh Ubuntu 24.04 or 26.04 server to a Laravel app on HTTPS with queues, scheduler and push-to-deploy, explained from zero: install, create the app, connect Git, deploy, HTTPS, rollbacks and the first-day problems.
- [Move a Laravel app from Forge (or Ploi) to Cipi](https://cipi.sh/guides/migrate-from-laravel-forge): A step-by-step migration from Laravel Forge or Ploi to a free, open-source Cipi server: mapping each Forge feature to its Cipi equivalent, a fresh server, the app, the .env, the database, files, workers and scheduler, a DNS switch with almost no downtime, and a rollback plan.

## Choosing Cipi

Self-hosted or managed, open source licences, enterprise use and hosting providers.

- [Cipi on a VPS, Kubernetes or a managed platform: how to choose](https://cipi.sh/guides/vps-vs-kubernetes-vs-managed-paas): Self-hosted on a VPS with Cipi, Kubernetes, or a managed PaaS like Laravel Cloud, Ploi Cloud or Sevalla: what each really costs, what a variable bill must buy you to be worth it, and when a fixed bill wins.
- [Open source licences, explained: what they allow, and why Cipi's stack is built on them](https://cipi.sh/guides/open-source-licences): MIT, BSD, Apache, GPL, AGPL and source-available licences in plain words: what you may do, what you must do, the licence changes that caught teams out, and how Cipi's choices keep your servers transparent, auditable and yours.
- [Cipi in the enterprise: where it fits, what it gives, what to add](https://cipi.sh/guides/cipi-enterprise): Isolation, SSO, scoped API tokens, a tamper-evident deploy ledger, ISO 27001 and SOC 2 evidence, data that stays where you put it: when a larger organisation should run Laravel on Cipi, what to build around it, and how to roll it out.
- [For hosting providers: Laravel-ready hosting with Cipi and WHMCS](https://cipi.sh/guides/hosting-providers-laravel-whmcs): Most hosting plans are built for WordPress and shared PHP, not for Laravel's queues, scheduler, Git deploys and PHP versions. How a hosting company can add isolated, Laravel-native products on its own servers with Cipi, automate them from WHMCS, and price them.
- [Cloudflare Zero Trust vs Tailscale vs NetBird for your servers](https://cipi.sh/guides/cloudflare-zero-trust-vs-tailscale-netbird): What each one is for — Cloudflare Tunnel publishes sites to visitors, a Tailscale or NetBird mesh is the private way in for the people who run the server — how they differ on SSH, the panel, databases, deploys, self-hosting and cost, and how to combine them on one Cipi server.
- [For VPS providers: a free Laravel & PHP hosting panel on every VPS](https://cipi.sh/guides/vps-providers-free-hosting-panel): VPS customers pay a third-party panel or a cPanel or Plesk licence on top of the server, or configure it by hand. How a VPS provider can ship every Ubuntu VPS with Cipi, a free MIT-licensed hosting panel for Laravel and any PHP app, installed at first boot with cloud-init.
- [White-label Laravel hosting with the Cipi API, SDK and WHMCS](https://cipi.sh/guides/white-label-laravel-hosting-cipi-api): How a hosting company can sell modern Laravel and PHP hosting under its own brand: Cipi on every node, WHMCS for billing and the lifecycle, and a customer panel of its own built on the Cipi REST API and PHP SDK, with no panel licence.

## Cloud providers

Cipi on AWS, DigitalOcean, Hetzner and more.

- [Install Cipi on AWS EC2](https://cipi.sh/guides/cipi-aws-ec2): Launch an AWS EC2 instance for Laravel step by step (Ubuntu AMI, instance type, gp3 storage, security group, Elastic IP), install Cipi, point DNS, and connect S3, SES and CodeCommit.
- [Install Cipi on Amazon Lightsail](https://cipi.sh/guides/cipi-aws-lightsail): Create an AWS Lightsail instance for Laravel step by step (OS-only Ubuntu blueprint, plan, static IP, IPv4 and IPv6 firewall), install Cipi, point DNS and know when to move to EC2.
- [Install Cipi on a DigitalOcean Droplet](https://cipi.sh/guides/cipi-digitalocean): Create a DigitalOcean Droplet for Laravel step by step (image, size, SSH key, cloud firewall, reserved IP), install Cipi, point DNS, and use Spaces for off-site backups.
- [Install Cipi on Hetzner Cloud](https://cipi.sh/guides/cipi-hetzner): Create a Hetzner Cloud server step by step (location, Ubuntu image, server type, SSH key, firewall, IPv4), install Cipi, point DNS and set up off-site backups to Hetzner Object Storage.
- [Cipi on Vultr, Akamai Linode, OVHcloud and Scaleway](https://cipi.sh/guides/cipi-vultr-linode-ovhcloud): Install Cipi on Vultr, Akamai Linode, OVHcloud, Scaleway or any provider: what to choose, provider by provider, a checklist for unknown providers, and fixes for the usual first-day problems.

## Laravel

Octane, Reverb, queues, search and deploys, step by step.

- [Laravel Octane with FrankenPHP on your own server](https://cipi.sh/guides/laravel-octane-frankenphp): Serve Laravel from memory with Octane and FrankenPHP, side by side with PHP-FPM apps, with pinned builds, safe upgrades and zero-downtime reloads.
- [Deploy Laravel Rust on your own VPS with zero downtime](https://cipi.sh/guides/deploy-laravel-rust): Run Laravel for Rust on an Ubuntu VPS with Cipi — the Rust toolchain, cargo build on every deploy, blue/green releases behind Nginx, migrations, a queue worker, the scheduler, Inertia SSR, Reverb, HTTPS and rollback.
- [Real-time Laravel with Reverb, on your own domain](https://cipi.sh/guides/laravel-reverb-websockets): Run Laravel Reverb WebSockets behind your app's own domain and certificate, with Supervisor, Nginx and Echo configured for you. No extra ports, no Pusher bill.
- [Laravel Scout with Meilisearch, self-hosted](https://cipi.sh/guides/laravel-scout-meilisearch): Add fast, typo-tolerant search to a Laravel app with Scout and a Meilisearch instance on your own server, isolated per app, with no Algolia bill.
- [Laravel queues and Horizon in production](https://cipi.sh/guides/laravel-horizon-queues): Queues explained from zero, then everything for production on your own server: what a worker is, adding and scaling queues under Supervisor, timeouts and retries, switching to Horizon on Valkey, protecting the dashboard, deploys that never wait for a long job, failed jobs, alerts and cipi.yml.
- [CI/CD for Laravel with GitHub Actions or GitLab CI](https://cipi.sh/guides/laravel-ci-cd-git-workflow): Test on every push and deploy only when tests pass, with a health check that rolls back a broken release, a dedicated CI key, an optional backup step and zero-downtime releases.
- [Zero-downtime Laravel deploys with safe migrations](https://cipi.sh/guides/laravel-zero-downtime-migrations): How atomic releases work, how to write migrations that never break the live release, and how to take a database snapshot and roll back automatically when something goes wrong.
- [Preview environments for every Laravel pull request](https://cipi.sh/guides/laravel-preview-environments): Give every pull request its own live URL with a database, workers and HTTPS, created when it opens, updated on every push and deleted when it closes, with one script and GitHub Actions or GitLab review apps.
- [A Laravel API with a Next.js or Nuxt front end on one server](https://cipi.sh/guides/laravel-api-nextjs-nuxt): Run a Laravel API and a server-rendered Next.js or Nuxt front end side by side, each with its own domain, zero-downtime deploys and HTTPS, plus Sanctum for authentication.
- [The Laravel ecosystem in 2026, mapped to production](https://cipi.sh/guides/laravel-ecosystem-2026): Octane, Horizon, Reverb, Scout, Pulse, Livewire, Filament, Inertia, Pest and the rest, grouped by the job they do, with what each one needs from your server.
- [The self-hosted Laravel developer stack (2026)](https://cipi.sh/guides/laravel-developer-stack-2026): Which parts of a Laravel team's toolchain are worth owning (servers, deploys, backups, search, analytics, error tracking) and which are still better bought, with the cost math.
- [Laravel on PostgreSQL, on your own server](https://cipi.sh/guides/laravel-postgresql): From zero to a Laravel app on PostgreSQL with Cipi: what Postgres is good at, installing it next to MariaDB, creating apps and extra databases on it, connecting from your laptop, backups, restores, upgrades and moving an existing app from MySQL.
- [Run Laravel on MySQL instead of MariaDB](https://cipi.sh/guides/laravel-mysql-instead-of-mariadb): Replace MariaDB with MySQL 8.4 on port 3306 with one command, before the first app. What changes, what stays the same, what to check in your code, and how to move a server that already runs apps.
- [Laravel scheduler and cron jobs in production](https://cipi.sh/guides/laravel-scheduler-cron): How Laravel's task scheduler works on a server, explained from zero: the one cron line, how Cipi runs it per app, writing scheduled tasks that don't overlap, running them on one server only, extra cron jobs, alerts when a job fails and how to debug one that never ran.
- [Laravel cache, sessions and queues on Valkey (Redis)](https://cipi.sh/guides/laravel-valkey-cache-sessions): What Redis and Valkey are, when to move Laravel's cache, sessions and queues off the database, and how to do it on Cipi with one isolated Valkey instance per app: switching drivers, memory limits, eviction, moving off a shared instance, and debugging.
- [Laravel .env and secrets in production, done right](https://cipi.sh/guides/laravel-env-secrets): What the .env file is, why it never goes in Git, where Cipi keeps it so it survives deploys and rollbacks, how to change values safely from the CLI, the panel or the API, rotating database passwords and API keys, config caching, and keeping secrets out of logs and AI tools.
- [Multi-tenant Laravel SaaS with wildcard subdomains](https://cipi.sh/guides/laravel-multi-tenant-wildcard): Build a SaaS where every customer gets their own subdomain, explained from zero: how wildcard DNS, routing and certificates fit together, setting them up with Cloudflare and Cipi, resolving the tenant in Laravel, custom domains for customers, and when to give a tenant its own app instead.
- [Push to deploy or CI pipeline? Agent vs pipeline deploys for Laravel](https://cipi.sh/guides/agent-vs-pipeline-deploys): How Cipi's two deploy modes work, side by side, with an honest verdict on when to use the agent's push-to-deploy webhook, when to use a CI pipeline, and how to switch between them.
- [Deploy Laravel from Jenkins to your own server](https://cipi.sh/guides/laravel-jenkins-deploy): A Jenkinsfile that runs your Laravel tests, deploys with Cipi over SSH or the API, checks the release and rolls back only when it should, plus approvals and a one-click rollback job.
- [Deploy Laravel with AWS CodeDeploy and Cipi](https://cipi.sh/guides/laravel-aws-codedeploy): Let AWS CodeDeploy orchestrate releases while Cipi does the zero-downtime deploy on each server, on EC2 or outside AWS, with a health check, a correct rollback and GitHub Actions on top.
- [What preview environments can do for your team](https://cipi.sh/guides/preview-environments-for-teams): Why a live URL for every pull request changes how Laravel teams review, test, demo and ship, with ten concrete uses, an end-to-end testing recipe and the rules that keep previews cheap and safe on your own servers.

## cipi.yml

Server settings that live in your repository.

- [cipi.yml: keep your server settings in the repository](https://cipi.sh/guides/manage-apps-with-cipi-yml): Keep PHP, workers, scheduler, domains, databases, health checks, backups and deploy options in a cipi.yml next to your Laravel code, explained from zero: generate it, edit it, validate it, review it in pull requests, plan and apply it safely.
- [Staging and production from one repository with cipi.yml](https://cipi.sh/guides/cipi-yml-staging-production): A beginner-friendly walkthrough to run a staging copy and a production copy of the same Laravel app, each deploying its own branch with its own settings, driven by cipi-staging.yml and cipi.yml.
- [cipi.yml recipes for common Laravel setups](https://cipi.sh/guides/cipi-yml-recipes): 18 copy-paste cipi.yml recipes, each with when to use it and what to change: a first app, SaaS with Horizon and Reverb, Octane API, online shop, multi-tenant, staging, redirects, Next.js, Nuxt, static sites, long jobs, AI apps, backups and tuning.

## Cipi Agent & AI

MCP, webhooks, health and safe data for your team.

- [Manage Laravel in production with Claude, Cursor and the Cipi MCP](https://cipi.sh/guides/cipi-mcp-ai-agents): Connect Claude Code, Cursor or VS Code to your live Laravel app and to your server through Cipi's two MCP servers, with tokens, guardrails, secret redaction and an audit trail.
- [Cipi Agent: connect your Laravel app to its server](https://cipi.sh/guides/cipi-agent-laravel-mcp): Install cipi/agent to get push-to-deploy, a health endpoint, an MCP server for AI assistants, cipi.yml validation and GDPR-safe database dumps in any Laravel app.
- [Push-to-deploy Laravel from GitHub, GitLab, Bitbucket or Gitea](https://cipi.sh/guides/cipi-agent-webhook-deploy): Deploy on every git push with signed webhooks verified inside your app, branch filtering, an audit trail of who pushed, and deploys that never run inside a web request.
- [Anonymize a Laravel database with Cipi Agent, step by step](https://cipi.sh/guides/anonymized-database-dumps): Give developers, QA, staging and AI assistants a realistic copy of production with every personal field replaced, explained from zero: install the agent, scan the schema, review the rules, request a dump from your laptop, import it, and keep it GDPR-safe.
- [Monitor a Laravel app's health with the Cipi Agent and any uptime service](https://cipi.sh/guides/cipi-agent-health-monitoring): Expose a token-protected health endpoint covering database, cache, queue, storage and the last deploy, and plug it into UptimeRobot, Better Stack, Grafana or a cron.
- [Spec-driven development with AI agents in Laravel](https://cipi.sh/guides/spec-driven-development-ai-laravel): Write the spec first, let an agent implement it against tests, and close the loop on production through MCP, with guardrails that keep data and deploys safe.

## Security

Patching, isolation and access control.

- [How Cipi handled the November 2026 PHP and nginx CVEs](https://cipi.sh/guides/php-nginx-cve-patching): A real case study of the nginx 1.31.9 and PHP 8.x security releases of November 2026: which CVEs reached a Cipi server, which were closed by default settings, and how servers were patched without downtime.
- [SSH security for your servers: keys, a closed port 22, tunnels and alerts](https://cipi.sh/guides/ssh-security-best-practices): How to keep SSH safe on a Laravel or PHP server: what Cipi hardens at install, keys done right, app users, brute-force bans, alerts on every login, closing port 22 with Tailscale, NetBird or Cloudflare, SSH tunnels to the database, and a way back in if you lock yourself out.
- [Put a Laravel server behind Cloudflare Zero Trust, step by step](https://cipi.sh/guides/cloudflare-zero-trust-laravel): From zero to a server with no open ports: what a Cloudflare Tunnel and Access are, the token and account you need, routing apps through the tunnel, a login wall for staging and the panel, SSH through Cloudflare, certificates that still renew, closing ports safely, and how to undo every step.
- [Laravel production security checklist](https://cipi.sh/guides/laravel-security-checklist): A practical checklist for a Laravel app on your own server, covering the app, the PHP and nginx stack, access, data and monitoring, with the command that covers each item.
- [Reach your servers over Tailscale or NetBird, and close SSH to the world](https://cipi.sh/guides/tailscale-netbird-private-server-access): Put a Laravel or WordPress server on a private Tailscale or NetBird network, sign in over it, close port 22 (and 80/443 if you like) to the internet without locking yourself out, reach the panel and databases privately, and manage it all from the CLI, the web panel or the API.
- [Security-test your Laravel apps with Hackly, self-hosted](https://cipi.sh/guides/hackly-security-scanning): Install Hackly, a free open-source security scanning platform, as a Cipi app on its own server, prove you own a domain, run DAST scans of your sites and SAST/SCA scans of your repositories, triage findings and export reports, step by step from zero.
- [Add Laravel security checks (SAST) to CI with Checkpoint](https://cipi.sh/guides/checkpoint-laravel-sast-ci): Install Checkpoint, a free Laravel security scanner, run its 33 checks locally, read PASS, WARN and FAIL results, accept known findings, and block risky code in GitHub Actions or GitLab CI before Cipi deploys it, step by step.
- [CrowdSec on a Laravel or PHP server: what it is, why use it, and how](https://cipi.sh/guides/crowdsec-laravel-server): What CrowdSec is and how it works (engine, scenarios, decisions, bouncer, community blocklist), why it helps next to Fail2ban, Cloudflare and a WAF, and how to run it on a Cipi server: enabling it safely, allowlists for you, your CDN and your Git provider, watching what it blocks from the CLI or the panel, the break-glass rescue, and removing it.

## Operations

Backups, monitoring, migrations and the panel.

- [Back up Laravel apps and databases to S3, and restore them](https://cipi.sh/guides/backup-vps-s3): Encrypted, scheduled backups of every app and database to AWS S3 or any S3-compatible storage (Hetzner, DigitalOcean Spaces, Backblaze B2, Wasabi, MinIO), with retention, verification and a tested restore.
- [Exclude files and folders from backups](https://cipi.sh/guides/exclude-files-from-backups): Keep huge uploads, videos, caches and logs out of Cipi's backup archives with --exclude-paths or exclude_paths in cipi.yml, preview what is left out with a dry run, and keep the excluded folders safe another way.
- [HTTP/2 and HTTP/3, explained: what they are, why they matter, and how to turn them on](https://cipi.sh/guides/http2-http3-nginx): What HTTP/1.1, HTTP/2 and HTTP/3 (QUIC) change for a Laravel, WordPress or PHP site, why Cipi keeps them off until you ask, when they are worth it and when Cloudflare already gives them to you, how to turn them on from the CLI or the panel, and how to check them from outside.
- [Move Laravel apps to a new server with cipi sync](https://cipi.sh/guides/migrate-server-cipi-sync): Migrate one app or a whole server between providers (AWS to Hetzner, an old VPS to a bigger one) with encrypted archives, the same deploy keys, database and storage, and a DNS switch when you're ready.
- [Back up Laravel and WordPress to a Hetzner Storage Box over SFTP](https://cipi.sh/guides/sftp-backups-hetzner-storage-box): Encrypted, scheduled backups of every app and database to a Hetzner Storage Box, a cheap VPS or a NAS over SFTP — an SSH key made on the server, no password stored, a sub-account per server, retention and a tested restore.
- [Cipi metrics explained: server, application and uptime](https://cipi.sh/guides/cipi-metrics-server-app-uptime): What Cipi records every minute for the server and for each app, how uptime is measured, how long it's kept, and how to read the numbers to find the cause of a slowdown, from the CLI, the panel, Prometheus or an AI assistant.
- [Server monitoring and alerts on Telegram, Slack and e-mail](https://cipi.sh/guides/server-monitoring-alerts): Watch CPU, memory, disk, services, certificates and app health on your own server, and get alerted on Telegram, Slack, e-mail or a webhook when something actually breaks.
- [Server notifications: Telegram, Slack, e-mail and webhooks done right](https://cipi.sh/guides/notifications-alerts): Set up Cipi notifications from scratch, explained for beginners: which channels exist, which events trigger them, how to route urgent alerts to your phone and the rest to a quiet channel, how to verify signed webhooks, and how to avoid alert fatigue.
- [The Cipi web panel and REST API](https://cipi.sh/guides/cipi-gui-and-api): Add an optional, self-hosted web panel for your team and clients, a REST API for automation, a CLI client for your laptop, and roles, 2FA and SSO, without giving up the terminal.
- [When a deploy runs out of time — slow builds, long migrations, npm on a small VPS](https://cipi.sh/guides/deploy-timeouts-slow-builds): Find the step that makes a Laravel or Node deploy fail on time, decide whether it needs more time or a fix, and set per-app limits from the CLI, cipi.yml, the web panel or the API — with the previous release serving throughout.
- [Upgrade PHP for a Laravel app without downtime](https://cipi.sh/guides/php-version-upgrade): How PHP versions work on a server, explained from zero: running several versions side by side, checking your code and Composer dependencies, moving one app at a time with zero downtime, rolling back, nightly security patches, end-of-life versions and Octane's own PHP.
- [Monitor Laravel errors and uptime with Boogle, self-hosted](https://cipi.sh/guides/boogle-laravel-monitoring): Run Boogle, a free open-source exception tracker and uptime monitor, as a Cipi app, connect your Laravel apps to it, get e-mail alerts when something breaks or goes offline, and triage issues like a team, step by step from zero.
- [Your own S3 storage for Laravel with Johnny](https://cipi.sh/guides/johnny-s3-storage): Set up Johnny, free self-hosted S3-compatible object storage, on its own VPS, create buckets and scoped access keys, connect Laravel's filesystem, send Cipi backups to it, and import buckets from AWS, Spaces or R2, step by step from zero.
- [Cloudflare in front of Laravel, explained: DNS, proxy, SSL modes and wildcards](https://cipi.sh/guides/cloudflare-proxy-ssl-wildcard): Put a Laravel app on Cipi behind Cloudflare without redirect loops or broken certificates: DNS records, orange vs grey cloud, every SSL/TLS mode explained, wildcard certificates over DNS, real visitor IPs, caching rules, WAF, WebSockets and upload limits, step by step.
- [Free, privacy-friendly website analytics with IndieStats](https://cipi.sh/guides/indiestats-privacy-analytics): Replace Google Analytics with IndieStats, a free self-hosted analytics app without cookies or third parties: install it as a Cipi app, add the snippet to your sites, track events and goals, and configure retention and privacy for GDPR, step by step.

## PHP, WordPress & e-commerce

Symfony, WordPress, WooCommerce and other PHP apps.

- [WordPress from Git with zero-downtime deploys on your own VPS](https://cipi.sh/guides/wordpress-git-zero-downtime): Run WordPress like an application — code in Git, atomic releases with rollback, uploads and wp-config.php kept outside the releases, Bedrock, WP-CLI, real cron and caching, with Cipi.
- [Cache WordPress with Cipi, layer by layer](https://cipi.sh/guides/wordpress-cache): Make a WordPress or WooCommerce site fast on your own server — Nginx's page cache on disk or in memory, purges of only what changed, campaign links cached as one page, and an object cache on a Valkey of its own. Each layer in one command, and how to check it.
- [Deploy a Symfony app on an Ubuntu VPS with Cipi](https://cipi.sh/guides/deploy-symfony): Deploy Symfony from Git with zero downtime — releases, Composer, AssetMapper, a warm cache, Doctrine migrations, a ready .env.local with its database and Valkey, HTTPS, Messenger workers and backups.
- [Nginx page cache for WordPress and Laravel, and purging only what changed](https://cipi.sh/guides/nginx-page-cache-purge): Serve public pages without running PHP with Nginx's FastCGI cache, then keep them fresh — purge a single post, a listing or a whole section when content changes, from WordPress with the Cipi Cache plugin, from Laravel with cipi/cache, from a deploy, the CLI or Cloudflare.
- [Zero-downtime deploys for Symfony, WordPress and any PHP app](https://cipi.sh/guides/zero-downtime-php-deploys): Atomic releases with instant rollback for the PHP apps that aren't Laravel, on a Cipi server — the releases/current layout, a Deployer recipe for Symfony, WordPress and plain PHP, and pipelines for GitHub Actions and GitLab CI, with or without Deployer.
- [Host WordPress on your own VPS, updated from its dashboard](https://cipi.sh/guides/deploy-wordpress-custom-app): Run a classic WordPress — uploaded over SFTP, plugins and updates from wp-admin — as an isolated custom app with its own PHP pool, database, HTTPS and backups, next to your Laravel apps.
- [Host plain PHP, static sites and other CMSs as custom apps](https://cipi.sh/guides/custom-apps-php-static-cms): Run a legacy PHP site, a static site built by Hugo, Astro or Eleventy, or a CMS such as Joomla, Drupal, Grav or Kirby on the same server as your Laravel apps — from Git or SFTP, with its own user, database, HTTPS, page cache and backups.
- [WooCommerce on your own VPS, step by step](https://cipi.sh/guides/woocommerce-vps): Host a WooCommerce shop on an Ubuntu VPS from zero, explained for beginners: an isolated app, the database, HTTPS, PHP limits for a shop, real cron for Action Scheduler, caching, frequent backups, a staging copy and security.
- [Self-host PHP e-commerce on a VPS: Bagisto, Lunar, Sylius, PrestaShop and more](https://cipi.sh/guides/php-ecommerce-vps): A practical map of open-source PHP shop platforms and how to run each on your own server with Cipi, explained for beginners, with full setups for a Laravel-based shop (Bagisto) and a Symfony-based one (Sylius), plus what every shop needs.

RSS: https://cipi.sh/guides/feed.xml

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
