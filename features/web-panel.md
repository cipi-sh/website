# The Cipi web panel: your whole fleet in the browser

> A free, self-hosted web panel for Cipi servers: apps, zero-downtime deploys, databases, backups, 30 days of metrics, notifications, Zero Trust, roles, passkeys and SSO — plus 34 connectors for Cloudflare, DigitalOcean, AWS, Sentry and the providers around your servers.

URL: https://cipi.sh/features/web-panel · Last updated: 2026-12-31

Web panel · free and self-hosted

## Your whole fleet, in the browser.

Apps, deploys, databases, backups, metrics and notifications for every Cipi server, in one panel you host yourself — and the providers around them: Cloudflare, DigitalOcean, AWS, Sentry and [24 more](https://cipi.sh/features/web-panel#connectors). Give your team and your clients exactly the access they need. Keep the terminal for everything else.

`sudo cipi gui panel.example.com`

[Install in three commands](https://cipi.sh/features/web-panel#install) [See every screen](https://cipi.sh/docs/gui-overview#gui-tour)

[Cipi Academy GUI tour 29:53](https://cipi.sh/academy#gui)

- Free, MIT licensed
- Many servers, one login
- Passkeys, 2FA and SSO

- **$0** No subscription, no per-server fee
- **1 → many** Servers in one fleet view
- **28** Connectors: clouds, DNS, storage, email, monitoring
- **0** Agents or daemons added to your servers

Explainer

#### The panel in under a minute

A drawn tour of the real screens: the dashboard, apps, deploys, metrics, the firewall and alerts.

[Every explainer video](https://cipi.sh/help#videos)

[Video: A tour of the web panel (0:39)](https://cipi.sh/video/explainers/web-panel.mp4). Prefer a browser? Add the panel: optional, self-hosted and free, many servers with one login. Every server at a glance on the dashboard; every app of every server in one list; deploy, roll back and read the log of each deploy; metrics and uptime per app; the firewall, bans and CrowdSec; alerts on Slack, Telegram and e-mail. One command adds it: sudo cipi gui panel.example.com, with roles and SSO, passkeys and two-factor login, and integrations for the providers around your servers.

Product demo

### The panel, click by click

Create an app and ship it, then the environment, the databases and a teammate’s access, on the real panel.

[All videos](https://cipi.sh/help#videos)

Demo · Web panel · 0:53

#### Create and ship an app in the panel

The real web panel: create an app, deploy it with its audit, and manage domains and HTTPS.

1. Create an app
2. Deploy and audit
3. Domains and HTTPS

[Video: Create and ship an app in the panel (0:53)](https://cipi.sh/video/explainers/demo-panel-apps.mp4). The Apps screen of the web panel; a new app with its type, domain and repository; the job that checks the deploy key and shows one-time credentials; the Deploy tab, the deploy log and the hash-chained audit; then the domains of the app, its certificate and the canonical host.

Demo · Web panel · 0:40

#### Environment, data and team in the panel

Masked secrets in .env, databases across servers, and invites with per-app abilities.

1. Edit the environment
2. Databases
3. Invite a teammate

[Video: Environment, data and team in the panel (0:40)](https://cipi.sh/video/explainers/demo-panel-team.mp4). Editing the .env of an app with secrets masked and unsaved changes tracked; the databases of every server with backup, restore and password rotation; and inviting a teammate with a role, abilities per server or per app, and a link that works once.

Operations

### Everything you do on a server, one click away

The same operations as the CLI, through the same code path. Nothing the panel does is hidden from the terminal, and the other way round.

#### Apps

Laravel on PHP-FPM or Octane, Node apps with framework presets, custom PHP like WordPress.

- Create with a server picker
- Domains, aliases, www/apex, SSL
- Redirects and reverse proxies

[Docs: what the panel does](https://cipi.sh/docs/gui-overview#features)

#### Deploys

Zero-downtime releases, rollback and unlock, and a deploy in progress shown live, whoever started it.

- Live log tail, phase and elapsed time
- Hash-chained audit with durations
- A log for every past deploy

[Docs: deploy audit](https://cipi.sh/docs/deploy-audit)

#### cipi.yml

The file of the live release, whether it's valid, and exactly what applying it would change.

- Apply as a job
- Turn auto-apply on or off
- Shows the environment and file in use

[What cipi.yml is](https://cipi.sh/features/cipi-yml)

#### Databases and backups

MariaDB and PostgreSQL across servers, and a backup matrix that flags anything unprotected.

- Restore a dump from your computer, any size
- Rotate passwords, link to apps
- Run, verify and schedule backup profiles

[Docs: backups](https://cipi.sh/docs/backups)

#### Server cockpit

Status and services, 30 days of metrics and uptime, notifications, the firewall, PHP and Node runtimes, optional packages, SSH keys, health checks and disk usage per app.

- Live charts with deploys and incidents marked
- Email, Slack, Telegram, webhooks: every channel and trigger
- Ports, blocked addresses, Fail2ban and CrowdSec bans
- Browsershot, ffmpeg, LibreOffice, OCR: install from a closed catalog
- Cloudflare Zero Trust: tunnel, Access, locks
- Restart a service, monitor alerts at a glance

[Docs: metrics in the panel](https://cipi.sh/docs/metrics#in-the-panel)

#### Team and clients

Admins and users, access per server or per app, invite links instead of e-mailed passwords.

- View, Deploy, Edit, Environment, Logs, Commands, Delete
- Passkeys, or TOTP 2FA — optional or required for everyone
- SSO with Entra ID, Google, Okta…

[Docs: single sign-on](https://cipi.sh/docs/gui-sso)

Connectors

### And the providers around your servers

34 connectors for clouds and VPS, DNS, object storage, email, monitoring, security scanners and your own Git host. Paste an API token in Integrations, and Cloudflare, DigitalOcean, AWS or Sentry are one click from the apps they serve. The panel already knows your servers, so every address that is one of them says which.

![Cloudflare DNS records of example.com in the Cipi panel, the addresses of three servers shown by their names](https://cipi.sh/img/gui/infra-cloudflare-dns-lp-light.webp)

Cloudflare, a zone’s records: `203.0.113.24 → production`. Two Cloudflare accounts, one click apart; proxy, export as BIND, cache purge, IP access rules, Workers, Pages, R2 and tunnels on the same page.

#### Point DNS at a server, by its name

Type `production` in a record’s value and it’s saved with that server’s IP. The same in every DNS the panel drives: Cloudflare, Route 53, DigitalOcean, Hetzner, Cloud DNS, Azure, OVHcloud, Vultr, Akamai, Scaleway, Porkbun, Gandi and Namecheap.

- A and AAAA checked against the server’s IPv4 or IPv6
- Registrars pointed to their Cloudflare zone in one click
- Any number of accounts per provider

[Read: servers by their name](https://cipi.sh/docs/gui-connectors#servers)

![New DNS record dialog suggesting the servers of the panel: clients, production, staging](https://cipi.sh/img/gui/infra-cloudflare-record-lp-light.webp)

#### Your VPS, next to the apps on them

Droplets, Hetzner servers, EC2 and Lightsail instances, Google Cloud and Azure VMs, Vultr, Linode, Scaleway, Contabo, UpCloud and Webdock: power, snapshots, resize, rebuild, firewalls and volumes. A new server takes your SSH key and cloud-init — paste the Cipi installer there; on Webdock, tick “Install Cipi as it starts” and the panel writes the script.

- `fra1-production` is the panel’s `production`, and says so
- Reserved and floating IPs, load balancers, managed databases
- Read-only tokens work: changes then answer with the provider’s refusal

[Read: clouds and servers](https://cipi.sh/docs/gui-connectors#clouds)

![DigitalOcean Droplets in the Cipi panel, with the servers of the panel named](https://cipi.sh/img/gui/infra-digitalocean-lp-light.webp)

#### The AWS you use, without the console

EC2 by region, all of Lightsail, RDS, S3 with its objects, Route 53, CloudFront, SES and CloudWatch, and what the month costs so far — with the IAM permissions it needs spelled out, read-only if you prefer.

- Launch, start, stop, change type, console output
- A key that opens one S3 bucket only, with the app’s `.env`
- CloudWatch alarms muted and tested, log groups searched

[Read: AWS](https://cipi.sh/docs/gui-connectors#aws)

![AWS EC2 instances in Frankfurt in the Cipi panel, the staging server named](https://cipi.sh/img/gui/infra-aws-ec2-lp-light.webp)

#### What breaks, where you deploy it

Sentry’s unresolved issues with their events, users and latest stack, resolved now or in the next release. Oh Dear and Better Stack monitors and incidents, Datadog monitors muted with a downtime, CloudWatch alarms, and Boogle, your own errors and uptime.

- sentry.io US or EU, or self-hosted
- Runs on demand, snoozes and maintenance windows
- A project’s DSN as the app’s `.env`

[Read: errors and uptime](https://cipi.sh/docs/gui-connectors#errors)

![Sentry unresolved issues of every project in the Cipi panel](https://cipi.sh/img/gui/infra-sentry-lp-light.webp)

![Oh Dear monitors with uptime, certificate and broken links checks](https://cipi.sh/img/gui/infra-ohdear-lp-light.webp)

Oh Dear: every monitor and its checks, 30 days of uptime, certificates, broken links, status page updates.

![Aikido open issues by severity with type, where and time to fix](https://cipi.sh/img/gui/infra-aikido-lp-light.webp)

Aikido: open issues by severity and kind, with how to fix them; snooze, ignore, scan a repository now. Hackly too, your own scanner.

#### Mail DNS, published for you

A Postmark, Mailgun, Resend, Brevo or SES domain asks for SPF, DKIM, a Return-Path and MX records. One click writes them into the domain’s Cloudflare zone, on whichever account has it. What’s there is kept; a CNAME pointing elsewhere is reported, never overwritten.

- The sending key and the app’s `.env`
- 30-day figures, bounces, complaints and suppressions
- Hackly’s ownership records published the same way

[Read: DNS for email](https://cipi.sh/docs/gui-connectors#publish-dns)

![The outcome of Publish DNS on Cloudflare for a Mailgun domain: SPF, DKIM, the tracking CNAME and the MX records added](https://cipi.sh/img/gui/infra-publish-dns-lp-light.webp)

Directory

### Every connector

Admins only. Each account is checked with the provider before it is saved, stored encrypted and never sent back to the page; every action is logged with who did it. Calls go from the panel to the provider: your servers aren’t involved.

#### Clouds and servers

Create, power, resize and snapshot servers; firewalls, volumes and IPs. Every address that is a Cipi server says which one.

- [DigitalOcean](https://cipi.sh/docs/gui-connectors#digitalocean)
- [Hetzner](https://cipi.sh/docs/gui-connectors#hetzner)
- [AWS](https://cipi.sh/docs/gui-connectors#aws)
- [Google Cloud](https://cipi.sh/docs/gui-connectors#gcp)
- [Microsoft Azure](https://cipi.sh/docs/gui-connectors#azure)
- [OVHcloud](https://cipi.sh/docs/gui-connectors#ovh)
- [Vultr](https://cipi.sh/docs/gui-connectors#vultr)
- [Akamai (Linode)](https://cipi.sh/docs/gui-connectors#linode)
- [Scaleway](https://cipi.sh/docs/gui-connectors#scaleway)
- [Contabo](https://cipi.sh/docs/gui-connectors#contabo)
- [UpCloud](https://cipi.sh/docs/gui-connectors#upcloud)

#### Domains and DNS

Zones and records pointed at a server by its name, proxy and cache, nameservers moved to Cloudflare in one click.

- [Cloudflare](https://cipi.sh/docs/gui-connectors#cloudflare)
- [Porkbun](https://cipi.sh/docs/gui-connectors#porkbun)
- [Gandi](https://cipi.sh/docs/gui-connectors#gandi)
- [Namecheap](https://cipi.sh/docs/gui-connectors#namecheap)

#### Object storage

Buckets, files with links that expire, CORS, and a key that opens one bucket only, with the app’s `.env`.

- [Johnny](https://cipi.sh/docs/gui-connectors#johnny)
- [Backblaze B2](https://cipi.sh/docs/gui-connectors#backblaze)
- [Wasabi](https://cipi.sh/docs/gui-connectors#wasabi)
- [Cloudflare R2](https://cipi.sh/docs/gui-connectors#cloudflare)
- [DigitalOcean Spaces](https://cipi.sh/docs/gui-connectors#digitalocean)
- [Amazon S3](https://cipi.sh/docs/gui-connectors#aws)

#### Email

Sending domains with DKIM and Return-Path, their DNS published on Cloudflare, figures, bounces and the app’s `.env`.

- [Postmark](https://cipi.sh/docs/gui-connectors#postmark)
- [Mailgun](https://cipi.sh/docs/gui-connectors#mailgun)
- [Resend](https://cipi.sh/docs/gui-connectors#resend)
- [Brevo](https://cipi.sh/docs/gui-connectors#brevo)
- [Amazon SES](https://cipi.sh/docs/gui-connectors#aws)

#### Monitoring and errors

Issues to resolve, monitors to run and snooze, incidents, downtimes, alarms and log events.

- [Boogle](https://cipi.sh/docs/gui-connectors#boogle)
- [Oh Dear](https://cipi.sh/docs/gui-connectors#ohdear)
- [Better Stack](https://cipi.sh/docs/gui-connectors#betterstack)
- [Sentry](https://cipi.sh/docs/gui-connectors#sentry)
- [Datadog](https://cipi.sh/docs/gui-connectors#datadog)
- [Amazon CloudWatch](https://cipi.sh/docs/gui-connectors#aws)

#### Security

Findings by severity with how to fix them, scans on demand, domains and the Zen firewall.

- [Aikido](https://cipi.sh/docs/gui-connectors#aikido)
- [Hackly](https://cipi.sh/docs/gui-connectors#hackly)

[Read: how to make each provider’s credentials, with the permissions they need](https://cipi.sh/docs/gui-connectors)

Use cases

### Built for the jobs you do every day

Real screens of the panel against its demo servers.

**Watch the gui tour**

The optional web panel, screen by screen: the fleet, apps across servers, deploys and their audit, domains, environment, logs, metrics, cache, databases, backups, the firewall, Zero Trust, integrations and your team.

[Play the gui tour 29:53](https://cipi.sh/academy#gui) [Chapters and notes](https://cipi.sh/guides/cipi-academy-gui-tour)

#### Watch a deploy you didn't start

A push to GitHub, a teammate on the CLI, an assistant over MCP: the app page shows the deploy in progress with its trigger, branch, phase and live log, and holds Deploy and Roll back until it ends.

- Every deploy recorded with who, where from and how long
- One click to the log of any past deploy
- Roll back in a second; migrations stay restorable from snapshots

[Read: deploy and roll back](https://cipi.sh/docs/deploying)

![Deploy tab with actions, deploy times and the hash-chained audit](https://cipi.sh/img/gui/app-deploy-lp-light.webp)

#### One list for every server

The fleet view puts the apps and databases of every connected server together, with server and type filters, search, and a deploy button on every row. Dashboard cards show CPU, memory, disk and services at a glance.

- Add servers under Connections with their API token
- Links carry the server, so they can be bookmarked and shared
- A phone layout for checks on the go

[Read: panel overview](https://cipi.sh/docs/gui-overview)

![Apps of three servers in one list](https://cipi.sh/img/gui/apps-lp-light.webp)

#### See what happened, and when

Every minute each server records CPU, memory, load and network, and each app its requests, 5xx, response time, PHP-FPM and queue workers. Seven days at full detail, thirty as 15-minute averages, in a small database on the server itself: no Prometheus, no agent, nothing to host.

- Charts from the last hour to 30 days, refreshed live
- Deploys and incidents drawn on every chart
- 30-day uptime per app and one timeline of events

[Read: metrics and uptime history](https://cipi.sh/docs/metrics)

#### Hear about it where you are

Email through SMTP, Resend or SES, Slack, Discord, Mattermost, Google Chat, Telegram, ntfy, Pushover or a signed webhook. Add a channel, test it, pause it, and pick which of the hundred-odd events reach you: failed deploys, SSH logins, full disks, expiring certificates, stale backups.

- A refused test tells you why
- Secrets are stored on the server and never sent back
- Triggers by category, saved together

[Read: notifications](https://cipi.sh/docs/notifications#panel)

![Notifications tab: four channels and where each sends, and the name and time zone notifications are written with](https://cipi.sh/img/gui/notifications-lp-light.webp)

#### Zero Trust: sites through Cloudflare, you over a private network

A server can leave no inbound port open. The Zero Trust tab shows the Cloudflare Tunnel as Cloudflare sees it — apps, the panel, the API, databases and SSH — and puts the server on a Tailscale or NetBird network from the browser: paste a key, then close SSH and 80/443 to the world, each with its own button.

- The tunnel and its replicas, Access on `/admin` only, service tokens for machines
- Join Tailscale or NetBird, see the server’s address on it, leave
- A lock the server would refuse is greyed out, with its reason: nobody gets locked out by a click

[Read: Cloudflare Zero Trust](https://cipi.sh/docs/zero-trust) [Read: Tailscale & NetBird](https://cipi.sh/docs/mesh-network)

![Zero Trust tab: the Cloudflare tunnel healthy, 80/443 to Cloudflare only, and the mesh network below it](https://cipi.sh/img/gui/server-zero-trust-lp-light.webp)

#### Access that matches the job

Invite a client to see their two apps and deploy them, a freelancer to read logs, a teammate to manage a whole server. Each invite is a link that works once and expires in seven days.

- Permissions are checked on the server at every request
- Passkeys: Face ID, Touch ID, Windows Hello, a security key
- SSO-only mode, with a break-glass on the CLI
- Nothing is e-mailed, nothing to reset by hand

[Read: 2FA and accounts](https://cipi.sh/docs/gui-install#two-factor)

![Invite dialog: a role, then a level per server and abilities per app](https://cipi.sh/img/gui/team-invite-lp-light.webp)

Architecture

### A thin layer, not a new control plane

The panel stores no state about your servers. It talks to each one through its API, which runs an allowlist of `cipi` commands. Remove the panel and every server keeps working exactly as before.

1 **Browser** you, your team, your clients

2 **Panel** sessions, roles, connections

3 **HTTPS + token** one per server, IP allowlist

4 **Cipi API** async jobs, sudo allowlist

5 **cipi CLI** the same code path as SSH

| Kept off the panel on purpose | Installing software outside the [closed package catalog](https://cipi.sh/docs/packages), dropping databases, removing PHP versions, Zero Trust changes, closing SSH, 80 or 443. A stolen session can't do them. |
| --- | --- |
| Secrets | One-time credentials shown once with copy buttons; the S3 secret keys of backups entered on the server only. |
| Sign-in | Strong passwords, passkeys, TOTP that an admin can require for every account (a passkey counts), OpenID Connect SSO; put it behind Cloudflare Access for zero exposure. |
| Connectors | Admins only. Provider credentials checked before they are saved, encrypted with the panel’s key, never sent back to the page; every action logged with who did it. The calls go from the panel to the provider, never through your servers. |
| Updates | `sudo cipi gui update`, or a full rebuild with `sudo cipi gui upgrade`. Removing it is one command. |

Setup

### Install it in three commands

Each piece on its own subdomain, pointed at the server. Certificates are issued for you.

#### Add the API

On every server you want to manage.

`sudo cipi api api.example.com`

#### Create a token

Full access for the panel, or a scoped list.

`sudo cipi api token create --name=panel --full-access`

#### Install the panel

On one server. Then add connections.

`sudo cipi gui panel.example.com`

```
$ sudo cipi api api.example.com
$ sudo cipi gui panel.example.com
```

Docs & guides

### Go deeper in the docs

[Overview **What the panel does** Every feature, and the full screenshot tour.](https://cipi.sh/docs/gui-overview) [Install **Install, SSL, change domain** Requirements, `sudo cipi gui`, moving the panel, 2FA.](https://cipi.sh/docs/gui-install) [Security **Single sign-on** Entra ID, Google Workspace, Okta, Keycloak and others.](https://cipi.sh/docs/gui-sso) [Operate **Update and maintain** Updates, permissions, resetting a user, removal.](https://cipi.sh/docs/gui-maintenance) [Internals **Architecture and API coverage** How the panel talks to servers, endpoint by endpoint.](https://cipi.sh/docs/gui-architecture) [Infrastructure **Connectors** All 30 providers, and how to make each one’s credentials.](https://cipi.sh/docs/gui-connectors) [Security **Zero Trust** Tunnel, Access, service tokens, lockdown, and the panel’s tab.](https://cipi.sh/docs/zero-trust#panel) [Sign-in **Passkeys** Face ID, Touch ID, Windows Hello or a security key.](https://cipi.sh/docs/gui-install#passkeys) [Guide **Panel and API, step by step** From install to a locked-down setup for your team.](https://cipi.sh/guides/cipi-gui-and-api)

FAQ

### Questions

#### Do I need the panel to use Cipi?

No. Cipi is complete from the CLI. The panel is an optional, self-hosted extra for people who prefer a browser, and you can remove it any time.

#### Does it cost anything?

No. It's free and open source like the rest of Cipi, and it runs on one of your own servers.

#### Can one panel manage several servers?

Yes. Add each server's API under Connections: apps and databases of every server appear in one fleet view.

#### Can I give clients access to only their apps?

Yes. Users see only the servers or apps an admin grants, with separate permissions for deploy, edit, environment, logs, commands and delete.

#### Is it safe to expose a web panel?

It talks to servers only through their API, checks permissions on every request, supports passkeys, TOTP 2FA and OpenID Connect SSO, and can sit behind Cloudflare Access. Dropping data, Zero Trust changes and installing anything outside a closed catalog of optional packages stay on the CLI by design.

#### Where does the panel run?

On one of your Cipi servers (or a small dedicated one), at its own subdomain, installed with `sudo cipi gui panel.example.com`. See [Install the panel](https://cipi.sh/docs/gui-install).

#### Who can log in?

Users you create, with roles, passkeys (Face ID, Touch ID, Windows Hello, a phone or a security key), optional TOTP two-factor and optional SSO through OpenID Connect. See [passkeys](https://cipi.sh/docs/gui-install#passkeys) and [SSO](https://cipi.sh/docs/gui-sso).

#### Does the panel show metrics and history?

Yes. Each server and app has a Metrics tab: CPU, memory, load, network, requests, errors, response time and workers over the last hour to 30 days, with deploys and incidents marked, 30-day uptime and an events timeline. The data stays on the server. See [Metrics](https://cipi.sh/docs/metrics).

#### Can the panel manage notifications?

Yes. The Notifications tab adds, tests, pauses and removes every channel (email, Slack, Discord, Telegram, ntfy, Pushover, webhooks…) and turns each event on or off. See [Notifications](https://cipi.sh/docs/notifications#panel).

#### Which providers can the panel connect to?

29, with panel 5.0.0: DigitalOcean, Hetzner, AWS (with S3, SES and CloudWatch), Google Cloud, Microsoft Azure, OVHcloud, Vultr, Akamai (Linode), Scaleway, Contabo, UpCloud and Webdock; Cloudflare (with R2), Porkbun, Gandi and Namecheap; Johnny, Backblaze B2 and Wasabi; Postmark, Mailgun and Resend; Boogle, Oh Dear, Better Stack, Sentry and Datadog; Aikido and Hackly. Admins add any number of accounts in Settings → Connectors. See [Connectors](https://cipi.sh/docs/gui-connectors).

#### Where are the providers' credentials kept?

In the panel's own database, encrypted with its APP_KEY, checked with the provider before they are saved and never sent back to the page. The panel calls the provider directly; your Cipi servers never see those credentials.

#### Does the panel show Cloudflare Zero Trust?

Yes, read-only. With Cipi 5.16 the server's Zero Trust tab shows the tunnel and its replicas, what is closed, each hostname with its Access paths and people, service tokens, previews, TCP services and SSH certificates. Every change stays on `sudo cipi zt`. See [Zero Trust](https://cipi.sh/docs/zero-trust#panel).

#### What can't the panel do?

Destructive host operations (deleting databases, removing PHP versions, installing software outside the closed [package catalog](https://cipi.sh/docs/packages)) stay on the CLI on purpose.

#### Is it free?

Yes, like the rest of Cipi: MIT licensed, self-hosted, no seats or plans.

Related

### Also part of Cipi

[Cipi **Web panel** A browser view of your whole fleet, with roles and SSO.](https://cipi.sh/features/web-panel) [Cipi **REST API** Every server, scriptable: tokens, abilities, jobs.](https://cipi.sh/features/api) [Cipi **MCP for AI** Claude, Cursor and VS Code on your apps, with guardrails.](https://cipi.sh/features/mcp) [Cipi **Ecosystem** Every piece of Cipi, from the core to WHMCS, and how they fit.](https://cipi.sh/features/ecosystem)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
