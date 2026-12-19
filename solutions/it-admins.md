# Standard Ubuntu. Full control.

> For IT admins and DevOps teams: a self-hosted platform for Laravel and PHP behind your identity provider, with Zero Trust access, configuration as code, hash-chained audit trails, compliance evidence for ISO 27001, SOC 2 and NIS2, and no telemetry.

URL: https://cipi.sh/solutions/it-admins · Last updated: 2026-12-19

Solutions · IT admins & DevOps

## Standard Ubuntu. Full control.

Give your developers a self-service platform for Laravel and PHP, and keep the controls: your identity provider, your network, your regions and your audit trail. Cipi runs on standard Ubuntu servers you own, sends nothing anywhere, and produces the evidence your auditors ask for.

[Talk through a pilot](https://cipi.sh/guides/cipi-enterprise) [Security & compliance](https://cipi.sh/security)

- No telemetry, air-gap friendly
- SSO and Zero Trust
- Evidence for audits

[Video: For IT admins and DevOps teams (0:37)](https://cipi.sh/video/explainers/it-admins.mp4). For IT admins and DevOps teams. A fleet you control, in one panel, behind your own identity provider with SSO and two-factor login, and Zero Trust for the way in. Evidence your auditor accepts, in one command: sudo cipi compliance checks 23 controls and maps them to ISO 27001, SOC 2 and NIS2, with an SBOM of every app. No telemetry and no phone-home: your keys, your logs and your region stay yours, and Cipi runs air-gapped if you need it.

- **0** Bytes of telemetry: no account, no control plane
- **23** Compliance controls checked in one command
- **3** Frameworks mapped: ISO 27001, SOC 2, NIS2
- **MIT** Every line readable, auditable and forkable

Sounds familiar?

### Platform engineering, without a platform team

What IT and DevOps teams usually trade off, and what Cipi keeps.

The problem **Every server is a snowflake**

Hand-made configs nobody can review, drifting a little more every month.

With Cipi **One standard, reviewed in Git**

The same hardened stack everywhere, and app settings in cipi.yml, planned and applied all or nothing.

The problem **Auditors want evidence, not promises**

Screenshots and spreadsheets the week before the audit.

With Cipi **Evidence in one command**

sudo cipi compliance checks 23 controls and writes a bundle mapped to ISO 27001, SOC 2 and NIS2.

The problem **Admin access over the open internet**

SSH and dashboards reachable by anyone who can guess a password.

With Cipi **Zero Trust and your IdP**

SSO over OpenID Connect, passkeys, and SSH, panel and API on a Tailscale or NetBird mesh only.

The problem **Vendors that phone home**

Your data in someone else’s control plane, in someone else’s region.

With Cipi **Nothing leaves your servers**

No telemetry, no account, EU-built; it even runs air-gapped.

Product demo

### Operate it from the shell you already use

Backups to S3, per-minute metrics, alert channels and the firewall, with plain commands you can script.

[All videos](https://cipi.sh/help#videos)

Demo · Terminal · 0:50

#### Operate and secure

Backups to S3, per-minute metrics, alert channels and the firewall, from the shell.

1. Backups to S3
2. Metrics
3. Notifications
4. Firewall

[Video: Operate and secure (0:50)](https://cipi.sh/video/explainers/demo-operations.mp4). Setting up an encrypted backup to S3 and running it; reading the per-minute metrics of the server and its apps; adding a notification channel and testing it; and checking the firewall with its open ports and banned addresses.

How it works

### How IT teams run Cipi

Governance

#### Evidence your auditor accepts

Read-only checks of SSH, firewall, TLS, patching, accounts, secrets, backups, logging and audit chains, mapped to ISO 27001:2022 Annex A, SOC 2, NIS2 Article 21(2) and IR 2024/2690. JSON output gates CI or cron.

- Hash-chained ledger of every admin action
- Rotated logs sealed every night
- Scheduled security scans with a register of issues
- Encryption at rest, with the key off the panel and the API
- SBOM of every app in CycloneDX or SPDX

[Compliance evidence](https://cipi.sh/docs/compliance) [NIS2, CADA and GDPR](https://cipi.sh/guides/nis2-cada-gdpr-hosting-compliance)

```
$ sudo cipi nginx security
$ sudo cipi php upgrade
```

Access

#### Behind your identity provider

Developers sign in to the panel with Entra ID, Google Workspace, Okta or Keycloak; SSH, the panel and the API can be reachable only over your mesh network, with port 22 closed to the internet.

- Levels per server, abilities per app
- Scoped API tokens with expiry and IP allowlists
- Alerts on every SSH login and sudo

[Tailscale & NetBird](https://cipi.sh/docs/mesh-network) [Single sign-on](https://cipi.sh/docs/gui-sso)

![Zero Trust status of a server in the Cipi web panel: the Cloudflare tunnel and the mesh network](https://cipi.sh/img/gui/server-zero-trust-lp-light.webp)

Pipelines

#### Fits the tools you already run

Deploy from GitHub Actions, GitLab, Azure Pipelines, Jenkins or AWS CodeDeploy with tokens that can only deploy; manage servers from Terraform-style scripts through the REST API; replicate apps for disaster recovery with server sync.

- Ready-made CI/CD recipes
- REST API, PHP SDK and cipi-cli
- Encrypted backups and server sync

[CI/CD pipelines](https://cipi.sh/docs/ci-pipelines) [REST API](https://cipi.sh/features/api)

```
$ cipi-cli api token add prod
$ cipi-cli status
$ cipi-cli staging deploy myapp
```

Get started

### Run a pilot in an afternoon

One server, your identity provider, and an evidence report to show.

#### Install on a pilot server

Ubuntu in your cloud or your rack.

`wget -O - https://cipi.sh/setup.sh | bash`

#### Lock the way in

Join your mesh, sign in over it.

`sudo cipi zt tailscale lock ssh`

#### Show the evidence

Declare the profile once, then write the report.

`sudo cipi compliance report --days=365`

Also for you

### The features you'll use most

- [Security & compliance](https://cipi.sh/security): Eight layers, on by default. Security

- [Configuration as code](https://cipi.sh/features/cipi-yml): cipi.yml, reviewed in pull requests. cipi.yml

- [Serverless on AWS](https://cipi.sh/features/serverless): Lambda, RDS and SQS, from the same platform. Serverless

Docs & guides

### Go deeper

[Guide **Encryption at rest** Apps, databases and logs on LUKS2.](https://cipi.sh/guides/encrypt-vps-disk-at-rest) [Guide **WAF and rate limits** OWASP rules, detect first, then block.](https://cipi.sh/guides/waf-rate-limiting-laravel-wordpress) [Docs **Logs to your SIEM** Syslog over TLS, decided at the shell only.](https://cipi.sh/docs/log-forwarding) [Guide **Cipi in the enterprise** Rollout, roles and governance.](https://cipi.sh/guides/cipi-enterprise) [Guide **Cipi on a private network** A VPC, your data centre, your CA.](https://cipi.sh/guides/cipi-private-network) [Docs **Security model** Every layer, explained.](https://cipi.sh/docs/security-model) [Docs **Log retention** Per class, sealed every night.](https://cipi.sh/docs/log-retention) [Guide **VPS, Kubernetes or managed PaaS?** Where Cipi fits.](https://cipi.sh/guides/vps-vs-kubernetes-vs-managed-paas) [Docs **Safer self-updates** A delay before new releases install.](https://cipi.sh/docs/self-update)

FAQ

### Questions from IT teams

#### Is there commercial support?

Cipi is a community open-source project maintained by its author. Help comes through the docs, GitHub and the Telegram channel. Because it is MIT licensed and runs a standard stack, your own team or any Linux consultant can support it.

#### Can it run air-gapped?

Cipi has no telemetry and no control plane. Installing packages and updates needs access to the Ubuntu mirrors and GitHub, or mirrors of your own.

#### Which identity providers work?

Any OpenID Connect provider: Microsoft Entra ID, Google Workspace, Okta, Keycloak, Authentik, Zitadel, Auth0. SAML is not supported.

#### Does Cipi make us compliant?

No software can: compliance is about your organisation. Cipi gives you the technical controls and the evidence for ISO 27001, SOC 2 and NIS2, and tells you plainly where it stops.

#### How are updates controlled?

Cipi updates nightly from GitHub and backs up first. You can [add a delay](https://cipi.sh/docs/self-update) before a new release is installed.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
