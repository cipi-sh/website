---
title: "Upload size, memory, timeouts: PHP settings per server and per app, without hunting for php.ini"
seo_title: "Change PHP upload_max_filesize, memory_limit per app on a VPS | Cipi"
description: "An upload limit too small for a video, a memory_limit that a report outgrows, a timeout on an import: the php.ini values every site changes sooner or later. Where PHP actually reads them (FPM pools, php.ini, the command line, .user.ini), why changing one file often does nothing, and how to set them for the whole server or one app — from the shell, the panel or the API — with the upload chain (upload_max_filesize, post_max_size, memory_limit, nginx's client_max_body_size) kept consistent and nothing an app's isolation depends on touchable."
seo_description: "Set upload_max_filesize, memory_limit, max_execution_time for a server or one app — shell, panel or API — without the 413s and the php.ini hunt."
lead: "Somebody's upload fails with a 413, a report runs out of memory at the end of the month, an import stops at thirty seconds. The fix is one line of php.ini — in the right file, for the right PHP, with the two other values it depends on."
category: php
order: 8
published: 2026-12-19
updated: 2026-12-19
howto: yes
keywords: change upload_max_filesize ubuntu php-fpm, php memory_limit per site, php.ini per app nginx php-fpm, 413 request entity too large laravel upload, wordpress maximum upload size vps, post_max_size upload_max_filesize relationship, max_execution_time php-fpm, max_input_vars wordpress menu
docs:
  - php
  - nginx
  - yml
  - octane
related:
  - php-opcache-many-apps
  - php-version-upgrade
  - move-wordpress-from-shared-hosting
faq:
  - I changed php.ini and nothing happened. | There are several: one for PHP-FPM and one for the command line, per PHP version, plus each app's pool, which can override them — and PHP-FPM reads them only when it starts. cipi ini writes the right place for both FPM and CLI, and restarts PHP-FPM.
  - Why is my upload still refused after raising upload_max_filesize? | Three other limits sit in front of it: post_max_size (the whole request), memory_limit, and nginx's client_max_body_size (that one answers 413 before PHP sees anything). Cipi raises the first two with it and says when nginx's would still cap it.
  - Do an app's settings apply to its queue workers and cron? | No: an app's values are for its web requests, in its PHP-FPM pool. Workers, Artisan and the scheduler run on PHP's command line, with the server's values. Set the server's if a worker needs more memory.
  - Can a .user.ini or ini_set() in the app change these? | Some of them — PHP allows it for many settings. What Cipi writes in an app's pool as php_admin_value cannot be changed by the app.
  - Why can't I set open_basedir or disable_functions with cipi ini set? | open_basedir, auto_prepend_file and extensions are part of what keeps apps apart, and are Cipi's. disable_functions is per app and has its own command: sudo cipi ini disable add … --app=shop.
  - Does a change interrupt the sites? | PHP-FPM of that version restarts: requests in flight finish, new ones wait a moment. Several values in one command or one save in the panel are one restart.
---
## Where PHP reads its settings {#where}

On an Ubuntu server with several sites, "php.ini" is half a dozen files:

| | Read by | When |
| --- | --- | --- |
| `/etc/php/8.4/fpm/php.ini` (and `conf.d/`) | Web requests, for every app on PHP 8.4 | When PHP-FPM starts |
| `/etc/php/8.4/cli/php.ini` | Workers, Artisan, cron, Composer | At every command |
| The app's pool, `php_admin_value[...]` | That app's web requests, and they win | When PHP-FPM starts |
| A `.user.ini` in the app | That app's requests, for the settings PHP allows there | Every few minutes |

So the usual surprises: the web limit was raised and the queue worker still dies (the CLI file), the file was edited and nothing changed (no restart), or it changed for every site when only one needed it (the global file). `cipi ini` writes the right place for what you ask, and restarts once.

## For the whole server {#server}

```bash
$ sudo cipi ini list                                   # every value, and who set it: here, Cipi, or PHP's default
$ sudo cipi ini set upload_max_filesize=64M
$ sudo cipi ini set memory_limit=512M max_execution_time=120 max_input_vars=5000   # several: one restart
$ sudo cipi ini unset max_execution_time                # back to what it was
```

A server-wide value reaches **PHP-FPM and the command line, for every PHP installed** — web requests, workers, Artisan and cron agree. All the values of one command are checked before any is written: a value that isn't one, or a key that can't be set, and nothing has changed.

## For one app {#app}

```bash
$ sudo cipi ini set memory_limit=1G --app=reports
$ sudo cipi ini list --app=reports                     # its own, and the server's beside each
$ sudo cipi ini unset memory_limit --app=reports       # it follows the server's again
```

An app's values go in its PHP-FPM pool as `php_admin_value` — the app can't change them back with `ini_set()` or a `.user.ini` — and apply to **its web requests**. Its queue workers, Artisan and the scheduler run on the command line with the server's values: if a nightly export needs 1 GB, that's a server value, or `php -d memory_limit=1G` in the command.

