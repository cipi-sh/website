# PHP versions & php.ini

> Run several PHP versions side by side on one server, give each app its own, tune php.ini and keep every version patched from packages.sury.org.

URL: https://cipi.sh/docs/php · Last updated: 2026-12-18 · Section: Server & runtime

Run several PHP versions side by side, give each app its own, and keep all of them patched. Cipi installs from packages.sury.org (fastest with security releases), then the ondrej PPA, then Ubuntu.

PHP versions:

```console
$ sudo cipi php list
  8.5  installed   apps: blog
  8.6  installed, default   apps: shop, api, bakery
$ sudo cipi php install 8.3
php8.3-fpm and extensions … done
✓ PHP 8.3 installed
$ sudo cipi app edit blog --php=8.6
→ PHP 8.5 → 8.6...
✓ PHP → 8.6
```

## Versions

```bash
$ sudo cipi php list           # versions, patch level, security state, default
$ sudo cipi php install 8.4    # add a version (8.3–8.6)
$ sudo cipi php switch 8.6     # server default (CLI, panel pools)
$ sudo cipi php remove 8.1     # refused while it's the default or an app uses it
$ sudo cipi app edit myapp --php=8.6  # move one app, zero downtime
```

| Version | Status on Cipi |
| --- | --- |
| 8.6 | Default on new servers once the repository has every extension Cipi needs |
| 8.3, 8.4, 8.5 | Installable and assignable |
| 7.4–8.2 (old servers) | Listed, restartable, removable; never offered to an app |

Each app's deploys, Composer, cron and workers always use **the app's** PHP, never the server default.

## A new PHP minor

When a new minor comes out, the extension packages (`redis`, `memcached`, `imagick`) follow a few days later. Cipi handles the gap:

| Situation | Cipi |
| --- | --- |
| PHP packaged, some extensions not yet | Installs it, records what's missing, adds each extension as soon as it's published (nightly) |
| Only a release candidate available | Installs it and labels it **prerelease** |
| Assigning a version still missing extensions | Refused with the list of what's missing; `--force` if the app doesn't use them |
| A lock file that rejects the new PHP | The deploy fails and the live release stays: update the dependency, commit, deploy |

## Security patches

PHP is excluded from Ubuntu's unattended upgrades: Cipi patches it itself **every night at 03:30**, restarts only the affected PHP-FPM services and reports the result.

```bash
$ sudo cipi php upgrade  # patch now and print the patch level
```

| State | Meaning |
| --- | --- |
| `patched` | At or past the latest security release Cipi knows |
| `VULNERABLE` | A fix exists but isn't installed yet (exit code 1; the nightly job alerts until fixed) |
| `distro` | Ubuntu build: fixes backported without a version bump |
| `END OF LIFE` | No more fixes from PHP: move apps off it |
| `prerelease` | Release candidate, not compared |

