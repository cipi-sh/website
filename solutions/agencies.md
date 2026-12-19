# More clients. Same calm.

> For agencies: many client apps per server, each walled off with its own user, database and certificate; team accounts with a level per server and abilities per app, 2FA and SSO; previews for client review, alerts and backups. Free and self-hosted.

URL: https://cipi.sh/solutions/agencies · Last updated: 2026-12-18

Solutions · Agencies

## More clients. Same calm.

Host every client on servers you control, each walled off from the others. Give each person on your team exactly the access they need, show clients a preview of every branch, and hear about problems before they do.

[Get started](https://cipi.sh/quickstart) [See the web panel](https://cipi.sh/features/web-panel)

- Isolation per client
- Roles, 2FA and SSO
- No per-site fee

[Video: For agencies (0:38)](https://cipi.sh/video/explainers/agencies.mp4). For agencies: many clients, many people, one platform. Many clients share one server, each walled off in an isolated cell with its own certificate. Your team gets a level per server and abilities per app: admins, developers who can deploy and read logs, clients who can only look. Invite people instead of sharing passwords, with two-factor login, passkeys and single sign-on through Google Workspace, Entra ID, Okta or any OpenID Connect provider. Every server in one free panel, and alerts on Slack, Telegram, e-mail or a webhook.

- **1 cell** Per client app: user, PHP pool, database, Valkey
- **Per app** Abilities for each person on the team
- **$0** Per server, per site, per seat
- **6** Alert channels, Slack and Telegram included

Sounds familiar?

### Made for many clients and many hands

What changes when the server is shared by clients and the team by projects.

The problem **Client sites share a server, so one hack can hit them all**

An outdated plugin on one site, and every site on the server is exposed.

With Cipi **Every client in its own cell**

Its own Linux user, PHP pool, database user and Valkey: a compromised site can’t read the one next door.

The problem **Everyone has the root password**

Freelancers, juniors, the client’s own developer: all with full access.

With Cipi **A level per server, abilities per app**

Invite people by link; let a developer deploy and read logs on one app, and a client only look.

The problem **Clients ask what changed, and when**

You dig through chat history to answer.

With Cipi **Every deploy on the record**

A hash-chained deploy ledger, notifications on every deploy and a preview URL for every branch.

The problem **Per-site panel fees eat the margin**

A fee per server or per site, multiplied by every client.

With Cipi **MIT licensed, $0**

No fee per server, site or seat, on any number of servers.

Product demo

### Access for a teammate, without sharing a password

Secrets masked in the panel, databases across every client server, invites with abilities per server and per app.

[All videos](https://cipi.sh/help#videos)

Demo · Web panel · 0:40

#### Environment, data and team in the panel

Masked secrets in .env, databases across servers, and invites with per-app abilities.

1. Edit the environment
2. Databases
3. Invite a teammate

[Video: Environment, data and team in the panel (0:40)](https://cipi.sh/video/explainers/demo-panel-team.mp4). Editing the .env of an app with secrets masked and unsaved changes tracked; the databases of every server with backup, restore and password rotation; and inviting a teammate with a role, abilities per server or per app, and a link that works once.

How it works

### How agencies run on Cipi

Isolation

#### Many clients, one server, no shared fate

Each client app gets its own user, database, PHP version and certificate, with CPU, memory and disk limits, and can be suspended on its own when a contract ends.

- WordPress, Laravel, Symfony and custom PHP side by side
- Limits and suspension per app
- Nightly malware scans
- WordPress updates with a snapshot, and back by themselves if the site breaks
- A one-time link into any wp-admin: no spreadsheet of passwords

[Security model](https://cipi.sh/security) [Limits & suspension](https://cipi.sh/docs/limits)

![Client apps on several servers in the Cipi web panel](https://cipi.sh/img/gui/apps-light.webp)

Team

#### Access you can explain to a client

Admins and users, a level per server and abilities per app: view, deploy, edit, environment, logs, commands, delete. Invite links instead of e-mailed passwords, passkeys or TOTP, and SSO with your Google Workspace, Entra ID or Okta.

- Two-factor login, required for everyone if you like
- Single sign-on over OpenID Connect
- Every change in the audit trail

[Single sign-on](https://cipi.sh/docs/gui-sso) [Panel overview](https://cipi.sh/docs/gui-overview)

![Team members and their access in the Cipi web panel](https://cipi.sh/img/gui/team-light.webp)

Client review

#### A link for every branch

Open a preview environment for a branch, protect it with basic auth, and send the client a URL. It updates on every push and disappears when the branch is deleted.

- Its own URL, HTTPS and database
- Basic auth for staging sites
- Grouped under the app in the panel

[Preview environments](https://cipi.sh/docs/preview-environments) [Basic auth](https://cipi.sh/docs/basic-auth)

![Preview environments of an app in the Cipi web panel](https://cipi.sh/img/gui/app-previews-light.webp)

Get started

### Bring your agency on board

Start with one server and the panel; add servers and people as you go.

#### Install Cipi on a server

One command on a fresh Ubuntu VPS.

`wget -O - https://cipi.sh/setup.sh | bash`

#### Add the web panel

Self-hosted, on its own domain.

`sudo cipi gui panel.agency.dev`

#### Invite your team

Connect more servers, then invite people with the access each needs.

Also for you

### The features you'll use most

- [WordPress, done right](https://cipi.sh/features/runtimes): Page cache, object cache, WP-CLI, from Git or SFTP. Runtimes

- [Backups & alerts](https://cipi.sh/features/operations): Encrypted backups and alerts on Slack or Telegram. Operations

- [28 connectors](https://cipi.sh/features/ecosystem): Cloudflare, DigitalOcean, AWS, Sentry, Oh Dear… Ecosystem

Docs & guides

### Go deeper

[Guide **WordPress maintenance** Updates that undo themselves, no shared passwords.](https://cipi.sh/guides/wordpress-updates-rollback-agencies) [Guide **Scan every client’s site** A grade, a register, a PDF for the client.](https://cipi.sh/guides/security-scan-laravel-wordpress-apps) [Guide **Fix SEO without code** Titles, redirects and translations from Nginx.](https://cipi.sh/guides/fix-seo-translate-site-without-code) [Docs **Panel overview** A tour of every screen.](https://cipi.sh/docs/gui-overview) [Docs **Single sign-on** Entra ID, Google, any OIDC provider.](https://cipi.sh/docs/gui-sso) [Guide **Leave shared hosting** Move WordPress sites to your own server.](https://cipi.sh/guides/move-wordpress-from-shared-hosting) [Guide **Preview environments for teams** Client review on every branch.](https://cipi.sh/guides/preview-environments-for-teams) [Guide **WooCommerce on a VPS** Fast checkout, isolated store.](https://cipi.sh/guides/woocommerce-vps) [Compare **Cipi vs RunCloud** For agencies hosting WordPress.](https://cipi.sh/alternatives/runcloud)

FAQ

### Questions from agencies

#### How many client sites can one server hold?

It depends on the sites, not on Cipi: there is no limit on apps. A 4 GB server comfortably runs several Laravel apps or a dozen small WordPress sites with the page cache on.

#### Can a client see only their own site?

Yes. In the panel, give a user access to one server at a level of your choice, and abilities per app; they see nothing else.

#### Can clients keep updating WordPress from the dashboard?

Yes, if their site is a custom app uploaded over SFTP. For sites deployed from Git, updates go through Git, with zero-downtime releases.

#### What does it cost per client?

Nothing. Cipi is MIT licensed; you pay only for your servers.

#### Can I white-label the panel?

The panel is MIT licensed, and the [REST API and PHP SDK](https://cipi.sh/features/api) let you build a panel of your own on top of Cipi.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
