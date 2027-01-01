# REST API

> Install the optional Cipi REST API, create Sanctum tokens with abilities and an IP allowlist, and call every endpoint for apps, deploys and databases.

URL: https://cipi.sh/docs/api · Last updated: 2026-12-31 · Section: API & integrations

`sudo cipi api <domain>` adds an **optional REST API and MCP server** to a Cipi server. It's what the [web panel](https://cipi.sh/docs/gui), [cipi-cli](https://cipi.sh/docs/cli-client), the [PHP SDK](https://cipi.sh/docs/php-sdk), [WHMCS](https://cipi.sh/docs/whmcs) and your AI assistant talk to. It's a separate Laravel app ([`cipi/api`](https://github.com/cipi-sh/api), MIT) that runs as `www-data` and calls an **allowlist of `cipi` commands** through sudo: credentials never leave Cipi, and destructive host operations stay on the CLI.

Install the API and create a token:

```console
$ sudo cipi api api.example.com
✓ DNS   ✓ API installed   ✓ Certificate
$ sudo cipi api token create --name=ci --abilities=apps-view,deploy-manage
Token: 4|kH2s…redacted  (shown once)
$ curl -s -H "Authorization: Bearer $TOKEN" https://api.example.com/api/apps
[{"name":"shop","domain":"shop.example.com","php":"8.6","type":"laravel"}, …]
```

| It exposes | Where |
| --- | --- |
| REST API for apps, deploys, domains, SSL, databases, backups, Node, search, `cipi.yml`, server status | `/api/*` |
| MCP server for AI assistants | `/mcp` (Streamable HTTP) |
| Interactive reference (Swagger UI, OpenAPI) | `/docs` |

- **Client** — panel, cipi-cli, SDK, CI, MCP
- **HTTPS + Sanctum token** — abilities, IP allowlist
- **cipi/api** — sync reads, async jobs (SQLite queue)
- **sudo allowlist** — /etc/sudoers.d/cipi-api
- **cipi CLI** — the same code path as SSH

This is **server-level** automation. The per-app [Cipi Agent](https://cipi.sh/docs/agent) (`cipi/agent`) is a different package.

## A domain of its own

The API has its own vhost and certificate, so it needs a hostname **only it uses**. Point an `A`/`AAAA` record at the server first: the command checks DNS and stops with the record to create (`--skip-dns-check` behind a NAT or proxy it can't see through; the Cloudflare proxy counts as pointing here).

| What | Example | Set up with |
| --- | --- | --- |
| Your app | `example.com`, `www.example.com` | `sudo cipi app create`, `sudo cipi alias add` |
| API + MCP | `api.example.com` | `sudo cipi api api.example.com` |
| Web panel | `panel.example.com` | `sudo cipi gui panel.example.com` |

All three can share a server and a registered domain; each hostname belongs to one of them. Cipi refuses any overlap, in both directions (`sudo cipi app create`, `alias add`, `app clone`, `sync import` and `cipi.yml` aliases won't take the API's or the panel's hostname). `sudo cipi api status` warns if an old install shares a hostname with an app: fix it with [`sudo cipi api move`](https://cipi.sh/docs/api#cipi-api-move).

## Commands

```bash
$ sudo cipi api api.example.com     # DNS check, install, certificate, first token
$ sudo cipi api ssl                 # (re)issue the certificate
$ sudo cipi api status              # versions, queue worker, pending jobs, FPM pool
$ sudo cipi api token list
$ sudo cipi api token create --name=panel --full-access
$ sudo cipi api token create --name=ci --abilities=apps-view,deploy-manage --expires=2027-06-30
$ sudo cipi api token revoke <id>
$ sudo cipi api update              # soft update (also nightly at 04:30)
$ sudo cipi api upgrade             # full rebuild, rollback kept at /opt/cipi/api.old
$ sudo cipi api fix-permissions     # storage/database ownership back to www-data
$ sudo cipi api access-commands     # may the panel give access to the server? on|off
```

Install flags: `--allow-ips=203.0.113.7,10.0.0.0/8` (who may call the API, [below](https://cipi.sh/docs/api#cipi-api-ip-whitelist)), `--no-ssl`, `--no-token`, `--skip-dns-check`, and `--cert=… --key=… [--chain=…]` for a certificate you already have (no DNS check: an internal name is fine — [the panels](https://cipi.sh/docs/ssl#custom-panels)).

## Change domain: `sudo cipi api move`

```bash
$ sudo cipi api move api.newdomain.com      # move and issue the certificate
$ sudo cipi api move api.newdomain.com --no-ssl  # certificate later with sudo cipi api ssl
```

On the [Cloudflare tunnel](https://cipi.sh/docs/zero-trust#panel-api), take the API off it first: `sudo cipi zt hostname remove --api`. Tokens, job history and the IP allowlist stay. The vhost is rewritten (and restored if `nginx -t` fails), `/etc/cipi/api.json` and `APP_URL` updated, `cipi-queue` restarted, the old certificate deleted (never one still used by an app) and a new one issued. Then update the URL in every client: panel Connections, cipi-cli profile, SDK config, MCP clients. Running `sudo cipi api <other-domain>` on a configured server points you here instead of silently moving.

## Remove: `sudo cipi api remove`

```bash
$ sudo cipi api remove      # alias: uninstall; --force skips the prompt
```

Removes the `cipi-queue` worker, vhost, FPM pool, crons, certificate, `/opt/cipi/api` (and backups), `api.json`, the IP allowlist and logs. **All tokens die with it.** Apps, databases and the panel are untouched; the sudoers allowlist stays because it's part of every Cipi install.

## Tokens and abilities

Authentication is **Sanctum** Bearer tokens. Each token gets a list of abilities, or `--full-access` (the wildcard `*`, which also covers abilities added in future releases, but not [the one given by name](https://cipi.sh/docs/api#by-name)). Give a CI job only what it needs: `deploy-manage` alone deploys.

| Area | Abilities |
| --- | --- |
| Apps | `apps-view`, `apps-create`, `apps-edit`, `apps-delete`, `apps-suspend`, `apps-basicauth` |
| App tooling | `apps-env`, `apps-auth` (Composer `auth.json`), `apps-artisan`, `apps-run`, `apps-deploy-config` |
| Deploy | `deploy-manage` (deploy, rollback, unlock, audit, status) |
| `cipi.yml` | `yml-view`, `yml-manage` |
| Domains and SSL | `aliases-view`, `aliases-create`, `aliases-delete`, `www-manage`, `ssl-manage` |
| Routing | `redirects-view`, `redirects-manage`, `proxies-view`, `proxies-manage`, `nginx-view`, `nginx-manage` (an app's directives and its [page cache](https://cipi.sh/docs/page-cache)) |
| Node | `node-view`, `node-manage` (SSR restart), `node-runtimes-manage` |
| Databases | `dbs-view`, `dbs-create`, `dbs-manage`, `dbs-download` ([by name](https://cipi.sh/docs/api#by-name): the dump of a backup, downloaded) |
| Backups | `backups-view` (never secret keys; the public key of an SFTP destination), `backups-manage` (profiles, runs, SFTP destinations) |
| Server | `status-view`, `php-view`, `php-manage`, `ssh-view`, `ssh-manage`, `services-view`, `services-manage`, `smtp-view`, `smtp-manage`, `health-view`, `health-manage`, `ip-whitelist-view`, `ip-whitelist-manage` |
| Firewall | `firewall-view` (UFW rules, Fail2ban threshold and bans, CrowdSec state and decisions), `firewall-manage` (open ports, block addresses, lift bans, threshold, CrowdSec on/off and allowlist) |
| Optional packages | `packages-view` (the catalog and its state), `packages-manage` (install and remove an entry of the closed catalog) |
| Read-only insights | `search-view`, `search-manage`, `monitor-view`, `zt-view`, `disk-view` |
| Zero Trust: the mesh network | `zt-manage` (join and leave a Tailscale or NetBird network, close and reopen SSH and 80/443, Tailscale SSH) — as strong as `ssh-manage` |
| Moving apps | `sync-manage` ([send apps to another server](https://cipi.sh/docs/api#endpoints-sync), trust another server's key) — as strong as `ssh-manage` |
| Updates of Cipi | `updates-view`, `updates-manage` ([the signature check and the delay](https://cipi.sh/docs/api#endpoints-self-update) of self-update; never an update itself) |
| Metrics | `metrics-view` (series, uptime, events, settings), `metrics-manage` (retention, probe, collector, heartbeat) |
| Notifications | `notifications-view` (channels without secrets, triggers), `notifications-manage` (add, change, test, toggle, remove channels; triggers) — `smtp-view` / `smtp-manage` are accepted too |
| Audit trail | `audit-view` (the [audit trail](https://cipi.sh/docs/api#audit-trail) of the API and its verification) |
| AWS | `aws-view` (the server's AWS, the IAM policies, the RDS and ElastiCache instances, an app's SES identity, bucket, database, cache and queues, its checks), `aws-manage` (set up, mail, storage, database, cache and queues on and off, copy files, rotate the key — never delete) |
| Lambda | `serverless-view` (Lambda on the server, an app on Lambda, its checks, its logs, its `serverless.yml`), `serverless-manage` (set up, on and settings, off, deploy, environment, cutover, failback — never artisan on Lambda, never uninstall) |
| Shield and the WAF | `shield-view` (an app's rules, the WAF's events and state), `shield-manage` (rules, the WAF on an app, its engine — never its removal) |
| Security Scanner | `secscan-view` (state, issues, reports, the app's errors), `secscan-manage` (on, off, settings, a scan, marking an issue, the engines) |
| Balancers | `balancer-view`, `balancer-manage` (create, change, drain, certificate, delete) |
| Optimizer | `optimizer-view` (rules, versions, previews, translations), `optimizer-manage` (apply, on and off, rollback, translations, images, the engine) |
| Analytics | `analytics-view`, `analytics-manage` (on, off, settings, purge, the country list) — [traffic](https://cipi.sh/docs/traffic) is under `metrics-view` / `metrics-manage` |
| WordPress | `wordpress-view` (versions and updates), `wordpress-manage` (update, rollback, a login link) |
| Docker services | `docker-view`, `docker-manage` (adding a preset, an image or a project; a registry's sign-in; the values of a service's variables) |
| Mailer | `mailer-view` (state, checks, domains, users, queue, log), `mailer-manage` (install, port, domains, users and their passwords, relay, test, queue) |
| Storage | `storage-view`, `storage-manage` (buckets, keys, links to apps, lifecycle, CORS, public, the endpoint) |
| MCP | `mcp-access` (covers every MCP tool) |

`php artisan cipi:token-abilities` (or the `sudo cipi api token create` checklist) shows the canonical list.

A token created with `--full-access` gets the abilities of a new release by itself. A token made **from a list** has exactly that list: after an update that adds areas — Shield, the Security Scanner, balancers, the Optimizer, analytics, WordPress, Docker services, the Mailer and Storage came with Cipi 6 — create a new token with the ones it needs.

### Given by name

`dbs-download` is the one ability `--full-access` does not cover (Cipi 6.0.5+). It takes a copy of a whole database off the server, so no token has it unless you name it — not the tokens you made before, not a new one with full access:

```bash
$ sudo cipi api token create --name=panel --full-access --abilities=dbs-download
```

In the checklist it starts unticked. Revoke the token and the links it made stop working at once.

Some routes have no ability of their own and sit under an area's: `dbs-*` for [point-in-time recovery and the slow query log](https://cipi.sh/docs/api#endpoints-pitr), `firewall-*` for [the visitor's real address](https://cipi.sh/docs/api#endpoints-server6), `ssh-*` for [the SSH port](https://cipi.sh/docs/api#endpoints-server6), `status-view` for the state of [encryption, swap and log forwarding](https://cipi.sh/docs/api#endpoints-server6), `services-manage` for changing swap, `nginx-*` for the [page cache](https://cipi.sh/docs/api#endpoints-cache), `php-*` for the [PHP of an Octane app](https://cipi.sh/docs/api#endpoints-octane), `services-*` for [Valkey per app](https://cipi.sh/docs/api#endpoints-valkey) and the [WordPress object cache](https://cipi.sh/docs/api#endpoints-object-cache), `notifications-*` for the [time zone and server name](https://cipi.sh/docs/api#endpoints-notification-settings) of notifications. A token made for one of those areas can use them.

## REST endpoints

Every call needs `Authorization: Bearer <token>`. **Reads are synchronous. Writes are async jobs**: they answer `202` with a `job_id`; poll `GET /api/jobs/{id}` (with the ability the job was created under) for status, output and a structured `result` (credentials, backup path, webhook token). A `running` job already carries `output` — what its command has printed so far, refreshed about once a second — so a deploy or an install can be followed while it runs; `result` comes with the finished job. **A job has a time limit**: two hours for a deploy and for a [transfer](https://cipi.sh/docs/api#endpoints-sync) (a front-end build alone may take [30 minutes](https://cipi.sh/docs/deploying#time-limits), up to an hour where the app asks for it), ten minutes for any other; one that runs out of it ends as `failed` with `exit_code` 124, the output it had, and a line that says so. The [firewall](https://cipi.sh/docs/api#endpoints-firewall) is the exception: its changes take a second and answer at once.

The API and the server's Cipi are updated separately (`sudo cipi api update`, `sudo cipi self-update`). A route whose command the server's Cipi doesn't have yet answers `503` and says so: update the server.

A server whose API is [behind Cloudflare Access](https://cipi.sh/docs/zero-trust#service-tokens) (`sudo cipi zt access enable --api --allow=none`) also needs the headers of a service token: `CF-Access-Client-Id` and `CF-Access-Client-Secret` (`sudo cipi zt service-token create <name> --for=api`).

### Apps

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/apps`, `/api/apps/{name}` | `apps-view` |
| `POST` | `/api/apps` | `apps-create` |
| `POST` | `/api/apps/{name}/clone` ([a copy of the app](https://cipi.sh/docs/manage-apps#clone): `domain`, optional `name`, `branch`, `env`, `with_db`; job `app-clone`) | `apps-create` |
| `GET` | `/api/marketplace`, `/api/marketplace/{id}` ([the ready-made applications](https://cipi.sh/docs/marketplace), with what each needs on the server) | `apps-view` |
| `POST` | `/api/marketplace/{id}/install` (job `marketplace-install`) | `apps-create` |
| `POST` | `/api/apps/{name}/marketplace/password`, `/marketplace/update` (jobs) | `apps-edit` |
| `PUT` | `/api/apps/{name}` | `apps-edit` |
| `DELETE` | `/api/apps/{name}` | `apps-delete` |
| `POST` | `/api/apps/{name}/suspend`, `/unsuspend` | `apps-suspend` |
| `POST` | `/api/apps/{name}/fix-permissions`, `/webhook/recreate` | `apps-edit` |
| `GET`, `POST` | `/api/apps/{name}/basicauth`, `/enable`, `/disable` | `apps-basicauth` |
| `GET`, `PUT` | `/api/apps/{name}/env` | `apps-env` |
| `GET` `POST` `PUT` `DELETE` | `/api/apps/{name}/auth` | `apps-auth` |
| `POST` | `/api/apps/{name}/artisan` | `apps-artisan` |
| `GET`, `POST` | `/api/run-commands`, `/api/apps/{name}/run` | `apps-run` |
| `GET`, `PUT` | `/api/apps/{name}/deploy-config` | `apps-deploy-config` |
| `GET`, `PUT` | `/api/apps/{name}/limits` | `apps-view` / `apps-edit` |
| `GET`, `PUT` | `/api/apps/{name}/jit` ([the OPcache JIT of one app](https://cipi.sh/docs/php-jit): `enabled`, optional `buffer`) | `apps-view` / `apps-edit` |
| `GET`, `POST` | `/api/apps/{name}/disable-functions` ([PHP functions disabled for one app](https://cipi.sh/docs/php#disable-functions): `functions`, a list to add; nothing takes one off) | `apps-view` / `apps-edit` |
| `GET`, `PUT`, `DELETE` | `/api/apps/{name}/health`, `POST …/health/check` | `health-view` / `health-manage` |
| `GET` | `/api/apps/{name}/logs?type=&page=&per_page=` | `apps-view` |
| `GET` | `/api/apps/{name}/status` ([how the app is doing inside](https://cipi.sh/docs/health-checks#app-status): scheduler, processes, databases, Valkey, checks) | `apps-view` or `health-view` |

`POST /api/apps` takes `domain`, `repository`, `branch`, `php`, `env`, `engine` (`mariadb`/`pgsql`), `octane`, `node_build`, `custom` + `docroot` (repository optional for SFTP-only sites), or Node fields (`node`: `spa|static|ssr`, `framework`, `node_version`, `build`, `start`, `output`, `health_path`). `framework` set to `wordpress`, `symfony`, `laravel-rust` or `laravel-go` creates [a WordPress](https://cipi.sh/docs/wordpress-apps), [a Symfony](https://cipi.sh/docs/symfony-apps), [a Laravel Rust](https://cipi.sh/docs/laravel-rust) or [a Laravel Go](https://cipi.sh/docs/laravel-go) app (a Laravel Go app takes what a Laravel Rust one takes, and `go_main` for [its main package](https://cipi.sh/docs/laravel-go#main)): `repository` is required, as for a Laravel app, with `docroot: "web"` for Bedrock or `docroot: "public"` for Radicle, `db` (a name) or `no_db` for the database (each of the three has one named like the app otherwise), `worker` (`true`, or Messenger transports such as `"high,async"`) and `scheduler: true` for Symfony's [workers](https://cipi.sh/docs/symfony-apps#workers), and for Laravel Rust `queue` / `scheduler` (`false` turns one off) and `ssr: true` for [Inertia SSR](https://cipi.sh/docs/laravel-rust#ssr). The same rules as [`sudo cipi app create`](https://cipi.sh/docs/create-app) apply. `POST` and `PUT` also take `shared_dirs` — the [folders kept between releases](https://cipi.sh/docs/shared-directories) beyond what the type shares, a list or a string with commas, `[]` on `PUT` for only those — and `switch` (`bluegreen` or `recreate`) for an app with [a server of its own](https://cipi.sh/docs/node-apps#recreate). `PUT` forwards only fields that changed; a `domain` already used elsewhere answers `409`. App objects return `type` (`laravel`, `custom`, `node`), `framework` (`wordpress`, `symfony`, `laravel-rust`, `laravel-go`, or `null`), `env`, `suspended`, `basic_auth`, `octane`, `redirects`, `proxies`, `databases`, `shared_dirs` and `switch`.

**A database that is not on this server** (Cipi 6.3.0 and `cipi/api` 1.67). `POST /api/apps` takes `sqlite: true`, or `db_host` with `db_password` and, when the defaults of [`sudo cipi app create`](https://cipi.sh/docs/create-app#database-elsewhere) are not yours, `db_port`, `db_name`, `db_user` and `engine`: for the types that take the flags. `db_ssl: true` asks for TLS, for a Laravel app on MySQL or MariaDB. The job connects before it makes the app; `db_check: false` skips that. App objects return `db_at`: `sqlite`, `external`, or `null` for a database of this server. Ask `GET /api/dbs/engines` first: `apps_elsewhere: true` says that the server takes these fields. With a Cipi before 6.3.0 they answer `503`; an API before 1.67 ignores them. MCP: the same fields in `AppCreate`.

> [!IMPORTANT]
> The password goes to Cipi on standard input. While the job waits it is in the queue encrypted, and it is in no answer of the API, command line or log.

**The marketplace** (Cipi 6.3.0 and `cipi/api` 1.67). `POST /api/marketplace/{id}/install` needs a `domain`, and `imap_host` for Roundcube: `asks`, in the list, names what each takes. Optional: `user`, `admin_email` or `admin_user`, `php`, `engine`, `sqlite`, `db_host` and the other `db_*` fields, `smtp_host`, `ssl`. It installs what the application needs without asking: show `needs`, with `installed`, first. The job's result has `marketplace`: `name`, `address`, and by the application's `login` a `username` and a `password`, a `password` alone, an `api_key`, or nothing. The API takes no password for the administrator: Cipi makes it. App objects return `marketplace`: `id` and `login`, or `null`. With a Cipi before 6.3.0 these answer `503`. MCP: `MarketplaceList` and `MarketplaceInstall`.

`POST /api/apps/{name}/clone` copies a Laravel app, or a custom app with its files and one database of its own for each of the source's; the `app-clone` result lists them (`databases`: `name`, `user`, and `password_of` when its user signs in with the source's password) and what in the copy still names the source's database (`warnings`). Node, Laravel Rust, Laravel Go, WordPress and Symfony apps answer `422`: their copy is a [preview](https://cipi.sh/docs/api#previews). Deploy history and `/api/deploys/last` carry the `commit` of each release that went live and its `subject`.

`PUT /api/apps/{name}/env` takes `set` (keys and values), `unset` (keys) and `order`: every key of the file after `set`/`unset`, each once, in the order they should be in (comments above a key move with it; an `order` alone is enough). It answers `vars` in file order. `GET /api/apps/{name}/basicauth` returns `enabled`, `users` and `agent` (`mode`, `public_prefix`).

### Deploy and cipi.yml

| Method | Path | Ability |
| --- | --- | --- |
| `POST` | `/api/apps/{name}/deploy`, `/deploy/rollback` (optional `verbose`: 0–3, [Deployer's verbosity](https://cipi.sh/docs/deploying#verbose)), `/deploy/unlock` | `deploy-manage` |
| `GET` | `/api/apps/{name}/deploy-key` — [the app's deploy key](https://cipi.sh/docs/git#deploy-key), its fingerprint, the repository and whether the provider has it | `apps-view` or `deploy-manage` |
| `POST` | `/api/apps/{name}/deploy-key/regenerate` (`manual?`) — answers at once, not a job; `422` with `forge_refused` and a `hint` when the provider refuses the token: send `"manual": true` to make the key all the same | `deploy-manage` |
| `GET` | `/api/apps/{name}/deploy/status?tail=N` | `deploy-manage` |
| `GET` | `/api/apps/{name}/deploy/audit?days=90` | `deploy-manage` |
| `GET` | `/api/apps/{name}/deploy/history?limit=N`, `/api/deploys/last` | `apps-view` or `deploy-manage` |
| `GET` | `/api/apps/{name}/yml` | `yml-view` |
| `POST` | `/api/apps/{name}/yml/apply` (job) | `yml-manage` |
| `POST` | `/api/apps/{name}/yml/auto/enable`, `/disable` | `yml-manage` |

`deploy/status` is safe to poll: running, queued, interrupted or idle, with trigger, branch, phase, elapsed time and optional log tail. It also returns `paused_commit`: the commit whose automatic deploy failed, which the webhook does not deploy again ([paused commit](https://cipi.sh/docs/deploying#paused)); `deploy/unlock` resumes it, and its job result says `resumed` and `resumed_commit`. `deploy/audit` returns the [hash-chained ledger](https://cipi.sh/docs/deploy-audit).

`GET /api/apps/{name}/yml` is `sudo cipi yml plan <app> --json`: the `file` of the live release, `env`, `auto`, `valid` and errors, `in_sync`, `warnings`, `changes` (kind, token, summary), `blockers` and `notes`. See [cipi.yml](https://cipi.sh/docs/yml).

### SBOM

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/apps/{name}/sbom?format=summary\|cyclonedx\|spdx&dev=1&release=<name>&download=1` | `apps-view` |

[What an app's release is made of](https://cipi.sh/docs/sbom). `format=summary` (the default) answers `{data}`: release, commit, counts per ecosystem and one line per component (ecosystem, name, version, purl, licences, dev). `cyclonedx` and `spdx` answer the document itself, CycloneDX 1.6 (`application/vnd.cyclonedx+json`) or SPDX 2.3 (`application/spdx+json`), as an attachment with `download=1`. `dev=1` adds development packages; `release` reads a release kept on the server instead of the live one. An app that was never deployed, or a release that isn't there, answers `409`.

```bash
$ curl -sH "Authorization: Bearer $TOKEN" \
    "https://api.example.com/api/apps/shop/sbom?format=cyclonedx" -o shop.cdx.json
```

### Domains, SSL and routing

| Method | Path | Ability |
| --- | --- | --- |
| `GET`, `POST`, `DELETE` | `/api/apps/{name}/aliases[/{alias}]` | `aliases-*` |
| `GET`, `POST` | `/api/apps/{name}/www`, `/add`, `/force-to-root`, `/force-from-root`, `/clear` | `www-manage` |
| `POST` | `/api/apps/{name}/ssl` (`dns`, `account`, `wildcard`, `http`, `replace_custom`), `/ssl/force` | `ssl-manage` |
| `GET`, `PUT`, `DELETE` | `/api/apps/{name}/ssl/custom` ([a certificate of your own](https://cipi.sh/docs/api#endpoints-ssl-custom)) | `ssl-manage` |
| `GET`, `PUT`, `DELETE` | `/api/ssl/dns[/{account}]` (Cloudflare accounts; token never returned) | `ssl-manage` |
| `GET`, `POST`, `DELETE` | `/api/ssl/trust[/{name}]` ([the CAs of your own the server trusts](https://cipi.sh/docs/ssl#trust); `certificate` in PEM) | `ssl-manage` |
| `GET`, `PUT`, `DELETE` | `/api/ssl/acme` ([the ACME CA new certificates come from](https://cipi.sh/docs/ssl#acme): `server`, `eab_kid`, `eab_hmac`; the HMAC key never returned) | `ssl-manage` |
| `GET` | `/api/apps/{name}/redirects` | `redirects-view` |
| `PUT`, `DELETE`, `POST` | `/api/apps/{name}/redirect`, `/redirect/enable`, `/disable`, `/redirects` | `redirects-manage` |
| `GET`, `POST`, `DELETE` | `/api/apps/{name}/proxies` | `proxies-view` / `proxies-manage` |
| `GET`, `PUT`, `DELETE` | `/api/apps/{name}/nginx` ([an app's own directives](https://cipi.sh/docs/api#endpoints-nginx)) | `nginx-view` / `nginx-manage` |
| `GET`, `POST` | `/api/nginx/wildcards`, `/nginx/wildcards/sync` ([names under another app's wildcard](https://cipi.sh/docs/api#endpoints-wildcards)) | `nginx-view` / `nginx-manage` |

Redirects and proxies use the CLI's own validation, regenerate the vhost and revert if `nginx -t` fails. The loopback guard on proxies is **never bypassed from the API**.

### A certificate of your own

[A certificate of your own](https://cipi.sh/docs/ssl#custom) for an app, served instead of the Let's Encrypt one. The three routes answer at once.

| Method | What it does |
| --- | --- |
| `GET` | `installed`, `active` (the app is served with it), `names`, `issuer`, `self_signed`, `not_after`, `expires_at`, `days_left`, `chain_length`, `fingerprint_sha256`. Never the certificate, never the key |
| `PUT` | `certificate` and `private_key` in PEM, `chain` when the authority's certificates are not after the certificate. Installs it, or the next one over it. `notes` lists what the server warned about and did anyway |
| `DELETE` | Back to the Let's Encrypt certificate, or to `http://` for an app that has none: `notes` says which. `404` for an app without one |

```bash
$ curl -X PUT https://api.example.com/api/apps/shop/ssl/custom \
    -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
    --data "$(jq -n --rawfile c fullchain.pem --rawfile k privkey.pem '{certificate: $c, private_key: $k}')"
```

| Status | Means |
| --- | --- |
| `422` | Not a PEM certificate or key, a key with a passphrase, a key that is not the certificate's, an expired certificate, one that is not valid for the app's domain. The message is the server's |
| `409` on `POST /api/apps/{name}/ssl` | The app is served with a certificate of its own: send `"replace_custom": true` to issue Let's Encrypt's over it |

The private key goes to Cipi on standard input in the request that carries it: it is never in a job, a log or an answer. Nothing renews such a certificate: `days_left` is what to watch.

### Databases and backups

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/dbs?engine=`, `/api/dbs/engines` | `dbs-view` |
| `POST` | `/api/dbs` (`name`, `engine`, `app`) | `dbs-create` |
| `POST` | `/api/dbs/{name}/backup`, `/restore`, `/password` | `dbs-manage` |
| `POST`, `DELETE` | `/api/dbs/{name}/link` | `dbs-manage` |
| `GET`, `POST`, `DELETE` | `/api/dbs/uploads/limits`, `/api/dbs/uploads`, `/uploads/{id}/chunks` | `dbs-manage` |
| `POST` | `/api/dbs/{name}/dumps/{job}/link` — a link to the dump a finished backup left ([below](https://cipi.sh/docs/api#dump-download)) | `dbs-manage` and `dbs-download` |
| `GET` | `/api/dbs/dumps/limits` — whether this token may ask for one, and the largest dump | `dbs-manage` |
| `POST` | `/api/dbs/engines/install` | `dbs-manage` |
| `GET` | `/api/dbs/engines/{engine}/uninstall` — [the plan](https://cipi.sh/docs/databases#uninstall): databases, apps and where each reads its database, whether a switch is possible | `dbs-manage` |
| `POST` | `/api/dbs/engines/{engine}/uninstall` (`action`: `switch` or `remove`, `force?`, `no_dump?`) — a job `db-uninstall`; `409` while an install or uninstall runs | `dbs-manage` |
| `GET` | `/api/backups`, `/api/backups/runs` | `backups-view` |
| `POST`, `PUT`, `DELETE` | `/api/backups/run`, `/verify`, `/destinations/test`, `/profiles[/{name}]`, `…/enable`, `…/disable` | `backups-manage` |
| `PUT` | `/api/backups/config` — set backups up on the server: the local folder and the nightly profile (no body) | `backups-manage` |
| `POST` | `/api/backups/destinations` — an S3 bucket `{type: "s3", name, bucket, key, secret, region?, endpoint?, profiles?}` or an SFTP server `{type: "sftp", name, host, user, port?, path?, profiles?}`, on a par | `backups-manage` |
| `PUT`, `DELETE` | `/api/backups/destinations/{name}` — change it (S3: `bucket`, `key`, `secret`, `region`, `endpoint` — `none` for AWS; SFTP: `host`, `port`, `user`, `path`, `new_key: true`; both: `profiles`), remove it | `backups-manage` |
| `GET` | `/api/backups/destinations/{name}/key` — an SFTP destination's public key | `backups-view` |
| `GET`, `POST` | `/api/backups/key` (the encryption key, once: logged and notified on the server), `/api/backups/key/rotate` | `backups-manage` |
| `POST` | `/api/backups/prune` (`profile?`, `dry_run?`) — the retention now, a job `backup-prune` | `backups-manage` |

Restore takes a server `file` or an `upload_id`: dumps (`.sql`, `.sql.gz`, up to 2 GB by default) are uploaded in chunks and deleted when the job ends. `dbs/engines` lists each engine with `status`, `port`, `default`, `server` and `label`, and `local: false` on a server [with no database server of its own](https://cipi.sh/docs/databases#uninstall), where `GET /api/dbs` is an empty list (a `503` before `cipi/api` 1.67). Where [`sudo cipi db switch mysql`](https://cipi.sh/docs/databases#mysql) ran, the engine is still `mariadb` and `server` is `mysql`. Backup profiles take `exclude_paths` ([paths left out](https://cipi.sh/docs/backups#exclude-paths)). **Setting backups up** ([on the server first](https://cipi.sh/docs/backups#setup)): `PUT /api/backups/config` sets up the local folder and the nightly profile and answers the backup status after it. **S3 buckets and SFTP servers are destinations on a par**: any `name` but `local` (`s3` included, for a bucket); `profiles` sends those profiles there too. **An SFTP destination** ([SFTP](https://cipi.sh/docs/backups#sftp)): Cipi makes the key on the server, and `POST` answers `201` with the destination and its `public_key` — the remote must accept it before `POST /api/backups/destinations/test` with `{"name": "box"}` passes. **An S3 bucket** is reached with its keys before it is saved: a wrong key is a `422` that changes nothing. **A secret key never rides a command line**: the API writes it to the CLI's standard input (`--secret-stdin`) in a synchronous call — never in a job, never stored, never answered; a key left out of a `PUT` stays as the server has it. `DELETE` refuses (`422`) a destination a profile still uses; the archives on it stay there. Downloading a run (`sudo cipi backup fetch`) is not in the API. Every change of where archives go is notified on the server (`backup_config`).

### Download a dump

From Cipi 6.0.5: back the database up, wait for the job, ask for a link, fetch it. The link needs no token, gives that one dump and lasts 5 minutes; a dump over 1 GB is refused, with the path to copy it from. The link and each download are in the [audit trail](https://cipi.sh/docs/api#audit-trail).

```bash
$ curl -X POST https://api.example.com/api/dbs/shop/backup -H "Authorization: Bearer $TOKEN"
{"job_id":"01a29fd5-c948-711a-995f-72088baf6ee7","status":"pending"}
$ curl -X POST https://api.example.com/api/dbs/shop/dumps/01a29fd5-c948-711a-995f-72088baf6ee7/link -H "Authorization: Bearer $TOKEN"
{"data":{"url":"https://api.example.com/api/dbs/shop/dumps/01a29fd5-…","filename":"mariadb_shop_20261222_101112.sql.gz","size":60010040,"expires_at":"…"}}
$ curl -fO -J "<url>"
```

```bash
$ curl -X POST https://api.example.com/api/backups/destinations \
    -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
    -d '{"type": "sftp", "name": "box", "host": "u123456.your-storagebox.de", "user": "u123456", "port": 23, "path": "cipi"}'
{"data": {"name": "box", "type": "sftp", "host": "u123456.your-storagebox.de", "port": 23, "user": "u123456", "path": "cipi", "public_key": "ssh-ed25519 AAAA… cipi-backup-box@web1"}}
```

```bash
$ curl -X POST https://api.example.com/api/backups/destinations \
    -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
    -d '{"type": "s3", "name": "offsite", "bucket": "acme-offsite", "key": "AKIA…", "secret": "…", "region": "auto", "endpoint": "https://<account-id>.r2.cloudflarestorage.com"}'
{"data": {"name": "offsite", "type": "s3", "bucket": "acme-offsite", "region": "auto", "endpoint": "https://<account-id>.r2.cloudflarestorage.com"}}
```

### Server

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/status` (same JSON as `sudo cipi status`) | `status-view` |
| `GET`, `POST` | `/api/php`, `/api/php/install` | `php-view` / `php-manage` |
| `GET`, `POST` | `/api/frankenphp`, `/api/frankenphp/upgrade` (the FrankenPHP build of each Octane app) | `php-view` / `php-manage` |
| `GET`, `PUT`, `POST` | `/api/apps/{name}/octane`, `/octane/php`, `/octane/restart` ([the PHP of an Octane app](https://cipi.sh/docs/api#endpoints-octane)) | `php-view` / `php-manage` |
| `GET`, `POST`, `DELETE` | `/api/ssh/keys[/{n}]` | `ssh-view` / `ssh-manage` |
| `GET`, `PUT`, `POST`, `DELETE` | `/api/ip-whitelist` (show; replace the list; add one; remove one), `POST /api/ip-whitelist/allow-all` ([IP allowlist](https://cipi.sh/docs/api#cipi-api-ip-whitelist)) | `ip-whitelist-view` / `ip-whitelist-manage` |
| `GET` | `/api/access-commands` ([what the panel may do to the server](https://cipi.sh/docs/api#access-commands): `supported`, `enabled`, `chosen`) | any that reads or changes one of those commands' sections |
| `GET`, `POST` | `/api/services`, `/services/{name}/restart` | `services-view` / `services-manage` |
| `GET`, `POST` | `/api/valkey`, `/valkey/isolate`, `/valkey/share`, `/valkey/{app}/restart`, `/valkey/flush-shared` ([Valkey per app](https://cipi.sh/docs/api#endpoints-valkey)) | `services-view` / `services-manage` |
| `GET`, `PUT`, `POST` | `/api/apps/{name}/cache/object`, `/cache/object/flush` ([WordPress object cache](https://cipi.sh/docs/api#endpoints-object-cache)) | `services-view` / `services-manage` |
| `GET`, `PUT`, `DELETE`, `POST` | `/api/smtp`, `/smtp/enable`, `/disable`, `/test` | `smtp-view` / `smtp-manage` |
| `GET` | `/api/notifications`, `/api/notifications/triggers` ([notifications](https://cipi.sh/docs/notifications#panel)) | `notifications-view` or `smtp-view` |
| `POST`, `PUT`, `DELETE` | `/api/notifications/channels[/{id}]` (with `events`: what the channel receives), `/channels/{id}/enable`, `/disable`, `/test`, `/api/notifications/triggers`, `/triggers/reset` | `notifications-manage` or `smtp-manage` |
| `GET`, `PUT` | `/api/notifications/settings` ([time zone and server name](https://cipi.sh/docs/api#endpoints-notification-settings)) | `notifications-view` / `notifications-manage`, or the `smtp-*` pair |
| `GET` | `/api/health` | `health-view` |
| `GET`, `POST`, `PUT`, `DELETE` | `/api/node`, `/node/install`, `/node/upgrade`, `/node/default`, `/node/{major}` | `node-view` / `node-runtimes-manage` |
| `GET`, `POST` | `/api/rust`, `/rust/install`, `/rust/update`, `/rust/prune` ([the Rust toolchain](https://cipi.sh/docs/api#endpoints-rust)) | `node-view` / `node-runtimes-manage` |
| `POST` | `/api/apps/{name}/rust/clean` (a Laravel Rust app's build cache) | `node-manage` |
| `GET`, `POST` | `/api/go`, `/go/install`, `/go/update` ([the server's Go](https://cipi.sh/docs/api#endpoints-go)) | `node-view` / `node-runtimes-manage` |
| `POST` | `/api/apps/{name}/go/clean` (a Laravel Go app's build caches) | `node-manage` |
| `GET`, `POST` | `/api/apps/{name}/node`, `/node/restart` (blue/green) | `node-view` / `node-manage` |
| `GET`, `POST` | `/api/search`, `/api/apps/{name}/search/enable`, `/disable` | `search-view` / `search-manage` |
| `GET` | `/api/disk`, `/api/disk/dbs` | `disk-view` |
| `GET` | `/api/packages` ([optional packages](https://cipi.sh/docs/api#endpoints-packages)) | `packages-view` |
| `POST`, `DELETE` | `/api/packages/{id}` (jobs `package-install`, `package-remove`) | `packages-manage` |
| `GET` | `/api/monitor`, `/api/zt` (with `details`, the whole [Zero Trust](https://cipi.sh/docs/zero-trust#panel) picture: the Cloudflare tunnel and the mesh network) | `monitor-view`, `zt-view` |
| `POST`, `DELETE`, `PUT` | `/api/zt/mesh`, `/api/zt/mesh/lock`, `/api/zt/mesh/ssh` ([the mesh network](https://cipi.sh/docs/api#endpoints-zt)) | `zt-manage` |
| `GET` | `/api/metrics`, `/api/metrics/series`, `/api/apps/{name}/metrics`, `/api/metrics/uptime`, `/api/metrics/events`, `/api/metrics/settings` ([metrics](https://cipi.sh/docs/metrics)) | `metrics-view` |
| `PUT`, `DELETE`, `POST` | `/api/metrics/settings`, `/api/metrics/heartbeat`, `/heartbeat/test` | `metrics-manage` |
| `GET`, `PUT` | `/api/apps/{name}/basicauth/agent` ([cipi/agent and basic auth](https://cipi.sh/docs/basic-auth#agent)) | `apps-basicauth` |
| `GET`, `POST`, `DELETE` | `/api/sync/key`, `/sync/check`, `/sync/trust`, `/sync/push` ([moving apps](https://cipi.sh/docs/api#endpoints-sync)) | `sync-manage` |
| `GET`, `PUT` | `/api/self-update/policy` ([how the server updates Cipi](https://cipi.sh/docs/api#endpoints-self-update)) | `updates-view` / `updates-manage` |
| `GET` | `/api/jobs/{id}` | the job's ability |

### Moving apps to another server

[`sudo cipi sync`](https://cipi.sh/docs/sync) over the API. The server the token belongs to is the **source**: it exports the apps, encrypts the archive, sends it over SSH and has the target import it.

| Method | Path | Does |
| --- | --- | --- |
| `GET` | `/api/sync/key` | This server's sync key: `{key, type, fingerprint, comment}` — what a target trusts |
| `POST` | `/api/sync/check` — `{host, port?, user?}` | Can it send there: `{ok, host, port, user, cipi, reason, message}`; `reason` is `not-trusted`, `unreachable`, `host-key-changed`, `no-cipi` or `no-key` |
| `POST`, `DELETE` | `/api/sync/trust` — `{key}` | On the target: trust a source's key, or take it back (`changed`: whether anything changed) |
| `POST` | `/api/sync/push` — `{host, port?, user?, apps?, with_db?, with_storage?}` | `202`, a job of type `sync-push` with the transfer's output; no `apps` means every app |

There is no passphrase in any of them: the source makes one for the transfer and hands it to the target over SSH, on the target's standard input. `sync-manage` is as strong as `ssh-manage` — it sends apps, their databases and their files to a host the caller names, and lets another server send apps here — so give it only to who would have SSH. Node apps are not moved yet: `push` skips them and says so.

### How the server updates Cipi

The two optional safeguards of [self-update](https://cipi.sh/docs/self-update): only releases signed by a trusted key (signed releases are not available at the moment), and a delay before a new release is installed.

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/self-update/policy` | `updates-view` |
| `PUT` | `/api/self-update/policy` — `{verify?, delay_hours?, fingerprint?}` | `updates-manage` |

`GET` answers `verify`, `delay_hours` (0 to 168), `delay_default_hours`, `signers` (the keys this server trusts: `fingerprint`, `principal`), `signers_ready`, `shipped_signers` (the keys shipped with the installed Cipi), `pending` (a release waiting for its delay: `sha`, `version`, `first_seen`), `held` (why the last update wasn't installed: `reason`, `at`) and `installed_sha`. `PUT` changes what is given. Turning `verify` on the first time takes `fingerprint` — one of the `shipped_signers`, compared with the [published one](https://cipi.sh/docs/self-update#signers); anything else is a `422` and nothing changes. **Starting an update is not in the API**: it stays the server's, at night or at its shell.

```bash
$ curl -X PUT https://api.example.com/api/self-update/policy \
    -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
    -d '{"delay_hours": 12}'
```

### Firewall

What the [panel's Firewall tab](https://cipi.sh/docs/firewall#panel) uses.

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/firewall` (UFW, protected ports, Zero Trust locks, Fail2ban, CrowdSec) | `firewall-view` |
| `POST`, `DELETE` | `/api/firewall/rules` (`port`, `from`, `proto`; `action: deny` to remove a deny) | `firewall-manage` |
| `POST`, `DELETE` | `/api/firewall/blocks` (`address`) | `firewall-manage` |
| `PUT` | `/api/firewall/attempts` (1–100, `null` for the default) | `firewall-manage` |
| `GET` | `/api/firewall/bans/{ip}` (where an address is banned, and until when) | `firewall-view` |
| `DELETE` | `/api/firewall/bans` (`ip`; `from`: a jail such as `recidive`, or `crowdsec`, for one ban only — without it, every ban of the address) | `firewall-manage` |
| `POST`, `DELETE` | `/api/firewall/crowdsec/allowlist` (`address`) | `firewall-manage` |
| `POST` | `/api/firewall/crowdsec/enable`, `/disable` (jobs `crowdsec-enable`, `crowdsec-disable`; enable takes `rescue` and `console_access`) | `firewall-manage` |
| `POST` | `/api/firewall/crowdsec/rescue` (`enabled`, `console_access`: the [rescue listener](https://cipi.sh/docs/crowdsec#no-rescue) on or off) | `firewall-manage` |
| `PUT`, `DELETE` | `/api/firewall/real-ip` (on, or the ranges fetched again; off) | `firewall-manage` |
| `POST` | `/api/firewall/real-ip/refresh` (Cloudflare's ranges fetched again) | `firewall-manage` |
| `PUT`, `DELETE` | `/api/firewall/http2` (HTTP/2 for every HTTPS site of the server: on, off) | `firewall-manage` |
| `PUT`, `DELETE` | `/api/firewall/http3` (HTTP/3 for every app with a certificate: on, off) | `firewall-manage` |

`GET /api/firewall` is `sudo cipi firewall status --json`, typed: every UFW rule with `kind` (`port`, `block`, `other`), `family` (`both`, `v4`, `v6`), `managed_by` (`zero-trust`, `http3`, `metrics`, `crowdsec`), `protected` and `removable`. Changes answer `{data, message}` with the firewall after them. The CLI's refusals ([what stays open](https://cipi.sh/docs/firewall#protected): SSH, 80 and 443, a Zero Trust lock, a block that takes in the caller's address, a rule that isn't there) are `422` with its message. Enabling CrowdSec answers `422` with `blockers` when the server can't take it, and allowlists the caller's address. The API never sends `--force`, and the CLI ignores it from the API anyway.

**CrowdSec's rescue listener.** It can be [left off](https://cipi.sh/docs/crowdsec#no-rescue): no port, no token.
- **At enable:** `POST /api/firewall/crowdsec/enable` takes `rescue: false` (and `console_access: true` when the provider's console is the way back after a ban). `rescue: true` starts it again; left out, the server keeps its choice.
- **Where CrowdSec runs:** `POST /api/firewall/crowdsec/rescue` with `enabled` turns it on or off, synchronously.
- **When it is refused:** turning it off is refused with no other way back after a ban — a mesh network, SSH through the Cloudflare Tunnel, or an allowlisted address such as the panel's, which enable allowlists. The CLI's words come back as a `422`, or a failed job for enable.
- **What `GET /api/firewall` shows:** `crowdsec.rescue_off`, `rescue_console_access` and `recovery` (the ways back, each with `kind` `mesh`, `cloudflare-ssh` or `allowlist` and a `detail`), and `rescue` can be `off`.
- **What stays on the server:** reading and rotating the token.

**Bans.** Each Fail2ban jail in `GET /api/firewall` has `repeat_offenders` (`true` for `recidive`: [addresses banned three times within a day](https://cipi.sh/docs/firewall#ban)) and `bans` — one per address, with `since` and `until` (the server's time), `bantime` and `left` in seconds, and `permanent` (`left` is `null` for a ban for good; every time is `null` from a server whose Cipi doesn't report them yet). `GET /api/firewall/bans/{ip}` is `sudo cipi ban check <IP> --json`: `banned`, and `bans`, each with its `source` (`fail2ban` with its `jail`, the same times and `repeat_offenders`; `crowdsec` with `reason`, `duration`, `origin`); an address that isn't valid, or a range, is `422`. `DELETE /api/firewall/bans` is `sudo cipi ban lift`: with `from`, one ban only (`--from=recidive` is `fail2ban-client set recidive unbanip`), and an address not banned there is `422`; without `from`, every ban of the address. A range takes `from: crowdsec` or nothing. Lifting a ban also clears the address's record in that jail, so its next ban there starts at the jail's first length again. A server whose Cipi can't lift one ban yet answers `503` to `from`, with what to update; `check` too.

`GET /api/firewall` has `real_ip` — [the visitor's address behind Cloudflare](https://cipi.sh/docs/nginx#real-ip): `enabled`, `kept_by` (`real-ip`, `zero-trust`, `both`, `other` for a configuration Cipi didn't write), `ranges`, `refreshed_at`, `can_disable`, `bans_active` — `null` when the server's Cipi doesn't have it yet. `PUT /api/firewall/real-ip` turns it on, `DELETE` turns it off (`off --yes`: ask first, with what `bans_active` means) and answers `409` when the request itself came through Cloudflare (`CF-Connecting-IP`), since from then on the API would see Cloudflare instead of the caller.

`GET /api/firewall` has `protocols` — [HTTP/2 and HTTP/3](https://cipi.sh/docs/nginx#protocols), each one setting for the whole server, off until turned on: `http2` and `http3` with `enabled`, `available` and the `reason` when this Nginx can't do it, and `elsewhere` (config files Cipi didn't write that turn it on); for HTTP/3 also `https_vhosts`, `vhosts` and `without` (the app vhosts on HTTPS, those that answer it, the apps left out), `udp` (`open`, `closed`, `no-firewall`: 443/udp in the firewall) and `held_by` (`cloudflare`, `tailscale`, `netbird`: the Zero Trust lock that keeps it closed with 80/443); and `nginx` (`version`, `security`: `patched`, `vulnerable`, `distro`; `floor`; `autoupdate`) — `null` when the server's Cipi doesn't have it yet. `PUT` turns one on, `DELETE` turns it off; both answer `{data, message}` with the firewall after the change. The server tests Nginx before it reloads and puts every file back when Nginx refuses; an Nginx that can't do it or lacks the latest security fixes, QUIC already set up by hand and 443/udp held by another program are `422` with the CLI's words. Nothing is forced from the API.

### Zero Trust: the mesh network

A [Tailscale or NetBird network](https://cipi.sh/docs/mesh-network) joined, locked and left over the API. Synchronous: each call answers `{data, message}` — `data` is Zero Trust after the change, the same as `GET /api/zt`, and `message` what the CLI said.

| Method | Path | Body | Does |
| --- | --- | --- | --- |
| `POST` | `/api/zt/mesh` | `provider` (`tailscale`, `netbird`), `key`, `hostname`, `control_url`, `tags`, `direct`, `accept_dns`, `accept_routes`, `ssh`, `reauth` | Joins: installs the client, signs in, lets the mesh through UFW. Closes nothing. A minute or two |
| `DELETE` | `/api/zt/mesh` | — | Leaves: reopens what its locks closed, removes the client |
| `POST` | `/api/zt/mesh/lock` | `port`: `ssh` or `http` | Closes the SSH port, or 80 and 443, to the world: open on the mesh only |
| `DELETE` | `/api/zt/mesh/lock` | `port` | Reopens it |
| `PUT` | `/api/zt/mesh/ssh` | `enabled` | Tailscale SSH on or off |

`key` is a Tailscale auth key or a NetBird setup key: 8 to 512 characters, no spaces or quotes. It is passed to the CLI as a flag of a synchronous command — never a job — and is never stored or returned. Left out, a client that is already installed and connected is adopted. `tags`, `ssh` and `reauth` are Tailscale's; `control_url` is a Headscale or a self-hosted NetBird.

**The server refuses what would lock people out** (`422`, the reason in `error`), and there is no `--force` over the API:

| Call | Refused while |
| --- | --- |
| `lock` `ssh` | sshd has accepted no login that came over the mesh; the node key can expire; UFW is off; sshd doesn't listen on the mesh address; Tailscale SSH is on |
| `lock` `http` | An app renews its certificate over HTTP-01; the caller reaches the API on the public address the lock would close |
| `DELETE /api/zt/mesh` | The caller reaches the server over the mesh |

`GET /api/zt` answers it beforehand in `details.mesh.panel`: `via` (`mesh`, `local`, `tunnel`, `public`, `unknown` — how this call reached the server), `from`, and `blocked` with `lock_ssh`, `lock_http` and `disable`, each `null` or the reason. `details.mesh.ssh.seen` is the last SSH login that came over the mesh, `details.mesh.http01_apps` the apps still on HTTP-01.

A panel that runs on the server it manages reaches the API locally, but its own pages are on 80/443: it adds `client` — the address of the person's browser — to the body of a change and to `GET /api/zt?client=`, and `lock` `http` is refused while they look at the panel on the public address.

```bash
$ curl -X POST https://api.example.com/api/zt/mesh -H "Authorization: Bearer $TOKEN" \
    -H 'Content-Type: application/json' -d '{"provider":"tailscale","key":"tskey-auth-…","tags":["cipi"]}'
$ curl -X POST https://api.example.com/api/zt/mesh/lock -H "Authorization: Bearer $TOKEN" \
    -H 'Content-Type: application/json' -d '{"port":"ssh"}'
```

On a server whose Cipi has no mesh yet the routes answer `503` before anything runs, saying what to update.

### Notification channels: events

`POST /api/notifications/channels` and `PUT /api/notifications/channels/{id}` take `events`: `null` for [everything](https://cipi.sh/docs/notifications#events), or a list of categories (`security`, `deploy`, `backup`…), single triggers (`backup_fail`) and `urgent`. Alone, it changes only what the channel receives (for SMTP: no new settings, no test). `GET /api/notifications` gives every channel its `events` and lists the server's `categories` (`id`, `label`, `triggers`). A server whose Cipi doesn't know `events` yet refuses the request (`503`) rather than saving the channel without them.

```bash
$ curl -X PUT https://api.example.com/api/notifications/channels/oncall \
    -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
    -d '{"events": ["urgent", "security"]}'
```

### Nginx directives

`GET /api/apps/{name}/nginx` answers `{app, config, bytes, max_bytes, active, suspended}`: `config` is the text an app adds to [its own server block](https://cipi.sh/docs/nginx#custom), empty when it has none. `PUT` with `{"config": "…"}` replaces it (an empty one removes it), `DELETE` removes it. Both are **synchronous**: `nginx -t` runs before Nginx reloads.

A text that is refused changes nothing and answers `422` with `reasons`, one per line — `line 2: unknown directive "boom"` from Nginx, or the directive the API doesn't take. From the API only [a subset of Nginx's language](https://cipi.sh/docs/nginx#custom-api) is accepted: no log path, `include`, `listen`, `server_name`, `*_pass` or certificates, `root` and `alias` under the app's home.

### Names under a wildcard

`GET /api/nginx/wildcards` answers `{active, file, names}`. Each of `names` is a name under another app's wildcard that the server [holds until it has HTTPS of its own](https://cipi.sh/docs/wildcard-domains#exact-names): `name`, `wildcard`, `app`, `wildcard_app`, `https` and `http3` (where it is refused) and `sockets`. An empty list is the normal state; `POST /api/apps/{name}/ssl` for the app takes its name off it.

`POST /api/nginx/wildcards/sync` has the server write its guard again from what Nginx loads, for a vhost changed by hand, and answers the same report. Both are synchronous.

### The server's domain

`GET /api/server/domain` (ability `apps-view`) answers the [server's own domain](https://cipi.sh/docs/server-domain): `configured`, `domain`, `wildcard`, `webhooks` (`host`, `url`, `certificate`, the `apps` that answer there), `api_suggestion`, `preview_pattern` and `previews`.

| Route | Ability | What it does |
| --- | --- | --- |
| `PUT /api/server/domain` | `nginx-manage` | Body `{"domain": "*.example.com"}`, optional `"ssl": false`, `"skip_dns_check": true`. Job `server-domain-set`: the DNS check, the webhook address, its certificate |
| `DELETE /api/server/domain` | `nginx-manage` | Job `server-domain-remove`. `422` while previews live under the domain |
| `POST /api/server/domain/sync` | `nginx-manage` | Writes every app's webhook address again. Answers at once |

What can't work is refused with `422` before a job is queued: a value that is not a domain, or another domain while previews exist. A record that doesn't reach the server fails the job, with the reason in its output.

### The webhook of an app

For every type of app (ability `apps-edit` — the answer contains the secret):

| Route | What it does |
| --- | --- |
| `GET /api/apps/{name}/webhook` | `mode` (`agent`, `server`, `app`: [who answers](https://cipi.sh/docs/auto-deploy#receivers)), `url`, `token`, `branch`, `auto`, `ready`, `needs`, and what the provider has: `registered`, `in_sync` |
| `PUT /api/apps/{name}/webhook/auto` | Body `{"auto": false}`: pushes are ignored. `true`: they deploy (the default) |
| `POST /api/apps/{name}/webhook/rotate` | A new secret. `registered` says whether the Git provider already has it |
| `POST /api/apps/{name}/webhook/recreate` | Makes the webhook again on the provider (a job) |

An app with no webhook — no repository, a public repository that is not yours, or a [custom PHP app](https://cipi.sh/docs/custom-apps#push) on a server without a domain — answers `available: false` with the `reason`. `can_enable: true` says that `PUT …/webhook/auto` with `true` gives it one.

### Previews of a branch

| Route | Ability | What it does |
| --- | --- | --- |
| `GET /api/previews` | `apps-view` | Every [preview](https://cipi.sh/docs/preview-environments#builtin) on the server |
| `GET /api/apps/{name}/previews` | `apps-view` | The previews of one app |
| `POST /api/apps/{name}/previews` | `apps-create` | Body `{"branch": "feature/new-cart"}`, optional `"db": "empty"`, `"copy"` or `"none"`, `"keep": true`, `"deploy": false`, `"ssl": false`. Job `preview-create`; its result has the `preview` name and its `url` |
| `PUT /api/previews/{name}/keep` | `apps-edit` | Body `{"keep": true}`: the preview stays when its branch is deleted |
| `DELETE /api/previews/{name}` | `apps-delete` | Job `preview-delete`. `422` for an app that is not a preview |

Refused with `422` before a job is queued: a custom app, the app's own branch, a branch that already has a preview. A preview is an app: every other route works on it by its name, and `GET /api/apps` reports `preview_of`.

```bash
$ curl -fsS -X POST https://api.example.com/api/apps/myapp/previews \
    -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
    -d '{"branch":"feature/new-cart","db":"copy"}'
{"job_id":"8d2f…","status":"pending"}
```

### Every type of app

| Route | What changes by type |
| --- | --- |
| `GET|PUT /api/apps/{name}/env` | Works for Laravel, WordPress, Symfony, Node, Laravel Rust and Laravel Go apps. A custom app has no `.env` |
| `GET|PUT /api/apps/{name}/deploy-config` | Each type takes the options its deploy has: migrations for Symfony, Laravel Rust and Laravel Go, the asset build for WordPress and Symfony |
| `GET /api/apps/{name}/run-commands` | `type` and `suggested`: the commands worth running in that app (WP-CLI, the Symfony console, npm) |
| `GET /api/apps/{name}/logs?type=app` | The app's own log, whatever the app is. `available_types` lists the logs it has |
| `POST /api/apps`, `PUT /api/apps/{name}` | `"public": true` for [a public repository that is not yours](https://cipi.sh/docs/auto-deploy#public) |

`GET /api/apps` and `GET /api/apps/{name}` report `kind` (`laravel`, `wordpress`, `symfony`, `laravel-rust`, `laravel-go`, `node`, `custom`), `public_repository` and `webhook_auto`.

### The Rust toolchain

`GET /api/rust` answers what [Laravel Rust apps](https://cipi.sh/docs/laravel-rust#toolchain) are compiled with: `installed`, `version`, `cargo`, `min_version` and `meets_minimum`; `toolchains`, the ones a repository pins with `rust-toolchain.toml`, each with the `apps` that build with it; and `apps`, every Laravel Rust app with `queue`, `scheduler`, `ssr`, `reverb` and its `toolchain`.

| Job | Route |
| --- | --- |
| `rust-install` | `POST /api/rust/install` |
| `rust-update` | `POST /api/rust/update`: the latest stable. Nothing restarts |
| `rust-prune` | `POST /api/rust/prune`: toolchains no app builds with |
| `rust-clean` | `POST /api/apps/{name}/rust/clean`: `409` for an app that is not a Laravel Rust app |

No route removes Rust: that is `sudo cipi rust remove`, on the server.

### The server's Go

`GET /api/go` answers what [Laravel Go apps](https://cipi.sh/docs/laravel-go#toolchain) are compiled with: `installed`, `version`, `min_version` and `meets_minimum` of the server's Go; and `apps`, every Laravel Go app with `queue`, `scheduler`, `ssr` and `ssr_port` (each app's SSR server has a port of its own), `reverb`, `main` and `built_with` — the Go the binary being served was built with: the server's, or the one its `go.mod` asks for.

| Job | Route |
| --- | --- |
| `go-install` | `POST /api/go/install` |
| `go-update` | `POST /api/go/update`: the latest stable. Nothing restarts |
| `go-clean` | `POST /api/apps/{name}/go/clean`: `409` for an app that is not a Laravel Go app |

No route removes Go: that is `sudo cipi go remove`, on the server.

### Page cache

The [page cache](https://cipi.sh/docs/page-cache) of an app: Nginx answers with the page PHP made, without running PHP — not OPcache, which is always on.

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/apps/{name}/cache`, `/api/cache` (every app) | `nginx-view` |
| `PUT` | `/api/apps/{name}/cache` — `{enabled, ttl?, size?, storage?, clear_on_deploy?, exclude?}` | `nginx-manage` |
| `PUT` | `/api/apps/{name}/cache/exclude` — `{exclude: ["/cart*", "/feed"]}` | `nginx-manage` |
| `PUT` | `/api/apps/{name}/cache/cookies` — `{cookies: ["wmc_current_currency", "pll_*"]}` | `nginx-manage` |
| `POST` | `/api/apps/{name}/cache/clear` | `nginx-manage` |
| `POST` | `/api/apps/{name}/cache/purge` — `{paths: ["/hello-world/", "/blog/*"]}` | `nginx-manage` |
| `PUT` | `/api/apps/{name}/cache/params` — `{params: ["aff_id", "ref"]}`: the app's own [tracking parameters](https://cipi.sh/docs/page-cache#params), the whole list (`[]` empties it) | `nginx-manage` |
| `PUT` | `/api/apps/{name}/cache/warm` — `{enabled, max?}`: [warm the cache again](https://cipi.sh/docs/page-cache#warm) after it is emptied | `nginx-manage` |
| `POST` | `/api/apps/{name}/cache/warm` — warm it now | `nginx-manage` |

`GET` answers `supported` (false for a Node app), `kind` (`fastcgi`, `proxy`), `enabled`, `active`, `ttl`, `ttl_seconds`, `size`, `clear_on_deploy`, `exclude` (the app's [own paths that are never cached](https://cipi.sh/docs/page-cache#exclude)), `cookies` (its [own cookies that skip the cache](https://cipi.sh/docs/page-cache#cookies)), `files` and `bytes` kept now, `path`, `suspended` and `clear_command` — what [a recipe of your own](https://cipi.sh/docs/page-cache#recipe) runs to empty it — and where the pages are: `storage` (`disk`, `memory`), `in_memory` (the tmpfs is mounted) and `memory` — `tmpfs_mb` (the RAM this app's cache takes in memory), `ram_mb`, `share_percent` and `limit_mb` (the server's RAM and the share every cache in memory may take), `others_mb` (what the other caches in memory take). `PUT` with `enabled: true` changes what is given and leaves the rest (`ttl`, `size`, `storage`, `clear_on_deploy` and `exclude` with `enabled: false` are a `422`). `storage: "memory"` puts the pages [in a tmpfs of the app's own](https://cipi.sh/docs/page-cache#memory), `"disk"` back on disk; a size the server's RAM can't take is a `422` with the numbers. `…/cache/exclude` sets the whole list, with the cache on or off; an empty one keeps none, and a path that isn't one (letters, digits, `. _ ~ % - /` and `*`, 50 at most) is a `422` before anything runs. `…/cache/cookies` does the same for the cookies: the whole list, an empty one for none, a name of letters, digits, `_` and `-` with a `*` at its end for every name that starts so — `*` alone and more than 20 are a `422`. `clear` answers the cache after it, with `cleared`. `purge` deletes only the pages given ([purge some pages](https://cipi.sh/docs/page-cache#purge)): a path, a prefix ending in `*`, or a URL on a domain of the app — no query string, 500 at most — and answers `{app, enabled, purged, targets}`, `purged` being the cached files that went; a page that isn't one is a `422` and nothing is purged. Synchronous: `nginx -t` runs before the reload, and a refusal is a `422` with the server's words.

```bash
$ curl -X PUT https://api.example.com/api/apps/blog/cache \
    -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
    -d '{"enabled": true, "ttl": "1h", "storage": "memory"}'
$ curl -X POST https://api.example.com/api/apps/blog/cache/clear -H "Authorization: Bearer $TOKEN"
$ curl -X POST https://api.example.com/api/apps/blog/cache/purge \
    -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
    -d '{"paths": ["/hello-world/", "/category/news/*"]}'
```

### WordPress object cache

The [object cache](https://cipi.sh/docs/page-cache#object-cache) of a WordPress app: a Valkey of its own, its port and password written in `wp-config.php` as the `WP_REDIS_*` constants of the plugin Redis Object Cache, or in the `.env` on Bedrock and Radicle.

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/apps/{name}/cache/object` | `services-view` |
| `PUT` | `/api/apps/{name}/cache/object` — `{enabled, memory?}` | `services-manage` |
| `POST` | `/api/apps/{name}/cache/object/flush` | `services-manage` |

`GET` answers, in `data`:

| Field | |
| --- | --- |
| `supported`, `wordpress` | An app that can have an object cache, and WordPress found in it |
| `layout` | `classic`, `bedrock` or `radicle`. The last two keep Cipi's lines [in the `.env`](https://cipi.sh/docs/page-cache#object-cache-bedrock) |
| `enabled`, `memory`, `memory_mb` | On or off, and its memory limit (`64mb` by default) |
| `ready` | On, the instance running, Cipi's lines written (and read by the project, on Bedrock and Radicle) and the plugin's drop-in installed: WordPress uses it |
| `config` | `target`, `wp-config.php` or `.env`, and its `path`; `state` — `on` (Cipi's lines), `disabled` (they say `WP_REDIS_DISABLED`), `none`; `conflict`, a `WP_REDIS_*` setting the site has itself. On Bedrock and Radicle, `project_file`, the file in Git that has to read the `.env`, and `wired`, whether it does |
| `dropin`, `plugin` | `wp-content/object-cache.php`: `redis-cache`, `object-cache-pro`, `other`, `none`; the plugin it works with, `redis-cache` |
| `instance`, `port` | `running` or `stopped`, and its port on `127.0.0.1` |
| `used_memory`, `used_bytes`, `keys`, `hits`, `misses`, `evicted`, `hit_ratio` | What it holds now, and the share of reads found since it started |
| `ram` | `ram_mb`, `share_percent`, `limit_mb`, `others_mb`: the RAM every cache in memory may take, as for the [page cache](https://cipi.sh/docs/api#endpoints-cache) |
| `flush_command` | `sudo cipi cache <app> object flush` |

`PUT` with `enabled: true` turns it on (or, on an app where it is on, gives it the new `memory`: what it holds stays); `enabled: false` turns it off. `memory` is megabytes or gigabytes, `16mb` to `8gb`. `flush` empties the app's own instance and answers the status with `flushed`, the keys deleted. All three are **synchronous**.

A refusal is a `422` with the server's words, and nothing has changed: no WordPress in the app, a Laravel or Node app, a `WP_REDIS_*` constant of the site's own in `wp-config.php`, a `wp-config.php` or `.env` that is a link, a `wp-config.php` that `php -l` refuses, no place to write, the RAM. Three refusals answer `503` instead, with the server's words too: a Symfony app and, on Bedrock and Radicle, a `WP_REDIS_*` value of the site's own in the `.env` or no `.env` where the project reads it. A server whose core can't do it answers `503`, with what to update.

```bash
$ curl -X PUT https://api.example.com/api/apps/blog/cache/object \
    -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
    -d '{"enabled": true, "memory": "128mb"}'
$ curl https://api.example.com/api/apps/blog/cache/object -H "Authorization: Bearer $TOKEN"
$ curl -X POST https://api.example.com/api/apps/blog/cache/object/flush -H "Authorization: Bearer $TOKEN"
```

> [!IMPORTANT]
> **The instance's password never leaves the server through these routes.** It is in `wp-config.php` or the `.env`, written as the app's user, and in the instance's configuration — never in an answer, an error, a job or a log.

### PHP settings

The [php.ini settings](https://cipi.sh/docs/php#ini) of the server and of each app — what `sudo cipi ini` reads and writes.

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/php/ini` — the server's | `php-view` |
| `GET` | `/api/php/ini/keys` — what can be set, and what can't with why | `php-view` |
| `PUT` | `/api/php/ini` — `{settings: {"upload_max_filesize": "64M", "max_input_vars": 5000}}`; job `php-ini-set` | `php-manage` |
| `DELETE` | `/api/php/ini` — `{keys: ["upload_max_filesize"]}`; job `php-ini-unset` | `php-manage` |
| `GET` | `/api/apps/{name}/ini` — one app's | `apps-view` |
| `PUT`, `DELETE` | `/api/apps/{name}/ini` — the same bodies; jobs `app-ini-set`, `app-ini-unset` | `apps-edit` |

`GET` answers `scope` (`server`, `app`), `php`, `versions` (every PHP installed: a server-wide value is written for each, FPM and CLI) and `settings`, each with `key`, `type` (`size`, `int`, `flag`, `tz`, `jit`), `description`, `value`, `source` and `set` — whether it is written at this scope, what a `DELETE` would take back. `source` is `server`, `cipi`, `default` or `unset`; for an app also `app` (a value of its own) and `limit` ([its limits](https://cipi.sh/docs/limits)), with `server_value`, what it follows without one, and `fpm: false` when PHP-FPM doesn't serve it (Octane, Node).

A write is a job: PHP-FPM restarts. Every pair is checked before any is written, and an upload size takes `post_max_size` and `memory_limit` with it when they would cap it; the job's `result` has `settings`, `raised` and `restarted`. **Only the settings of the catalog**: a name that isn't one, or a value that isn't a size, a number, `On`/`Off`, a time zone or a JIT mode, is a `422` before a command is made, and `open_basedir`, `disable_functions`, `auto_prepend_file`, `extension` and the like are never run. There is no route for `sudo cipi ini reset`. A server whose Cipi doesn't have it yet answers `503`, with what to update.

```bash
$ curl -X PUT https://api.example.com/api/apps/shop/ini \
    -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
    -d '{"settings": {"upload_max_filesize": "64M", "memory_limit": "512M"}}'
```

### The PHP of an Octane app

An [Octane app runs two PHP](https://cipi.sh/docs/octane#octane-php): the one inside its FrankenPHP build answers the requests, the server's runs Composer, artisan, cron and the workers.

| Method | Path | |
| --- | --- | --- |
| `GET` | `/api/apps/{name}/octane` | `php`, `octane_php`, `build`, `frankenphp`, `state` (`ok`, `mismatch`, `vulnerable`, `unpinned`, `missing`), `restart_pending`, `available_php`, and for a mismatch `fix: {command, why}` |
| `PUT` | `/api/apps/{name}/octane/php` — `{"php": "8.6"}` | Job `octane-php`: both on that version, by its number |
| `POST` | `/api/apps/{name}/octane/restart` | Job `octane-restart`: restarted on its build, and checked |

An app that isn't on Octane answers `422`. The job fails, with nothing changed, when no FrankenPHP release carries the PHP asked for or when Octane doesn't answer on the new build.

### Valkey per app

[Who shares the server's Valkey](https://cipi.sh/docs/valkey#manage) and who has an instance of its own.

| Method | Path | |
| --- | --- | --- |
| `GET` | `/api/valkey` | `shared_port`, `apps` (`app`, `uses`: `own`, `shared`, `external`, `none`; `port`, `instance`, `memory`, `keys`), `shared` (the apps still on the shared instance), `isolated` |
| `POST` | `/api/valkey/isolate` — `{"app": "shop"}` or `{"all": true}`; `copy: false` to start empty | Job `valkey-isolate`; `result` has `moved`, `left`, `shared_can_be_flushed` |
| `POST` | `/api/valkey/share` — `{"app": "shop"}` | Job `valkey-share` |
| `POST` | `/api/valkey/{app}/restart` | Synchronous; the list after it |
| `POST` | `/api/valkey/flush-shared` | Empties the shared instance and changes its password; `409` while an app uses it |

> [!IMPORTANT]
> **No password leaves the server through these routes.** The list has none, and the new shared password that `sudo cipi valkey flush-shared` prints once is neither returned nor put in an error: it stays in `sudo cipi credentials`.

### Notification settings

`GET /api/notifications/settings` answers `timezone` (`null`: the server's own), `server_timezone`, `server_name` (`null`: the hostname), `hostname` and `now` — the time as a notification would write it at this moment. `PUT` takes `timezone`, `server_name` or both; `null` puts the server's own back. The same object is in `GET /api/notifications` as `settings`. See [how notifications are written](https://cipi.sh/docs/notifications#written).

```bash
$ curl -X PUT https://api.example.com/api/notifications/settings \
    -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
    -d '{"timezone": "Europe/Rome", "server_name": "production"}'
```

### Optional packages

`GET /api/packages` is `sudo cipi package list --json`: `data.packages`, each entry with `id`, `packages` (apt), `description`, `installed`, `partial`, `kind` (`tools`, `libraries`), `binaries`, `missing`, `source` (`ubuntu`, or `upstream` for the [pinned releases](https://cipi.sh/docs/packages#upstream)), `version`, `installed_version` and `outdated`.

`POST /api/packages/{id}` installs an entry of the server's [closed catalog](https://cipi.sh/docs/packages#available) (or completes a partial one), `DELETE /api/packages/{id}` removes it, taking [only what no other package needs](https://cipi.sh/docs/packages#remove). Both are jobs — apt takes from seconds to a few minutes. An id outside the catalog is `404`, installing what is installed or removing what isn't is `409`; an `outdated` upstream entry can be installed (that updates it) and removed. A download that doesn't match its pinned SHA-256 fails the job, nothing installed. The job result says what happened: `installed`, `already`, `missing` for an install; `removed`, `apt`, `still_needed` for a removal. The API passes `--yes` and nothing else; `--force` and `--autoremove` stay at the server's shell. What the [panel's Packages tab](https://cipi.sh/docs/packages#panel) uses.

> [!IMPORTANT]
> **Kept off the API on purpose:** removing PHP versions, switching default PHP or engine, switching MariaDB and MySQL, dropping databases, installing Meilisearch, any apt package outside the [closed catalog](https://cipi.sh/docs/packages#available), stack upgrades, monitor thresholds, the OpenMetrics endpoint (it opens a port), every change to the Cloudflare side of Zero Trust (the tunnel, hostnames, Access, its locks), `sudo cipi firewall deny`, closing SSH, 80 or 443 from the firewall routes, and the CrowdSec rescue listener. The [mesh network](https://cipi.sh/docs/api#endpoints-zt) is the one place where SSH and 80/443 are closed over the API — under an ability of its own, and with the server refusing whatever would lock people out. Installing arbitrary software or destroying data is an operator decision taken at the CLI, so a compromised token can't do it: the package catalog is a fixed list of stateless tools from Ubuntu's repositories, and its removal never takes what other software needs.

### AWS: SES, S3, RDS, ElastiCache and SQS

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/aws` | `aws-view` |
| `GET` | `/api/aws/policy` | `aws-view` |
| `POST` | `/api/aws/install` (job `aws-install`) | `aws-manage` |
| `GET` | `/api/apps/{name}/aws` | `aws-view` |
| `GET` | `/api/apps/{name}/aws/doctor` | `aws-view` |
| `POST` / `DELETE` | `/api/apps/{name}/aws/mail` (`{"domain": "example.com", "force": false}`; jobs `aws-mail-on`, `aws-mail-off`) | `aws-manage` |
| `POST` / `DELETE` | `/api/apps/{name}/aws/storage` (`{"public": ["avatars/"], "force": false}`; jobs `aws-storage-on`, `aws-storage-off`) | `aws-manage` |
| `POST` | `/api/apps/{name}/aws/storage/sync` (`{"from": "storage/app/public", "to": "avatars/"}`; job `aws-storage-sync`) | `aws-manage` |
| `POST` | `/api/apps/{name}/aws/keys/rotate` (job `aws-keys-rotate`) | `aws-manage` |
| `GET` | `/api/aws/instances` | `aws-view` |
| `POST` | `/api/apps/{name}/aws/database` (`{"dedicated": false, "class": "db.t4g.micro", "storage": 20, "copy": true, "replace": false, "force": false}`; job `aws-database-on`) | `aws-manage` |
| `DELETE` | `/api/apps/{name}/aws/database` (`{"yes": true}`; job `aws-database-off`) | `aws-manage` |
| `POST` / `DELETE` | `/api/apps/{name}/aws/cache` (`{"dedicated": false, "class": "cache.t4g.micro", "sessions": true}`; jobs `aws-cache-on`, `aws-cache-off`) | `aws-manage` |
| `POST` / `DELETE` | `/api/apps/{name}/aws/queues` (`{"names": ["default", "pdf"]}`; jobs `aws-queues-on`, `aws-queues-off`) | `aws-manage` |

[SES, S3, RDS, ElastiCache and SQS for an app](https://cipi.sh/docs/aws), on a server that runs on EC2.

- `GET /api/aws` tells whether the server is on EC2 and set up, with the account, the region, the role, whether only root may use it (`guard`) and the apps with SES, S3, RDS, ElastiCache or SQS (`database`, `cache`, `queues` and whether each is `…_attached`). It also lists the `instances` and the `network`, as `GET /api/aws/instances` does. It answers `installed: false` before the set-up.
- `GET /api/aws/policy` returns the IAM policies to create, with the account filled in: `boundary_policy`, `server_policy`, `server_lambda_policy` (named in `server_lambda_policy_name`), the third one, only for [Lambda](https://cipi.sh/docs/serverless), and `server_data_policy` (named in `server_data_policy_name`), the fourth one, only for RDS, ElastiCache and SQS.
- `GET /api/aws/instances` returns the `instances`, each with `id`, `kind` (`database` or `cache`), `engine`, `version`, `class`, `shared` (or the `app` of a dedicated one), `endpoint`, `port`, `status`, `created_at` and the `apps` on it, and the `network`: `vpc`, `subnets`, `cidrs`, `sg`.
- `GET /api/apps/{name}/aws` returns how the app is wired (`target`: `laravel`, `symfony`, `wp-dotenv`, `wp-config`), its IAM user and access key id (never the secret), `mail`, `storage`, `database`, `cache` and `queues` (each `null` when unused). `mail` holds the domain, `verified`, `dkim_status`, the CNAME `records` to add, `sandbox` and `max_24h`; `storage` the bucket and its `public` prefixes. `database` holds the `instance`, `engine`, `name`, `user`, `attached`, `pending` (waiting for its instance), `since`, `copied`, `shared`, `class`, `version`, `status`, `endpoint` and `port`; `cache` the same with the app's key `prefix` and `sessions`; `queues` the `names` and each queue's SQS `name`, `dlq`, the jobs `waiting` and those `in_flight`. Never a password.
- `GET /api/apps/{name}/aws/doctor` returns `ok` and one check per line (`status` `ok`, `fail`, `warn` or `info`, `item`, `hint`).

Every change is a job. The public prefixes sent replace the bucket's, and none sent makes it private. Queue names sent replace the app's. A field left out of a database or cache body keeps the server's default; `copy: false` switches without copying, and `replace` (with the copy) copies over what RDS holds. A copy to the bucket, and a database or cache turned on (an instance created, a database copied), may run for two hours; every other job gets ten minutes. Turning the database off needs `yes: true`: what the app wrote on RDS stays there. A `409` means AWS is not set up or the server is not on EC2; a domain, prefix, folder, class or queue name that is not one is a `422`, and so is a server whose Cipi does not know RDS, ElastiCache and SQS yet.

> [!IMPORTANT]
> **No route deletes.** Deleting an SES identity, a bucket, a database, a cache or queues on AWS, deleting an instance and removing AWS from the server (`sudo cipi aws mail|storage|database|cache|queues <app> destroy`, `sudo cipi aws instances destroy`, `sudo cipi aws uninstall`) stay at the server's shell. The API never builds those commands, its allow-list refuses them whatever else would let them through, and Cipi refuses them from the API's user.

### Lambda

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/serverless` | `serverless-view` |
| `POST` | `/api/serverless/setup` (`{"nat": "instance"}` or `"gateway"`; job `serverless-setup`) | `serverless-manage` |
| `GET` | `/api/apps/{name}/serverless` | `serverless-view` |
| `GET` | `/api/apps/{name}/serverless/doctor` (`?mode=primary`) | `serverless-view` |
| `GET` | `/api/apps/{name}/serverless/logs` (`?since=1h&function=web`) | `serverless-view` |
| `GET` | `/api/apps/{name}/serverless/eject` | `serverless-view` |
| `POST` | `/api/apps/{name}/serverless` (settings below; job `serverless-enable`) | `serverless-manage` |
| `DELETE` | `/api/apps/{name}/serverless` (job `serverless-disable`) | `serverless-manage` |
| `POST` | `/api/apps/{name}/serverless/deploy` (`{"force": false}`; job `serverless-deploy`) | `serverless-manage` |
| `POST` | `/api/apps/{name}/serverless/env/sync` (job `serverless-env-sync`) | `serverless-manage` |
| `POST` | `/api/apps/{name}/serverless/cutover` (job `serverless-cutover`) | `serverless-manage` |
| `POST` | `/api/apps/{name}/serverless/failback` (job `serverless-failback`) | `serverless-manage` |

[A Laravel app on AWS Lambda](https://cipi.sh/docs/serverless), on a server where AWS is set up.

- `GET /api/serverless` returns `setup`, `nat`, the `subnet` and its `cidr`, the server's `private_ip`, the `bucket`, whether the `proxy` runs, the `ports` open to the functions, and `apps`: each with its `mode`, `version`, `routes` and, in primary mode, `live`.
- `GET /api/apps/{name}/serverless` returns `enabled`, `mode`, `memory`, `timeout`, `concurrency` (and `concurrency_reserved: false` when the account's quota was too low), `routes`, the `alias_version` live and the `release` it came from, `release_on_ec2` and `in_sync`, `deployed_at`, `php`, `arch`, the `functions`, and `env` (`ssm` and `inline` counts, `synced_at`). In primary mode, `primary` holds the `domains`, `cert_status`, the `cert_records` to add, `api_endpoint`, `distribution_domain`, `live`, `cutover_at` and `failback_at`. No secret, and not even the names of the parameters.
- `doctor` returns `ok` and one check per line (`status` `ok`, `fail`, `warn` or `info`, `item`, `hint`); `logs` the last 2,000 `lines` CloudWatch has; `eject` the `serverless.yml` as text (`yaml`).

The settings of `POST /api/apps/{name}/serverless` turn Lambda on, or change it. `mode` is required:

```json
{"mode": "offload", "routes": ["/pdf/", "/exports/"], "memory": 1024, "timeout": 60, "concurrency": 20}
{"mode": "primary", "assets": ["build", "favicon.ico"], "routes_vps": ["/exports/"], "origin": "origin.example.com"}
```

A setting left out keeps its value. In primary mode, `routes_vps: []` removes the prefixes kept on the server. `routes` is for offload mode, and `assets`, `routes_vps` and `origin` for primary mode: the other way round is a `422`, like a prefix that is not one or a timeout over 28 seconds in primary mode. `nat` may come with it the first time. A `409` means AWS or Lambda is not set up, or Lambda is off for the app.

Set-up, on, off, deploy and the environment may run for two hours, like a deploy: CloudFront alone takes a quarter of an hour to disable a distribution. Cutover and failback get ten minutes, and their output holds the DNS records to change.

> [!IMPORTANT]
> **Never from the API:** artisan on Lambda (`sudo cipi serverless run`) and removing Lambda from the server (`sudo cipi serverless uninstall`). The API never builds those commands, its allow-list refuses them whatever else would let them through, and Cipi refuses `uninstall` from the API's user.

### Shield and the WAF

[Shield](https://cipi.sh/docs/shield): what an app refuses before PHP runs — rate limits, IP rules, blocked paths, bots — and the web application firewall.

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/shield` | `shield-view` |
| `GET` | `/api/apps/{name}/shield` | `shield-view` |
| `PUT` | `/api/apps/{name}/shield` — `{rules}` *(job)* | `shield-manage` |
| `POST` | `/api/apps/{name}/shield/harden` *(job)* | `shield-manage` |
| `DELETE` | `/api/apps/{name}/shield` *(job)* | `shield-manage` |
| `GET` | `/api/apps/{name}/waf/events` — `?limit=&action=&path=` | `shield-view` |
| `GET` | `/api/apps/{name}/waf/top` — `?range=` | `shield-view` |
| `POST` | `/api/apps/{name}/waf/test` — `{path, method?, data?, agent?, ip?}` | `shield-view` |
| `GET` | `/api/waf` | `shield-view` |
| `POST` | `/api/waf/install` *(job)* | `shield-manage` |
| `POST` | `/api/waf/upgrade` *(job)* | `shield-manage` |
| `POST` | `/api/waf/restart` *(job)* | `shield-manage` |
| `PUT` | `/api/waf/failure` — `{mode}` *(job)* | `shield-manage` |

`PUT /api/apps/{name}/shield` takes any of `rate`, `ip`, `block`, `bots`, `waf`; a part left out stays as it is. Nginx tests the result before reloading: refused, nothing changes and the job says why.

```bash
$ curl -X PUT https://api.example.com/api/apps/shop/shield \
    -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
    -d '{"rules": {"rate": [{"path": "/login", "rate": "10r/m", "method": "POST", "burst": 5}], "waf": {"mode": "detect"}}}'
$ curl "https://api.example.com/api/apps/shop/waf/events?action=would-block&limit=50" -H "Authorization: Bearer $TOKEN"
```

> [!IMPORTANT]
> **Never from the API:** removing the WAF engine from the server (`sudo cipi waf uninstall`).

### Security Scanner

[The Security Scanner](https://cipi.sh/docs/security-scanner) per app: scans, reports, the register of issues, the app's own errors.

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/secscan` | `secscan-view` |
| `GET` | `/api/apps/{name}/secscan` | `secscan-view` |
| `POST` | `/api/apps/{name}/secscan` — `{engines?, errors?, profile?, schedule?, at?, day?, notify?, min_severity?}` *(job)* | `secscan-manage` |
| `PUT` | `/api/apps/{name}/secscan` — `{settings}` | `secscan-manage` |
| `DELETE` | `/api/apps/{name}/secscan` — `{purge?}` *(job)* | `secscan-manage` |
| `POST` | `/api/apps/{name}/secscan/scan` — `{profile?, pentest_confirmed?}` *(job)* | `secscan-manage` |
| `GET` | `/api/apps/{name}/secscan/issues` — `?status=&severity=&category=` | `secscan-view` |
| `PUT` | `/api/apps/{name}/secscan/issues/{code}` — `{status, note?}` | `secscan-manage` |
| `GET` | `/api/apps/{name}/secscan/reports` | `secscan-view` |
| `GET` | `/api/apps/{name}/secscan/reports/{id}` | `secscan-view` |
| `GET` | `/api/apps/{name}/secscan/report` | `secscan-view` |
| `GET` | `/api/apps/{name}/secscan/reports/{id}/page` — `?format=` | `secscan-view` |
| `GET` | `/api/apps/{name}/secscan/errors` | `secscan-view` |
| `GET` | `/api/secscan/tools` | `secscan-view` |
| `POST` | `/api/secscan/tools/install` — `{engines?}` *(job)* | `secscan-manage` |
| `POST` | `/api/secscan/tools/update` *(job)* | `secscan-manage` |
| `PUT` | `/api/secscan/wpscan-token` — `{token}` | `secscan-manage` |
| `DELETE` | `/api/secscan/wpscan-token` | `secscan-manage` |

A scan is a job that ends with the report's summary — grade, score, new, reopened and fixed issues. The `pentest` profile submits the app's forms: it needs `pentest_confirmed: true`, and is never scheduled. `GET …/secscan/reports/{id}/page?format=html|md|text` answers the report for people; the HTML prints to PDF.

> [!IMPORTANT]
> The WPScan token travels on standard input and is never read back. A scan reaches the server's own apps only: no field names another target.

### Balancers

[Balancers](https://cipi.sh/docs/balancer): one name, several servers behind it — HTTP and TCP.

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/balancers` | `balancer-view` |
| `GET` | `/api/balancers/{balancer}` | `balancer-view` |
| `POST` | `/api/balancers` — `{name, tcp?, domain?, port?, backends, aliases?, scheme?, method?, health?, health_tcp?, proxy_protocol?, allow?}` *(job)* | `balancer-manage` |
| `PUT` | `/api/balancers/{balancer}` — `{config}` *(job)* | `balancer-manage` |
| `POST` | `/api/balancers/{balancer}/backends/{backend}/drain` *(job)* | `balancer-manage` |
| `POST` | `/api/balancers/{balancer}/backends/{backend}/undrain` *(job)* | `balancer-manage` |
| `PUT` | `/api/balancers/{balancer}/maintenance` — `{enabled}` *(job)* | `balancer-manage` |
| `PUT` | `/api/balancers/{balancer}/domain` — `{domain, aliases?}` *(job)* | `balancer-manage` |
| `POST` | `/api/balancers/{balancer}/ssl` — `{force_https?}` *(job)* | `balancer-manage` |
| `GET` | `/api/balancers/{balancer}/stats` — `?lines=` | `balancer-view` |
| `POST` | `/api/balancers/{balancer}/check` *(job)* | `balancer-manage` |
| `DELETE` | `/api/balancers/{balancer}` *(job)* | `balancer-manage` |

`PUT /api/balancers/{balancer}` takes any part of a balancer — `method`, `backends`, `health`, `canary`, `routes`, `options` — and leaves the rest. `{backend}` in a path is a backend's label, address or id.

```bash
$ curl -X POST https://api.example.com/api/balancers/shop/backends/web1/drain -H "Authorization: Bearer $TOKEN"
$ curl -X POST https://api.example.com/api/balancers/shop/backends/web1/undrain -H "Authorization: Bearer $TOKEN"
```

### Optimizer

[Cipi Optimizer](https://cipi.sh/docs/optimizer): rules that change what an app answers — redirects, pages, translations, performance.

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/optimizer` | `optimizer-view` |
| `GET` | `/api/optimizer/engine` | `optimizer-view` |
| `POST` | `/api/optimizer/engine/install` *(job)* | `optimizer-manage` |
| `GET` | `/api/apps/{name}/optimizer` | `optimizer-view` |
| `GET` | `/api/apps/{name}/optimizer/rules` | `optimizer-view` |
| `POST` | `/api/apps/{name}/optimizer/init` | `optimizer-manage` |
| `PUT` | `/api/apps/{name}/optimizer/rules` — `{rules?}` *(job)* | `optimizer-manage` |
| `PUT` | `/api/apps/{name}/optimizer` — `{enabled}` *(job)* | `optimizer-manage` |
| `POST` | `/api/apps/{name}/optimizer/preview` — `{path, rules?}` | `optimizer-view` |
| `GET` | `/api/apps/{name}/optimizer/versions` | `optimizer-view` |
| `POST` | `/api/apps/{name}/optimizer/rollback` — `{version?}` *(job)* | `optimizer-manage` |
| `GET` | `/api/apps/{name}/optimizer/tm/{lang}` | `optimizer-view` |
| `PUT` | `/api/apps/{name}/optimizer/tm/{lang}` — `{entries}` | `optimizer-manage` |
| `GET` | `/api/apps/{name}/optimizer/missing` — `?lang=` | `optimizer-view` |
| `DELETE` | `/api/apps/{name}/optimizer/missing` | `optimizer-manage` |
| `POST` | `/api/apps/{name}/optimizer/images` — `{formats?, quality?}` *(job)* | `optimizer-manage` |

Rules sent with `PUT …/optimizer/rules` are checked, compiled, applied, and written to the app's `optimizer.json` as the app's user. `POST …/optimizer/preview` with `{path, rules?}` answers the page as the app makes it, as a visitor would get it, and the diff — for rules that are not applied yet, too.

### Traffic and analytics

[Traffic](https://cipi.sh/docs/traffic) from the access log, and [Analytics](https://cipi.sh/docs/analytics) kept per app for up to 24 months.

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/traffic` — `?range=` | `metrics-view` |
| `GET` | `/api/apps/{name}/traffic` — `?range=&top=` | `metrics-view` |
| `GET` | `/api/traffic/timing` | `metrics-view` |
| `PUT` | `/api/traffic/timing` — `{enabled}` *(job)* | `metrics-manage` |
| `GET` | `/api/analytics` | `analytics-view` |
| `GET` | `/api/apps/{name}/analytics` — `?range=&from=&to=&top=` | `analytics-view` |
| `POST` | `/api/apps/{name}/analytics` — `{retention?, ip_days?, returning_days?, anonymize?}` *(job)* | `analytics-manage` |
| `PUT` | `/api/apps/{name}/analytics` — `{settings}` | `analytics-manage` |
| `DELETE` | `/api/apps/{name}/analytics` — `{purge?}` *(job)* | `analytics-manage` |
| `POST` | `/api/apps/{name}/analytics/purge` — `{before?}` *(job)* | `analytics-manage` |
| `GET` | `/api/analytics/geo` | `analytics-view` |
| `POST` | `/api/analytics/geo/update` *(job)* | `analytics-manage` |

`GET /api/apps/{name}/analytics` takes `range` (`today`, `yesterday`, `24h`, `7d`, `30d`, `90d`, `12m`, `24m`) or `from` and `to` (`YYYY-MM-DD`), and `top`. It answers `totals`, `previous`, `timeline`, `statuses`, `countries`, `paths`, `referrers`, `ips`, `browsers`, `systems`, `devices`.

> [!IMPORTANT]
> **Never from the API:** loading a country list from a file of the server (`sudo cipi analytics geo update --file=`).

### Point-in-time recovery and slow queries

[Point-in-time recovery](https://cipi.sh/docs/point-in-time-recovery) of MariaDB and MySQL databases, and [the slow query log](https://cipi.sh/docs/slow-queries) with its digest.

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/dbs/pitr` | `dbs-view` |
| `POST` | `/api/dbs/pitr` — `{days?}` *(job)* | `dbs-manage` |
| `DELETE` | `/api/dbs/pitr` — `{restart?}` *(job)* | `dbs-manage` |
| `POST` | `/api/dbs/pitr/base` — `{database?}` *(job)* | `dbs-manage` |
| `GET` | `/api/dbs/{name}/pitr` | `dbs-view` |
| `POST` | `/api/dbs/{name}/pitr/recover` — `{to?, ago?, as?, skip_refused?}` *(job)* | `dbs-manage` |
| `GET` | `/api/dbs/slowlog` | `dbs-view` |
| `PUT` | `/api/dbs/slowlog` — `{seconds?, no_index?}` *(job)* | `dbs-manage` |
| `DELETE` | `/api/dbs/slowlog` *(job)* | `dbs-manage` |
| `GET` | `/api/dbs/slowlog/digest` — `?app=&db=&range=&top=` | `dbs-view` |
| `POST` | `/api/dbs/slowlog/clear` *(job)* | `dbs-manage` |

`POST /api/dbs/{name}/pitr/recover` takes `to` (`YYYY-MM-DD HH:MM:SS`, the server's clock) or `ago` (`15m`, `2h`, `1d`), `as` and `skip_refused`. It always recovers into a **new** database; the job's `result` holds its name, user and password, once.

> [!IMPORTANT]
> **Never from the API:** turning recovery off *and deleting its history* (`sudo cipi db pitr off --purge`). The slow log's digest shows the shape of each query, never its values.

### WordPress

[WordPress per app](https://cipi.sh/docs/wordpress-updates): what is installed, updates with a snapshot and a rollback, a one-time link into wp-admin.

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/wordpress` | `wordpress-view` |
| `GET` | `/api/apps/{name}/wordpress` | `wordpress-view` |
| `POST` | `/api/apps/{name}/wordpress/update` — `{what?, only?, no_snapshot?}` *(job)* | `wordpress-manage` |
| `POST` | `/api/apps/{name}/wordpress/update-db` *(job)* | `wordpress-manage` |
| `GET` | `/api/apps/{name}/wordpress/snapshots` | `wordpress-view` |
| `POST` | `/api/apps/{name}/wordpress/rollback` — `{snapshot?}` *(job)* | `wordpress-manage` |
| `POST` | `/api/apps/{name}/wordpress/login` — `{user?}` | `wordpress-manage` |

`POST …/wordpress/login` answers `{url, user, expires_in: 60, once: true}`: the link is in that answer and nowhere else, and each one raises a notification.

### Docker services

[Docker services](https://cipi.sh/docs/docker-services) beside the apps — a preset, any image, a Compose project from Git or from a compose file the server checks — published on `127.0.0.1` only.

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/docker` | `docker-view` |
| `GET` | `/api/docker/presets` | `docker-view` |
| `POST` | `/api/docker/install` *(job)* | `docker-manage` |
| `POST` | `/api/docker/services` — `{name, memory?, cpus?, app?, env?}` and one of `{preset, tag?}`, `{image, port, volume?, command?}`, `{git, branch?, path?}`, `{staged: true}` *(job)* | `docker-manage` |
| `PUT` | `/api/docker/staged/{service}` — `{compose, env?}`: the compose file's text, read and checked; `{ok, containers}` or `{ok: false, errors}` | `docker-manage` |
| `POST` | `/api/docker/keys/{service}` — the deploy key of a private repository | `docker-manage` |
| `PUT` | `/api/docker/registries/{registry}` — `{username, password}` | `docker-manage` |
| `DELETE` | `/api/docker/registries/{registry}` | `docker-manage` |
| `GET` | `/api/docker/services/{service}` | `docker-view` |
| `GET` | `/api/docker/services/{service}/env` | `docker-manage` |
| `POST` | `/api/docker/services/{service}/start` *(job)* | `docker-manage` |
| `POST` | `/api/docker/services/{service}/stop` *(job)* | `docker-manage` |
| `POST` | `/api/docker/services/{service}/restart` *(job)* | `docker-manage` |
| `GET` | `/api/docker/services/{service}/logs` — `?lines=&container=` | `docker-view` |
| `POST` | `/api/docker/services/{service}/pull` *(job)* | `docker-manage` |
| `DELETE` | `/api/docker/services/{service}` — `{purge?}` *(job)* | `docker-manage` |

> [!IMPORTANT]
> **The compose file that runs is Cipi's, whatever is asked.** An image gets the file Cipi writes — `127.0.0.1`, limits, its own folder; a project's file is read as `nobody` and [checked](https://cipi.sh/docs/docker-services#checks) by the core before anything runs. A compose file goes to the command's standard input with every line, a registry's password on standard input too — never on a command line or in a job. A compose file or a folder *of the server* stays the shell's. `GET …/env` answers the values of a service's variables and asks for `docker-manage`.

### Mailer

[Cipi Mailer](https://cipi.sh/docs/mailer): an SMTP service to send mail through, for your domains.

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/mailer` | `mailer-view` |
| `GET` | `/api/mailer/check` — `?domain=` | `mailer-view` |
| `POST` | `/api/mailer/install` — `{hostname, port?, implicit?}` *(job)* | `mailer-manage` |
| `PUT` | `/api/mailer/port` — `{port, implicit?}` | `mailer-manage` |
| `PUT` | `/api/mailer/access` — `{addresses}` | `mailer-manage` |
| `DELETE` | `/api/mailer/access` | `mailer-manage` |
| `PUT` | `/api/mailer/enabled` — `{enabled?}` | `mailer-manage` |
| `POST` | `/api/mailer/tls` *(job)* | `mailer-manage` |
| `GET` | `/api/mailer/domains` | `mailer-view` |
| `POST` | `/api/mailer/domains` — `{domain, limit?, selector?}` | `mailer-manage` |
| `GET` | `/api/mailer/domains/{domain}` | `mailer-view` |
| `PUT` | `/api/mailer/domains/{domain}/limit` — `{limit}` | `mailer-manage` |
| `POST` | `/api/mailer/domains/{domain}/rotate` | `mailer-manage` |
| `DELETE` | `/api/mailer/domains/{domain}` | `mailer-manage` |
| `GET` | `/api/mailer/users` | `mailer-view` |
| `POST` | `/api/mailer/users` — `{user, limit?}` | `mailer-manage` |
| `POST` | `/api/mailer/users/{user}/password` | `mailer-manage` |
| `DELETE` | `/api/mailer/users/{user}` | `mailer-manage` |
| `PUT` | `/api/mailer/relay` — `{host, port?, user, password}` | `mailer-manage` |
| `DELETE` | `/api/mailer/relay` | `mailer-manage` |
| `POST` | `/api/mailer/test` — `{from, to}` | `mailer-manage` |
| `GET` | `/api/mailer/queue` | `mailer-view` |
| `POST` | `/api/mailer/queue/flush` | `mailer-manage` |
| `DELETE` | `/api/mailer/queue/{id}` | `mailer-manage` |
| `DELETE` | `/api/mailer/queue` | `mailer-manage` |
| `GET` | `/api/mailer/log` — `?lines=&domain=&hours=` | `mailer-view` |

A password — of the user made with a domain, of a new user, a reset one — is in the answer that made it, once: these routes answer at once and are never jobs. A relay's password travels on standard input.

```bash
$ curl -X POST https://api.example.com/api/mailer/domains \
    -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
    -d '{"domain": "example.com", "limit": 2000}'
$ curl "https://api.example.com/api/mailer/check?domain=example.com" -H "Authorization: Bearer $TOKEN"
```

> [!IMPORTANT]
> **Never from the API:** removing the service (`sudo cipi mailer uninstall`).

### Storage

[Cipi Storage](https://cipi.sh/docs/storage): S3 object storage on the server, shared between apps.

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/storage` | `storage-view` |
| `POST` | `/api/storage/install` *(job)* | `storage-manage` |
| `GET` | `/api/storage/buckets` | `storage-view` |
| `POST` | `/api/storage/buckets` — `{name, quota?, max_objects?}` | `storage-manage` |
| `GET` | `/api/storage/buckets/{bucket}` | `storage-view` |
| `PUT` | `/api/storage/buckets/{bucket}/quota` — `{quota, max_objects?}` | `storage-manage` |
| `DELETE` | `/api/storage/buckets/{bucket}` | `storage-manage` |
| `GET` | `/api/storage/keys` | `storage-view` |
| `POST` | `/api/storage/keys` — `{name}` | `storage-manage` |
| `GET` | `/api/storage/keys/{key}` | `storage-view` |
| `DELETE` | `/api/storage/keys/{key}` | `storage-manage` |
| `PUT` | `/api/storage/buckets/{bucket}/keys/{key}` — `{scope?}` | `storage-manage` |
| `DELETE` | `/api/storage/buckets/{bucket}/keys/{key}` | `storage-manage` |
| `PUT` | `/api/storage/buckets/{bucket}/apps/{name}` — `{scope?, no_env?}` | `storage-manage` |
| `DELETE` | `/api/storage/buckets/{bucket}/apps/{name}` | `storage-manage` |
| `PUT` | `/api/storage/buckets/{bucket}/lifecycle` — `{expire_days?, prefix?, abort_days?}` | `storage-manage` |
| `DELETE` | `/api/storage/buckets/{bucket}/lifecycle` | `storage-manage` |
| `PUT` | `/api/storage/buckets/{bucket}/cors` — `{origins}` | `storage-manage` |
| `DELETE` | `/api/storage/buckets/{bucket}/cors` | `storage-manage` |
| `PUT` | `/api/storage/buckets/{bucket}/public` — `{domain}` *(job)* | `storage-manage` |
| `DELETE` | `/api/storage/buckets/{bucket}/public` | `storage-manage` |
| `PUT` | `/api/storage/endpoint` — `{domain}` *(job)* | `storage-manage` |
| `DELETE` | `/api/storage/endpoint` | `storage-manage` |

```bash
$ curl -X POST https://api.example.com/api/storage/buckets \
    -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"name": "media", "quota": "20G"}'
$ curl -X PUT https://api.example.com/api/storage/buckets/media/apps/shop \
    -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"scope": "read-write"}'
```

A key's secret is in the answer of `POST /api/storage/keys`, once.

> [!IMPORTANT]
> **Never from the API:** reading a key's secret again, `export` and `import` of a bucket, `uninstall`, and the folder the data lives in.

### Encryption, SSH port, real IP, swap and log forwarding

The server itself: [encryption at rest](https://cipi.sh/docs/encryption) (read-only), [the SSH port](https://cipi.sh/docs/ssh-port), [the visitor's real address](https://cipi.sh/docs/real-ip), [swap](https://cipi.sh/docs/swap) and [log forwarding](https://cipi.sh/docs/log-forwarding) (read-only, and a test line).

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/swap` | `status-view` |
| `PUT` | `/api/swap/size` — `{size}` *(job)* | `services-manage` |
| `PUT` | `/api/swap` — `{enabled}` *(job)* | `services-manage` |
| `PUT` | `/api/swap/swappiness` — `{value}` *(job)* | `services-manage` |
| `GET` | `/api/encryption` | `status-view` |
| `GET` | `/api/ssh/port` | `ssh-view` |
| `PUT` | `/api/ssh/port` — `{port}` *(job)* | `ssh-manage` |
| `POST` | `/api/ssh/port/confirm` *(job)* | `ssh-manage` |
| `POST` | `/api/ssh/port/revert` *(job)* | `ssh-manage` |
| `GET` | `/api/firewall/real-ip/sources` | `firewall-view` |
| `PUT` | `/api/firewall/real-ip/proxy` — `{addresses, header?}` *(job)* | `firewall-manage` |
| `PUT` | `/api/firewall/real-ip/tunnel` — `{header?}` *(job)* | `firewall-manage` |
| `PUT` | `/api/firewall/real-ip/cdn` — `{cdn}` *(job)* | `firewall-manage` |
| `PUT` | `/api/firewall/real-ip/url` — `{url, header?}` *(job)* | `firewall-manage` |
| `PUT` | `/api/firewall/real-ip/proxy-protocol` — `{addresses, port?}` *(job)* | `firewall-manage` |
| `GET` | `/api/logs/forward` | `status-view` |
| `POST` | `/api/logs/forward/test` | `services-manage` |

> [!IMPORTANT]
> **Never from the API:** a disk's key — `enable`, `unlock`, `lock`, `passphrase`, `disable` of encryption; moving the SSH port in one step (only the two-step form exists here); pointing the logs at a server or turning forwarding off.

## Examples

```bash
$ export CIPI_API_URL=https://api.example.com CIPI_API_TOKEN=<token>
$ H="Authorization: Bearer $CIPI_API_TOKEN"

$ curl -sS "$CIPI_API_URL/api/apps" -H "$H" -H "Accept: application/json"

$ curl -sS -X POST "$CIPI_API_URL/api/apps" -H "$H" -H "Content-Type: application/json" \
    -d '{"domain":"shop.example.com","repository":"git@github.com:you/shop.git","branch":"main","octane":true,"engine":"mariadb"}'
{"job_id":"9f1c…","status":"pending"}

$ curl -sS -X POST "$CIPI_API_URL/api/apps/shop/deploy" -H "$H"
$ curl -sS "$CIPI_API_URL/api/jobs/9f1c…" -H "$H"      # poll until completed

$ curl -sS -X PUT "$CIPI_API_URL/api/apps/shop/env" -H "$H" -H "Content-Type: application/json" \
    -d '{"set":{"APP_DEBUG":"false"},"unset":["LEGACY_KEY"]}'
$ curl -sS -X PUT "$CIPI_API_URL/api/apps/shop/env" -H "$H" -H "Content-Type: application/json" \
    -d '{"order":["APP_NAME","APP_ENV","APP_KEY","APP_DEBUG","APP_URL","DB_CONNECTION", "…every key"]}'

$ curl -sS -X POST "$CIPI_API_URL/api/apps/shop/artisan" -H "$H" -H "Content-Type: application/json" \
    -d '{"command":"cache:clear"}'

$ curl -sS -X POST "$CIPI_API_URL/api/apps/shop/proxies" -H "$H" -H "Content-Type: application/json" \
    -d '{"prefix":"/api/","upstream":"http://127.0.0.1:3000","strip_prefix":true}'
```

A database backup through the API is a **real** backup. For a dump people can share, use the [anonymizer](https://cipi.sh/docs/anonymizer).

## Host integration

The API runs as `www-data` and calls `cipi` through `/etc/sudoers.d/cipi-api`, an explicit allowlist of subcommands with their exact argument shapes, checked with `visudo -cf` whenever a migration or `sudo cipi self-update` regenerates it, and split into rules of at most 40 commands because sudo-rs (the `sudo` of Ubuntu 26.04) refuses longer lists. Vault and MariaDB credentials stay inside Cipi, never in PHP. Its FPM pool has its own `open_basedir`.

| Symptom | Fix |
| --- | --- |
| HTTP 500 on `/docs` or `/mcp` after an update | `sudo cipi api fix-permissions`, then `sudo cipi api status` |
| `sudo: a terminal is required` | `sudo cipi self-update` regenerates the allowlist |
| `sudo: I'm sorry www-data. I'm afraid I can't do that` on new endpoints (e.g. metrics) | The allowlist is older than the command. `sudo cipi self-update` rewrites it, split into rules of 40 commands for sudo-rs on Ubuntu 26.04 and validated with `visudo` first; check with `sudo -l -U www-data` |
| Panel says backups aren't configured | Compare `ls -l /etc/cipi/backup.json` with `sudo -u www-data sudo -n /usr/local/bin/cipi backup status --json` |

## Audit trail

The API keeps its own record of who did what through it — the panel, scripts, `cipi-cli`, the SDK and AI assistants over MCP. A request is recorded when it **changes** something (`POST`, `PUT`, `PATCH`, `DELETE`), **reads a secret** (an app's `.env`, its Composer `auth.json`, the backup key, the audit trail itself) or is **refused** (`401`, `403`). Over MCP, every tool call is recorded, with the tool's name. Other reads are not recorded.

| Field | What it says |
| --- | --- |
| `seq`, `created_at` | Sequence number and time (UTC) |
| `event` | `api.request`, `api.read` (a secret), `mcp.call` (a tool, with its name), `auth.denied` |
| `method`, `path`, `status` | The request and its answer |
| `token_id`, `token_name`, `ip` | The token used and the address it came from |
| `actor`, `actor_ip` | Who the client says it acts for (`X-Cipi-Actor`), and where that person is (`X-Cipi-Actor-Ip`): the panel sends the e-mail of who is signed in and the address of their browser — it calls the API from its own server, often `127.0.0.1`, which is all `ip` can say; `cipi-cli` sends your user name, the SDK what you set. **Claimed**, not verified: the token and `ip` are what the server knows |
| `app`, `job_id` | The app the request was about, and the job it queued |
| `prev_hash`, `hash` | SHA-256 of the previous record and of this one: a hash chain |

| Method | Path | Ability |
| --- | --- | --- |
| `GET` | `/api/audit-log?days=7&app=&token=&event=&method=&status=4xx&actor=&ip=&source=all&include_audit_reads=1&page=&per_page=` | `audit-view` |
| `GET` | `/api/audit-log/verify` (walks the chain: `records`, `first_seq`, `last_seq`, `chain` `ok`, `empty` or `broken`, `broken_at`; the server's ledger under `server`) | `audit-view` |

**Changes made on the server itself.** The list also holds the server's [ledger of who changed what](https://cipi.sh/docs/compliance#audit) — every `sudo cipi …` run over SSH, by cron or by a timer that changed something — merged by time with the API's records (`source=all`, the default). A server record has `source: server`, `event: cli.action`, `origin`, `operator` (the user who logged in), `key` (the SSH key of the session), `ip` (its address), `action`, `command` (without its secrets) and `app`. What the panel itself ran on the server is left out of the merged list — the API's own record says more — and shown with `source=server`. `source=api` lists the API's records alone, as do the filters only the API knows (`token`, `method`, `status`, an API `event`); `event=cli.action` lists the server's. `meta.sources` says what each side holds, and why the server's are missing (a server that does not have the ledger yet: `sudo cipi self-update`). `include_audit_reads=0` leaves out who opened the trail itself — still recorded.

Records are kept in the API's database for `CIPI_AUDIT_RETENTION_DAYS` (365 by default, 30 at least) and sent to syslog as `cipi-api` (`CIPI_AUDIT_SYSLOG=false` turns that off). On the server, rsyslog copies them into `/var/log/cipi/audit.log`, owned by root: the web server user can delete rows from its own database, but not that file. The [compliance report](https://cipi.sh/docs/compliance) (`admin_audit`) matches the two by sequence number, so a deleted record shows up as a gap. The panel shows the trail under **Server → Audit trail**; `cipi-cli audit-log` and `$cipi->auditLog()` read it too.

## IP allowlist

Restrict REST and MCP clients by source IP. `/etc/cipi/api-ip-whitelist` holds one IPv4/IPv6 address or CIDR per line; `*` or no file allows all. Rejected clients get `403 {"error":"IP not allowed","ip":"…"}`.

```bash
$ sudo cipi api ip-whitelist show [--json]
$ sudo cipi api ip-whitelist add 203.0.113.10
$ sudo cipi api ip-whitelist set --ips=203.0.113.0/24,2001:db8::/32
$ sudo cipi api ip-whitelist allow-all
```

At the install, `sudo cipi api api.example.com --allow-ips=203.0.113.10` starts with the list in place. In a terminal Cipi asks for it; Enter is everyone.

Over REST (`/api/ip-whitelist`), `PUT` adds the caller's IP when tightening the list unless `ensure_client_ip: false`, so you can't lock yourself out by accident. The file is replaced atomically.

## What the panel may do to the server

Most of what a token does stays in the apps. A few commands reach further: they are a way into the server that stays after the panel is closed. `access-commands` says whether the panel, and every token, may run them:

```bash
$ sudo cipi api access-commands             # on or off, and what they are   (--json)
$ sudo cipi api access-commands off         # only from a shell of this server
$ sudo cipi api access-commands on          # from the panel too   (--yes without a terminal)
```

| With the commands off, the panel cannot | At the server's shell |
| --- | --- |
| Add an SSH key to the `cipi` user | `sudo cipi ssh add` |
| Trust another server's key, or send apps to one | `sudo cipi sync trust`, `sudo cipi sync push` |
| Join Tailscale or NetBird, turn on Tailscale SSH | `sudo cipi zt tailscale enable`, `sudo cipi zt netbird enable`, `sudo cipi zt tailscale ssh enable` |
| Add, change or remove a backup destination, read the encryption key | `sudo cipi backup destination add`, `sudo cipi backup key show` |
| Turn off the signature check of updates or shorten their delay | `sudo cipi self-update policy` |
| Let another address call a restricted API | `sudo cipi api ip-whitelist add` |

Off, the commands are not in the panel's sudoers, and they refuse the panel themselves. The API answers `403` before anything runs, with the line to run:

```json
{"code": "access_commands_off", "command": "sudo cipi ssh add '<public key>'"}
```

What makes the server stricter stays the panel's: a key removed, a network left, an address taken out of the list, a longer delay. The switch itself is changed from a shell of the server, never from the panel or the API.

| The server | The commands are |
| --- | --- |
| **The API or the panel installed with Cipi 6.1.0 or later** | Off, until you turn them on |
| **Installed before, then updated** | On, so nothing you use stops. `sudo cipi pending`, `sudo cipi status` and the panel's Overview ask you to choose, `on` or `off`, until you do |

> [!IMPORTANT]
> Turn them off unless you use Transfer, SSH keys or the mesh network from the panel. After turning them off on a server that had them on, look at what is there: `sudo cipi ssh list`, `sudo cipi backup status`.

It needs Cipi 6.1.0, `cipi/api` 1.65 and, to see the commands in place of the forms, version 5.4 of the panel.

## MCP server

`/mcp` exposes the server to AI assistants: apps, deploys and audit, domains, SSL, redirects, proxies, Node, databases, search, limits, disk, `cipi.yml`, server management, the optional packages and the firewall (read-only: `PackageList`, `FirewallStatus`, which with `ip` says where that address is banned and until when), the Rust toolchain and the names held under a wildcard (read-only: `RustStatus`, `NginxWildcards`), the page cache of an app (`PageCacheShow`, `PageCacheUpdate`, `PageCacheCookies`, `PageCachePurge`, `PageCacheClear`), the PHP settings of the server and of an app (`PhpIniShow`, `PhpIniSet`, `PhpIniUnset`), the WordPress object cache (read-only: `ObjectCacheShow`), the PHP of an Octane app (`OctanePhpShow`, `OctanePhpSwitch`), Valkey per app (read-only: `ValkeyList`), how an app is doing inside (read-only: `AppStatus`), copies of an app (`AppClone`), the [SBOM](https://cipi.sh/docs/sbom) of an app (read-only: `AppSbom`), the [audit trail](https://cipi.sh/docs/api#audit-trail) (read-only: `AuditLog`, which also needs `audit-view`), [SES, S3, RDS, ElastiCache and SQS](https://cipi.sh/docs/aws) for an app (`AwsStatus`, read-only with `aws-view`; `AwsMail`, `AwsStorage` and `AwsData` — the database, the cache or the queues on or off — with `aws-manage`), an app on [Lambda](https://cipi.sh/docs/serverless) (`Serverless`: status, doctor and logs with `serverless-view`; deploy and the environment with `serverless-manage` — turning it on or off and the cutover are not MCP actions), logs, Artisan and job polling. `AppCreate` and `AppEdit` take `shared_dirs` and `switch`. A token with `mcp-access` covers every tool. Async tools return a `job_id` to poll with `JobShow`; log tools prepend a production warning and redact secrets.

With Cipi 6 an assistant also gets, each under the abilities of its area:

| Area | Tools | Not given to an agent |
| --- | --- | --- |
| [Shield and the WAF](https://cipi.sh/docs/shield) | `ShieldList`, `ShieldShow`, `ShieldApply`, `ShieldHarden`, `WafEvents` | Installing or removing the WAF engine |
| [Security Scanner](https://cipi.sh/docs/security-scanner) | `SecscanList`, `SecscanStatus`, `SecscanScan`, `SecscanIssues`, `SecscanIssueMark`, `SecscanReport`, `SecscanErrors` | The `pentest` profile; the WPScan token |
| [Balancers](https://cipi.sh/docs/balancer) | `BalancerList`, `BalancerShow`, `BalancerApply`, `BalancerDrain`, `BalancerUndrain`, `BalancerStats` | Creating and deleting a balancer |
| [Optimizer](https://cipi.sh/docs/optimizer) | `OptimizerStatus`, `OptimizerShow`, `OptimizerPreview`, `OptimizerApply` | — |
| [Traffic](https://cipi.sh/docs/traffic), [analytics](https://cipi.sh/docs/analytics) | `TrafficList`, `TrafficShow`, `AnalyticsList`, `AnalyticsShow` | Turning analytics on or off, deleting what was counted |
| Databases | `DbPitrStatus`, `DbPitrRecover` (always into a new database), `DbSlowlogDigest` | Turning [recovery](https://cipi.sh/docs/point-in-time-recovery) or [the slow log](https://cipi.sh/docs/slow-queries) on or off |
| [WordPress](https://cipi.sh/docs/wordpress-updates) | `WordpressList`, `WordpressStatus`, `WordpressUpdate`, `WordpressRollback` | A login link into wp-admin |
| [Docker services](https://cipi.sh/docs/docker-services) | `DockerList`, `DockerAdd` (a preset, or one image with its port) | A Compose project, a command, variables, a registry; a service's secrets; removing one |
| [Mailer](https://cipi.sh/docs/mailer) | `MailerStatus`, `MailerCheck`, `MailerDomains`, `MailerDomainShow`, `MailerQueue`, `MailerLog` | Anything that sends mail or makes a password |
| [Storage](https://cipi.sh/docs/storage) | `StorageStatus`, `StorageBuckets`, `StorageBucketShow`, `StorageBucketCreate`, `StorageLink` | A key and its secret; deleting a bucket; opening it to the world |
| [Encryption](https://cipi.sh/docs/encryption) | `EncryptionStatus` | Everything else: a disk's key is the server's shell |

The right column is deliberate. What an assistant can't undo, what hands out a secret, and what reaches people outside the server — a mail, a login link, a public bucket — stays with a person, at the panel or the shell.

```bash
$ claude mcp add --transport http cipi-api https://api.example.com/mcp \
    --header "Authorization: Bearer <token>"
```

Setup for Cursor, VS Code, Claude Desktop and others is in [MCP servers](https://cipi.sh/docs/mcp).

## The `cipi/api` package

`sudo cipi api <domain>` provisions everything (`/opt/cipi/api`, Nginx, SSL, SQLite job queue, `cipi-queue.service`). For custom setups:

```bash
$ composer require cipi/api
$ php artisan vendor:publish --tag=cipi-config
$ php artisan vendor:publish --tag=cipi-assets
$ php artisan migrate
$ php artisan cipi:seed-api-user
$ php artisan cipi:token-create
```

Requires PHP 8.3+ and Laravel 12.41+ or 13. The panel reads `CIPI_APPS_JSON=/etc/cipi/apps.json` (or the `apps-public.json` projection). Abilities live in `config/cipi.php`.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