[Octane](https://cipi.sh/docs/octane) apps run the PHP inside their FrankenPHP binary, which apt never touches; `sudo cipi php upgrade` lists them too and `sudo cipi frankenphp upgrade` fixes them. To put an Octane app on **another PHP version**, say which: `sudo cipi frankenphp php myapp 8.6` (or `sudo cipi app edit myapp --php=8.6`) moves Octane and the server's PHP together ([switch by version](https://cipi.sh/docs/octane#octane-php)).

## Hardening

Every pool Cipi writes (apps, webhook receivers, panel) locks down settings that recent PHP advisories used as attack paths, and Octane apps load the same rules:

```ini
php_admin_flag[session.upload_progress.enabled] = off
php_admin_flag[fatal_error_backtraces] = off
```

They are set as admin flags, so neither `.user.ini` nor `ini_set()` can turn them back on. Vhosts never enable `fastcgi_keep_conn`. Real-world walkthrough: [How Cipi handles PHP and nginx CVEs](https://cipi.sh/guides/php-nginx-cve-patching).

### The PHP files an app runs

A Laravel app has one PHP file a browser should ever reach: `public/index.php`. With an entry list, Nginx hands PHP only the files on it and answers `404` for any other `.php`: a file dropped among uploads is never run.

```bash
$ sudo cipi php entry myapp                           # the list, or off
$ sudo cipi php entry myapp index.php                 # only index.php
$ sudo cipi php entry myapp index.php,admin/tool.php  # ten at most
$ sudo cipi php entry myapp off                       # every .php again
```

| | |
| --- | --- |
| New Laravel apps on PHP-FPM | Created with `index.php`. `--php-entry=…` or `--php-entry=off` at create says otherwise |
| Apps you already have | Unchanged until you run the command |
| Custom PHP apps | Off until you set a list: a CMS runs many `.php` files |
| WordPress, Symfony, Octane, Node | Not needed, and refused with the reason: WordPress keeps its uploads folder from running PHP, a Symfony app runs `index.php` alone, the others are proxied to their own server |
| A clone, a preview | Takes the list of the app it comes from |
| If Nginx refuses the vhost | The one before is put back |

## OPcache

Every app on a PHP version is served by that version's PHP-FPM, and its **OPcache** — the compiled code PHP keeps in memory — is one for all of them. PHP ships it at one size for every server; Cipi sizes it for the server's RAM when PHP is installed:

| RAM | Memory | Strings | Files |
| --- | --- | --- | --- |
| Under 2 GB | 128 MB | 16 MB | 32 531 |
| 2 GB | 192 MB | 24 MB | 32 531 |
| 4 GB | 256 MB | 32 MB | 65 407 |
| 8 GB | 384 MB | 48 MB | 65 407 |
| 16 GB and more | 512 MB | 64 MB | 130 987 |

```bash
$ sudo cipi php opcache              # every PHP: its size, how full it is, restarts   (--json)
$ sudo cipi php opcache 8.4          # one PHP
$ sudo cipi php opcache tune         # after the server was resized: the sizes for the RAM it has now
$ sudo cipi ini set opcache.memory_consumption=1024 --php=8.4   # a size of your own
```

```bash
OPcache — PHP 8.4  one cache for every app on PHP 8.4
  Sized      384 MB (by Cipi, for the RAM), strings 48 MB (by Cipi, for the RAM), 65407 files (by Cipi, for the RAM)
  Memory     180.4 MB of 384.0 MB used (47.9% with 4.0 MB wasted)
  Strings    20.0 MB of 48.0 MB
  Files      8412 cached — 9950 keys of 65407 (15.2%)
  Found      99.8% of the requests for a script — restarted for room: 0 (memory), 0 (files)
  Room left
```

| | |
| --- | --- |
| **A ceiling** | The memory is taken from the RAM as scripts are cached, not when PHP-FPM starts: a size the code doesn't fill costs nothing. Each PHP version has a cache, and a size, of its own |
| **A full cache says nothing** | PHP stops caching what doesn't fit and compiles those files at every request — for every app on that version. `sudo cipi php opcache` says *Full* (or *Nearly full*, over 90%) with the command that gives more room, and the [monitor](https://cipi.sh/docs/monitor#checks) alerts |
| **What fills it** | The code it holds: apps, files, and **releases** — every deploy is a new folder, so its files enter the cache under new names while the old ones stay until PHP notices they are gone |
| **A size of your own** | `sudo cipi ini set opcache.memory_consumption=…` (and `opcache.interned_strings_buffer`, `opcache.max_accelerated_files`) wins over Cipi's and stays through `tune` and updates; `sudo cipi ini unset …` gives it back to Cipi. `sudo cipi ini list` shows who set each |
| **A restart** | The sizes are read when PHP-FPM starts: `tune` and `cipi ini set` restart that version's PHP-FPM — tested first, and left as it was if it refuses |
| **Between apps** | A script in the cache is given only to a pool whose user may read the file (`opcache.validate_permission`): an app can't `include` another app's cached `wp-config.php` or `bootstrap/cache/config.php`, which it can't read on disk either |
| **Octane** | An [Octane](https://cipi.sh/docs/octane) app runs a PHP of its own, with a cache of its own |

How it is asked: the `php` command has a cache of its own, so Cipi asks PHP-FPM — a FastCGI request to the placeholder pool every PHP has, which no site uses. It answers with numbers, never the list of the scripts.

## php.ini settings: `sudo cipi ini`

Change PHP settings without hunting for the right file. Server-wide changes reach **PHP-FPM and CLI**, so web requests, workers, Artisan and cron agree.

```bash
$ sudo cipi ini list [--app=shop]             # effective values and where each comes from   (--json)
$ sudo cipi ini get memory_limit [--app=shop]  # one setting
$ sudo cipi ini set upload_max_filesize=50M   # server-wide
$ sudo cipi ini set upload_max_filesize=50M max_input_vars=5000  # several: one restart of PHP-FPM
$ sudo cipi ini set memory_limit=512M --app=shop  # one app only (wins)
$ sudo cipi ini unset memory_limit --app=shop
$ sudo cipi ini reset [--app=shop]
$ sudo cipi ini keys                          # what can and can't be set   (--json)
```

| Behaviour | Why |
| --- | --- |
| Raising `upload_max_filesize` raises `post_max_size`/`memory_limit` if they'd cap it | One command, a working upload limit |
| Several settings in one command are all checked before any is written | A value that isn't one, a key that can't be set, and nothing has changed |
| Nginx `client_max_body_size` flagged when it would cap it | No mystery 413 errors |
| `open_basedir`, `auto_prepend_file`, `extension`… refused | They are part of app isolation |
| `disable_functions` refused | It is per app: [`sudo cipi ini disable`](https://cipi.sh/docs/php#disable-functions) |
| Every change fires the `ini_set` notification | Nothing changes on a shared server without a trace |

Per-app settings can also live in [cipi.yml](https://cipi.sh/docs/yml) as `app.ini`.

### From the panel, the API, the SDK and cipi-cli

The same settings, without a terminal. In the [web panel](https://cipi.sh/docs/gui-overview), **Server → PHP → PHP settings** has the server's and the **PHP** tab of an app has its own: upload size, memory, timeouts and the time zone first, errors, sessions and OPcache folded under them. Each value says who set it — here, Cipi, or PHP's default — and an app shows the server's beside its own. *Save changes* sends only what you changed, as one job; *Reset* takes a value back.

| | |
| --- | --- |
| **Web panel** | Server → PHP → PHP settings (for whoever manages the server); the app's PHP tab (*Edit* on the app) |
| **API** | `GET /api/php/ini`, `GET /api/php/ini/keys`, `PUT` and `DELETE /api/php/ini` — abilities `php-view`, `php-manage`; `GET`, `PUT` and `DELETE /api/apps/{name}/ini` — `apps-view`, `apps-edit` ([endpoints](https://cipi.sh/docs/api#endpoints-php-ini)) |
| **PHP SDK** | `$cipi->phpIni()->server()`, `->setServer(['upload_max_filesize' => '64M'])`, `->unsetServer(['upload_max_filesize'])`, `->app('shop')`, `->setApp('shop', ['memory_limit' => '512M'])`, `->unsetApp('shop', ['memory_limit'])`, `->keys()` |
| **cipi-cli** | `cipi-cli php ini`, `cipi-cli php ini set upload_max_filesize=64M`, `cipi-cli php ini unset upload_max_filesize`, `cipi-cli apps ini list shop`, `cipi-cli apps ini set shop memory_limit=512M`, `cipi-cli apps ini unset shop memory_limit` |
| **MCP** | `PhpIniShow` (read-only), `PhpIniSet`, `PhpIniUnset` |

| From the panel | Why |
| --- | --- |
| Only the settings `sudo cipi ini keys` lists | The catalog is the same for root and for a token: `open_basedir`, `auto_prepend_file`, `extension`, `disable_functions` and the like are refused, whoever asks |
| `sudo cipi ini reset` stays on the server | Putting every value back at once isn't something a token does |
| A write is a job | PHP-FPM restarts: every app on that PHP version is interrupted for a moment |
| An app's values are for its web requests | Queue workers, Artisan and cron run on PHP's command line, with the server's. For an app PHP-FPM doesn't serve ([Octane](https://cipi.sh/docs/octane)), the panel says a value in its pool wouldn't reach it |

### PHP functions disabled for one app

An app's pool disables no function until you ask. `disable_functions` is per app: PHP-FPM adds what a pool lists to what php.ini disables, for that pool alone, and cannot enable again a function php.ini disables — so `sudo cipi ini set disable_functions=…` is refused and points here.

```bash
$ sudo cipi ini disable list --app=shop                      # what is disabled, and what Cipi's webhook pools disable
$ sudo cipi ini disable add exec,shell_exec,system --app=shop
$ sudo cipi ini disable remove system --app=shop             # the server's shell only
```

| Behaviour | Why |
| --- | --- |
| Written in the app's pool, `php_admin_value[disable_functions]` | Neither `.user.ini` nor `ini_set()` can take it back |
| Web requests only | Queue workers, Artisan and cron run on PHP's CLI, which keeps them |
| Kept through `sudo cipi ini reset --app`, an edit, a PHP switch | It is a list of its own, not one of the overrides |
| `add` and `remove` restart the app's PHP-FPM | Every app on that PHP version is interrupted for a moment |
| Node, Laravel Rust, Laravel Go and Octane apps are refused | They are not served by PHP-FPM; the pool they have is the webhook receiver's |
| The panel, the [API](https://cipi.sh/docs/api), the [PHP SDK](https://cipi.sh/docs/php-sdk) and [`cipi-cli`](https://cipi.sh/docs/cli-client) list and add, never remove | A token can tighten an app, never loosen it |

`exec,passthru,shell_exec,system,proc_open,popen,pcntl_exec` is what Cipi's webhook pools disable, offered by `list` and by the panel in one click. Before you take it whole: `proc_open` is what Symfony Process and Laravel's `Process` facade run on — Browsershot, image optimizers, the sendmail transport of the mailer, the anonymizer of cipi/agent when the queue is `sync`. An app that calls one of them in a request gets an error 500. It is one more lock, not the isolation itself: that is the app's own user and `open_basedir`.

## Common problems

| Problem | Fix |
| --- | --- |
| Assigning a version is refused | An extension isn't published yet for it: the message lists which; `--force` if unused |
| `VULNERABLE` in `sudo cipi php list` | Run `sudo cipi php upgrade` now |
| Wrong `php -v` in the shell | That's the server default; apps use their own |
| An app answers 500 after `sudo cipi ini disable add` | Its PHP-FPM log names the function: `sudo cipi ini disable remove <function> --app=<app>` |
| Slower after many deploys, nothing in the logs | `sudo cipi php opcache`: a [full OPcache](https://cipi.sh/docs/php#opcache) compiles at every request. Give it more room with the command it prints |

## Questions

| Question | Answer |
| --- | --- |
| Can apps use different versions? | Yes, each app has its own. |
| How do I upgrade an app? | [Upgrade PHP without downtime](https://cipi.sh/guides/php-version-upgrade). |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
