# Deploy Laravel on an Ubuntu VPS with zero downtime

> From a fresh Ubuntu 24.04 or 26.04 server to a Laravel app on HTTPS with queues, scheduler and push-to-deploy, explained from zero: install, create the app, connect Git, deploy, HTTPS, rollbacks and the first-day problems.

URL: https://cipi.sh/guides/deploy-laravel-ubuntu-vps · Last updated: 2026-12-03 · By Andrea Pollastri · 4 min read · Category: Get started

This guide takes a fresh VPS to a live Laravel app with HTTPS, a queue worker, the scheduler and deploys on every `git push`. It uses [Cipi](https://cipi.sh/), a free, open-source tool that installs and runs the whole stack on your own server.

## Key ideas, in plain words

| Term | Meaning |
| --- | --- |
| **Release** | One deployed copy of your code, in its own timestamped folder |
| **`current`** | A link to the live release; switching it is the deploy |
| **Deploy key** | A read-only SSH key that lets the server clone one repository |
| **Webhook** | A URL your Git provider calls on every push, which starts a deploy |
| **Worker** | A background process that runs queued jobs |

New to servers? Read [VPS, SSH and DNS basics](https://cipi.sh/guides/vps-ssh-dns-basics) first: ten minutes, no jargon.

1. **Server** — Ubuntu 24.04 or 26.04
2. **Install** — one command, ~10 min
3. **App** — isolated user, DB, PHP
4. **Deploy** — atomic release from Git
5. **HTTPS** — Let's Encrypt

**You need:** a VPS with a public IPv4 (1 GB RAM is enough to start, 2 GB is comfortable), a domain whose DNS you control, and your Laravel project in a Git repository (GitHub, GitLab, Bitbucket, Azure DevOps or any server that accepts SSH deploy keys).

## 1. Create the server
Pick any provider that gives you a full virtual machine with Ubuntu 24.04 or 26.04 LTS: Hetzner, DigitalOcean, AWS, Vultr, Linode, OVHcloud, Scaleway. Provider-specific walkthroughs: [AWS EC2](https://cipi.sh/guides/cipi-aws-ec2), [Lightsail](https://cipi.sh/guides/cipi-aws-lightsail), [DigitalOcean](https://cipi.sh/guides/cipi-digitalocean), [Hetzner](https://cipi.sh/guides/cipi-hetzner).

Open ports **22, 80 and 443** in the provider's firewall if it has one. Then point your domain's `A` record at the server's IP; DNS can propagate while you install.

## 2. Install Cipi
SSH in as root (or a sudo user), bring Ubuntu up to date and restart ([why](https://cipi.sh/docs/installation#update-first)), then run the installer:

```bash
$ ssh root@203.0.113.10
$ apt update && apt full-upgrade -y        # Ubuntu up to date first
$ reboot
$ ssh root@203.0.113.10                   # a minute later
$ wget -O - https://cipi.sh/setup.sh | bash
```

Install on a fresh Ubuntu server:

```console
$ wget -O - https://cipi.sh/setup.sh | bash
Cipi 5.18.0 installer  Ubuntu 24.04 LTS, KVM, 4 GB RAM
Paste your SSH public key:
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIK3f…q9 you@laptop
✓ Key accepted
Proceed with the installation? [Y/n] y
Installing the stack … done
✓ Stack installed in 9m 41s
Have you saved these credentials? [y/N] y
```

It asks for your SSH public key, shows what it will do, and only then installs Nginx, PHP, MariaDB, Valkey, Supervisor, Node, Certbot, the firewall and fail2ban, and hardens SSH. Save the credentials it prints: they're shown once.

## 3. Log in as cipi

Root login is now disabled. Connect as `cipi` with your key; Cipi commands run with `sudo`, no password.

```bash
$ ssh cipi@203.0.113.10
$ sudo cipi status
```

## 4. Create the app
```bash
$ sudo cipi app create --user=shop --domain=shop.example.com \
    --repository=git@github.com:acme/shop.git --branch=main --php=8.6
```

Or run `sudo cipi app create` alone and answer the wizard. Cipi creates a Linux user `shop`, a database and user `shop`, a PHP-FPM pool, an Nginx vhost, a queue worker, the scheduler cron and an `ed25519` deploy key.

| You get | Where |
| --- | --- |
| `.env` with every credential | `/home/shop/shared/.env` |
| Releases | `/home/shop/releases/`, live one linked at `current/` |
| Logs | `/home/shop/logs/` |
| One-time summary | DB password, deploy key, webhook URL and token |

## 5. Connect the repository

Add the deploy key from the summary as a **read-only deploy key** (GitHub: Settings → Deploy keys). If you gave Cipi a Git token, it already did — and registered the webhook of [step 8](https://cipi.sh/guides/deploy-laravel-ubuntu-vps#push) too. Check access:

```bash
$ sudo cipi git check shop
```

## 6. Deploy
```bash
$ sudo cipi deploy shop
```

cipi deploy:

```console
$ sudo cipi deploy myapp
task deploy:update_code
task deploy:vendors
task artisan:migrate
task deploy:symlink   current → releases/1
✓ Deploy completed  (release 1, 48s)
```

```text
/home/shop/
  current -> releases/12   ← live
  releases/
    11/                    ← rollback target
    12/
  shared/
    .env
    storage/
  logs/
```

Each deploy clones into a new release folder, runs `composer install`, links `.env` and `storage`, runs migrations, builds assets if you set a build command, then switches `current` with one atomic symlink and restarts workers. Visitors never see a half-deployed app.

## 7. Turn on HTTPS
```bash
$ sudo cipi ssl install shop
```

The certificate covers the domain and every alias and renews by itself. `APP_URL` becomes `https://`. Behind the Cloudflare proxy, use `--dns=cloudflare` and set SSL/TLS to Full (strict).

## 8. Deploy on every push

Give the server [its own domain](https://cipi.sh/docs/server-domain) — one wildcard DNS record, `*.example.com` → the server — and Cipi answers every app's Git webhook itself, with nothing to install in Laravel:

```bash
$ sudo cipi server domain set '*.example.com'
$ sudo cipi app webhook show shop      # https://webhooks.example.com/shop — registered with a Git token
```

From then on every push to `main` deploys. (Without a server domain, add [`cipi/agent`](https://cipi.sh/docs/agent-install) to the app: it answers the webhook on `https://shop.example.com/cipi/webhook`.) The same record gives any other branch a [live preview](https://cipi.sh/guides/preview-branches) with `sudo cipi preview create shop feature/new-cart`.

Prefer tests first? `sudo cipi app webhook auto shop off` and deploy from [GitHub Actions](https://cipi.sh/guides/laravel-ci-cd-git-workflow). Want the server settings (PHP, workers, backups) versioned in the repository? Add a [`cipi.yml`](https://cipi.sh/guides/manage-apps-with-cipi-yml). Every option: [push-to-deploy](https://cipi.sh/guides/cipi-agent-webhook-deploy).

## What to do next

| Goal | Command or guide |
| --- | --- |
| Roll back | `sudo cipi deploy shop --rollback` |
| More queue workers or Horizon | [Horizon and queues](https://cipi.sh/guides/laravel-horizon-queues) |
| Nightly backups to S3 | [Back up to S3](https://cipi.sh/guides/backup-vps-s3) |
| Faster responses | [Laravel Octane with FrankenPHP](https://cipi.sh/guides/laravel-octane-frankenphp) |
| Alerts on Telegram or Slack | [Monitoring and alerts](https://cipi.sh/guides/server-monitoring-alerts) |
| A browser UI for the team | [Web panel and API](https://cipi.sh/guides/cipi-gui-and-api) |

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `Permission denied (publickey)` on deploy | The deploy key isn't on the repository: `sudo cipi app deploy-key shop`, add it, `sudo cipi git check shop` |
| Composer fails on the PHP version | The app's PHP is older than `composer.lock` needs: `sudo cipi app edit shop --php=8.6` |
| 500 error after the first deploy | Read the log: `sudo cipi app logs shop --type=laravel`; usually a missing `.env` key |
| Certificate fails | DNS doesn't point at the server yet: `dig +short shop.example.com` |
| Push doesn't deploy | `sudo cipi app webhook show shop`: who answers, whether automatic deploys are on, what is missing (a server domain, the agent, a certificate) |
| A deploy hangs or was interrupted | `sudo cipi deploy shop --status`; the next deploy removes a stale lock, `--unlock` clears it now |
| Assets 404 | No build command: `sudo cipi app deploy-config shop --node-build='npm ci && npm run build'` |

## Reference docs

- [Quickstart](https://cipi.sh/docs/quickstart)
- [Install Cipi](https://cipi.sh/docs/installation)
- [Create an app](https://cipi.sh/docs/create-app)
- [Deploy & roll back](https://cipi.sh/docs/deploying)
- [SSL certificates](https://cipi.sh/docs/ssl)
- [Git providers & deploy keys](https://cipi.sh/docs/git)

## Questions

### How much does it cost?

Cipi is free and MIT licensed. You pay only for the server, from a few euros a month at Hetzner or DigitalOcean.

### Can I host several apps on one server?

Yes. Each app gets its own Linux user, PHP pool, database and certificate, so apps can't read each other's files or data.

### What if a deploy breaks the site?

Migrations and builds run on the new release before it goes live, and `sudo cipi deploy myapp --rollback` swaps back in a second. With a health check set, a broken release is rolled back automatically.

### What does "zero downtime" mean here?

The new release is built in its own folder while the old one keeps serving. When it's ready, one atomic symlink switch makes it live, and workers restart on the new code. Visitors never hit a half-installed app.

### Where are my files on the server?

`/home/shop/current` is the live release, `/home/shop/shared` holds `.env` and `storage`, `/home/shop/releases` keeps the last five releases for rollback.

### Do I need to know Nginx or PHP-FPM?

No. Cipi writes and maintains the configuration. You can still tune things with `sudo cipi ini`, `sudo cipi nginx` and the deploy options.

### My repository is private.

That's the normal case: the per-app deploy key gives the server read-only access to that one repository.

### Can I deploy a Laravel app that also has a Vue or React front end?

Yes. Set `--node-build='npm ci && npm run build'` and Vite builds during the deploy, before the release goes live.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
