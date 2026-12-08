# How Cipi works

> The open-source stack Cipi installs on your VPS (Nginx, PHP-FPM, MariaDB, Valkey, Supervisor) and how each app is isolated in its own Linux user and database.

URL: https://cipi.sh/docs/how-cipi-works · Last updated: 2026-12-08 · Section: Start here

Cipi is a command-line tool that lives on your server. It installs a proven open-source stack, then creates and runs apps on it, each one sealed off from the others. There is no external service in the loop: no account, no agent phoning home, nothing to pay.

**Cipi Academy:** [Cipi Academy: the shell tour](https://cipi.sh/guides/cipi-academy-shell-tour), 10:51. From a fresh Ubuntu server to a live Laravel app with HTTPS, then every other command: apps, deploys, cipi.yml, domains, databases, cache, backups, the firewall, Zero Trust, monitoring and updates.

## The server

- **Nginx** — web server, TLS, proxy
- **PHP-FPM / Octane** — several PHP versions side by side
- **MariaDB / PostgreSQL** — one database per app
- **Valkey** — cache, queues (opt-in per app)
- **Supervisor** — workers, Horizon, Reverb

| Component | Role |
| --- | --- |
| **Nginx** (nginx.org mainline) | Web server, reverse proxy, TLS termination, HTTP/2 hardening |
| **PHP-FPM** | PHP runtime per app; 8.3 to 8.6 installable side by side |
| **Laravel Octane (FrankenPHP)** | Optional long-running PHP server per Laravel app |
| **MariaDB** | Default database; **PostgreSQL** optional, chosen per app |
| **Valkey** | Open-source Redis fork for cache, sessions, queues, broadcasting |
| **Supervisor** | Keeps queue workers, Octane, Horizon and Reverb running |
| **Deployer** | Atomic, zero-downtime releases (checksum-verified install) |
| **Certbot** | Let's Encrypt certificates and renewals |
| **UFW + Fail2ban** | Firewall and brute-force bans |
| **unattended-upgrades** | Automatic security patches |
| **cipi** | The CLI that ties it all together |

## Each app

Every app is a separate Linux user. If one app is compromised, the others' files, database and processes are out of reach.

| Area | What the app gets |
| --- | --- |
| Isolation | Its own Linux user (home `750`), PHP pool or Octane process, SSH deploy key |
| Web | An Nginx vhost tuned for Laravel; aliases, redirects, basic auth |
| PHP | Version per app, changeable any time; `php.ini` via [cipi ini](https://cipi.sh/docs/php#cli-ini) |
| Data | Its own database and user (MariaDB or PostgreSQL); its own Valkey instance |
| Processes | Queue workers or Horizon, scheduler, optional Reverb |
| Deploys | Zero-downtime releases, last 5 kept, one-command rollback: Laravel, WordPress, Symfony, Node, Laravel Rust and Laravel Go apps. A custom app pulls into `htdocs` ([deploys](https://cipi.sh/docs/custom-apps#deploys)) |
| TLS | Let's Encrypt, HTTP or Cloudflare DNS validation, wildcards |
| Safety nets | Health check after each deploy with automatic rollback, backups, monitoring |

**Laravel** is the default app type, and the table above is a Laravel app's. `--node` builds and serves a React, Vue, Next.js, Nuxt or Astro frontend; `--custom` hosts WordPress, Symfony or plain PHP from Git or SFTP, with the same isolation, HTTPS and backups — a database on request, and without workers or the built-in releases.

## On disk

```text
/home/myapp/                 # the app's Linux user (chmod 750)
├── .ssh/id_ed25519(.pub)    # deploy key
├── .deployer/deploy.php     # generated Deployer config
├── current -> releases/3/   # the live release (atomic symlink)
├── releases/1 … 5/          # last 5 releases, for rollback
├── shared/
│   ├── .env                 # written by Cipi, kept across releases
│   └── storage/             # persistent storage
└── logs/                    # nginx, php-fpm, worker, deploy logs
```

| Outside the home | Path |
| --- | --- |
| PHP-FPM pool (FPM apps) | `/etc/php/<version>/fpm/pool.d/myapp.conf` |
| Nginx vhost | `/etc/nginx/sites-available/myapp` |
| Supervisor programs | `/etc/supervisor/conf.d/myapp.conf` |
| Scheduler | the app user's crontab |
| Database | `myapp` with user `myapp@localhost` |

Cipi writes `.env` with every credential and `APP_KEY`; change it with [cipi app env](https://cipi.sh/docs/environment). If permissions get mangled (an archive unpacked as root, a `chmod 775 .ssh`), `sudo cipi app fix-permissions myapp` restores them. Do not `chown -R`: Nginx writes logs as `www-data` and SSH refuses a deploy key with loose permissions.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
