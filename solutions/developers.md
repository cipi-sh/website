# Write code. Ship it. Done.

> For developers and freelancers: from a fresh VPS to a Laravel, WordPress or PHP app on HTTPS in about fifteen minutes, with push to deploy, zero downtime, backups and an AI assistant on production. No subscription.

URL: https://cipi.sh/solutions/developers · Last updated: 2026-12-18

Solutions · Developers & freelancers

## Write code. Ship it. Done.

Keep the VPS you already pay for and stop paying for the panel. One command builds a hardened production server; after that, git push is your deploy button, a bad release rolls itself back, and your AI assistant can tell you how production is doing.

[Get started](https://cipi.sh/quickstart) [Laravel on a VPS in 15 minutes](https://cipi.sh/guides/deploy-laravel-ubuntu-vps)

- About 15 minutes to HTTPS
- MIT, $0 per server
- Push to deploy

[Video: For developers and freelancers (0:36)](https://cipi.sh/video/explainers/developers.mp4). For developers and freelancers who just want to ship. From a fresh VPS to a live app on HTTPS in about fifteen minutes: install, create the app, deploy and turn on HTTPS. Keep the server and drop the panel bill: Cipi is MIT licensed, with no per-server fee. Push to deploy, and ask your AI assistant how production is doing.

- **15 min** From a fresh VPS to your first app on HTTPS
- **$0** Panel subscription: Cipi is MIT licensed
- **1 push** To deploy, with zero downtime
- **7** App types on the same server

Sounds familiar?

### Built to remove the chores between you and production

The usual reasons a side project, a client app or your own SaaS takes longer to ship than to build.

The problem **Setting up a server eats a weekend**

Nginx, PHP, a database, workers, SSL, a firewall, permissions: every time.

With Cipi **One command, about ten minutes**

The installer sets up a hardened stack with PHP 8.6, MariaDB, Valkey, Supervisor, a firewall and Fail2ban.

The problem **Panel subscriptions add up per server**

A monthly fee per server, before the server itself.

With Cipi **$0, on every server**

Cipi is MIT licensed and runs on your VPS. There is no tier to unlock and no per-server fee.

The problem **A deploy once took the site down**

A half-built release, a failed migration, a long minute of 500s.

With Cipi **Zero downtime, automatic rollback**

Each release is built next to the live one and switched in one step; a failed health check rolls it back.

The problem **Workers and cron live in your head**

Horizon, the scheduler and PHP versions configured by hand on each server.

With Cipi **It is all in cipi.yml**

PHP, workers, scheduler, domains, health check and backups in a file next to your code.

Product demo

### From a fresh VPS to production, in real time

Install, create the app, deploy, HTTPS: the whole first session, as your terminal will show it.

[All videos](https://cipi.sh/help#videos)

Demo · Terminal · 0:36

#### From a fresh VPS to production

A real terminal session: install Cipi, create an app, deploy it and turn on HTTPS.

1. Install on a fresh Ubuntu server
2. Create the app
3. Deploy
4. Turn on HTTPS

[Video: From a fresh VPS to production (0:36)](https://cipi.sh/video/explainers/demo-first-app.mp4). The terminal on a fresh Ubuntu server. First the installer: one command, an SSH key pasted in, the stack installed. Then the app wizard: type, domain and repository, with the deploy key added to the Git provider. Then the first deploy, built beside the live release and switched in one step. Last, a Let’s Encrypt certificate, renewed automatically.

How it works

### Your day with Cipi

Set up once

#### From a fresh VPS to HTTPS

The wizard asks for the app type, the domain and the repository, then creates the isolated app and adds the deploy key and webhook to GitHub, GitLab or Bitbucket for you.

- Laravel, WordPress, Symfony, PHP, Node, Rust and Go
- Let's Encrypt with automatic renewal
- Credentials shown once, stored encrypted

[Five-command quickstart](https://cipi.sh/docs/quickstart) [Watch the shell course](https://cipi.sh/academy)

```
$ sudo cipi app create
```

Every day

#### git push. That is the deploy.

A push to your branch sends a signed webhook; the server builds and switches the release about a minute later. Other branches can get a live preview URL to show a client.

- No package needed in the app
- Previews per branch
- Deploy from your laptop with cipi-cli

[Push to deploy](https://cipi.sh/features/deploys) [cipi-cli](https://cipi.sh/docs/cli-client)

```
$ git commit -am "checkout: round tax per line" && git push
$ ssh cipi@203.0.113.10 sudo cipi deploy shop --history --limit=1
```

When something breaks

#### Ask production, in your editor

Connect Claude Code, Cursor or VS Code to your app through MCP. Your assistant reads the real logs, schema and deploy state, with secrets redacted and destructive commands blocked.

- Logs, schema, queues and deploys
- cipi.yml validated before you commit
- Every action audited

[MCP for AI](https://cipi.sh/features/mcp) [Guide](https://cipi.sh/guides/cipi-mcp-ai-agents)

AI Agent · cipi-shop

Is production healthy, and what's live?

health deploy_status
Healthy. Release 133, commit `9d1f3a5`, deployed by the webhook 3 hours ago in 1m43s. No errors in the last 24 hours.

Any env variable missing before I ship the Stripe webhook?

env_check
**STRIPE_WEBHOOK_SECRET** is missing on production. (I only see names, never values.)

Get started

### Three steps to your first deploy

Bring a fresh Ubuntu 24.04 or 26.04 VPS from any provider and a domain.

#### Install Cipi

On the server, as root. About ten minutes; paste your SSH key when asked.

`wget -O - https://cipi.sh/setup.sh | bash`

#### Create the app

Log in as cipi and answer the wizard: type, domain, repository.

`sudo cipi app create`

#### Deploy and go HTTPS

Deploy once, then every push deploys. Turn on the certificate.

`sudo cipi deploy shop && sudo cipi ssl install shop`

Also for you

### The features you'll use most

- [Zero-downtime deploys](https://cipi.sh/features/deploys): Atomic releases, rollback, previews. Deploys

- [Runtimes](https://cipi.sh/features/runtimes): Octane, Horizon, Reverb, Rust and Go. Runtimes

- [Backups](https://cipi.sh/features/operations): Encrypted, to S3 or a Storage Box. Operations

Docs & guides

### Go deeper

[Guide **Undo a bad migration** Back to a minute, into a new database.](https://cipi.sh/guides/mysql-point-in-time-recovery-slow-queries) [Guide **S3 between your apps** One bucket, a key per app.](https://cipi.sh/guides/self-hosted-s3-storage-laravel) [Guide **Mailpit and Gotenberg** A staging inbox and PDFs, next to the app.](https://cipi.sh/guides/mailpit-gotenberg-docker-laravel) [Guide **Laravel on a VPS in 15 minutes** The whole path, step by step.](https://cipi.sh/guides/deploy-laravel-ubuntu-vps) [Guide **Pick a VPS provider** Hetzner, DigitalOcean, AWS and more.](https://cipi.sh/guides/vps-providers-free-hosting-panel) [Guide **Move from Laravel Forge** Your Forge servers, on Cipi.](https://cipi.sh/guides/migrate-from-laravel-forge) [Compare **Cipi vs Laravel Forge** Feature by feature, honestly.](https://cipi.sh/alternatives/laravel-forge) [Compare **Cipi vs Ploi** Price, features, where it runs.](https://cipi.sh/alternatives/ploi) [Docs **cipi.yml** Configuration that travels with your code.](https://cipi.sh/docs/yml)

FAQ

### Questions from developers

#### How big a server do I need?

2 vCPU and 4 GB of RAM comfortably run several Laravel apps; 1–2 GB is enough for a small one. Any provider works: [Hetzner](https://cipi.sh/guides/cipi-hetzner), [DigitalOcean](https://cipi.sh/guides/cipi-digitalocean), [AWS](https://cipi.sh/guides/cipi-aws-ec2) and more.

#### Can I use it for client projects?

Yes. The MIT license allows commercial use, and each client app gets its own Linux user, database and certificate. See [Cipi for agencies](https://cipi.sh/solutions/agencies) when the team grows.

#### Do I have to learn Docker or Kubernetes?

No. Cipi runs a standard Ubuntu stack (Nginx, PHP-FPM, MariaDB or PostgreSQL), so everything you know about servers still applies. See [design decisions](https://cipi.sh/docs/design-decisions).

#### What if I want a dashboard?

Install the optional [web panel](https://cipi.sh/features/web-panel) with one command. It manages one server or many, and it is free too.

#### Is there a lock-in?

No. Your apps run on a standard stack; you can move them anywhere with a Git checkout and a database dump.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
