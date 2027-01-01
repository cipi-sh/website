# History

> How Cipi grew from a few shell scripts in 2019 into an open-source deploy platform for Laravel and PHP, built by Andrea Pollastri, and where its changelog is.

URL: https://cipi.sh/docs/history · Last updated: 2026-12-31 · Section: About

Cipi was created by [Andrea Pollastri](https://web.ap.it), a developer since 2005 working on Laravel, system administration and security, with experience at companies like Docebo and Musement. He built it out of a practical need: a fast, scriptable way to put Laravel apps on his own VPS without handing control to a SaaS panel. The private tool became an open-source project with over 1,000 GitHub stars and servers running it around the world.

Seven years, six major versions, one idea that never changed: **your server, your apps, no bill for the tool.**

v0.1 June 2019

### The idea

A handful of shell scripts that set up Nginx, PHP, MariaDB and Supervisor on a fresh Ubuntu VPS. No UI, no package. Just bash.

v1–v2 2019–2020

### A Laravel control panel

The scripts were wrapped in a Laravel web panel hosted on the same server: create apps, deploy, configure Nginx from the browser. A year of iteration added SMTP, database backups, service management and dozens of fixes, and Cipi became a stable choice for small-team Laravel hosting.

v3 2021

### API, PHP 8, real-time UI

Rebuilt on Laravel 8 with a documented REST API, PHP 8, live CPU and RAM charts, a cron editor, Supervisor and GitHub management. The 3.1 series was the most polished release of the web-UI era, and many teams ran it for years. It also raised the question that shaped what followed: was a browser panel still the right interface, when deploys were moving to SSH, CI pipelines and automation?

v4 2026

### The rewrite: CLI-first, Laravel-first

The web UI was dropped and Cipi became a CLI operated over SSH, with every part of the stack tuned for Laravel. MariaDB replaced MySQL, Deployer brought zero-downtime releases, each app got its own Linux user and deploy key, and GitHub and GitLab webhooks, S3 backups, encrypted server sync, a REST API and MCP servers for AI agents arrived. Late v4 added optional PostgreSQL and the return of a web panel, this time as an optional add-on.

v5 2026

### A complete, free platform on your own server

v5 turned the CLI into a full replacement for paid server panels, without giving up what made it simple. One command installs a hardened server; apps are isolated cells with their own user, PHP pool, database and certificate; deploys are atomic, audited and rolled back in one step.

v6 December 2026, today

### What a public server needs, and applications ready to use

v6 brought what used to take another product beside Cipi: a firewall for each app with a WAF, a security scanner, encryption at rest, a balancer, analytics, point-in-time recovery, SMTP and S3 storage. The panel was rewritten in React. With 6.2 a server can do without a database server, and with 6.3 it installs 26 open source applications, from Matomo to Moodle, down to the login. [What each version added](https://cipi.sh/docs/whats-new).

## Cipi today

| Area | What you get |
| --- | --- |
| Apps | Laravel on PHP-FPM or Octane (FrankenPHP), Node apps (SPA, static, SSR), WordPress, Symfony, Laravel Rust, Laravel Go, any PHP app, and 26 ready-made applications from the [marketplace](https://cipi.sh/docs/marketplace) |
| Deploy | Zero-downtime releases, Git push from six forges, preview environments, a hash-chained audit trail, health-checked rollbacks |
| `cipi.yml` | The app's server settings versioned in its repository: PHP, workers, schedule, domains, databases, backups, per environment |
| Runtime | Multiple PHP versions side by side, MariaDB (or MySQL) and PostgreSQL, Valkey, Meilisearch, Horizon and Reverb, optional host tools (Browsershot, ffmpeg, LibreOffice, OCR) |
| Operations | Backup profiles to S3 with verification, server monitor, health checks, metrics and uptime history with a heartbeat, disk usage, alerts by e-mail, Slack, Telegram and webhooks |
| Security | Per-app isolation, encrypted vault, firewall and CrowdSec, Cloudflare Zero Trust, malware scans, automatic PHP and Nginx security updates |
| Interfaces | The CLI, an optional web panel with roles and SSO, a REST API, cipi-cli, a PHP SDK, WHMCS and MCP servers for AI assistants |

The latest versions are in [What's new](https://cipi.sh/docs/whats-new). Every one is listed in the [changelog](https://github.com/cipi-sh/cipi/blob/master/CHANGELOG.md). Announcements go out first on the [Telegram channel](https://t.me/cipicloud).

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
