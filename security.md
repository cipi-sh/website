# Security is the default, not an add-on

> How Cipi secures Laravel and PHP servers: a three-port firewall, isolation per app, an AES-256 vault, nightly patches, Zero Trust with Cloudflare, Tailscale or NetBird, hash-chained audit trails and evidence for ISO 27001, SOC 2 and NIS2.

URL: https://cipi.sh/security · Last updated: 2026-12-19

Security & compliance

## Security is the default, not an add-on.

Every Cipi server starts hardened: three open ports, no admin panel exposed, every app walled off from the others and every secret encrypted. Then it keeps itself patched, and keeps the receipts your auditor will ask for.

[Read the security model](https://cipi.sh/docs/security-model) [Report a vulnerability](https://github.com/cipi-sh/cipi/blob/master/SECURITY.md)

- Open source, auditable
- No telemetry
- Same security on every server

[Video: Secure by default (1:01)](https://cipi.sh/video/explainers/security.mp4). Security on Cipi is the default, not an add-on or a paid tier. Only ports 22, 80 and 443 are open, and Fail2ban bans attackers after three attempts. If one app is hacked, a vulnerable plugin for example, it can't read the app next door: each app has its own Linux user, PHP-FPM pool, database user and Valkey. Secrets are encrypted at rest with AES-256, and backups are encrypted before they leave the server for S3 or SFTP. PHP and the whole stack are patched every night, with a CVE report. With Zero Trust no inbound port is left open: visitors come through a Cloudflare Tunnel, your team through a Tailscale or NetBird mesh. Every change is on the record, in hash-chained ledgers, and sudo cipi compliance collects evidence for ISO 27001, SOC 2 and NIS2.

- **3** Open ports on a fresh server: 22, 80 and 443
- **1 cell** Per app: user, PHP pool, database, Valkey
- **23** Compliance controls checked by one command
- **Nightly** Patches for PHP and the stack, one at a time

Protocols & standards

### Built on standards your security team knows

No proprietary crypto and no black boxes: standard protocols, standard Ubuntu components, and controls mapped to the frameworks auditors use.

**TLS 1.2 / 1.3** Modern ciphers; Let's Encrypt renewed automatically

**AES-256 at rest** Configs, tokens and keys in an encrypted vault

**SSH keys only** Root login off, key-only admin, alerts on every login

**Signed webhooks** HMAC or secret token checked before any deploy

**Passkeys & TOTP** WebAuthn and 2FA in the panel, required if you like

**OpenID Connect SSO** Entra ID, Google Workspace, Okta, Keycloak…

**ISO 27001:2022** Controls mapped to Annex A, evidence on demand

**SOC 2** Trust services criteria mapped, evidence bundle

**NIS2 Article 21** And Implementing Regulation (EU) 2024/2690

**CycloneDX & SPDX** An SBOM of every app, from what is deployed

**CVE patched nightly** PHP and the stack, with a patch-level report

**No telemetry · GDPR** Nothing leaves your server; you are the controller

Cipi is software you run, not a certified service: it gives you the controls and the evidence your own GDPR, NIS2, ISO 27001 or SOC 2 process needs.

Defense in depth

### Eight layers, on by default

Each layer works on its own, so one mistake never opens the whole server.

01 **Network**

UFW allows only 22, 80 and 443. Fail2ban bans after three attempts, doubling up to seven days; CrowdSec adds community blocklists. Unknown hostnames get an empty reply.

[Firewall & bans →](https://cipi.sh/docs/firewall)

02 **Access**

Root login is off and the admin user is key-only. No admin panel is exposed by default; the optional panel adds 2FA, passkeys and SSO.

[SSH keys →](https://cipi.sh/docs/ssh-keys)

03 **Isolation**

One Linux user per app with a home of its own, its own PHP-FPM pool confined by open_basedir, its own database user and Valkey instance.

[How apps are isolated →](https://cipi.sh/docs/how-cipi-works#what-every-app-gets)

04 **Privilege**

App users can’t su. The API calls an allowlist of cipi commands through sudo; abilities that reach as far as SSH are granted one by one.

[Panel architecture →](https://cipi.sh/docs/gui-architecture)

05 **Secrets**

Configs, tokens and passwords encrypted at rest with AES-256; backups and sync archives encrypted before they leave the server.

[Vault & encryption →](https://cipi.sh/docs/vault)

06 **Patching**

Ubuntu security updates daily; PHP, Nginx, databases, Valkey, Node and FrankenPHP patched nightly, one at a time, with a report.

[Stack upgrades →](https://cipi.sh/docs/stack-upgrades)

07 **Detection**

Alerts on SSH logins, sudo and key changes; a nightly malware scan of app files; 5xx and service monitoring.

[Malware scan →](https://cipi.sh/docs/malware-scan)

08 **Audit**

Hash-chained ledgers of every deploy and every change made through cipi, logs sealed every night, and evidence for ISO 27001, SOC 2 and NIS2.

[Compliance evidence →](https://cipi.sh/docs/compliance)

On request

### Five more, one command each

Off until you turn them on, per app or per server. Each one stands in for a tool you would otherwise buy, install and wire up — and none of them sends your data anywhere.

09 **Shield & WAF**

Per app, before PHP runs: rate limits on login forms, addresses allowed or refused on a path, crawlers turned away, and a web application firewall — OWASP Coraza with the Core Rule Set — that detects first and blocks when you say.

[Shield & WAF →](https://cipi.sh/docs/shield)

10 **Security Scanner**

Each app tested as an attacker would and as only its host can, on a schedule: checks for its type, Trivy, Gitleaks, Nuclei, WPScan, Semgrep. A grade, a register of issues, a report that prints to PDF. It can reach this server’s apps and nothing else.

[Security Scanner →](https://cipi.sh/docs/security-scanner)

11 **Encryption at rest**

Apps, databases and logs on a LUKS2 volume: a disk, a snapshot or a volume that leaves the server is unreadable. Same paths, same permissions. The key never passes through the panel or the API.

[Encryption at rest →](https://cipi.sh/docs/encryption)

12 **The real visitor**

Behind Cloudflare, another CDN, a load balancer or a tunnel, Nginx is told who to believe and where the visitor’s address is — so every limit and every ban lands on the right one, and nobody can fake an address.

[The visitor’s real IP →](https://cipi.sh/docs/real-ip)

13 **Logs off the server**

Every app’s logs and the server’s own, copied to your log server or SIEM as they are written, over TLS. Where they go is decided at the server’s shell only: a stolen panel session can’t redirect them.

[Log forwarding →](https://cipi.sh/docs/log-forwarding)

Shield

#### A WAF that doesn’t block your customers on day one

One command gives an app a sensible start: limits on the forms robots try first, scanners refused, the firewall watching without blocking. A few days later you read what it would have stopped, write the two or three exclusions a real site needs, test them, and turn blocking on. Nginx tests every change before it reloads: rules it refuses change nothing.

[Shield & WAF](https://cipi.sh/docs/shield) [The guide, step by step](https://cipi.sh/guides/waf-rate-limiting-laravel-wordpress)

```
$ sudo cipi shield shop harden
$ sudo cipi shield shop ip allow '/admin/*' 203.0.113.0/24
$ sudo cipi shield shop waf events --action=would-block
$ sudo cipi shield shop waf block
```

Security Scanner

#### Find it before someone else does

Debug mode left on, a backup file in the web root, a plugin two versions behind, a key committed to the repository: most breaches start with one of these. The scanner looks every week, keeps a register where each issue has a code and a state, and tells you only when something is new or back. The report is yours — JSON on your disk, a PDF for your client.

[Security Scanner](https://cipi.sh/docs/security-scanner) [Scan your apps](https://cipi.sh/guides/security-scan-laravel-wordpress-apps)

```
$ sudo cipi secscan shop on --schedule=weekly
$ sudo cipi secscan shop scan
$ sudo cipi secscan shop issue SHOP-2 ack --note='shield harden, this week'
```

Isolation

#### One app hacked is one app, not your whole server

A vulnerable plugin or a leaked `.env` gives an attacker that app's user, and nothing more. Agencies and hosts put many clients on one server because of exactly this.

[What isolation protects](https://cipi.sh/docs/security-model#isolation)

| Other apps' files | Homes are `750` and `open_basedir` confines PHP; OPcache serves a cached script only to a pool allowed to read the file. |
| --- | --- |
| Other apps' data | Each database and Valkey instance has its own credentials. |
| Root, or the admin | `su` is restricted; an app's sudo is a few helpers bound to its own app. |
| Cipi's secrets | Encrypted, and readable by root only. |
| The web server | Virtual hosts and pools are owned by root. |
| The deploy key | One read-only key per repository. |

Zero Trust

### Close every inbound port, if you like

Two halves, use either or both. Cloudflare Tunnel publishes your sites to visitors with Access in front of what is private. Tailscale or NetBird give your team a private way in to SSH, the panel and the API. Every step that could lock you out is a separate, explicit command.

![Cloudflare Zero Trust status of a server in the Cipi panel: the tunnel healthy, 80/443 to Cloudflare only](https://cipi.sh/img/gui/server-zero-trust-lp-light.webp)

Cloudflare: the tunnel and what reaches the server, at a glance in the panel.

![A Cipi server joined to a Tailscale mesh network](https://cipi.sh/img/gui/mesh-joined-light.webp)

Tailscale or NetBird: the way in for the people who run the server.

[Cloudflare Zero Trust](https://cipi.sh/docs/zero-trust) [Tailscale & NetBird](https://cipi.sh/docs/mesh-network) [Which one?](https://cipi.sh/guides/cloudflare-zero-trust-vs-tailscale-netbird)

Identity & access

#### The right people, with the right abilities

The panel signs people in with passkeys, TOTP or your identity provider over OpenID Connect, and gives each person a level per server and abilities per app. API tokens carry only the abilities they need, an expiry and an IP allowlist.

- Two-factor login, required for everyone if you like
- SSO with Entra ID, Google Workspace, Okta, Keycloak, Authentik
- A break-glass on the server if the provider breaks
- Every API request, and every read of a secret, in the audit trail

[Single sign-on](https://cipi.sh/docs/gui-sso) [API tokens](https://cipi.sh/docs/api#tokens)

![Passkeys in the settings of the Cipi web panel](https://cipi.sh/img/gui/passkeys-lp-light.webp)

Compliance

#### Evidence, in one command

`sudo cipi compliance` checks 23 controls on the server, read-only, and maps each to ISO 27001:2022 Annex A, SOC 2, NIS2 Article 21(2) and Implementing Regulation (EU) 2024/2690. Its JSON output can gate CI or cron; its report bundles the evidence, an SBOM of every app and a timeline for incidents.

- SSH, firewall, TLS, patching, backups, secrets
- Admin audit and deploy chains verified record by record
- Log retention and nightly log seal
- Data residency: EU, EEA or outside, as you declare

[Compliance evidence](https://cipi.sh/docs/compliance) [NIS2, CADA and GDPR](https://cipi.sh/guides/nis2-cada-gdpr-hosting-compliance)

cipi@prod-eu

```
$ sudo cipi compliance
  pass  ssh            key-only, root login off
  pass  firewall       default deny, 22/80/443
  pass  tls            TLS 1.2+, certificates valid
  pass  patching       no pending security updates
  pass  secrets        encrypted, root-only
  pass  admin_audit    chain intact, matches API trail
  pass  deploys        chain intact, no gaps
  pass  backups        fresh, off-site, encrypted
  warn  gui_2fa        required; 1 account to enrol
  …
23 controls · 22 pass · 1 warn · 0 fail

$ sudo cipi compliance report --days=365
evidence bundle written: compliance-prod-eu.zip
```

Responsible disclosure

### Found a vulnerability?

Report it privately. Fixes ship as soon as they are ready, and security notes go out on the Telegram channel first.

- [Report privately](https://github.com/cipi-sh/cipi/security/advisories/new): Open a private security advisory on GitHub. Please don't open a public issue. GitHub advisory

- [Security policy](https://github.com/cipi-sh/cipi/blob/master/SECURITY.md): Supported versions, what to include and how reports are handled. SECURITY.md

- [Security notes](https://t.me/cipicloud): Releases and security notes, first, on the Telegram channel. The contacts are also in /.well-known/security.txt. Telegram

Docs & guides

### Go deeper

[Guide **A WAF and rate limits** Detect first, exclude precisely, then block.](https://cipi.sh/guides/waf-rate-limiting-laravel-wordpress) [Guide **Scan your own apps** On a schedule, with a register of issues.](https://cipi.sh/guides/security-scan-laravel-wordpress-apps) [Guide **Encrypt a VPS at rest** Apps, databases, logs — key file or passphrase.](https://cipi.sh/guides/encrypt-vps-disk-at-rest) [Docs **Security model** Every layer, and what isolation protects.](https://cipi.sh/docs/security-model) [Docs **Vault & encryption** What is encrypted, with which cipher, where the key lives.](https://cipi.sh/docs/vault) [Docs **SBOM** CycloneDX and SPDX from what is actually deployed.](https://cipi.sh/docs/sbom) [Guide **Laravel security checklist** What to check before going live.](https://cipi.sh/guides/laravel-security-checklist) [Guide **PHP and Nginx CVE patching** How nightly patching works, and how to read the report.](https://cipi.sh/guides/php-nginx-cve-patching) [Guide **SSH best practices** Keys, alerts and the way in.](https://cipi.sh/guides/ssh-security-best-practices)

FAQ

### Questions about security

#### Is Cipi ISO 27001 or SOC 2 certified?

No, and no software can be: certification applies to an organisation and its processes. Cipi is software you run. It gives you the technical controls and collects the evidence your own ISO 27001, SOC 2 or NIS2 process needs, with `sudo cipi compliance`.

#### Does Cipi send any data to you?

No. There is no telemetry, no account and no control plane: Cipi runs on your server and talks to nobody but you. The only outbound connections are the ones you configure, such as backups or alerts, and its nightly update check on GitHub.

#### What happens if one app is compromised?

The attacker gets that app's Linux user, and nothing else: they can't read other apps' files or data, become root, read Cipi's secrets, change the web server or reuse the deploy key elsewhere. See [the security model](https://cipi.sh/docs/security-model#isolation).

#### Can I close SSH to the internet?

Yes. With [Tailscale or NetBird](https://cipi.sh/docs/mesh-network), SSH, the panel and the API are reachable only from your own devices; with [Cloudflare Zero Trust](https://cipi.sh/docs/zero-trust), visitors arrive through a tunnel and the origin can close its ports. Every step that could lock you out is a separate, explicit command.

#### How are vulnerabilities in Cipi handled?

Report them privately through [GitHub security advisories](https://github.com/cipi-sh/cipi/security/advisories/new), as described in the [security policy](https://github.com/cipi-sh/cipi/blob/master/SECURITY.md) and in [security.txt](https://cipi.sh/.well-known/security.txt). Fixes are announced on the Telegram channel first.

#### Are Cipi updates safe?

Cipi updates itself nightly from GitHub and backs up first. You can add a delay before a new release is installed, so a taken-over account can't reach every server overnight. Releases signed by a trusted key are planned and not available yet.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
