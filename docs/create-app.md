# Create an app

> One command creates an isolated app: Linux user, PHP pool or Octane, Nginx vhost, database, worker, scheduler, deploy key and .env, for Laravel, Node or PHP.

URL: https://cipi.sh/docs/create-app · Last updated: 2026-12-31 · Section: Apps

One command creates a complete, isolated app: Linux user, PHP pool (or Octane), Nginx vhost, database, worker, scheduler, deploy key and a ready `.env`.

[Video: Laravel first. Not only PHP. (0:45)](https://cipi.sh/video/explainers/not-only-php.mp4). Laravel first, not only PHP. Laravel gets the full treatment, ready before the first deploy: queues, Horizon, the scheduler, Reverb, Octane on FrankenPHP, zero-downtime deploys and cipi.yml. WordPress, Symfony and any PHP app run beside it, each in its own cell, on PHP versions side by side. And not only PHP: Laravel for Rust and Laravel for Go are compiled on every deploy; the new binary starts beside the old one and Nginx moves only once it answers. Node frontends such as Next.js, Nuxt and Astro too. Every app gets a database and a Valkey of its own, on MariaDB or PostgreSQL.

The app wizard:

```console
$ sudo cipi app create
App type   1) Laravel  2) Laravel Rust  3) WordPress  4) Symfony  5) Custom  6) Node   [1] 1
Runtime    1) PHP-FPM  2) Octane (FrankenPHP)              [1] 2
Database   1) MariaDB  2) PostgreSQL                       [1] 2
Username: api   Domain: api.example.com
Repository: git@github.com:acme/api.git   Branch: main   PHP: 8.6
Asset build (Enter to skip): npm ci && npm run build
✓ Deploy key can read acme/api (main)
→ Creating user...
✓ User   ✓ Directories   ✓ Deploy key
✓ Database (PostgreSQL)   ✓ .env with DB, Valkey (own instance) + webhook
✓ Skipped (Octane)   ✓ Nginx → api.example.com
✓ Worker + Octane (:8100)   ✓ Scheduler + deploy trigger   ✓ Deployer + asset build
✓ Deploy key and push webhook added on GitHub
```

## Pick the app type

| Type | For | Flag | Deploys |
| --- | --- | --- | --- |
| **Laravel** (default) | Laravel apps, on PHP-FPM or Octane | none, or `--octane` | Zero-downtime releases with rollback |
| **WordPress** | A WordPress kept in Git: classic, Bedrock or Radicle | `--wordpress` | Zero-downtime releases with rollback; uploads and `wp-config.php` shared |
| **Symfony** | Symfony apps: API Platform, EasyAdmin, Sylius | `--symfony` | Zero-downtime releases with rollback; Composer, cache, Doctrine migrations |
| **Node** | React, Vue, Svelte, Next.js, Nuxt, SvelteKit, Astro, Remix | `--node=spa\|static\|ssr` | A release built at every deploy; blue/green for SSR |
| **Laravel Rust** | Laravel for Rust. Experimental | `--rust` | Compiled at every deploy; blue/green |
| **Laravel Go** | Laravel for Go. Experimental | `--go` | Compiled at every deploy; blue/green |
| **Custom** | Plain PHP, static files, a WordPress run from its dashboard, SFTP-only sites | `--custom` | A pull into `htdocs`, or SFTP. Atomic releases with [a recipe of your own](https://cipi.sh/guides/zero-downtime-php-deploys) |
| **Marketplace** | A ready-made application: Matomo, Moodle, Kimai, WordPress and others | [`cipi marketplace`](https://cipi.sh/docs/marketplace) | Installed and configured by Cipi, updated in one command |

Details per type: [Laravel Octane](https://cipi.sh/docs/octane), [WordPress apps](https://cipi.sh/docs/wordpress-apps), [Symfony apps](https://cipi.sh/docs/symfony-apps), [Node apps](https://cipi.sh/docs/node-apps), [Laravel Rust apps](https://cipi.sh/docs/laravel-rust), [Laravel Go apps](https://cipi.sh/docs/laravel-go), [Custom PHP & static sites](https://cipi.sh/docs/custom-apps), [Marketplace](https://cipi.sh/docs/marketplace).

> [!NOTE]
> **Git or SFTP?** Laravel, WordPress, Symfony, Node, Laravel Rust and Laravel Go apps deploy from a Git repository: it is required, because each deploy is a release of it. A site you upload over SFTP, with no repository, is a **custom app**.

## Interactive

```bash
$ sudo cipi app create
```

The wizard asks, with the default pre-selected (Enter accepts it): app type, then what the type needs (PHP-FPM or Octane and the database engine for Laravel, classic, Bedrock or Radicle for WordPress), then name, domain, repository, branch (Enter leaves it to [the repository](https://cipi.sh/docs/create-app#branch)), PHP version and an optional asset build. For a custom or a Node app it also asks *New database for this app*: a name creates one with the app, Enter creates none. On a server [without a database server](https://cipi.sh/docs/installation#database) it asks [where the app's database is](https://cipi.sh/docs/create-app#database-elsewhere). Before the summary it **tests the deploy key** against the repository; if it cannot read it, it offers to save a Git token and register the key for you.

## With flags

Any type flag skips the menus; without a terminal every default applies.

```bash
$ sudo cipi app create --user=myapp --domain=myapp.com \
    --repository=git@github.com:you/myapp.git --branch=main --php=8.6

# Octane, PostgreSQL, front-end build
$ sudo cipi app create --user=api --domain=api.myapp.com \
    --repository=git@github.com:you/api.git --octane --engine=pgsql \
    --node-build='npm ci && npm run build'

# A staging copy of the same repository
$ sudo cipi app create --user=myappstg --domain=staging.myapp.com \
    --repository=git@github.com:you/myapp.git --branch=develop --env=staging

# WordPress from Git, with its database, salts and wp-config.php
$ sudo cipi app create --wordpress --user=blog --domain=blog.example.com \
    --repository=git@github.com:you/blog.git

# Symfony on PostgreSQL, with a Messenger worker
$ sudo cipi app create --symfony --user=crm --domain=crm.example.com \
    --repository=git@github.com:you/crm.git --engine=pgsql --worker

# A WordPress run from its dashboard: a custom app, files over SFTP
$ sudo cipi app create --custom --user=shop --domain=shop.example.com --db=shop
```

| Flag | Meaning | Default |
| --- | --- | --- |
| `--user` | Linux user and app name: unique, lowercase, alphanumeric | asked |
| `--domain` | Primary domain; sets the vhost and `APP_URL` | asked |
| `--repository` | Git URL over **SSH** (`git@…`), read with the app's deploy key. A public repository can be given by its `https://` address, which needs no key | asked (required for every type but custom) |
| `--wordpress`, `--symfony`, `--rust`, `--go` | The app type: [WordPress](https://cipi.sh/docs/wordpress-apps), [Symfony](https://cipi.sh/docs/symfony-apps), [Laravel Rust](https://cipi.sh/docs/laravel-rust), [Laravel Go](https://cipi.sh/docs/laravel-go) | Laravel |
| `--branch` | Branch to deploy | `main` when the repository has it, otherwise the repository's default branch: [how](https://cipi.sh/docs/create-app#branch) |
| `--php` | An installed PHP version (8.3–8.6) | server default |
| `--octane` | Serve with Octane (FrankenPHP) instead of PHP-FPM | off |
| `--engine` | `mariadb` or `pgsql` (after `sudo cipi db install pgsql`) | The server's default: `mariadb`. A Laravel Rust or Laravel Go app: [PostgreSQL where the server has it](https://cipi.sh/docs/laravel-rust#database) |
| `--valkey` | `shared` to use the server's Valkey instead of the app's own | own instance |
| `--node-build` | Asset build run in every deploy (npm, npx, yarn, pnpm, bun, node), with [30 minutes](https://cipi.sh/docs/deploying#time-limits) to finish unless the app is given more | none |
| `--db=NAME` | **Every type but Laravel**: a new database made with the app ([below](https://cipi.sh/docs/create-app#database)). `--db` alone names it like the app; `--no-db` makes none. WordPress, Symfony, Laravel Rust and Laravel Go apps get one by default | none |
| `--sqlite` | **Laravel, Symfony, Laravel Rust, Laravel Go**: the app on [SQLite](https://cipi.sh/docs/create-app#database-elsewhere), in a file every release finds | off |
| `--db-host` | **Every type but custom and Node**: the app on [a database elsewhere](https://cipi.sh/docs/create-app#database-elsewhere), with `--db-port`, `--db-name`, `--db-user`, `--db-password` or `--db-password-stdin` | none |
| `--worker`, `--scheduler` | **Symfony**: [Messenger workers](https://cipi.sh/docs/symfony-apps#workers) made with the app | none |
| `--php-entry` | **Laravel on PHP-FPM**: [the `.php` files PHP runs](https://cipi.sh/docs/php#entry), or `off` | `index.php` |
| `--ssr`, `--no-queue`, `--no-scheduler` | **Laravel Rust and Laravel Go**: [Inertia SSR](https://cipi.sh/docs/laravel-rust#ssr) on; the queue worker or the scheduler off | SSR off, the two on |
| `--env` | Environment label: sets `APP_ENV` and picks `cipi-<env>.yml` | `production` |

## A database with the other types

A Laravel app is created with its own database, named like the app and already written to its `.env`. So are a WordPress, a Symfony, a Laravel Rust and a Laravel Go app (unless `--no-db`). A custom or a Node app has none unless you ask:

```bash
$ sudo cipi app create --custom --user=blog --domain=blog.example.com --db=blog
$ sudo cipi app create --custom --user=crm --domain=crm.example.com --db=crm_prod --engine=pgsql
$ sudo cipi app create --user=shop --domain=shop.example.com \
    --repository=git@github.com:you/shop.git --node=ssr --framework=next --db
```

| | |
| --- | --- |
| What is made | The database, a user **with the same name**, and a 40-character password |
| Where you see it | In the summary of the create, once, on the line `Database`: name, password, engine |
| Whose it is | The app's: linked to it, so `sudo cipi db list` and the panel show it under the app. Deleting the app leaves it in place |
| Which engine | `--engine=mariadb\|pgsql`, else the server's default. At a terminal with both installed, you are asked. A Laravel Rust app compiles its database driver in, so it starts from PostgreSQL where the server has it: [why](https://cipi.sh/docs/laravel-rust#database). The same for a [Laravel Go app](https://cipi.sh/docs/laravel-go#database) |
| The name | Lowercase letters, digits and `_`, starting with a letter, 2 to 64 characters. `--db` with no value uses the app's name |
| Without the flag | At a terminal the wizard asks; Enter means none. Without a terminal (a script, the API) no database is made. `--no-db` never asks |

The name has to be new: a database that already exists is refused before anything is created, with the command that links it instead (`sudo cipi db link <database> <app>`). `--db` on a Laravel app is refused too — it has its own; one more is `sudo cipi db create --name=<name> --app=<app>` afterwards.

A WordPress, a Symfony, a Laravel Rust and a Laravel Go app have the credentials written to their `.env` for you. A custom or a Node app is not told them: put them where it reads them — `wp-config.php`, or `.env` with [cipi app env](https://cipi.sh/docs/environment). The same from the [web panel](https://cipi.sh/docs/gui) (*New database* in the create form), the [REST API](https://cipi.sh/docs/api) (`db` on `POST /api/apps`), [cipi-cli](https://cipi.sh/docs/cli-client) (`apps create --db NAME`) and the [PHP SDK](https://cipi.sh/docs/php-sdk).

## SQLite, or a database elsewhere

From Cipi 6.3.0 `sudo cipi app create` can put the app's data in a file of its own, or in a database that is not on this server: a managed one, Amazon RDS, another machine. Both work on any server. On one [without a database server](https://cipi.sh/docs/installation#database) they are the two ways to go, and at a terminal `sudo cipi app create` asks which.

```bash
# A database elsewhere. The password is typed, or comes from a file
$ sudo cipi app create --user=shop --domain=shop.example.com \
    --repository=git@github.com:you/shop.git \
    --db-host=db.example.com --db-name=shop --db-user=shop

$ sudo cipi app create --wordpress --user=blog --domain=blog.example.com \
    --repository=git@github.com:you/blog.git \
    --db-host=db.example.com --db-password-stdin < password.txt

# SQLite
$ sudo cipi app create --user=notes --domain=notes.example.com \
    --repository=git@github.com:you/notes.git --sqlite
```

| | A database elsewhere | SQLite |
| --- | --- | --- |
| For | Laravel, WordPress, Symfony, Laravel Rust, Laravel Go | The same, except WordPress |
| Where the data is | On that server. Cipi makes nothing there: the database and its user have to exist | `~/shared/storage/database.sqlite`, or `~/shared/data/database.sqlite` for Symfony |
| In the `.env` | Its address and login | The path of the file |
| Backups | Its server's, or its provider's | Cipi's: [profiles](https://cipi.sh/docs/backups), [`sudo cipi db backup`](https://cipi.sh/docs/databases#sqlite), the [pre-deploy snapshot](https://cipi.sh/docs/safe-deploy#snapshot) |

The database on another server:

```console
$ sudo cipi app create --user=api --domain=api.example.com --repository=git@github.com:you/api.git --db-host=db.example.com --db-password-stdin < db-password
→ Connecting to db.example.com:3306...
✓ MariaDB 11.4.14 — database 'api', empty
[INFO] Creating 'api' (laravel)...
✓ User
✓ Repository reachable — branch 'main' found
✓ Database (api on db.example.com:3306: nothing is made here)
✓ .env with DB, Valkey (own instance, 127.0.0.1:6409) + webhook
✓ Nginx → api.example.com
✓ Worker (default queue)
  Database    api on db.example.com:3306  (MariaDB 11.4.14, user api)
              not on this server: its backups are made where it is
```

**Cipi connects before it makes anything.** A wrong password, a firewall that does not let this server in, a database that is not there: you read it then, with what to do, and nothing is created. `--db-no-check` creates the app all the same.

An address that does not answer:

```console
$ sudo cipi app create --user=api --domain=api.example.com --repository=git@github.com:you/api.git --db-host=db.example.com --db-password-stdin < db-password
→ Connecting to db.example.com:3306...
[ERROR] Could not connect to 'api' on db.example.com:3306 as 'api':
  [1045] Access denied for user 'api'@'db.example.com' (using password: YES)
  The user, the password, or where the user may connect from: 203.0.113.10 has to be allowed.
  Nothing was created. To create the app anyway: --db-no-check
```

| Flag | Meaning | Default |
| --- | --- | --- |
| `--db-host` | The name or the IPv4 address, `host:port` too | asked |
| `--db-port` | Its port | 3306, or 5432 for PostgreSQL |
| `--db-name`, `--db-user` | The database and its user, as they are on that server | the app's name; the database's name |
| `--db-password-stdin`, `--db-password` | The password on standard input, or on the command line, where every user of the server can read it while the command runs | asked |
| `--engine` | `mariadb` (MySQL too) or `pgsql` | `pgsql` when the port is 5432, otherwise `mariadb` |
| `--db-ssl-ca` | **Laravel on MySQL or MariaDB**: the certificate authority of a server that wants TLS. `/etc/ssl/certs/ca-certificates.crt` for a public one | no TLS |

Without a terminal and with no flag, an app on a server without a database server gets SQLite. WordPress has no SQLite: it is refused, with the flags to give. To change your mind later, edit the `.env`: `sudo cipi app env shop`. `sudo cipi app show shop` says where the data is.

In the panel it is the *Database* field of **New app**, from version 5.6.0:

**Cipi Academy:** [Cipi Academy | A server without a database](https://cipi.sh/guides/cipi-academy-elsewhere-tour), 1:09. This server was installed without a database server. The next Laravel app still needs a place for its data. There are two.

> [!TIP]
> On a server on EC2, a Laravel, a Symfony or a WordPress app can have a database on Amazon RDS made for it, with no login to type: [`sudo cipi aws database shop on`](https://cipi.sh/docs/aws#rds).

## After creation

The summary shows the server IP for DNS, the deploy key, the database credentials with a `mariadb+ssh://` URL for TablePlus or DBeaver, and the webhook URL and token. **It is shown once.**

1. **Save the summary** — shown once
   The summary shows the database password, the deploy key, the webhook URL and token. **It is shown once**: copy it to your password manager now.
2. **Deploy key on Git** — automatic with a token
   The deploy key must be added to the repository as a read-only deploy key. With a Git provider token saved (`sudo cipi git github-token …`), Cipi did it already.
3. **Point DNS** — A record → server IP
   Create an `A` record for the domain pointing at the server's IP. Check with `dig +short myapp.com`.
4. **cipi deploy** — first release
   `sudo cipi deploy myapp` builds the first release: clone, Composer, migrations, swap. Then open `http://myapp.com`.
5. **cipi ssl install** — HTTPS
   Once DNS points at the server, `sudo cipi ssl install myapp` issues the certificate and switches `APP_URL` to `https://`.

> [!TIP]
> With a Git provider token configured, the deploy key and the push webhook are added to the repository automatically. See [Git providers & deploy keys](https://cipi.sh/docs/git). Give the server [a domain of its own](https://cipi.sh/docs/server-domain#which) before its first app: every webhook then answers there, whatever the type of app.

## The branch

`--branch=develop` deploys `develop`. Without the flag, Cipi does not guess: it asks the repository.

| The repository | The app deploys |
| --- | --- |
| Has a `main` branch | `main` |
| Has no `main` | The repository's default branch, the one `git clone` checks out: `master`, `0.x`, `trunk`… |
| Cannot be read yet, because the deploy key is not on it | `main` for now. The first deploy that can read the repository settles it, and says which branch it took |

A branch you chose, with the flag, at the wizard's question or in the panel, is never changed for you. To change it yourself:

```bash
$ sudo cipi app edit myapp --branch=release
```

If the branch is not in the repository, Cipi says so and names the ones that are: when the app is created or edited, and under *Deploy failed*, with the command to run.

## In the web panel

Create an app from the browser: the same wizard, with a server picker. The [web panel](https://cipi.sh/docs/gui) is optional; everything here also works from the CLI.

## Common problems

| Problem | Fix |
| --- | --- |
| `--repository` refused | An address Git can clone: `git@github.com:you/app.git` (SSH, with the deploy key), or `https://github.com/you/app.git` for a public repository |
| The first deploy ends at *not a valid object name: main* | The app is on a branch the repository does not have. The deploy names the branches it has: `sudo cipi app edit myapp --branch=<name>`, then deploy. See [the branch](https://cipi.sh/docs/create-app#branch) |
| Name refused | Lowercase letters and numbers only, unique on the server |
| `--engine=pgsql` refused | Install PostgreSQL first: `sudo cipi db install pgsql` |
| Domain already used | Each hostname belongs to one app; remove it from the other app first |
| `--db` refused: *is for custom and Node apps* | A Laravel app has its own database. One more: `sudo cipi db create --name=<name> --app=<app>` |
| *Could not connect to '…' on …* | The line under it says which: the user or the password, an address the database does not let in, a name the server cannot find. Nothing was created: correct it and run the command again |
| *No database server on this machine, and WordPress needs MySQL or MariaDB* | Give one elsewhere (`--db-host=`), or install one here: `sudo cipi db install mariadb` |
| `--db` refused: *already exists* | `--db` makes a new one. To show an existing database as the app's: `sudo cipi db link <database> <app>` |

## Questions

| Question | Answer |
| --- | --- |
| I lost the creation summary. | `sudo cipi app show myapp` shows domain, deploy key and webhook; `sudo cipi app deploy-key myapp` the key alone, and where it goes; `sudo cipi db password myapp` makes a new database password. |
| Which type? | Laravel for Laravel apps; WordPress and Symfony for projects kept in Git; Node for front ends (Next, Nuxt, Vite…); custom for plain PHP, static sites and anything uploaded over SFTP. |
| Can I create a WordPress or Symfony app without Git? | Not with those types: each deploy is a release of the repository. Without one, create a custom app and upload over SFTP. |
| Can I change the PHP version later? | Yes: `sudo cipi app edit myapp --php=8.6`, with zero downtime. |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
