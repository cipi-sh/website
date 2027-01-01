# CLI client (cipi-cli)

> cipi-cli is one Go binary for Linux and macOS that manages Cipi servers through their API, without SSH: apps, deploys, SSL, databases, a profile per server.

URL: https://cipi.sh/docs/cli-client · Last updated: 2027-01-01 · Section: API & integrations

`cipi-cli` manages your Cipi servers **from your laptop, without SSH**. It's a single Go binary (Linux and macOS, amd64 and arm64, MIT) that talks to each server's [Cipi API](https://cipi.sh/docs/api): apps, deploys, `cipi.yml`, SSL, databases and anonymized dumps, PHP, services, keys, SMTP, health checks and disk usage. One profile per server, so a fleet is one command away.

cipi-cli on your laptop:

```console
$ cipi-cli api token add prod
Cipi API endpoint: https://api.example.com
API token: 1|yourtoken...
Server profile "prod" saved → ~/.cipi/config.json
$ cipi-cli status
NAME      IP              CPU   RAM   APPS  CIPI
prod*     203.0.113.10    12%   48%   6     5.18.0
staging   203.0.113.20     4%   31%   2     5.18.0
$ cipi-cli staging deploy myapp
✓ Deployed to release #14. Zero downtime.
```

> [!NOTE]
> Each server needs [`sudo cipi api`](https://cipi.sh/docs/api) installed, and a token from `sudo cipi api token create`. Prefer windows to commands? [Cipi Desktop](https://cipi.sh/docs/desktop-overview) manages the same servers, and imports the ones you have here.

## Install

```bash
$ chmod +x cipi-cli-* && sudo mv cipi-cli-* /usr/local/bin/cipi-cli   # from GitHub Releases
$ cipi-cli version
```

Binaries ship with SHA-256 checksums on [GitHub Releases](https://github.com/cipi-sh/cli/releases). From source: `git clone https://github.com/cipi-sh/cli && cd cli && make build && sudo make install`.

## Configure a server

A **profile** is one server: API endpoint plus token, stored in `~/.cipi/config.json` (mode `0600`).

```bash
$ cipi-cli api token add prod
Cipi API endpoint: https://api.example.com
API token: 1|yourtoken...
Server profile "prod" saved → ~/.cipi/config.json

$ cipi-cli profiles add staging --endpoint https://api.staging.example.com --token "1|…"
```

## Profiles

Prefix any command with a profile to target that server, or set a default.

```bash
$ cipi-cli prod deploy shop
$ cipi-cli profiles use prod
$ cipi-cli apps list               # uses prod
$ cipi-cli staging apps list       # an explicit prefix still wins
```

| Command | Does |
| --- | --- |
| `profiles` / `profiles list` | List servers (alias `servers`) |
| `profiles add <name>` | Add or update (`--endpoint`, `--token`) |
| `profiles show [name]` | One profile, token masked, or all |
| `profiles use <name>` | Default server |
| `profiles delete <name>` | Local credentials only; nothing changes on the server |

## `apps`

| Command | Does |
| --- | --- |
| `apps list`, `apps show <app>` | List, details (environment included) |
| `apps deploy-key show <app>`, `apps deploy-key regenerate <app> [--manual] [-y]` | [The deploy key](https://cipi.sh/docs/git#deploy-key); a new one, `--manual` when the Git provider refuses the token |
| `apps create [flags]` | Create; prints credentials, deploy key and whether the key can read the repository |
| `apps edit <app> [flags]` | PHP, repository, branch, environment, domain, Node settings; `--queue`, `--scheduler` and `--ssr` (`on\|off`) on a Laravel Rust or Laravel Go app, `--go-main` on a Laravel Go one; `--shared-dirs` (the whole list, `none` for none) and `--switch` (`bluegreen\|recreate`) |
| `apps clone <app> --domain=D [--name --branch --env --no-db]` | [A copy of the app](https://cipi.sh/docs/manage-apps#clone): a Laravel app, or a custom app with its files and databases |
| `apps status <app>` | [How the app is doing inside](https://cipi.sh/docs/health-checks#app-status): scheduler, processes, databases, Valkey, checks on the `.env` |
| `apps delete <app> [-y]` | Delete |
| `apps suspend`, `unsuspend <app>` | 503 maintenance page, without deleting |
| `apps logs <app> [--type --page --per-page]` | nginx, php, laravel, worker, deploy; page 1 is newest |
| `apps artisan <app> <cmd>` | Artisan as an async job |
| `apps run <app> <cmd>` | Allowlisted binaries (`cipi-cli run-commands`) |
| `apps env show\|set <app>` | Read `.env` in file order, or `--set KEY=VALUE` / `--unset KEY` / `--order K1,K2,…` |
| `apps env order <app> KEY… [--after K / --before K]` | Move keys, the others keep their place |
| `apps auth show\|create\|update\|delete <app>` | Composer `auth.json` |
| `apps basicauth status\|enable\|disable <app>` | HTTP Basic Auth: status with users and cipi/agent routes |
| `apps disable-functions list\|add <app> [<function>,…]` | [PHP functions disabled for the app](https://cipi.sh/docs/php#disable-functions), in its PHP-FPM pool; taking one off is `sudo cipi ini disable remove` on the server |
| `apps ini list\|set\|unset <app> [<key>=<value>…]` | The app's [PHP settings](https://cipi.sh/docs/php#ini-panel): its values with the server's beside them; `set upload_max_filesize=64M memory_limit=512M`, `unset memory_limit` to follow the server again (jobs) |
| `apps node status\|restart <app>` | Node status, blue/green restart |
| `rust status` | [The Rust toolchain](https://cipi.sh/docs/laravel-rust#toolchain): the server's Rust, pinned toolchains, Laravel Rust apps |
| `rust install\|update\|prune`, `rust clean <app>` | Stable Rust; the latest stable; remove unused toolchains; remove an app's build cache |
| `go status` | [The server's Go](https://cipi.sh/docs/laravel-go#toolchain), the Laravel Go apps and the Go each runs on |
| `go install\|update`, `go clean <app>` | The latest stable Go; remove an app's module cache and build cache |
| `apps search enable\|disable <app>` | Meilisearch for one app |
| `apps webhook recreate <app> [--rotate-secret]` | New Git webhook, optionally a new secret |
| `apps fix-permissions <app>` | Restore home permissions |
| `apps sbom <app> [--format --dev --release -o FILE]` | [The SBOM of the app](https://cipi.sh/docs/sbom): a table on screen; `--format=cyclonedx` or `spdx` for the document, written to `-o` (CycloneDX by default when you give a file) |

| Create flag | Meaning |
| --- | --- |
| `--user`, `--domain` | App name (Linux user, database), primary domain |
| `--repository`, `--branch` | Git source |
| `--php` | e.g. `8.6` |
| `--env` | Environment label; picks [`cipi-<env>.yml`](https://cipi.sh/docs/yml) |
| `--engine` | `mariadb` or `pgsql` |
| `--octane` | `true` / `frankenphp` |
| `--node-build` | Asset build on every deploy, e.g. `npm ci && npm run build` |
| `--custom`, `--docroot` | Non-Laravel app; the one that needs no repository (a site uploaded over SFTP) |
| `--wordpress`, `--symfony`, `--rust`, `--go` | [WordPress](https://cipi.sh/docs/wordpress-apps), [Symfony](https://cipi.sh/docs/symfony-apps), [Laravel Rust](https://cipi.sh/docs/laravel-rust) or [Laravel Go](https://cipi.sh/docs/laravel-go) from Git, with zero-downtime releases. `--repository` is required; `--docroot=web` for Bedrock, `--docroot=public` for Radicle |
| `--db`, `--no-db` | A database with another name, or none (WordPress, Symfony, Laravel Rust and Laravel Go get one named after the app) |
| `--worker[=TRANSPORTS]`, `--scheduler` | Symfony: [Messenger workers](https://cipi.sh/docs/symfony-apps#workers) made with the app |
| `--ssr`, `--no-queue`, `--no-scheduler` | Laravel Rust and Laravel Go: [Inertia SSR](https://cipi.sh/docs/laravel-rust#ssr) on; no queue worker; no scheduler |
| `--go-main` | Laravel Go: [the main package](https://cipi.sh/docs/laravel-go#main) when it is not the repository's root, e.g. `./cmd/server` |
| `--shared-dirs` | [Folders kept between releases](https://cipi.sh/docs/shared-directories), e.g. `public/uploads,var/data`; not for a custom app |
| `--switch` | Node SSR, Laravel Rust, Laravel Go: `recreate` to [stop, then start](https://cipi.sh/docs/node-apps#recreate) |
| `--node`, `--framework`, `--node-version`, `--build`, `--start`, `--output`, `--health-path` | [Node apps](https://cipi.sh/docs/node-apps) |

```bash
$ cipi-cli apps create --user=shop --domain=shop.com --php=8.6 \
    --repository=git@github.com:acme/shop.git --branch=main --node-build='npm ci && npm run build'
$ cipi-cli apps create --user=shopstg --domain=staging.shop.com \
    --repository=git@github.com:acme/shop.git --branch=develop --env=staging
$ cipi-cli apps create --user=web --domain=web.acme.com --node=ssr --framework=next \
    --repository=git@github.com:acme/web.git
$ cipi-cli apps create --user=blog --domain=blog.acme.com --wordpress \
    --repository=git@github.com:acme/blog.git
$ cipi-cli apps create --user=api --domain=api.acme.com --symfony --engine=pgsql --worker \
    --repository=git@github.com:acme/api.git
$ cipi-cli apps create --user=fast --domain=fast.acme.com --rust --no-scheduler \
    --repository=git@github.com:acme/fast.git
$ cipi-cli apps create --user=gopher --domain=gopher.acme.com --go --ssr \
    --repository=git@github.com:acme/gopher.git
$ cipi-cli apps artisan shop migrate --force
$ cipi-cli apps env set shop --set APP_DEBUG=false --unset OLD_KEY
$ cipi-cli apps env order shop DB_HOST DB_PORT --after APP_URL
$ cipi-cli apps logs shop --type=deploy
$ cipi-cli apps clone blog --domain=demo.blog.com --env=staging
$ cipi-cli apps status shop
```

Subcommands need the matching token abilities (`apps-artisan`, `apps-run`, `apps-env`, `apps-auth`).

### SBOM

```bash
$ cipi-cli apps sbom shop                       # components by ecosystem
$ cipi-cli apps sbom shop -o shop.cdx.json      # CycloneDX 1.6
$ cipi-cli apps sbom shop --format=spdx -o shop.spdx.json --dev
$ osv-scanner scan --sbom=shop.cdx.json
```

## `domains`

Every primary domain and alias on the server in one table: handy to audit DNS or spot missing certificates.

```bash
$ cipi-cli domains
 DOMAIN          APP    KIND     TYPE     PHP  SSL
 shop.com        shop   primary  Laravel  8.6  ✓
 www.shop.com    shop   alias    Laravel  8.6  ✓
```

## `deploy` and `yml`

| Command | Does |
| --- | --- |
| `deploy <app> [-v\|-vv\|-vvv]` | Zero-downtime deploy, waits for the job; [Deployer's verbosity](https://cipi.sh/docs/deploying#verbose) (`--verbose=N` too) |
| `deploy rollback <app> [-y] [-v\|-vv\|-vvv]` | Previous release |
| `deploy status <app> [--tail N]` | Running, queued, interrupted or idle, the last run, and a [paused commit](https://cipi.sh/docs/deploying#paused) |
| `deploy unlock <app>` | Clear a stuck lock now; resume a paused commit |
| `deploy config show\|set <app>` | `deploy.php` options: `--optimize`, `--storage-link`, `--queue-restart`, `--horizon-terminate`, `--predeploy-snapshot`, `--node-build`, `--extra-artisan` |
| `deploy audit <app> [--days N]` | [Deploy ledger](https://cipi.sh/docs/deploy-audit): origin, operator, IP, commit |
| `yml <app>` | The live `cipi.yml`: file, environment, validity, what applying would change |
| `yml apply <app>` | Apply it as a job |
| `yml auto <app> on\|off\|status` | Apply after every deploy (asks for confirmation) |

```bash
$ cipi-cli deploy shop
Deploying shop...
Polling job #42... completed
Deployed to release #14. Zero downtime.
```

`yml` needs a token with `yml-view` / `yml-manage`. With auto-apply on, anyone who can push can change the app's server settings: that's the point, and the reason it asks first.

## `ssl`

| Command | Does |
| --- | --- |
| `ssl install <app>` | Let's Encrypt for the primary domain and all aliases. `--replace-custom` issues it over a certificate of your own |
| `ssl force <app>` | Re-apply the HTTP → HTTPS redirect |
| `ssl custom show <app>` | [The certificate of its own](https://cipi.sh/docs/ssl#custom) an app has: names, issuer, expiry |
| `ssl custom install <app> --cert … --key … [--chain …]` | Install one, or the next one over it |
| `ssl custom remove <app>` | Remove it: back to Let's Encrypt |
| `ssl trust list`, `ssl trust add <ca.pem> [--name …]`, `ssl trust remove <name>` | [The CAs of your own the server trusts](https://cipi.sh/docs/ssl#trust) |
| `ssl acme show`, `ssl acme set --server … [--eab-kid … --eab-hmac …]`, `ssl acme remove` | [Where new certificates are asked for](https://cipi.sh/docs/ssl#acme): Let's Encrypt or your ACME CA |

```bash
$ cipi-cli ssl custom install shop --cert fullchain.pem --key privkey.pem
$ cipi-cli ssl custom show shop
```

The files are read on your machine and sent in one request. What can be told from them is refused before anything leaves — a key where the certificate goes, a key with a passphrase, a `.p12` — and the server checks the rest: its refusal is the error, in its words. Nothing renews such a certificate: `show` says how many days are left.

## `www`

| Command | Does |
| --- | --- |
| `www status <app>` | Current www / apex setup |
| `www add <app>` | Add the counterpart as an alias |
| `www force-to-root` / `force-from-root <app>` | 301 to apex / to www |
| `www clear <app>` | Remove the canonical redirect |

## `redirect` and `proxies`

| Command | Does |
| --- | --- |
| `redirect list <app>` | Whole-app and path redirects |
| `redirect set <app> --to URL [--code] [--keep-path]` | Whole app to a URL, one hop |
| `redirect enable\|disable\|unset <app>` | Toggle or remove it |
| `redirect add <app> --from /path --to URL` | Path redirect; a trailing `/` means prefix |
| `redirect remove <app> --from /path` | Remove |
| `proxies list\|add\|remove <app>` | Prefix proxies (`--prefix`, `--upstream`, `--strip-prefix`, `--preserve-host`, `--timeout`, `--buffering`) |

```bash
$ cipi-cli redirect add shop --from /blog/ --to https://blog.acme.com/
$ cipi-cli proxies add shop --prefix /api --upstream http://127.0.0.1:8080 --strip-prefix
```

## `nginx`

An app's [own Nginx directives](https://cipi.sh/docs/nginx#custom): headers, caching, limits, rewrites, `location` blocks, kept by Cipi and included in the app's server block.

| Command | Does |
| --- | --- |
| `nginx show <app>` | Print them (redirect to a file to keep a copy; `--json` for scripts) |
| `nginx edit <app>` | Open them in `$VISUAL` / `$EDITOR` on your computer; a changed text is sent, tested and made live |
| `nginx set <app> --file <path>` | Replace them with a file's content (`-` for stdin) |
| `nginx reset <app>` | Remove them (`-y` to skip the question) |

```bash
$ cipi-cli nginx edit shop
$ cipi-cli nginx show shop > shop.nginx.conf
$ cipi-cli prod nginx set shop --file shop.nginx.conf
```

The server tests every change with `nginx -t`; a refused text changes nothing, its reasons are printed line by line and `edit` offers the editor again. From the API [a subset of Nginx's language](https://cipi.sh/docs/nginx#custom-api) is accepted. Needs the `nginx-view` / `nginx-manage` abilities.

[HTTP/2 and HTTP/3](https://cipi.sh/docs/nginx#protocols) are the server's, not an app's — each off until turned on:

| Command | Does |
| --- | --- |
| `nginx http2` | On or off, and the Nginx it runs on (`--json` for scripts) |
| `nginx http2 on` | HTTP/2 for every HTTPS site of the server |
| `nginx http2 off` | Back to HTTP/1.1 over TLS (`-y` to skip the question) |
| `nginx http3` | On or off, the app vhosts that answer it, and where 443/udp stands |
| `nginx http3 on` | HTTP/3 for every app with a certificate: QUIC on 443/udp, the port opened in the server's firewall |
| `nginx http3 off` | The apps answer over TCP only (`-y`) |
| `nginx wildcards` | [Names under another app's wildcard](https://cipi.sh/docs/wildcard-domains#exact-names) held until they have HTTPS of their own, with the command that ends each (`--json`; `--sync` writes the guard again) |

```bash
$ cipi-cli nginx http2 on
$ cipi-cli prod nginx http3 on
$ cipi-cli nginx http3
```

What the server refuses — an Nginx to update first, QUIC already set up by hand, 443/udp held by another program — is printed as the server said it, and nothing changes there. Needs the `firewall-view` / `firewall-manage` abilities.

## `cache`

The [page cache](https://cipi.sh/docs/page-cache) of an app: Nginx keeps the page PHP made and answers the next visitors without running PHP. Not OPcache, which is always on.

| Command | Does |
| --- | --- |
| `cache` | Every app: on or off, how long pages are kept, where (disk or memory), pages and bytes |
| `cache show <app>` | One app, with the command that empties it on the server |
| `cache on <app> [--ttl 10m] [--size 256m] [--storage memory] [--exclude '/cart*,/feed'] [--deploy-clear=false]` | Turn it on, or change it when it is on |
| `cache storage <app> [memory\|disk]` | Where the pages are kept: [on disk or in a tmpfs of the app's own](https://cipi.sh/docs/page-cache#memory), with the RAM it takes |
| `cache ttl <app> <time>` | How long a page is kept: `30s`, `10m`, `1h`, `7d` |
| `cache exclude <app> [add\|remove\|set <path>…]` | The app's [own paths that are never cached](https://cipi.sh/docs/page-cache#exclude): the list, more, fewer (`remove --all` for none), exactly these |
| `cache cookies <app> [add\|remove\|set <name>…]` | The app's [own cookies that skip the cache](https://cipi.sh/docs/page-cache#cookies) — a currency or a language chosen through one: the list, more, fewer (`remove --all` for none), exactly these |
| `cache purge <app> <page>…` | Delete only those pages: a path (`/hello-world/`), a prefix (`/blog/*`), a URL on a domain of the app — the rest stays cached ([purge some pages](https://cipi.sh/docs/page-cache#purge)) |
| `cache clear <app>` | Delete the cached pages now |
| `cache off <app>` | Every request runs PHP again |
| `cache object show <app>` | WordPress: its [object cache](https://cipi.sh/docs/page-cache#object-cache) — on or off, memory, keys, reads found, and the step left in WordPress |
| `cache object on <app> [--memory 64mb]` | A Valkey of its own and `WP_REDIS_*` in `wp-config.php` ([the `.env`](https://cipi.sh/docs/page-cache#object-cache-bedrock) on Bedrock and Radicle); on already, a new memory (16mb to 8gb) |
| `cache object flush <app>` | Empty it: this app's keys only |
| `cache object off <app>` | Cipi's lines leave `wp-config.php` (the `.env` on Bedrock and Radicle), then its Valkey |

```bash
$ cipi-cli cache on blog --ttl 1h
$ cipi-cli cache exclude blog add '/wishlist*' /feed
$ cipi-cli cache cookies shop add wmc_current_currency 'pll_*'
$ cipi-cli cache purge blog /hello-world/ '/category/news/*'
$ cipi-cli cache clear blog
$ cipi-cli cache storage blog memory
$ cipi-cli cache object on blog --memory 128mb
```

Cipi empties the cache after every deploy by itself. Needs the `nginx-view` / `nginx-manage` abilities; `cache object` the `services-view` / `services-manage` ones.

## `aliases`

```bash
$ cipi-cli aliases add shop www.shop.com
$ cipi-cli aliases list shop
$ cipi-cli aliases remove shop old.shop.com -y
$ cipi-cli ssl install shop      # re-issue to cover new aliases
```

## `db`

| Command | Does |
| --- | --- |
| `db engines`, `db install <engine>` | Installed engines, with the server on 3306 (MariaDB or [MySQL](https://cipi.sh/docs/databases#mysql)); install `mariadb` or `pgsql` |
| `db uninstall <engine> [--plan] [--switch\|--remove] [--force] [--no-dump] [-y]` | [Switch the server on 3306, or remove the local database server](https://cipi.sh/docs/databases#uninstall); `--plan` changes nothing |
| `db list [--engine]` | Databases with sizes |
| `db create <name> [--engine]` | Create |
| `db backup <name>` | Compressed backup on the server |
| `db restore <name> [-y]` | Restore the latest backup |
| `db password <name>` | New password, linked app `.env` updated |
| `db anonymize <app> --email` | Anonymized dump through `cipi/agent` |
| `db anonymize download <url> [-o file]` | Download from the signed link (`-o -` for stdout) |

### Anonymized dumps

The CLI reads `APP_URL` and the anonymizer token from the app's `.env` through the API and calls the [agent](https://cipi.sh/docs/anonymizer) on the app. The signed link arrives by e-mail and lasts 15 minutes.

```bash
$ cipi-cli apps artisan shop cipi:service anonymize --enable
$ cipi-cli apps artisan shop cipi:generate-token anonymize
$ cipi-cli apps artisan shop cipi:init-anonymize
$ cipi-cli prod db anonymize shop --email dev@example.com
✓ Anonymization job queued for 'shop'
$ cipi-cli db anonymize download "<signed url>" -o - | mysql -u root shop_local
```

Flags: `--email`, `--url` (when the app redirects, redirects are never followed), `--token`, `-o`, `--force`. Custom and Node apps are refused.

## `backup`

| Command | Does |
| --- | --- |
| `backup`, `backup status` | Destinations, profiles, last runs, what no profile covers |
| `backup runs [--profile P]` | Runs each destination holds |
| `backup run [profile]`, `backup verify [profile]` | Start a run in the background; check that the newest run opens |
| `backup profile add <name> --dest local,s3 [flags]`, `edit <name> [flags]` | `--scope` (`all`, `files`, `db`, `storage`), `--apps`, `--databases`, `--exclude-databases`, `--exclude-tables`, `--exclude-paths`, `--buckets` (Cipi Storage's buckets; Cipi 6), `--every` or `--cron`, `--keep`, `--keep-days`, `--keep-weeks`, `--encrypt` |
| `backup profile enable\|disable\|remove <name>` | |
| `backup configure` | [Set backups up on the server](https://cipi.sh/docs/backups#setup): the local folder and a nightly profile kept there |
| `backup destination test [name]` | Reach each remote destination: an S3 bucket with its credentials, an SFTP server with its key |
| `backup destination add <name> --bucket <b> --key <id> [--region R] [--endpoint URL] [--use P,…]` | An S3 bucket — reached with its keys before it is saved; `--use` sends those profiles there too |
| `backup destination add <name> --host <host> --user <user> [--port 22] [--path dir] [--use P,…]` | An [SFTP destination](https://cipi.sh/docs/backups#sftp), on a par with the buckets: a VPS, a Hetzner Storage Box (`--port 23`). Prints the public key the remote must accept |
| `backup destination edit <name> [flags]` | Change what is given: S3 `--bucket --key --region --endpoint` (`none`: AWS); SFTP `--host --port --user --path --new-key`; both `--use` |
| `backup destination key <name>` | An SFTP destination's public key again |
| `backup destination remove <name> [-y]` | Remove a destination no profile uses (its archives stay on it) |
| `backup key show`, `backup key rotate [-y]` | The encryption key (logged and notified on the server); a new one for the runs to come |
| `backup prune [--profile P] [--dry-run]` | Apply the retention now — a job |

```bash
$ cipi-cli backup profile edit nightly --exclude-paths storage/app/uploads,*.mp4
$ cipi-cli backup profile edit nightly --exclude-paths ""     # take everything again
```

```bash
$ cipi-cli backup destination add box --host u123456.your-storagebox.de --user u123456 --port 23 --path cipi
$ cipi-cli backup destination test box          # once the remote accepts the key
$ cipi-cli backup profile edit nightly --dest local,box
```

```bash
$ cipi-cli backup configure
$ cipi-cli backup destination add s3 --bucket acme-backups --key AKIA… --endpoint https://fsn1.your-objectstorage.com --use default
  Secret access key: ········
$ cipi-cli backup destination add offsite --bucket acme-offsite --key AKIA… --secret-file ~/r2.secret \
    --region auto --endpoint https://<account-id>.r2.cloudflarestorage.com
```

**A secret key is never a flag** — it would stay in the shell's history: it is asked at a prompt (not shown as it is typed), or read from the first line of `--secret-file` or of standard input (`--secret-stdin`), and sent once; the server reads it on its standard input. On `edit`, a key or a secret left out stays; a new `--key` asks for its secret. An SFTP server takes no secret at all: the server makes its key. See [Backups](https://cipi.sh/docs/backups), and [Exclude files and folders from backups](https://cipi.sh/guides/exclude-files-from-backups) for patterns and `cipi.yml` examples.

## `php`

| Command | Does |
| --- | --- |
| `php list` | Installed versions, FPM status, default; legacy versions marked |
| `php install <version>` | `8.3`, `8.4`, `8.5` or `8.6` (async job) |
| `php ini` | The server's [PHP settings](https://cipi.sh/docs/php#ini-panel): each value and where it comes from |
| `php ini keys` | What can be set, and what can't with why |
| `php ini set <key>=<value>…` | Set some for every PHP installed, FPM and CLI: `upload_max_filesize=64M` (async job, one restart of PHP-FPM) |
| `php ini unset <key>…` | Take them back: PHP's own default again (async job) |

Switching the default and removing versions stay on the server (`sudo cipi php switch|remove`), and so does `sudo cipi ini reset`. An app's settings are `apps ini`.

## `octane`

The [PHP of an Octane app](https://cipi.sh/docs/octane#octane-php): the one inside its FrankenPHP build answers the requests, the server's runs Composer, artisan, cron and the workers.

| Command | Does |
| --- | --- |
| `octane show <app>` | Both PHP, the build, and — when they are two versions — the command that puts them on one |
| `octane php <app> <version>` | Both on that version, by its number (async job): Octane is checked, and the previous build returns if it doesn't answer |
| `octane restart <app>` | Restart Octane on its build and check it |
| `octane builds` | The FrankenPHP build of every Octane app |
| `octane upgrade [app]` | The newest build on the app's own PHP — never another version |

```bash
$ cipi-cli octane show shop
$ cipi-cli octane php shop 8.6
```

Needs the `php-view` / `php-manage` abilities.

## `services` and `ssh-keys`

| Command | Does |
| --- | --- |
| `services list [name]` | Status of system services |
| `services restart <name>` | e.g. `nginx`, `mariadb`, `php8.6-fpm` |
| `ssh-keys list` | Authorized keys of the `cipi` user, with ids |
| `ssh-keys add [key] [--file F]` | Add a public key |
| `ssh-keys remove <id>` | Remove one |

## `valkey`

[Valkey per app](https://cipi.sh/docs/valkey#manage), for the whole server:

| Command | Does |
| --- | --- |
| `valkey` | Every Laravel app with what it uses: its own instance, or the shared one |
| `valkey isolate <app>` / `--all` | Give an app, or every app still on the shared instance, its own (`--no-copy` to start empty; `-y` skips the question) |
| `valkey share <app>` | Move it back and remove its instance |
| `valkey restart <app>` | Restart an app's instance |
| `valkey flush-shared` | Once nobody uses it: empty the shared instance and change its password |

No password travels through the API: the new shared one stays on the server (`sudo cipi credentials`). Needs the `services-view` / `services-manage` abilities.

## `smtp`

Server notification e-mail. The stored password is never shown.

```bash
$ cipi-cli smtp set --host smtp.example.com --port 587 --user notify@example.com \
    --password "s3cret" --from notify@example.com --to ops@example.com
$ cipi-cli smtp test
```

Also `smtp show`, `smtp enable|disable`, `smtp delete`. Omitted flags keep stored values; `--no-test` skips the test e-mail.

## `health`

| Command | Does |
| --- | --- |
| `health list`, `health show <app>` | Checks and last result |
| `health set <app> [--url] [--expect]` | Enable (default `https://<domain>/up`, expect `200`) |
| `health unset <app>` | Disable |
| `health check <app>` | Run now; **exits 1 when unhealthy**, a ready-made CI gate |

## `ip-whitelist`

```bash
$ cipi-cli ip-whitelist set 203.0.113.10 198.51.100.0/24
$ cipi-cli ip-whitelist add|remove <ip>
$ cipi-cli ip-whitelist allow-all
```

Your current IP is kept when tightening the list (`--no-ensure-client-ip` to skip).

## `ban`

The addresses [Fail2ban and CrowdSec keep out](https://cipi.sh/docs/firewall#ban), as `sudo cipi ban` shows them on the server.

```bash
$ cipi-cli ban list                                  # who is banned, by jail, with what is left of each ban
$ cipi-cli ban list --from=recidive                  # the repeat offenders only
$ cipi-cli ban check 203.0.113.7                     # where that address is banned, and until when
$ cipi-cli ban lift 203.0.113.7 --from=recidive      # that ban only: the others stay
$ cipi-cli ban lift 203.0.113.7                      # every ban of the address
$ cipi-cli ban lift 203.0.113.0/24 --from=crowdsec   # a CrowdSec range decision
```

| Command | Does |
| --- | --- |
| `ban list [--from=<jail>\|crowdsec]` | Fail2ban's jails and CrowdSec's decisions, each ban with what is left of it |
| `ban check <ip>` | Each source that bans the address: its jail, until when, what is left |
| `ban lift <ip> [--from=<jail>\|crowdsec]` | Lifts that ban only, or every ban of the address. `unban` is the same command |

A source is a Fail2ban jail — `sshd` (failed SSH logins), `recidive` (the repeat offenders: banned three times within a day, kept out for a week), any other jail the server runs — or `crowdsec`. `ban lift <ip> --from=recidive` is `fail2ban-client set recidive unbanip <ip>` on the server, without a shell there, and the command then says where the address is still banned. Lifting a ban in a jail also clears the address's record there, so its next ban starts short. The address and the source are checked before anything is sent; a range goes with `--from=crowdsec` only. Reads need `firewall-view`, lifting `firewall-manage`.

## `server domain` and `previews`

The [server's own domain](https://cipi.sh/docs/server-domain) — one wildcard record — and the [previews of a branch](https://cipi.sh/docs/preview-environments#builtin) that live under it:

```bash
$ cipi-cli server domain                           # the domain, the webhook address, the previews
$ cipi-cli server domain set '*.example.com'       # checks the DNS, issues the certificate (a job)
$ cipi-cli server domain sync                      # write every app's webhook address again
$ cipi-cli server domain remove -y

$ cipi-cli previews                                # every preview on the server
$ cipi-cli previews myapp                          # those of one app
$ cipi-cli previews create myapp feature/new-cart  # --db empty|copy|none, --keep
$ cipi-cli previews keep myappfeaturenewc7asfy     # stays when its branch is deleted
$ cipi-cli previews delete myappfeaturenewc7asfy -y
```

The [webhook of an app](https://cipi.sh/docs/auto-deploy), for every type:

```bash
$ cipi-cli apps webhook show myapp                 # URL, who answers, automatic deploys
$ cipi-cli apps webhook show myapp --show-secret
$ cipi-cli apps webhook auto myapp off             # pushes are ignored; on: they deploy
$ cipi-cli apps webhook rotate myapp               # a new secret
```

By type of app:

```bash
$ cipi-cli run-commands myblog                     # what is worth running in this app
$ cipi-cli apps run myblog wp plugin list          # WordPress (WP-CLI)
$ cipi-cli apps run myapi php bin/console about    # Symfony
$ cipi-cli apps logs myapp --type app              # the app's own log, whatever the app is
$ cipi-cli apps create --user docs --domain docs.example.com \
    --repository https://github.com/laravel/docs.git --public   # a public repository that is not yours
```

## Server insights

Read-only, `--json` everywhere: `search status`, `node list`, `monitor`, `packages`, `zt` (Zero Trust: the status of both sides — the [mesh network](https://cipi.sh/docs/cli-client#zt) is managed too), `run-commands`.

[Optional packages](https://cipi.sh/docs/packages) are installed and removed too (`packages-manage`; jobs the CLI waits for):

```bash
$ cipi-cli packages                              # the catalog: status, what each brings
$ cipi-cli packages install browsershot
$ cipi-cli packages install sec-nuclei           # a pinned upstream release; again to update
$ cipi-cli prod packages remove ffmpeg -y
```

[Metrics](https://cipi.sh/docs/metrics), with sparklines in the terminal:

```bash
$ cipi-cli metrics                               # server and apps now
$ cipi-cli metrics show --app shop --range 7d
$ cipi-cli metrics uptime --range 30d
$ cipi-cli metrics events --source deploy
$ cipi-cli metrics retention --raw 14 --rollup 90
$ cipi-cli metrics heartbeat set https://hc-ping.com/<uuid>
```

## `zt`: the mesh network

`cipi-cli zt` shows both sides of Zero Trust: the [Cloudflare tunnel](https://cipi.sh/docs/zero-trust) (read-only here) and the [mesh network](https://cipi.sh/docs/mesh-network) — Tailscale or NetBird — which is joined, locked and left from your terminal:

| Command | Does |
| --- | --- |
| `zt` | The tunnel and its locks; the mesh: connected or not, address and name, peers, node key, the last SSH login over it, its locks, how this client reaches the server, and — on `refused` lines — what the server would not do from here, and why |
| `zt join <tailscale\|netbird>` | Puts the server on a network. The key is asked for; `--key-file` reads it from a file, `--key` takes it on the command line, `--adopt` takes a client already connected. `--hostname`, `--tags`, `--control-url`, `--direct`, `--accept-dns`, `--accept-routes`, `--ssh`, `--reauth` |
| `zt lock <ssh\|http>` | Closes SSH, or 80/443, to the world: open on the mesh only (`-y` skips the question) |
| `zt unlock <ssh\|http>` | Reopens it |
| `zt ssh <on\|off>` | Tailscale SSH |
| `zt leave` | Takes the server off the network: what the locks closed is reopened first |

```bash
$ cipi-cli zt join tailscale --tags cipi
$ cipi-cli zt                            # the address on the network: sign in over it once
$ cipi-cli zt lock ssh
```

The server refuses [what would lock people out](https://cipi.sh/docs/mesh-network#panel-guards) and prints its reason. `zt lock http` is refused while this client reaches the API on the server's public address: point the profile's endpoint at the server's mesh name (or its hostname on the Cloudflare tunnel) and run it again. Needs `zt-view`; changes need `zt-manage`.

## `sync`: moving apps

[Server sync](https://cipi.sh/docs/sync) from your terminal. **The server of the profile in use is the source**: it exports the apps, encrypts the archive, sends it over SSH and has the target import it. Apps that aren't on the target are created there; the others are updated. Nothing is removed or stopped on the source.

| Command | Does |
| --- | --- |
| `sync push [app…] --to <profile>` | Send apps to another server of yours: the client puts the source's key on the target, checks the way, and takes the key back out when the transfer ends (`--keep-trust` leaves it) |
| `sync push [app…] --host <address>` | …to a server that isn't a profile: it must trust the source's key already |
| `--with-db`, `--with-storage`, `--port` | Databases (replacing the target's), each app's `shared/storage`, the target's SSH port |
| `sync check <host> [--port 22]` | Can the source send there: the key accepted, Cipi answering — or why not |
| `sync key [--raw]` | The source's sync key |
| `sync trust [key]`, `sync untrust [key]` | On the target: let a server send apps here, or not any more (`--from <profile>`, `--key-file <file>`) |

```bash
$ cipi-cli prod sync push --to staging --with-db
$ cipi-cli prod sync push shop blog --host 203.0.113.9 --with-db --with-storage
```

No apps means every app. Node apps are skipped: create them on the target, they deploy from Git. There is no passphrase to type or keep — the source makes one for the transfer and hands it to the target over SSH. A transfer is a job followed for up to two hours. Needs `sync-manage` on the source, and on the target for `--to`, `trust` and `untrust`.

## `updates`: how the server updates Cipi

The two optional safeguards of [self-update](https://cipi.sh/docs/self-update), both off by default:

| Command | Does |
| --- | --- |
| `updates` | Whether releases must be signed, the delay, the keys trusted, the release waiting, why the last one wasn't installed |
| `updates --delay 12h` | Install a new release once the server has seen it for 12 hours (`6h` … `7d`, `off`) |
| `updates --verify on --fingerprint SHA256:…` | Only releases signed by a trusted key — the first time with the fingerprint you compared with [the published one](https://cipi.sh/docs/self-update#signers). Signed releases are not available at the moment |
| `updates --verify off` | Back to any release |

```bash
$ cipi-cli prod updates --delay 12h
$ cipi-cli staging updates --delay off      # staging sees a release first
```

Starting an update is not in the client: it stays the server's. Needs `updates-view`, and `updates-manage` to change it.

## Notifications

Every channel and trigger ([notifications](https://cipi.sh/docs/notifications)):

```bash
$ cipi-cli notifications                         # channels and how many triggers are on
$ cipi-cli notifications add slack ops --url https://hooks.slack.com/services/… --test
$ cipi-cli notifications update oncall --chat-id -1009999    # secrets left out are kept
$ cipi-cli notifications test all                # exits 1 when a channel refuses it
$ cipi-cli notifications triggers off deploy_success ssh_login
$ cipi-cli notifications triggers all-off --except deploy_fail,backup_fail,health_fail
$ cipi-cli notifications timezone Europe/Rome    # the Time line of every notification
$ cipi-cli notifications server-name production  # "production (vmi12334)" instead of the hostname
$ cipi-cli notifications settings                # what they are now
```

## `status`

```bash
$ cipi-cli status
 NAME      IP             CPU   RAM          HDD          APPS  SVC     CIPI
 prod*     203.0.113.10   12%   48% (3840M)  42G/80G 53%  3     8/8 ok  5.17.0
 staging   203.0.113.20    4%   31% (2048M)  18G/40G 45%  1     8/8 ok  5.17.0

$ cipi-cli status prod      # full detail for one server
```

## `disk`

```bash
$ cipi-cli disk
 APP    FILES    DATABASE  TOTAL    DISK  LIMIT
 shop   2.00 GB  1.00 GB   3.00 GB  3.0%  10 GB (30%)
 blog   0.50 GB  120.4 MB  0.62 GB  0.6%  —
$ cipi-cli disk db          # every database, in MB
```

Same figures as [`sudo cipi disk`](https://cipi.sh/docs/disk). Sizes are measured on request (up to three minutes). LIMIT is the soft limit from [`sudo cipi app limits`](https://cipi.sh/docs/limits): alerts only.

## `jobs`

`jobs show <id>` and `jobs wait <id>` (blocking). Write commands wait for their job by default. `deploy` and `sync push` follow their job for up to two hours — as long as the API lets one run; a front-end build alone may take [30 minutes](https://cipi.sh/docs/deploying#time-limits), up to an hour where the app asks for it — and every other command for ten minutes; a command whose wait is over says that the job is still running and how to pick it up: `jobs wait <id>`.

## `update`

```bash
$ cipi-cli update          # highest release, checksum verified (aliases self-update, upgrade)
$ cipi-cli update --force  # reinstall, allows downgrade
```

## `completion`

```bash
$ cipi-cli completion install                # detects zsh, bash or fish
$ cipi-cli completion install --shell bash
```

## `audit-log`

Who changed what on the server: the [audit trail of the API](https://cipi.sh/docs/api#audit-trail) — through the panel, the API or MCP, with which token, for whom, from which address — and the server's own [ledger](https://cipi.sh/docs/compliance#audit) of changes made with `sudo cipi` over SSH, by cron or by a timer. Needs `audit-view`.

```bash
$ cipi-cli audit-log                            # last 7 days
$ cipi-cli audit-log --days=30 --app=shop
$ cipi-cli audit-log --status=4xx --event=auth.denied
$ cipi-cli audit-log --token=ci --limit=200 --json
$ cipi-cli audit-log --source=server           # what was done over SSH, by cron
$ cipi-cli audit-log --verify                   # walk both hash chains
```

| Flag | Meaning |
| --- | --- |
| `--days` | How far back (1–3650, default 7) |
| `--app`, `--token`, `--actor` | Only the records of an app, of a token (by name), of an actor |
| `--event` | `api.request`, `api.read`, `mcp.call`, `auth.denied` or `cli.action` (a change made on the server) |
| `--source` | `all` (the default), `api` or `server` |
| `--with-reads` | Show who opened the audit trail too (left out by default) |
| `--status` | A status (`403`) or a class (`4xx`) |
| `--limit`, `--page` | Up to 200 records a page |
| `--verify` | Check both chains instead of listing |

Every call `cipi-cli` makes says who it acts for in the `X-Cipi-Actor` header: `CIPI_ACTOR` if set, otherwise your user name on this computer followed by `(cipi-cli)`. The server records it next to the token, as a claim.

## `aws`

[SES mail, S3 storage, the database on RDS, the cache on ElastiCache and the jobs on SQS for an app](https://cipi.sh/docs/aws), on a server that runs on EC2. The commands follow `sudo cipi aws` on the server, without the ones that delete.

```bash
$ cipi-cli aws                                  # the server: EC2, account, role, who may use it, apps
$ cipi-cli aws policy                           # the IAM policies to create, then:
$ cipi-cli aws install
$ cipi-cli aws mail shop on --domain=example.com
$ cipi-cli aws status shop                      # the DKIM records to add, the SES sandbox
$ cipi-cli aws storage shop on --public=avatars/,media/
$ cipi-cli aws storage shop sync --from=storage/app/public --to=avatars/
$ cipi-cli aws doctor shop                      # exits 1 when the code still needs something
$ cipi-cli aws keys shop rotate
$ cipi-cli aws mail shop off                    # the earlier settings back; the identity stays
$ cipi-cli aws database shop on                 # copied to RDS, Laravel in maintenance meanwhile
$ cipi-cli aws cache shop on --sessions
$ cipi-cli aws queues shop on --names=default,pdf
$ cipi-cli aws instances                        # the RDS and ElastiCache instances, the apps on each
$ cipi-cli aws database shop off --yes          # back to the server's database
```

| Command | Does |
| --- | --- |
| `aws [status [app]]` | The server, or an app's SES identity and bucket |
| `aws policy` | The IAM policies, with the server's account filled in; the third is for [Lambda](https://cipi.sh/docs/cli-client#serverless), the fourth for RDS, ElastiCache and SQS |
| `aws install` | Checks the role and lets only root use it |
| `aws mail <app> on --domain=D [--force]` / `off` | Mail through SES, or back to the app's earlier settings |
| `aws storage <app> on [--public=a/,b/] [--force]` / `off` | Files on a bucket of the app's own, or back to the server's disk |
| `aws storage <app> sync [--from=<folder>] [--to=<prefix>]` | Copy a folder of `~/shared` to the bucket; nothing is deleted. Followed for up to two hours |
| `aws doctor <app>` | What the app's code still needs |
| `aws keys <app> rotate` | A new access key, the old one deleted |
| `aws database <app> on [--dedicated] [--class=db.t4g.micro] [--storage=20] [--no-copy\|--replace] [--force]` | The app's database copied to [RDS](https://cipi.sh/docs/aws#rds) and used there |
| `aws database <app> off --yes` | Back to the database on the server, as it was; the one on RDS stays |
| `aws cache <app> on [--dedicated] [--class=cache.t4g.micro] [--sessions\|--no-sessions]` / `off` | The cache on [ElastiCache](https://cipi.sh/docs/aws#elasticache), or back to Valkey on the server |
| `aws queues <app> on --names=default,pdf` / `off` | The jobs on [SQS](https://cipi.sh/docs/aws#sqs), or back to the app's own queue connection |
| `aws instances` | The RDS and ElastiCache instances, the apps on each, the network |

`aws status <app>` also shows where the database and the cache are and the jobs waiting on each queue. Turning a database or a cache on is followed for up to two hours: an instance takes 5 to 15 minutes to create, and AWS bills it by the hour.

The domain, the prefixes, the folder, the classes and the queue names are checked before anything is sent. Deleting an identity, a bucket, a database, a cache, queues or an instance is the server's shell: `sudo cipi aws mail|storage|database|cache|queues <app> destroy --confirm=<app>`, `sudo cipi aws instances destroy <id> --confirm=<id>`.

## `serverless`

[A Laravel app on AWS Lambda](https://cipi.sh/docs/serverless), on a server where AWS is set up. The commands follow `sudo cipi serverless` on the server, without `run` and `uninstall`. `lambda` is the same command.

```bash
$ cipi-cli serverless                                # the server: subnet, way out, proxy, ports, apps
$ cipi-cli serverless doctor shop                    # exits 1 when the app still needs something
$ cipi-cli serverless enable shop --mode=offload --routes=/pdf/,/exports/ --memory=2048 --timeout=120
$ cipi-cli serverless status shop                    # live version, release, routes
$ cipi-cli serverless logs shop --since=30m
$ cipi-cli serverless enable shop --mode=primary     # then the certificate's records, then enable again
$ cipi-cli serverless cutover shop                   # prints the DNS records to change
$ cipi-cli serverless failback shop
```

| Command | Does |
| --- | --- |
| `serverless [status [app]]` | The server, or the app on Lambda; in primary mode the certificate's records and CloudFront |
| `serverless setup [--nat=instance\|gateway]` | The functions' network, bucket and proxy (the first `enable` does it too) |
| `serverless enable <app> --mode=offload --routes=/a/,/b/` | Those prefixes on Lambda; `[--memory] [--timeout] [--concurrency] [--nat]` |
| `serverless enable <app> --mode=primary` | The whole app behind CloudFront; `[--assets] [--routes-vps=…\|none] [--origin]` |
| `serverless deploy <app> [--force]` | The release live on the server, on Lambda |
| `serverless env sync <app>` | The `.env` to SSM and the function |
| `serverless doctor <app> [--mode=primary]` | What the app still needs; exits 1 when something fails |
| `serverless logs <app> [--since=1h] [--function=web\|artisan]` | The function's logs |
| `serverless eject <app>` | A `serverless.yml` for plain Bref, on standard output |
| `serverless cutover <app>` / `failback <app>` | Primary mode: the checks, then the DNS records to change |
| `serverless disable <app>` | Lambda off for the app |

Prefixes, sizes and the mode are checked before anything is sent. `setup`, `enable`, `disable`, `deploy` and `env sync` are followed for up to two hours. Reads need `serverless-view`, changes `serverless-manage`.

## Cipi 6: security in front of an app

[Shield and the WAF](https://cipi.sh/docs/shield), [the Security Scanner](https://cipi.sh/docs/security-scanner) and the state of [encryption at rest](https://cipi.sh/docs/encryption).

```bash
cipi-cli shield                             Every app and what protects it
cipi-cli shield show <app>                  Its rules: rate, ip, block, bots, waf
cipi-cli shield apply <app> <rules.json>    Any of them at once — a file, - for standard input, or '{…}'; a part left out stays
cipi-cli shield harden <app>                The rules that fit the kind of app (adds, takes nothing away)
cipi-cli shield events <app> [--action=blocked|would-block|flagged] [--limit=50] [--path=/login]
cipi-cli shield top <app> [--range=24h]     Who and what the WAF met most
cipi-cli shield test <app> <path> [--method=POST] [--data='a=1'] [--agent=…] [--ip=…]
cipi-cli shield off <app>                   Every rule gone, the WAF off
cipi-cli waf [install|upgrade|restart]      The engine itself (Coraza) — one for the server
cipi-cli waf failure open|closed            What happens to requests when the engine fails

cipi-cli secscan                            Every app: scanned or not, when, what was found
cipi-cli secscan on <app> [--profile=standard] [--schedule=weekly] [--at=03:30] [--notify=issues] [--engines=standard]
cipi-cli secscan scan <app> [--profile=quick|standard|deep]
cipi-cli secscan issues <app> [--severity=high] [--status=open] [--category=…]
cipi-cli secscan issue <app> <code> ack|fixed|false-positive|reopen [--note='…']
cipi-cli secscan report <app> [id]          The last report, or one by id — JSON with --json
cipi-cli secscan page <app> <id> --format=html --out=report.html
cipi-cli secscan tools [install|update]     The engines: Trivy, Gitleaks, Nuclei, WPScan, Nikto, Semgrep, ZAP
cipi-cli secscan wpscan-token               Asked for, or --token-stdin: never an argument
cipi-cli encryption                         Encryption at rest: its state, and nothing else
```

`shield apply` tests nginx before it is reloaded: rules it refuses change nothing. A WAF goes to `detect` first — `shield events <app> --action=would-block` shows what it would have stopped — and to `block` once that is clean. The scanner probes only the server's own apps, through 127.0.0.1; an issue keeps its code (`SHOP-12`) from scan to scan. The `pentest` profile, which submits forms, runs only with `--profile=pentest --pentest-confirmed`. Removing the WAF engine and everything about a disk's key (`cipi encryption enable|unlock|passphrase`) are the server's shell.

## Cipi 6: a balancer, and a deploy without a gap

[Balancers](https://cipi.sh/docs/balancer), and a deploy on every server behind one.

```bash
cipi-cli balancer create <name> <backend>... --domain=<domain> [--method=least-conn] [--health=/up] [--aliases=a,b]
cipi-cli balancer create <name> <backend>... --tcp --port=3307 [--health-tcp] [--allow=10.0.0.0/8] [--proxy-protocol]
cipi-cli balancer show <name>               Backends and their state, method, health check, canary
cipi-cli balancer ssl <name>                A certificate for its name
cipi-cli balancer apply <name> <config.json>   Any of: backends, method, health, canary, routes, options…
cipi-cli balancer drain|undrain <name> <backend>
cipi-cli balancer maintenance <name> on|off
cipi-cli balancer stats <name>
cipi-cli balancer deploy <name> <app>       A deploy on every backend, one at a time
cipi-cli balancer deploy <name> <app> --server 10.0.0.11=web1 --server 10.0.0.12=web2 [--only=web1] [--dry-run]
```

A balancer lives on one server; each backend is a Cipi server with a profile of its own here. `balancer deploy` takes a backend out, deploys on it through its own panel, puts it back and waits until it passes its check before it touches the next: the name never stops answering. Which profile is which backend is found — a profile named as the backend's label, or whose address is the backend's — or said with `--server <backend>=<profile>`; a backend nobody answers for stops the command before anything is done. A deploy that fails stops the round and puts that backend back on the release it had (`--keep-drained` leaves it out): the backends before it run the new release, the ones after it the old. A backend found drained is deployed on and left as it was; the last one serving is deployed on without being taken out.

## Cipi 6: mail and storage for the apps

[Cipi Mailer](https://cipi.sh/docs/mailer) and [Cipi Storage](https://cipi.sh/docs/storage).

```bash
cipi-cli mailer install <hostname> [--port=587] [--implicit=465|off]
cipi-cli mailer check [domain]              Can this server deliver? Is each domain's DNS right?
cipi-cli mailer port <port> [--implicit=…]  The port clients sign in on — another where a provider blocks 587
cipi-cli mailer access <address>... | access-open
cipi-cli mailer domain add <domain> [--limit=5000]    Its DKIM key, the records to publish, its first user
cipi-cli mailer domain show|limit|rotate|remove <domain>
cipi-cli mailer user add|password|remove <user@domain>
cipi-cli mailer relay set <host> --user=<user> [--port=587] [--password-stdin] | relay off
cipi-cli mailer test <from@domain> <to>
cipi-cli mailer queue [flush|delete <id>|clear]
cipi-cli mailer log [--hours=24] [--domain=…] [--lines=100]

cipi-cli storage install                    Garage, one node: S3 on 127.0.0.1:3900
cipi-cli storage bucket create <name> [--quota=20G] [--max-objects=…]
cipi-cli storage bucket show|quota|delete <bucket>
cipi-cli storage link <bucket> <app> [--scope=read|write|read-write] [--no-env]
cipi-cli storage unlink <bucket> <app>
cipi-cli storage key create|show|delete <name>
cipi-cli storage allow <bucket> <key> [--scope=read|write|read-write|full] | deny <bucket> <key>
cipi-cli storage lifecycle <bucket> [--expire-days=30] [--prefix=tmp/] [--abort-days=7] | lifecycle-off <bucket>
cipi-cli storage cors <bucket> <origin>... | cors-off <bucket>
cipi-cli storage public <bucket> --domain=<domain> | private <bucket>
cipi-cli storage endpoint <domain> | endpoint-off
```

A password or a key's secret is printed by the command that made it, once — `mailer domain add`, `mailer user add|password`, `storage key create` — with the lines for a Laravel app's `.env`. A relay's password is asked for, or read with `--password-stdin`: it is never an argument. Delivery to the recipients is always their port 25: the port chosen here is the one clients sign in on; where the server's own provider blocks 25, `mailer check` says so and `mailer relay set` sends through a provider's SMTP. `storage link` gives each app a key of its own on the same bucket: a multi-tenant project shares its storage, not its credentials. Garage has no IAM policies, no versions of an object and no object lock — add the buckets to a backup profile (`cipi backup profile add … --scope=storage --buckets=…` on the server). Removing either service, and a bucket to or from a file, are the server's shell.

## Cipi 6: what an app answers, what it is doing, its data

[The Optimizer](https://cipi.sh/docs/optimizer), [traffic](https://cipi.sh/docs/traffic), [analytics](https://cipi.sh/docs/analytics), [point-in-time recovery](https://cipi.sh/docs/point-in-time-recovery), [slow queries](https://cipi.sh/docs/slow-queries), [WordPress](https://cipi.sh/docs/wordpress-updates), [Docker services](https://cipi.sh/docs/docker-services), [the SSH port](https://cipi.sh/docs/ssh-port), [the real address](https://cipi.sh/docs/real-ip), [swap](https://cipi.sh/docs/swap) and [log forwarding](https://cipi.sh/docs/log-forwarding).

```bash
cipi-cli optimizer init <app>               A starter optimizer.json in the app's home
cipi-cli optimizer preview <app> <path> [--rules=rules.json]   A page before and after, nothing applied
cipi-cli optimizer apply <app> [rules.json] With a file: written and applied. Without: the one in the app's home
cipi-cli optimizer on|off <app> · versions <app> · rollback <app> [version]
cipi-cli optimizer tm <app> <lang> · tm-set <app> <lang> <entries.json> · missing <app> [--lang=it]
cipi-cli optimizer images <app> [--formats=webp,avif] [--quality=80]

cipi-cli traffic [--range=24h] · traffic show <app> [--range=1h] [--top=20] · traffic timing [on|off]
cipi-cli analytics on <app> [--retention=12] [--anonymize] · analytics show <app> [--range=30d | --from= --to=]
cipi-cli analytics off <app> [--purge] · analytics purge <app> [--before=2026-01-01] · analytics geo [update]

cipi-cli db pitr [on --days=7 | off | base [database]]
cipi-cli db pitr points <database>          How far back it can go
cipi-cli db pitr recover <database> --ago=15m | --to='2026-12-18 14:30:00' [--as=<new name>]
cipi-cli db slowlog [on --seconds=0.5 | off | clear] · db slowlog digest [--app=shop] [--range=24h]

cipi-cli wp · wp status <app> · wp update <app> [--what=plugins] [--only=a,b] · wp rollback <app> [snapshot] · wp login <app>
cipi-cli docker add <name> --preset=mailpit|gotenberg|rabbitmq|mongodb [--app=<app>] [--env NAME=value] · docker show|env|logs|remove <name>
cipi-cli docker add <name> --image=vendor/name:tag --port=8080 [--volume=/data] [--command='…']
cipi-cli docker stage <name> compose.yml|- [--env NAME=value] · docker add <name> --staged · docker add <name> --git=<repository> [--branch=] [--path=] · docker key <name>
printf '%s' "$TOKEN" | cipi-cli docker login <registry> --username=<user> --password-stdin · docker logout <registry>
cipi-cli swap [resize 2G | on | off | swappiness 10]
cipi-cli ssh-port move <port> · ssh-port confirm · ssh-port revert
cipi-cli real-ip [cdn bunny | proxy <address>... | tunnel | url <https://…> | proxy-protocol <address>...]
cipi-cli cache params <app> [param...] · cache warm <app> on|off [--max=50] · cache warm-now <app>
cipi-cli log-forward [test]
```

A recovery never writes over the database that is there: it makes a new one, with a user of its own, and the command prints its name and password. `ssh-port move` opens the new port beside the old one; without `ssh-port confirm` the server goes back by itself. A Docker service — a preset, an image, or a Compose project whose file the server reads and checks before anything runs — is published on 127.0.0.1 only. Each of these checks its values before a request is made, with the patterns the API itself uses, and `--json` prints the API's answer as it is.

## Global flags

| Flag | Effect |
| --- | --- |
| `--json` | Machine-readable output for scripts and CI |
| `--no-color` | Plain output |
| `--help` | Help for any command |

```bash
$ cipi-cli apps list --json | jq '.[].name'
```

## Token abilities by command

| Commands | Abilities |
| --- | --- |
| `apps list/show`, `domains`, `apps logs` | `apps-view` |
| `apps create/edit/delete/suspend` | `apps-create`, `apps-edit`, `apps-delete`, `apps-suspend` |
| `apps env/auth/artisan/run`, `deploy config` | `apps-env`, `apps-auth`, `apps-artisan`, `apps-run`, `apps-deploy-config` |
| `deploy`, `deploy audit` | `deploy-manage` |
| `apps sbom` | `apps-view` |
| `audit-log` | `audit-view` |
| `aws` | `aws-view` (`aws`, `status`, `policy`, `doctor`), `aws-manage` |
| `yml` | `yml-view`, `yml-manage` |
| `ssl`, `www`, `aliases`, `redirect`, `proxies` | `ssl-manage`, `www-manage`, `aliases-*`, `redirects-*`, `proxies-*` |
| `nginx`, `cache` | `nginx-view`, `nginx-manage` |
| `octane` | `php-view`, `php-manage` |
| `valkey`, `cache object` | `services-view`, `services-manage` |
| `db` | `dbs-view`, `dbs-create`, `dbs-manage` (anonymize: `apps-view` + `apps-env`) |
| `backup` | `backups-view` (status, runs), `backups-manage` |
| `php`, `services`, `ssh-keys`, `smtp`, `health`, `ip-whitelist` | matching `*-view` / `*-manage` |
| `zt join/leave/lock/unlock/ssh` | `zt-manage` (`zt` alone: `zt-view`) |
| `status`, `disk`, insights | `status-view`, `disk-view`, `*-view` |
| `shield`, `waf` | `shield-view`, `shield-manage` |
| `secscan` | `secscan-view`, `secscan-manage` |
| `balancer` | `balancer-view`, `balancer-manage` — and `deploy-manage` on each backend's server for `balancer deploy` |
| `optimizer` | `optimizer-view`, `optimizer-manage` |
| `traffic`, `analytics` | `metrics-view`, `metrics-manage`; `analytics-view`, `analytics-manage` |
| `db pitr`, `db slowlog` | `dbs-view`, `dbs-manage` |
| `wp`, `docker`, `mailer`, `storage` | `wordpress-*`, `docker-*`, `mailer-*`, `storage-*` |
| `real-ip`, `ssh-port` | `firewall-*`, `ssh-*` |
| `encryption`, `swap`, `log-forward` | `status-view` to read; `services-manage` to change swap or send the test line |

Simplest: `sudo cipi api token create --name=laptop --full-access`. Keep server and API current with `sudo cipi self-update` so every command is available.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
