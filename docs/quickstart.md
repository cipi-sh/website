# Quickstart

> From a fresh Ubuntu 24.04 or 26.04 VPS to a Laravel app on HTTPS in about fifteen minutes: install Cipi, create the app, connect Git and deploy. Real commands.

URL: https://cipi.sh/docs/quickstart · Last updated: 2026-12-15 · Section: Start here

From a fresh Ubuntu server to a Laravel app on HTTPS, in about fifteen minutes. Every step shows the real command and what it prints; click a terminal to jump to the end.

[Video: What is Cipi? (0:53)](https://cipi.sh/video/explainers/what-is-cipi.mp4). Meet Cipi, the self-hosted deploy platform for Laravel and PHP. You built the app; now it needs a home. One command turns a fresh Ubuntu VPS into a production server: Nginx, PHP 8.6, MariaDB, Valkey, Supervisor, a firewall and Fail2ban. Every app lives in its own isolated cell, with its own Linux user, PHP pool, database and Valkey: Laravel, WordPress, Symfony, Node, Laravel Rust and Laravel Go. Push to deploy: the new release is built next to the live one and swapped in one step, with zero downtime and instant rollback. HTTPS, encrypted backups, alerts, a web panel, a REST API and AI assistants through MCP are built in. Laravel and PHP? Consider it deployed.

1. **Install** — one command on the server
2. **Log in** — as cipi, with your SSH key
3. **Create an app** — isolated user, DB, PHP
4. **Deploy** — zero downtime from Git
5. **HTTPS** — Let's Encrypt, auto-renewed

**You need:** an Ubuntu 24.04 or 26.04 VPS with a public IP, a domain whose DNS you control, and a Git repository. Cipi is free; the only cost is the server.

**Cipi Academy:** [Cipi Academy: the shell tour](https://cipi.sh/guides/cipi-academy-shell-tour), 10:51. From a fresh Ubuntu server to a live Laravel app with HTTPS, then every other command: apps, deploys, cipi.yml, domains, databases, cache, backups, the firewall, Zero Trust, monitoring and updates.

## 1. Install Cipi

SSH into the fresh server as root (or a sudo user), [bring Ubuntu up to date and restart](https://cipi.sh/docs/installation#update-first), then run the installer. It asks for your SSH public key, shows its plan, then installs and hardens the whole stack.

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

Save the credentials it prints. Requirements, SSH keys and unattended installs: [Install Cipi](https://cipi.sh/docs/installation).

## 2. Log in as cipi

Root login over SSH is now off. Connect as `cipi` with your key. Every Cipi command runs as root: from the `cipi` user you type it after `sudo`, and no password is asked. That is how the whole documentation writes them: `sudo cipi …`.

From your laptop:

```console
$ ssh cipi@203.0.113.10
$ sudo cipi status
Cipi 5.18.0  up 12 min
  CPU 3%    RAM 21% of 3.8 GB    Disk 9% of 76 GB
  ● nginx  ● php8.6-fpm  ● mariadb  ● valkey  ● supervisor
$ su root
Password: (the root password from the install summary)
```

> [!TIP]
> Rather work in a root shell? Become root once with `su root` (the root password is in the install summary; `sudo cipi credentials` shows it again), then type the commands without `sudo`: `cipi status`, `cipi app create`, `cipi deploy shop`. It is the same command either way; the rest of the docs always writes `sudo cipi`.

## 3. Create your first app

The wizard asks for the app type, runtime, database, name, domain and repository, then builds an isolated app: its own Linux user, database, PHP pool, Nginx vhost, worker and deploy key.

cipi app create:

```console
$ sudo cipi app create
App type   1) Laravel  2) Node  3) Custom     [1] 1
Runtime    1) PHP-FPM  2) Octane (FrankenPHP) [1] 1
Username:   myapp
Domain:     myapp.com
Repository: git@github.com:you/myapp.git
✓ Deploy key can read you/myapp (main)
✓ User   ✓ Database (MariaDB)   ✓ PHP-FPM 8.6   ✓ Nginx → myapp.com
✓ Worker (default queue)   ✓ Scheduler + deploy trigger   ✓ Deployer
Credentials are shown once: save them.
```

Skip the questions with flags:

```bash
$ sudo cipi app create --user=myapp --domain=myapp.com \
    --repository=git@github.com:you/myapp.git --branch=main
```

> [!WARNING]
> The summary at the end (database password, deploy key, webhook token, a `mariadb+ssh://` URL for TablePlus or DBeaver) is shown **once**. Save it.

## 4. Connect the repository

If you gave the installer a Git token, there is nothing to do: Cipi added the deploy key and the push webhook to the repository. Otherwise add the `ssh-ed25519 …` key from the summary as a **read-only deploy key**:

| Provider | Where |
| --- | --- |
| GitHub | Repository → Settings → Deploy keys |
| GitLab | Settings → Repository → Deploy keys |
| Bitbucket | Repository settings → Access keys |
| Azure DevOps | User settings → SSH public keys |

Then check that the server can read it: `sudo cipi git check myapp`. Tokens and automatic setup: [Git providers](https://cipi.sh/docs/git).

## 5. Prepare the Laravel project

Cipi keeps cache, sessions and queues in each app's **own database**, so no app can read another's data. Laravel 11+ ships those tables; on an older project create them once and commit:

```bash
$ php artisan cache:table && php artisan session:table && php artisan queue:table
```

Migrations run on every deploy. Prefer Valkey for speed or Horizon? Switch per app in [Valkey](https://cipi.sh/docs/valkey).

## 6. Deploy

cipi deploy:

```console
$ sudo cipi deploy myapp
task deploy:update_code
task deploy:vendors
task artisan:migrate
task deploy:symlink   current → releases/1
✓ Deploy completed  (release 1, 48s)
```

The new release is built in its own folder, migrated, then made live with one atomic symlink swap. Visitors never see a half-deployed app, and `sudo cipi deploy myapp --rollback` goes back in a second. How it works: [Deploy & roll back](https://cipi.sh/docs/deploying).

## 7. Turn on HTTPS

Point the domain's DNS at the server, then:

cipi ssl install:

```console
$ sudo cipi ssl install myapp
✓ DNS: myapp.com → 203.0.113.10
✓ Certificate for myapp.com (renews automatically)
✓ APP_URL=https://myapp.com
```

The certificate covers the domain and its aliases and renews itself. Behind the Cloudflare proxy use `--dns=cloudflare` and set SSL/TLS to **Full (strict)**. More in [SSL certificates](https://cipi.sh/docs/ssl).

## 8. Optional: the web panel

Prefer a browser, or need one for clients? Install the API and the panel, each on its own domain. The panel can manage this server and any other Cipi server you connect.

API and panel:

```console
$ sudo cipi api api.example.com
✓ DNS  ✓ API + MCP  ✓ Certificate  ✓ Token
$ sudo cipi gui panel.example.com
✓ Panel installed  ✓ Certificate  ✓ Admin account
Open https://panel.example.com
```

## Next steps

| To… | Read |
| --- | --- |
| Deploy on every `git push` | [Auto-deploy on push](https://cipi.sh/docs/auto-deploy) |
| Run queues or Horizon | [Queues & Horizon](https://cipi.sh/docs/workers) |
| Back up to S3 every night | [Backups to S3](https://cipi.sh/docs/backups) |
| Keep server settings in the repo | [cipi.yml](https://cipi.sh/docs/yml) |
| Get alerts on Slack or Telegram | [Notifications](https://cipi.sh/docs/notifications) |
| Host what isn't Laravel: WordPress, Symfony, plain PHP | [Custom PHP & static sites](https://cipi.sh/docs/custom-apps) |

## Common problems

| Problem | Fix |
| --- | --- |
| `Permission denied (publickey)` when logging in | Log in as `cipi` (not root) with the key you pasted in the installer: `ssh cipi@IP` |
| The installer stops: container detected | Choose a full virtual machine (KVM), not an LXC/OpenVZ container |
| Deploy fails reading the repository | Add the deploy key to the repository, then `sudo cipi git check myapp` |
| Certificate fails | DNS must point at the server first: `dig +short myapp.com` |
| 500 error after the first deploy | `sudo cipi app logs myapp --type=laravel` shows the reason; often a missing `.env` key |

## Questions

| Question | Answer |
| --- | --- |
| How long does it take? | About 10 minutes for the install, a few minutes per app. |
| Never used a server? | Read [VPS, SSH and DNS basics](https://cipi.sh/guides/vps-ssh-dns-basics) first, then [the full first-deploy guide](https://cipi.sh/guides/deploy-laravel-ubuntu-vps). |
| Can I use a server I already have? | Only a fresh Ubuntu 24.04 or 26.04 install. Moving from another tool? See the [migration guides](https://cipi.sh/alternatives). |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
