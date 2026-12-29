@section local-sites

Every project in your folder is a site at its own `.test` address, on real HTTPS, with the PHP and Node versions it needs. The services behind it run as normal programs of your user, not in Docker.

<figure class="gui-shot">
<div class="gui-shot-frame">
<img src="/img/gui/desktop-sites-light.webp" width="2624" height="1720" alt="The list of local sites in Cipi Desktop, each with its PHP version, Node version, framework and HTTPS" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/desktop-sites.webp" width="2624" height="1720" alt="The list of local sites in Cipi Desktop, each with its PHP version, Node version, framework and HTTPS" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Local → Sites: every project, with its PHP, its Node, its framework and HTTPS.</figcaption>
</figure>

## Add your sites {#sites}

| You have | In the app | In the terminal |
| --- | --- | --- |
| A folder full of projects | **Add existing → Park a folder** | `cipi-local park ~/Sites` |
| One project, somewhere else | **Add existing → Link a project** | `cipi-local link shop ~/code/shop` |
| Sites in Herd, Valet, Lerd or Flock | **Add existing → Import from another tool** | `cipi-local migrate herd` |
| Nothing yet | **New site**: Laravel, WordPress, Slim, CodeIgniter or CakePHP | |

A parked folder keeps up by itself: a new project inside it is a new site. Cipi finds the folder to serve (`public/` for Laravel) by looking at the framework.

On each site you set the PHP and Node version, HTTPS, more domains and wildcards, response headers and routing rules, and open it in your editor or terminal.

### The same site for the whole team {#project-file}

Commit a `.cipi.toml`, and a colleague gets a working site with one command. `init` links the folder, installs the PHP and Node it asks for, and starts its services:

```toml
name = "shop"
php = "8.4"
secure = true
node = "22"
domains = ["admin.shop"]
```

```bash
$ git clone git@github.com:acme/shop.git && cd shop
$ cipi-local init
```

@section local-php

## PHP, Node and tools {#php}

Cipi installs PHP **8.2 to 8.6**, and **7.4 to 8.1** when you ask for them, as many as you like side by side. One is the default, and any site can use another:

| Command | Does |
| --- | --- |
| `cipi-local install php 8.4` | Installs a version |
| `cipi-local use 8.4` | Makes it the default |
| `cipi-local use shop 8.3` | Gives one site another version |
| `cipi-local secure shop` | Turns on HTTPS for a site |

For Node, an `.nvmrc` or `.node-version` in the project decides. **Tooling** installs Composer, the Laravel installer, WP-CLI, Bun and pnpm.

> [!info] On PHP 8.6 your sites, Composer and Laravel work, but Xdebug, code coverage and the queries of Insights are not out for it yet. Cipi gets them when they are. Until then, a new computer starts on 8.5.

> [!info] PHP 7.4, 8.0 and 8.1 are there for old projects. They get no security fixes, so Cipi asks you to confirm, and won't make them the default.

### Which PHP runs in the terminal {#php-terminal}

`php` and `composer` follow the folder you are in. The first of these that applies wins:

| | Which PHP | Set it with |
| --- | --- | --- |
| 1 | The one chosen for **this terminal**, until you close it | `cipi-local use 8.4 --terminal` |
| 2 | The one of **the site** the folder belongs to | `cipi-local use . 8.3` |
| 3 | The **default** | `cipi-local use 8.5` |

So `php artisan` and `composer install` in a site's folder run on the PHP that serves it, and one terminal can try another version while the rest stays as it was. `cipi-local use` alone says which one runs here, and why:

```bash
$ cd ~/Sites/shop
$ cipi-local use
$ cipi-local use 8.4 --terminal
$ php artisan test
$ cipi-local use --default --terminal
```

In the app, **PHP → In your terminal** says whether your terminal runs Cipi's `php` at all. When Herd's or Homebrew's comes first, **Use Cipi's** puts it right.

### Composer {#composer}

You get the latest one, and Cipi tells you when there is a newer one. It is in the app under **PHP → In your terminal**, with its updates and a list of versions, for when a project needs another:

| Command | Does |
| --- | --- |
| `cipi-local install tool composer` | Installs or updates to the latest |
| `cipi-local install tool composer 2.8.12` | Installs that one, and stays on it |

@section local-services

## Databases and services {#services}

**Services** installs MySQL, MariaDB, PostgreSQL (with PostGIS if you want it), Redis, MongoDB, Meilisearch and an S3 storage. Each one has its port, its logs and a switch to start it with the computer.

| Command | Does |
| --- | --- |
| `cipi-local service available` | Lists what you can install |
| `cipi-local service install mysql 8.4` | Installs an engine and starts it |
| `cipi-local db create mysql shop` | Makes an empty database |
| `cipi-local db import mysql shop ~/Desktop/shop.sql` | Loads a `.sql` or `.sql.gz`, and makes the database if it isn't there |
| `cipi-local db backup mysql shop ./shop.sql.gz` | Saves it to a file |

In a Laravel project, `.env` becomes:

```ini
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=shop
DB_USERNAME=root
DB_PASSWORD=
```

The engines accept connections from this computer only, which is why there is no password. **Snapshots** keep a copy of a database before a risky migration, and **Browse data** opens it in [the database client](/docs/desktop-vault#databases).

@section local-mail

## Mail, dumps and queries {#mail}

Mail your apps send stops here: nothing reaches a real person. Point the project at the built-in server, then read the messages in **Mail**:

```ini
MAIL_MAILER=smtp
MAIL_HOST=127.0.0.1
MAIL_PORT=2525
```

**Insights** shows what a Laravel app does while you use it: dumps, queries, jobs, views, requests and logs. **Xdebug** turns on per PHP version, from the app or with `cipi-local xdebug on 8.4`.

@section local-share

## Show it to someone {#share}

| To | Do this |
| --- | --- |
| A client, or a webhook | **Share**, then a public link through Cloudflare (no account needed), ngrok or zrok. You can put a password on it |
| Your phone, on the same Wi-Fi | **··· → Open on LAN**, and scan the code |

> [!warning] Anyone with a public link can open the site while it is shared. Stop it when you're done.

@section local-cli

## The cipi-local command {#cipi-local}

Everything the app does for your sites is also in the terminal. `cipi-local --help` lists it all, the [command reference](https://desktop.cipi.sh/docs/cli/) explains it, and `cipi-local doctor` is the one to remember.

There are three commands with similar names, for three places:

| Command | Runs on | Does |
| --- | --- | --- |
| `cipi-local` | Your computer | Local sites, PHP and services |
| [`cipi-cli`](/docs/cli-client) | Your computer | Your servers, through their API |
| [`cipi`](/docs/server-commands) | The server | Everything on that server |

An AI assistant can work on your local sites too, through MCP. It's off until you turn it on in **Settings → Integrations and security**.
