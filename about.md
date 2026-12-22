# Your server. Your apps. No bill for the tool.

> Cipi is a free, open-source deploy platform for Laravel and PHP, built and maintained in Italy since 2019 by Andrea Pollastri. Why it exists, the principles behind it, its history and how to get involved.

URL: https://cipi.sh/about · Last updated: 2026-12-22

About Cipi

## Your server. Your apps. No bill for the tool.

Cipi started in 2019 as a handful of shell scripts to put Laravel apps on a VPS without handing control to a SaaS panel. Seven years and five major versions later, the idea hasn't changed: a complete deploy platform you own, free and open source.

[Read the history](https://cipi.sh/docs/history) [Cipi on GitHub](https://github.com/cipi-sh/cipi)

[Video: What is Cipi? (0:53)](https://cipi.sh/video/explainers/what-is-cipi.mp4). Meet Cipi, the self-hosted deploy platform for Laravel and PHP. You built the app; now it needs a home. One command turns a fresh Ubuntu VPS into a production server: Nginx, PHP 8.6, MariaDB, Valkey, Supervisor, a firewall and Fail2ban. Every app lives in its own isolated cell, with its own Linux user, PHP pool, database and Valkey: Laravel, WordPress, Symfony, Node, Laravel Rust and Laravel Go. Push to deploy: the new release is built next to the live one and swapped in one step, with zero downtime and instant rollback. HTTPS, encrypted backups, alerts, a web panel, a REST API and AI assistants through MCP are built in. Laravel and PHP? Consider it deployed.

- **2019** The first release: shell scripts for a fresh Ubuntu VPS
- **v5** Five major versions, CLI-first since v4
- **1.2k** Stars on GitHub, servers around the world
- **MIT** Free and open source, for good

Principles

### What Cipi will always be

Six promises that shaped every version, and every "no" along the way.

**01**

#### Yours

Self-hosted by design: no account, no control plane, no telemetry. Cipi runs on your server and talks to nobody but you.

**02**

#### Secure by default

Isolation, encryption, patching and audit trails on every server, from the first command. Never a paid tier.

**03**

#### Free, for good

MIT licensed, every feature on every server. Read it, audit it, fork it, sell hosting with it.

**04**

#### Boring technology

Standard Ubuntu, Nginx, PHP-FPM, MariaDB or PostgreSQL. No lock-in: a Git checkout and a dump take your apps anywhere.

**05**

#### CLI first, everything else optional

Every feature works over SSH. The panel, the API and MCP are ways into the same engine, never the only way.

**06**

#### Laravel first, not only

The deepest support for Laravel, and room for WordPress, Symfony, any PHP, Node, and now Rust and Go.

History

### From shell scripts to a platform

June 2019 · v0.1 **The idea**

Shell scripts that set up Nginx, PHP, MariaDB and Supervisor on a fresh Ubuntu VPS.

2019–2020 · v1–v2 **A Laravel panel**

The scripts wrapped in a web panel: apps, deploys and Nginx from the browser.

2021 · v3 **API and PHP 8**

A documented REST API, live charts, a cron editor, GitHub management.

2026 · v4 **CLI-first**

Rewritten as a CLI over SSH: zero-downtime releases, isolation per app, MCP for AI.

2026 · v5, today **A complete platform**

A free replacement for paid panels, with Rust, Go, Lambda and compliance evidence.

Every release is in the [changelog](https://github.com/cipi-sh/cipi/blob/master/CHANGELOG.md); announcements go out first on [Telegram](https://t.me/cipicloud).

Who builds it

### Made in Italy, in the open

#### Andrea Pollastri

Creator and lead maintainer. A developer since 2005, working on Laravel, system administration and security, with experience at companies like Docebo and Musement. He built Cipi out of a practical need, and keeps it free so that nobody has to choose between control of their servers and a good tool.

[web.ap.it](https://web.ap.it/) [Companion tools & community](https://cipi.sh/docs/community)

The project

### Everything around the core

Cipi is a family of open-source repositories around one CLI.

- [The ecosystem](https://cipi.sh/features/ecosystem): Core, cipi.yml, Agent, MCP, REST API, web panel, desktop app, cipi-cli, PHP SDK and WHMCS: how they fit. Ecosystem

- [Design decisions](https://cipi.sh/docs/design-decisions): Why no Docker, why a closed package catalog, why Valkey and why CLI-first. Read

- [Brand & logo](https://cipi.sh/docs/brand): The "isolation" mark, one cell per app, in every version, with the brand kit. Brand

FAQ

### Questions about the project

#### Who maintains Cipi?

Andrea Pollastri, a developer since 2005 working on Laravel, system administration and security, with contributions from the community on GitHub.

#### How is Cipi funded?

It isn't sold. Cipi is free and MIT licensed, built because its author needed it, and kept free on purpose: the point is that the tool never becomes a bill.

#### How can I contribute?

Open issues and pull requests on [GitHub](https://github.com/cipi-sh/cipi), improve the docs from the "Edit this page" link at the bottom of every docs page, or share what you build on the [Telegram channel](https://t.me/cipicloud).

#### Can I use the Cipi logo?

Yes, to refer to Cipi. The [brand page](https://cipi.sh/docs/brand) has every version of the logo, the colours and the usage rules, and a brand kit to download.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
