# Artisan, commands & logs

> Run Artisan, Tinker and shell commands as the app user with the app's PHP version, and read the app's logs from the CLI, the API or the web panel.

URL: https://cipi.sh/docs/artisan-logs · Last updated: 2026-12-08 · Section: Apps

Run commands as the app user, with the app's PHP version and restrictions, exactly as a deploy would. No need to switch users.

```bash
$ sudo cipi app artisan myapp migrate:status
$ sudo cipi app artisan myapp queue:retry all
$ sudo cipi app artisan myapp cache:clear
$ sudo cipi app tinker myapp
```

Artisan is for Laravel, [Laravel Rust](https://cipi.sh/docs/laravel-rust) and [Laravel Go](https://cipi.sh/docs/laravel-go) apps. Every other type has its own tool, below.

## Other commands: `sudo cipi app run`

A safe, non-interactive runner used by the CLI, the API and the panel's **Commands** section. It works for every type of app, and each type has its own tool:

| App | Its tool | Example |
| --- | --- | --- |
| Laravel | Composer, npm | `sudo cipi app run myapp composer install --no-dev` |
| WordPress | WP-CLI (`wp`) | `sudo cipi app run myblog wp plugin list` |
| Symfony | The console | `sudo cipi app run myapi php bin/console cache:clear` |
| Node, Laravel Rust, Laravel Go | npm, node | `sudo cipi app run myfront npm run build` |
| Custom PHP | Composer, git, php | `sudo cipi app run mysite git status` |

Not sure what to run? Ask for the commands that fit an app:

```bash
$ sudo cipi app run --commands myblog   # what is worth running in this app
$ sudo cipi app run --commands          # every program that is allowed
```

```bash
# WordPress
$ sudo cipi app run myblog wp core version
$ sudo cipi app run myblog wp plugin update --all
$ sudo cipi app run myblog wp cache flush
# Symfony
$ sudo cipi app run myapi php bin/console about
$ sudo cipi app run myapi php bin/console doctrine:migrations:status
$ sudo cipi app run myapi php bin/console messenger:stats
```

| Good to know | |
| --- | --- |
| Where a command runs | In the release being served (`~/current`). For a custom app: in its folder (`~/htdocs`) |
| Which PHP | The app's own version, not the server's default |
| WP-CLI | Install it once per server: `sudo cipi package install wp-cli` ([Packages](https://cipi.sh/docs/packages)) |
| `git` | Works in a custom app's folder. A release is a copy of the code without the repository, so `git status` has nothing to show there |

| Allowed | Blocked |
| --- | --- |
| `composer`, `npm`, `npx`, `yarn`, `pnpm`, `php`, `node`, `wp`, `git`, `ls`, `cat`, `head`, `tail`, `find`, `du`, archive and file tools | Shells, editors, pagers, REPLs (`bash`, `vim`, `less`, `tinker`, `wp shell`, `wp db cli`), and interactive flags (`tail -f`, `php -a`, `wp --prompt`) |

REST: `POST /api/apps/{name}/run`, and `GET /api/apps/{name}/run-commands` for the commands that fit an app (ability `apps-run`). MCP: `AppRun`, `AppRunCommands`.

In the panel each type of app has **its own list of one-click commands** in the Commands section: WP-CLI for WordPress, the console for Symfony, npm for Node. An admin can edit each list.

## Logs

```bash
$ sudo cipi app logs myapp             # everything, the app's own log first
$ sudo cipi app logs myapp --type=app  # the app's own log, whatever the app is
$ sudo cipi app logs myapp --type=nginx  # access and errors
$ sudo cipi app logs myapp --type=php  # PHP-FPM errors
$ sudo cipi app logs myapp --type=worker  # queue workers
$ sudo cipi app logs myapp --type=deploy  # every deploy, timestamped
```

`--type=app` follows **the log that belongs to the app**, so you don't have to remember where each framework writes:

| App | Its own log | By name |
| --- | --- | --- |
| Laravel | `shared/storage/logs/*.log` | `--type=laravel` |
| Symfony | `shared/var/log/*.log` | `--type=symfony` |
| WordPress | `wp-content/debug.log` (`web/app/debug.log` on Bedrock, `public/content/debug.log` on Radicle), or the file you name; on Radicle Acorn's `shared/storage/logs` too | `--type=wordpress` |
| Node | what the process prints (`logs/node-*.log`) | `--type=node` |
| Laravel Rust | what the process prints, and `storage/logs` | `--type=rust` |
| Laravel Go | what the process prints, and `storage/logs` | `--type=go` |
| Custom PHP | none of its own: nginx and PHP-FPM | — |

```bash
$ sudo cipi app logs myapp --types     # the logs this app has
```

Asking for the log of another kind of app — `--type=symfony` on a WordPress site — is refused, with the types the app does have. One exception, for scripts written before each kind had its name: `--type=laravel` still reads the app's own log on any app.

| Log is empty? | Why | What to do |
| --- | --- | --- |
| Symfony | Monolog writes to `stderr` by default in production | Send it to a file (`var/log/prod.log`), or read `--type=php` |
| WordPress | WordPress logs only when asked | In the app's `.env`: `WP_DEBUG=true` and `WP_DEBUG_LOG=/home/myblog/logs/wordpress.log` ([Environment](https://cipi.sh/docs/environment)) |
| PHP-FPM | The file appears at the first error | Nothing: no file means no errors |

Laravel writes a single `laravel.log` (`LOG_CHANNEL=single`); logrotate rotates it daily, compresses it and keeps a year, like every other app log. See [Log retention](https://cipi.sh/docs/log-retention).

The panel's **Logs** section shows the same: the tabs are the logs the app has, its own first.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
