@section security-model

Security on Cipi is the default, not an add-on: apps are isolated from each other, the server is hardened at install, secrets are encrypted, and every privileged action leaves a trace. This page is the map; each layer links to its details.

<cipi-xv name="security"></cipi-xv>

```stack
Network | UFW 22/80/443, Fail2ban, CrowdSec, Zero Trust (Cloudflare Tunnel, Tailscale, NetBird)
Access | key-only admin, no root login, alerts
Isolation | user, PHP pool, database, Valkey per app
Secrets | AES-256 Vault, encrypted backups & sync
Patching | nightly PHP & stack patches, CVE reports
Audit | deploy ledger, event log, compliance
```

## Layers {#layers}

| Layer | What Cipi does | Details |
| --- | --- | --- |
| **Network** | UFW allows only 22, 80, 443; the panel can open ports and block addresses, never close those three. Fail2ban bans after 3 attempts, doubling up to 7 days; repeat offenders get a 7-day block. Unknown hostnames get an empty reply | [Firewall & bans](/docs/firewall), [Nginx](/docs/nginx#default-server) |
| **In front of each app** | Per app, in Nginx, before PHP runs: rate limits on login forms, addresses allowed or refused on a path, blocked paths, AI and SEO crawlers, and a web application firewall — OWASP Coraza with the Core Rule Set — that detects first and blocks when you say | [Shield & WAF](/docs/shield), [the visitor's real IP](/docs/real-ip) |
| **SSH** | Root login off; the `cipi` admin user is key-only; app users have their own password logins, which you can switch off | [SSH keys](/docs/ssh-keys) |
| **Privilege** | App users can't `su`; their sudo is a short list of helpers that take their own app's name and nothing else — restarting its workers, recording its deploys, its post-deploy health check, emptying its [page cache](/docs/page-cache#recipe). The web user's sudo is limited to an explicit list of `cipi` sub-commands; the API checks every command against a whitelist. Abilities that reach as far as SSH — `ssh-manage`, `zt-manage`, `sync-manage` — are given one by one; `backups-manage` can point backups at a bucket or a server and read their encryption key, and every such change is notified (`backup_config`). The commands that give access to the server are [off for the panel](/docs/api#access-commands) unless you turn them on | [Panel architecture](/docs/gui-architecture), [API tokens](/docs/api#tokens) |
| **App isolation** | One Linux user per app (home `750`), its own PHP-FPM pool, `open_basedir` to its home, its own database user and Valkey instance | [How Cipi works](/docs/how-cipi-works#what-every-app-gets) |
| **Git** | A separate read-only deploy key per app; signed webhooks; deploys run as the app user | [Git](/docs/git), [Auto-deploy](/docs/auto-deploy) |
| **Secrets** | Configs, tokens and passwords encrypted at rest (AES-256); backups and sync archives encrypted before they leave. A secret the panel sends — an S3 key, a mesh key — reaches the server's CLI on its standard input, never a command line or a job, and is kept by neither panel nor API | [Vault](/docs/vault), [Backups](/docs/backups#panel) |
| **Patching** | Ubuntu security updates daily; PHP nightly with a patch-level report; Nginx, databases, Valkey, Node and FrankenPHP nightly, one at a time | [Stack upgrades](/docs/stack-upgrades), [PHP](/docs/php#security) |
| **Updates of Cipi** | Nightly from GitHub, backed up first. Optionally: a delay before a new release is installed — and, once they are available, only releases signed by a key the server already trusts (signed releases are not available at the moment) — so a taken-over account can't reach every server overnight | [Safer self-updates](/docs/self-update) |
| **Hardening** | PHP pools lock down settings used by recent CVEs; Nginx answers HTTP/1.1 over TLS, with HTTP/2 and HTTP/3 off until you turn them on; TLS 1.2/1.3 with modern ciphers | [PHP](/docs/php#hardening), [Nginx](/docs/nginx) |
| **Data at rest** | Optionally, apps, databases and logs on a LUKS2 volume (AES-XTS): a disk, a snapshot or a volume that leaves the server is unreadable without its key. Same paths, same permissions; the key never travels through the panel or the API | [Encryption at rest](/docs/encryption) |
| **Detection** | Alerts on SSH logins, sudo/su, key changes; nightly malware scan; 5xx and service monitor | [Notifications](/docs/notifications#security), [Malware scan](/docs/malware-scan) |
| **Testing** | Each app scanned as an attacker would and as only its host can — its type's own checks, plus Trivy, Gitleaks, Nuclei, WPScan, Semgrep — on a schedule, with a register of issues and a grade. A scan can reach this server's apps and nothing else | [Security Scanner](/docs/security-scanner) |
| **Audit** | Hash-chained deploy ledger; a hash-chained ledger of every change made through cipi — SSH, panel, cron — with who, which SSH key and from where; the API's audit trail, with a copy only root can write; rotated logs sealed every night; an evidence report for ISO 27001, SOC 2 and NIS2; an [SBOM](/docs/sbom) of every app | [Deploy audit](/docs/deploy-audit), [Compliance](/docs/compliance), [API audit trail](/docs/api#audit-trail) |
| **Privacy** | No telemetry; logs with IP addresses kept 90 days, or the days you set | [Log retention](/docs/log-retention) |

## No web surface by default {#no-panel}

A fresh Cipi server has **no admin panel**: management happens over SSH. The [web panel](/docs/gui-overview) is opt-in, runs as an isolated app on its own domain with two-factor login (an admin can require it for every account), and talks to servers only through the API's whitelisted commands. The ones that would leave a way into the server — an SSH key, an app sent elsewhere, a mesh network, where backups go — are [off for the panel](/docs/api#access-commands) on a new install, so a stolen session or token cannot open one. Restrict who can call the API too: `--allow-ips=` when you install it, or the [IP allowlist](/docs/api#cipi-api-ip-whitelist).

## What isolation protects {#isolation}

If one app is compromised (a vulnerable plugin, a leaked `.env`), the attacker gets **that app's** user:

| They can't | Because |
| --- | --- |
| Read other apps' files | Homes are `750`, `open_basedir` confines PHP — and [OPcache](/docs/php#opcache), which the apps of a PHP version share, gives a cached script only to a pool whose user may read the file |
| Read other apps' data | Each database and Valkey instance has its own credentials |
| Become root or `cipi` | `su` is restricted to the sudo group; an app user's sudo is a few helpers bound to its own app (workers, deploy audit, health check, `cipi-cache-clear`), each checking what it is given |
| Read Cipi's secrets | Encrypted, readable by root only |
| Change the web server | Vhosts and pools are root-owned |
| Reuse the deploy key elsewhere | One key per repository, read-only |

> [!tip] Reboots after kernel updates are never automatic unless you enable [cipi reboot auto](/docs/stack-upgrades#reboot); `sudo cipi pending` tells you when one is due.
