# Everything Cipi can do: a tour of the self-hosted PHP deploy platform

> A guided tour of Cipi, area by area — the app types, zero-downtime deploys and previews, domains and HTTPS, caching, databases and workers, backups and monitoring, security and Zero Trust, the web panel, the API and MCP — with the command for each and the guide that goes deeper.

URL: https://cipi.sh/guides/what-cipi-can-do · Last updated: 2026-12-31 · By Andrea Pollastri · 11 min read · Category: Get started

Cipi turns a fresh Ubuntu server into a platform for PHP apps: one command installs a hardened stack, and from then on every app — Laravel, WordPress, Symfony, a Node front end, a plain PHP site — is one more command away, deployed with zero downtime and isolated from the others. It is free, open source, and it runs entirely on your server.

This page is the map. Each area has what Cipi does, the command that does it, and where to read more.

```bash
$ wget -O - https://cipi.sh/setup.sh | bash
```

## One server, every kind of app

Each app is a Linux user of its own, with its own PHP-FPM pool (or Node process), Nginx site, database, `.env` and certificate. One app can't read another's files.

| App | Create it with | Deploys |
| --- | --- | --- |
| **Laravel** on PHP-FPM | `sudo cipi app create` | Releases, zero downtime, rollback |
| **Laravel** on Octane (FrankenPHP) | `sudo cipi app create --octane` | The same, workers reloaded |
| **WordPress** from Git, classic, Bedrock or Radicle | `sudo cipi app create --wordpress` | Releases; uploads and `wp-config.php` shared |
| **Symfony** | `sudo cipi app create --symfony` | Releases; Composer, AssetMapper, cache, Doctrine migrations |
| **Laravel Rust** (beta) | `sudo cipi app create --rust` | Compiled on the server, switched blue/green |
| **Node**: SPA, static or SSR (Next, Nuxt, SvelteKit, Astro, Remix) | `sudo cipi app create --node=ssr` | Built on deploy; SSR switched blue/green |
| **Anything PHP**, or static files, Git or SFTP | `sudo cipi app create --custom` | In place, or [releases of your own](https://cipi.sh/guides/zero-downtime-php-deploys) |
| **A ready-made application**: Matomo, Moodle, Kimai, WordPress and [others](https://cipi.sh/docs/marketplace) | `sudo cipi marketplace` | Installed and configured, updated in one command |

Guides: [Laravel](https://cipi.sh/guides/deploy-laravel-ubuntu-vps) · [WordPress from Git](https://cipi.sh/guides/wordpress-git-zero-downtime) · [WordPress from its dashboard](https://cipi.sh/guides/deploy-wordpress-custom-app) · [Symfony](https://cipi.sh/guides/deploy-symfony) · [Laravel Rust](https://cipi.sh/guides/deploy-laravel-rust) · [Next.js, Nuxt, Astro](https://cipi.sh/guides/deploy-nextjs-nuxt-astro) · [plain PHP and other CMSs](https://cipi.sh/guides/custom-apps-php-static-cms).

Around every app: aliases and `www`, a `.env` editor (`sudo cipi app env`), resource limits, suspend and unsuspend, a clone of a Laravel app for staging, and commands run as the app's user — `sudo cipi app artisan shop migrate:status`, `sudo cipi app run blog wp plugin list`, `sudo cipi app run billing php bin/console about`.

## Deploys

```bash
$ sudo cipi deploy shop                 # a new release, switched in one step
$ sudo cipi deploy shop --rollback      # back one release
```

| | |
| --- | --- |
| **Zero downtime** | Each deploy builds `releases/N` beside the live one — Composer, assets, migrations, caches — and moves `current` in one step. A failed deploy changes nothing |
| **Push to deploy** | A push to the app's branch deploys it. With the [server's own domain](https://cipi.sh/docs/server-domain), Cipi answers the webhook itself on `webhooks.example.com/<app>` for every app; in a Laravel app the [Cipi Agent](https://cipi.sh/docs/agent-install) can answer it too. `sudo cipi app webhook auto shop off` to deploy only from CI |
| **From CI** | GitHub Actions, GitLab, Bitbucket, Jenkins, AWS CodeDeploy — over SSH or the API ([CI/CD](https://cipi.sh/guides/laravel-ci-cd-git-workflow)) |
| **Safety nets** | A database snapshot before the deploy, a healthcheck after it that rolls back an unhealthy release, a paused commit when an automatic deploy fails ([safe deploys](https://cipi.sh/docs/safe-deploy)) |
| **Record** | A hash-chained audit ledger of every deploy: who, what commit, how long, the result (`sudo cipi deploy shop --audit`) |
| **Long builds** | Time limits per step and per build, raised per app ([slow builds](https://cipi.sh/guides/deploy-timeouts-slow-builds)) |
| **Configuration as code** | [`cipi.yml`](https://cipi.sh/guides/manage-apps-with-cipi-yml) in the repository: PHP and its settings, workers, scheduler, routes, post-deploy steps — planned, reviewed and applied all or nothing |

## Previews of a branch

```bash
$ sudo cipi server domain set '*.example.com'      # once: one wildcard record
$ sudo cipi preview create shop feature/new-cart --db=copy
```

Any branch gets its own address, database and HTTPS — a full copy of the app, deployed at every push and removed when the branch is deleted. Laravel, WordPress, Symfony, Node and Laravel Rust. From the CLI, the panel, the API or a pipeline: [preview branches](https://cipi.sh/guides/preview-branches).

## Domains, HTTPS and routing

| | Command |
| --- | --- |
| Let's Encrypt for every app and alias, renewed by itself | `sudo cipi ssl install shop` |
| Wildcard certificates through Cloudflare DNS | `sudo cipi ssl install shop --dns=cloudflare --wildcard` |
| Multi-tenant SaaS on `*.example.com` | [wildcard domains](https://cipi.sh/guides/laravel-multi-tenant-wildcard) |
| Redirects, and proxies to another service | `sudo cipi redirect add …`, `sudo cipi proxy add …` |
| Nginx directives of your own, tested before reload | `sudo cipi nginx edit shop` |
| HTTP/2 and HTTP/3, when you want them | `sudo cipi nginx http2 on`, `sudo cipi nginx http3 on` ([guide](https://cipi.sh/guides/http2-http3-nginx)) |
| The visitor's real address behind Cloudflare | `sudo cipi nginx real-ip cloudflare` ([guide](https://cipi.sh/guides/cloudflare-proxy-ssl-wildcard)) |
| A domain for the server itself: webhooks, previews, the API's name | `sudo cipi server domain set '*.example.com'` |

## Speed

| Layer | What it does | Command |
| --- | --- | --- |
| **Page cache** | Nginx answers public pages without running PHP; on disk or in memory; purges only what changed | `sudo cipi cache blog on` ([guide](https://cipi.sh/guides/nginx-page-cache-purge)) |
| **Optimizer** | Change what an app answers without touching it: titles and meta tags, redirect maps, any element by selector, translations, lazy images | `sudo cipi optimizer shop apply` ([guide](https://cipi.sh/guides/fix-seo-translate-site-without-code)) |
| **Object cache** for WordPress | A Valkey of the site's own for what the page cache never answers | `sudo cipi cache blog object on` ([guide](https://cipi.sh/guides/wordpress-cache)) |
| **Valkey per app** | Cache, sessions and queues of a Laravel app in an instance of its own | `sudo cipi valkey isolate shop` ([guide](https://cipi.sh/guides/laravel-valkey-cache-sessions)) |
| **Laravel's own cache** | On Redis, in files or in the database, tried before it is moved | `sudo cipi cache shop store redis` ([docs](https://cipi.sh/docs/valkey#cache-store)) |
| **OPcache** | Sized for the server's RAM, watched for when it is full | `sudo cipi php opcache` |
| **JIT** | PHP's JIT for one app | `sudo cipi app jit shop on` |
| **Octane** | Laravel on FrankenPHP, its PHP pinned per app | `sudo cipi app convert shop --to=octane` ([guide](https://cipi.sh/guides/laravel-octane-frankenphp)) |
| **Search** | Meilisearch with a scoped key per app, for Scout | `sudo cipi search enable shop` ([guide](https://cipi.sh/guides/laravel-scout-meilisearch)) |
| **Real time** | Laravel Reverb on the app's own domain | `sudo cipi app reverb enable shop` ([guide](https://cipi.sh/guides/laravel-reverb-websockets)) |

## Runtime: PHP, Node, databases, workers

| | |
| --- | --- |
| **PHP** | Several versions side by side, each app on its own; `php.ini` per server or per app (`sudo cipi ini set … --app=shop`); upgrades without downtime ([guide](https://cipi.sh/guides/php-version-upgrade)) |
| **Node** | Official builds, checksum-verified, one major per app ([Node apps](https://cipi.sh/guides/deploy-nextjs-nuxt-astro)) |
| **Databases** | MariaDB by default, MySQL instead, PostgreSQL beside it; one database and user per app; or an app on [SQLite or on a database elsewhere](https://cipi.sh/docs/create-app#database-elsewhere); backups, restores, password resets (`sudo cipi db …`) |
| **Back to a minute, and the slow queries** | Any MariaDB or MySQL database as it was at a minute of the last days, into a new one beside it; a digest of the queries that cost the time (`sudo cipi db pitr …`, `sudo cipi db slowlog …`) ([guide](https://cipi.sh/guides/mysql-point-in-time-recovery-slow-queries)) |
| **Mail** | An SMTP service of your own for any number of domains: DKIM, DNS checks, a custom port, a relay when port 25 is blocked (`sudo cipi mailer …`) ([guide](https://cipi.sh/guides/self-hosted-smtp-dkim-spf-dmarc)) |
| **Storage** | S3 object storage on the server, one bucket shared by several apps, each with a key of its own; quotas, lifecycle, public buckets (`sudo cipi storage …`) ([guide](https://cipi.sh/guides/self-hosted-s3-storage-laravel)) |
| **Services in Docker** | What only ships as an image — a mail catcher, a PDF engine, a broker — beside the apps, on `127.0.0.1` only, with limits (`sudo cipi docker …`) ([guide](https://cipi.sh/guides/mailpit-gotenberg-docker-laravel)) |
| **WordPress** | What every site needs, updates with a snapshot and an automatic way back, a one-time link into wp-admin (`sudo cipi wp …`) ([guide](https://cipi.sh/guides/wordpress-updates-rollback-agencies)) |
| **Workers** | Laravel queues, in the database or on Redis (`sudo cipi worker redis enable shop`), and Horizon, Symfony Messenger and the Scheduler, under Supervisor, restarted on the new release after every deploy (`sudo cipi worker add …`) |
| **Scheduler** | `schedule:run` every minute, on and off per app; WordPress's cron from the crontab |
| **Tools on request** | A closed catalog, each entry one command: WP-CLI, Claude Code, OpenClaw, ffmpeg, what Browsershot's Chrome needs, LibreOffice, Tesseract, image optimizers, the scanners Hackly runs… (`sudo cipi package list`) |

## Operations

| | |
| --- | --- |
| **Backups** | Profiles of files and databases, encrypted, to the server itself, S3 buckets and SFTP servers on a par; verified, pruned, watched ([S3](https://cipi.sh/guides/backup-vps-s3), [Storage Box](https://cipi.sh/guides/sftp-backups-hetzner-storage-box)) |
| **Move to a new server** | `sudo cipi sync push` takes apps, databases, files and settings across ([guide](https://cipi.sh/guides/migrate-server-cipi-sync)) |
| **Several servers, one name** | A balancer in front of the same app on several servers — HTTP and TCP, health checks, sticky sessions, a canary, a rolling deploy from your laptop (`sudo cipi balancer …`) ([guide](https://cipi.sh/guides/load-balance-laravel-two-servers)) |
| **Traffic and analytics** | What is hitting an app now, from the access log; and visits per app for up to two years — visitors, countries, pages — with no cookie and no script (`sudo cipi traffic shop`, `sudo cipi analytics shop on`) ([guide](https://cipi.sh/guides/cookieless-analytics-nginx-logs)) |
| **Metrics and uptime** | CPU, memory, disk, PHP and 5xx per app, uptime from the healthchecks, kept for 7 and 30 days; OpenMetrics for Prometheus ([guide](https://cipi.sh/guides/cipi-metrics-server-app-uptime)) |
| **Monitor and alerts** | Disk, load, certificates, 5xx, OPcache, backups — to e-mail, Slack, Telegram, Discord, ntfy, Pushover or a webhook, each channel with the events it wants ([guide](https://cipi.sh/guides/notifications-alerts)) |
| **Patching** | Security updates every night — Ubuntu, nginx, PHP, the databases — with a reboot at night only when one is needed ([how](https://cipi.sh/guides/php-nginx-cve-patching)) |
| **Updates of Cipi** | `sudo cipi self-update`, nightly by default, with an optional delay |
| **Logs** | Per app and per type: the app's own (Laravel, Symfony, WordPress, Node), Nginx, PHP-FPM, workers, deploys (`sudo cipi app logs shop --types`) |
| **Logs elsewhere** | Every app's logs and the server's own copied to a syslog server or a SIEM as they are written (`sudo cipi logs forward syslog …`) |

## Security

| | |
| --- | --- |
| **Isolation** | A Linux user, PHP pool and `open_basedir` per app; OPcache that never hands one app's cached files to another |
| **Firewall** | UFW and Fail2ban from the start; [CrowdSec](https://cipi.sh/guides/crowdsec-laravel-server) on request |
| **Shield and a WAF** | Per app, before PHP runs: rate limits, IP rules, blocked paths, crawlers refused, and a web application firewall (Coraza with the OWASP rules) that detects first and blocks when you say (`sudo cipi shield shop harden`) ([guide](https://cipi.sh/guides/waf-rate-limiting-laravel-wordpress)) |
| **The real visitor** | Behind Cloudflare, another CDN, a load balancer or a tunnel, Nginx is told where the visitor's address is — so limits and bans hit the right one ([guide](https://cipi.sh/guides/real-visitor-ip-behind-cdn-load-balancer)) |
| **SSH** | Keys, app logins on or off, alerts on every login ([guide](https://cipi.sh/guides/ssh-security-best-practices)) |
| **The SSH port** | Off port 22 at install or later, in two steps that can't lock you out ([guide](https://cipi.sh/guides/change-ssh-port-safely)) |
| **Zero Trust** | Behind a [Cloudflare tunnel](https://cipi.sh/guides/cloudflare-zero-trust-laravel) with Access, or on a [Tailscale or NetBird](https://cipi.sh/guides/tailscale-netbird-private-server-access) network — port 22, and even 80/443, closed to the world |
| **Secrets** | Server configuration encrypted at rest (AES-256), no password on a command line or in a log |
| **Encryption at rest** | Apps, databases and logs on a LUKS2 volume, with the same paths and permissions; the key never passes through the panel (`sudo cipi encryption enable …`) ([guide](https://cipi.sh/guides/encrypt-vps-disk-at-rest)) |
| **Security Scanner** | Each app tested as an attacker would and as only its host can, on a schedule: a grade, a register of issues, a report that prints to PDF (`sudo cipi secscan shop on`) ([guide](https://cipi.sh/guides/security-scan-laravel-wordpress-apps)) |
| **Malware** | A nightly scan of uploads and file integrity with ClamAV (`sudo cipi scan enable`) |
| **Audits** | `sudo cipi compliance report`: evidence mapped to ISO 27001, SOC 2 and NIS2, with an [SBOM](https://cipi.sh/docs/sbom) of every app and the rotated logs sealed every night ([NIS2, CADA and GDPR](https://cipi.sh/guides/nis2-cada-gdpr-hosting-compliance)) |
| **Private apps** | Basic auth per app, or Access in front of a path |

The full list, step by step: [Laravel production security checklist](https://cipi.sh/guides/laravel-security-checklist).

## Ways in

The CLI on the server is the core. Everything else calls it, with the same checks:

| | What it is |
| --- | --- |
| **[Web panel](https://cipi.sh/features/web-panel)** | Self-hosted, for any number of servers: apps grouped with their previews, deploys followed live, databases, backups, firewall, Zero Trust, metrics; team roles per server and per app, passkeys, 2FA, single sign-on; integrations with Cloudflare, DigitalOcean, AWS, Sentry, Oh Dear and more ([guide](https://cipi.sh/guides/cipi-gui-and-api)) |
| **[REST API](https://cipi.sh/features/api)** | Every action, with tokens limited to the abilities they need |
| **[MCP](https://cipi.sh/features/mcp)** | Claude, Cursor and VS Code on your servers and apps, with guardrails ([guide](https://cipi.sh/guides/cipi-mcp-ai-agents)) |
| **cipi-cli and the PHP SDK** | The API from your laptop, CI or your own Laravel app |
| **Cipi Agent** | A package for Laravel apps: health endpoint, an MCP server inside the app, GDPR-safe database dumps, and the deploy webhook ([guide](https://cipi.sh/guides/cipi-agent-laravel-mcp)) |
| **WHMCS module** | Sell Laravel and PHP hosting on Cipi servers ([guide](https://cipi.sh/guides/hosting-providers-laravel-whmcs)) |

![Cipi web panel dashboard with three connected servers, their CPU, memory and disk, services and apps](https://cipi.sh/img/gui/dashboard-light.webp)

*The web panel: every server, every app, in one place — optional, self-hosted, free.*

## Where to go next

| If you want to | Read |
| --- | --- |
| Put a Laravel app online today | [Laravel on an Ubuntu VPS](https://cipi.sh/guides/deploy-laravel-ubuntu-vps) |
| Move from Forge or Ploi | [Move a Laravel app from Forge](https://cipi.sh/guides/migrate-from-laravel-forge) |
| Run WordPress the way developers do | [WordPress from Git](https://cipi.sh/guides/wordpress-git-zero-downtime) |
| Review every branch on a live URL | [Preview branches](https://cipi.sh/guides/preview-branches) |
| Never ran a server before | [VPS, SSH and DNS basics](https://cipi.sh/guides/vps-ssh-dns-basics) |
| Compare Cipi with the alternatives | [All comparisons](https://cipi.sh/alternatives) |

## Reference docs

- [Quickstart](https://cipi.sh/docs/quickstart)
- [How Cipi works](https://cipi.sh/docs/how-cipi-works)
- [Create an app](https://cipi.sh/docs/create-app)
- [Server commands & updates](https://cipi.sh/docs/server-commands)

## Questions

### Is all of this free?

Yes. Cipi, its web panel, API, MCP servers, CLI client, PHP SDK, WHMCS module and agent are open source under the MIT licence. You pay your VPS provider, nobody else.

### Do I need the web panel?

No. Everything is a `sudo cipi …` command on the server. The panel, the API, cipi-cli and the SDK are optional ways in, and they call the same commands with the same checks.

### Does Cipi phone home?

No. Nothing about your servers leaves them: there is no external control plane, no account, no telemetry.

### Laravel only?

Laravel first — Octane, Horizon, Reverb, Scout, the agent and MCP — but WordPress, Symfony, Node front ends, Laravel Rust and any PHP app run on the same server, each isolated.

### What doesn't Cipi do?

Containers and Kubernetes (by design: native packages, one firewall), mail hosting (send through a provider), and running on a laptop or behind a home NAT. It is a provisioner for internet-facing Ubuntu servers.

### Where do I start?

One command on a fresh Ubuntu 24.04 or 26.04 VPS, then the [quickstart](https://cipi.sh/docs/quickstart) — or [Laravel on a VPS in 15 minutes](https://cipi.sh/guides/deploy-laravel-ubuntu-vps).

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