An app served by Octane (FrankenPHP) isn't served by PHP-FPM: a value in its pool wouldn't reach it, and Cipi says so.

They can also live in the app's repository, in [`cipi.yml`](/docs/yml) as `app.ini`, so they travel with the code.

## The upload chain {#uploads}

An upload goes through four limits, and the smallest wins:

| Limit | What it caps | When it's too small |
| --- | --- | --- |
| nginx `client_max_body_size` | The whole request, before PHP sees it | `413 Request Entity Too Large`, from nginx |
| `post_max_size` | The whole POST, in PHP | `$_POST` and `$_FILES` arrive empty, no error |
| `upload_max_filesize` | One file | `UPLOAD_ERR_INI_SIZE`; WordPress: "exceeds the maximum upload size" |
| `memory_limit` | What the request may use | Fatal error, when the file is processed in memory |

So Cipi raises them together:

```bash
$ sudo cipi ini set upload_max_filesize=1G --app=media
✓ upload_max_filesize = 1G  (app 'media')
[WARN] post_max_size was 256M, below upload_max_filesize=1G — raising it to 1G as well.
[WARN] memory_limit was 256M, below upload_max_filesize=1G — raising it to 1G as well.
[WARN] nginx caps request bodies at 256M (client_max_body_size in /etc/nginx/nginx.conf).
[WARN] Uploads larger than that are rejected by nginx before PHP sees them.
[WARN] To raise it for 'media': cipi nginx edit media — a line such as: client_max_body_size 1G;
```

`post_max_size` and `memory_limit` go up when they'd cap the file; nginx's limit is the server's own or [the app's nginx directives](/docs/nginx#custom), and Cipi says which one is in the way and what to write.

## The values worth knowing {#values}

| Setting | A Cipi server starts with | PHP's own | Change it for |
| --- | --- | --- | --- |
| `upload_max_filesize`, `post_max_size` | 256M | 2M, 8M | Video and big imports (up); a public form that should never take more (down, per app) |
| `memory_limit` | 256M | 128M | Reports, PDF generation, image processing, big imports |
| `max_execution_time`, `max_input_time` | 300 s | 30 s, 60 s | Rarely up — a long job belongs in a queue; down per app, to cut a slow page off sooner |
| `max_input_vars` | 1000 | 1000 | WordPress menus and WooCommerce variations with hundreds of fields (they get silently cut) |
| `date.timezone` | UTC | UTC | Rarely: apps should store UTC and convert when showing |
| nginx `client_max_body_size` | 256M | 1M | With the upload size, in [the app's nginx directives](/docs/nginx#custom) |

So the usual case on Cipi is the other way round from a stock server: the defaults are generous, and the reason to touch them is one app that needs more — or one that should take less.

A longer `max_execution_time` alone isn't enough for a web request: PHP-FPM stops it at the pool's request timeout, and nginx stops waiting just as long — 300 seconds by default. Cipi says so when you go past it, and what to run:

```bash
$ sudo cipi ini set max_execution_time=900 --app=reports
✓ max_execution_time = 900  (app 'reports')
[WARN] A request is stopped after 300s whatever PHP allows: by its PHP-FPM pool, and by nginx, which waits as long.
[WARN] To give 'reports' as much: cipi app limits reports --request-timeout=900
```

What `sudo cipi ini keys` lists is what can be set — the same list for root, the panel and a token. `open_basedir`, `auto_prepend_file`, `extension` and the like are refused: they're part of how apps are kept apart. Functions an app may not call have their own command, per app:

```bash
$ sudo cipi ini disable add exec,shell_exec,system --app=shop
```

## From the panel and the API {#panel}

**Server → PHP → PHP settings** has the server's values; an app's **PHP** tab has its own, with the server's beside each. The common ones come first — upload size, memory, timeouts, the time zone — with errors, sessions and OPcache folded under them; each says who set it. *Save changes* sends only what changed, as one job (one restart); *Reset* takes a value back. Changing a server's values needs managing the server; an app's, the *Edit* ability on that app.

| | |
| --- | --- |
| **API** | `GET\|PUT\|DELETE /api/php/ini` (`php-view`, `php-manage`), `GET\|PUT\|DELETE /api/apps/{name}/ini` (`apps-view`, `apps-edit`), `GET /api/php/ini/keys` |
| **PHP SDK** | `$cipi->phpIni()->setServer(['upload_max_filesize' => '64M'])`, `->setApp('shop', ['memory_limit' => '512M'])`, `->unsetApp('shop', ['memory_limit'])` |
| **cipi-cli** | `cipi-cli php ini set upload_max_filesize=64M`, `cipi-cli apps ini set shop memory_limit=512M` |

Two things stay at the shell: `sudo cipi ini reset` (every value back at once) and removing a function from an app's disabled list — a token can tighten an app, never loosen it.
