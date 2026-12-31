# Server sync & migration

> Move, copy or replicate whole apps between Cipi servers: configuration, deploy keys, workers, crontab, database and storage, in AES-256 encrypted archives.

URL: https://cipi.sh/docs/sync · Last updated: 2026-12-31 · Section: Backups & monitoring

Move, copy or replicate whole apps between Cipi servers: configuration, deploy keys, workers, crontab, and optionally database and storage. Archives are **encrypted with AES-256** and a passphrase, so credentials are safe at rest and in transit. Migrating providers becomes one command.

Server sync:

```console
$ sudo cipi sync push --host=203.0.113.20 --with-db --with-storage --import
→ Encrypted archive, sent over SSH, imported on the target
✓ Config files
✓   Database (mariadb, 842 MB)
✓   Storage (1.2 GB)
✓ 'shop'
```

1. **Export** — encrypted archive
   On the old server, the apps (settings, keys, workers, optionally database and storage) are packed into an archive encrypted with your passphrase.
2. **Transfer** — rsync over SSH
   The archive is copied to the new server with rsync over SSH, between servers that trust each other.
3. **Import** — apps created or updated
   On the new server, the apps are created (or updated if they exist), with the same users, PHP versions and workers.
4. **DNS + SSL** — switch when ready
   When you're ready, point DNS at the new server and issue certificates there.

## Commands

| Command | Does |
| --- | --- |
| `sudo cipi sync push [apps] --host=IP [--port=22] [--with-db] [--with-storage] [--import]` | Export + transfer + import in one go |
| `sudo cipi sync check --host=IP [--port=22] [--json]` | Can this server push there: its key accepted, Cipi answering. Nothing is sent |
| `sudo cipi sync pubkey [--raw]` | This server's sync key (`--raw`: the key and nothing else) |
| `sudo cipi sync trust [--key="ssh-ed25519 …"]` | On the target: let that key push here |
| `sudo cipi sync untrust --key="ssh-ed25519 …"` | On the target: take it back out |
| `sudo cipi sync export [apps] [--with-db] [--with-storage] [--output=FILE\|FOLDER]` | Write an encrypted archive |
| `sudo cipi sync import <archive> [apps] [--update] [--deploy] [--yes]` | Create (or update) apps from it |
| `sudo cipi sync list <archive>` | Inspect an archive without importing |

No app named means every app of the server. `export`, `import` and `list` take the [passphrase](https://cipi.sh/docs/sync#passphrase) with `--passphrase=…` or `--passphrase-stdin`, or ask for it at a terminal.

## Trust between two servers

A push signs in to the target over SSH as its `cipi` user, with the source's own key (`/home/cipi/.ssh/id_ed25519`, made when Cipi was installed). The target has to know that key first:

```bash
# on the source
$ sudo cipi sync pubkey
# on the target: paste it, or pass it
$ sudo cipi sync trust
$ sudo cipi sync trust --key="ssh-ed25519 AAAA… cipi@old-server"
# back on the source: is the way open?
$ sudo cipi sync check --host=203.0.113.20
✓ cipi@203.0.113.20:22 accepts this server's sync key — Cipi v5.18.0
```

`trust` takes one public key on one line and refuses anything else. A trusted key is a shell as `cipi` on the target: trust only the key of a server of yours, and take it back when the move is done — `sudo cipi sync untrust --key="…"`.

`check` says what is in the way, in words, and exits non-zero when the way is not open:

| It says | Meaning | Do |
| --- | --- | --- |
| *does not trust this server's sync key yet* | SSH answers, the key is refused | `sudo cipi sync trust` on the target |
| *does not answer over SSH* | Nothing at that address and port — from the source, not from your laptop | The address, the port, the target's firewall. Two servers on a private or [mesh](https://cipi.sh/docs/mesh-network) network reach each other on those addresses |
| *The host key … is not the one this server knows* | The target was rebuilt, or it is another machine | If it was rebuilt: `ssh-keygen -R <address>` as root on the source |
| *Cipi does not answer* | SSH works, `cipi` does not | Install Cipi on the target |
| *This server has no sync key* | `/home/cipi/.ssh/id_ed25519` is missing | `sudo -u cipi ssh-keygen -t ed25519 -f /home/cipi/.ssh/id_ed25519 -N ""` |

## The passphrase

The archive is encrypted with a passphrase before it leaves the source. At least 8 characters, and four ways to give one:

| How | When |
| --- | --- |
| Asked at the prompt (twice for `export`) | By hand, at a terminal |
| `--passphrase-stdin` | A cron job or a script of yours: the first line of standard input — piped from a password manager, or `< /etc/cipi/.sync_passphrase` in root's crontab, with the file `chmod 400` and owned by root |
| `--passphrase="…"` | The same, on the command line — where it is in the process list and in the line sudo writes to `auth.log`. Prefer `--passphrase-stdin` |
| `--auto-passphrase` (with `--import`) | A push that also imports: the source makes a passphrase for that one transfer and hands it to the target's import over the same SSH connection. It is never shown, never stored, and in no command line or log. Both servers on a current Cipi |

`--auto-passphrase` is what the [web panel](https://cipi.sh/docs/sync#panel), the API, cipi-cli and the SDK use: there is nothing to type and nothing to keep. It goes with `--import` only — an archive left on the target for later would be one nobody can open — and if the import fails, the archive is removed from the target and the push fails with it.

`--passphrase-stdin` works with `export`, `import` and `list`, and is the only way they read standard input: a passphrase piped in without it (`printf 'pw\npw\n' | sudo cipi sync export`) is not read.

```bash
$ pass show cipi/sync | sudo cipi sync export shop --with-db --output=/root/backups/shop.tar.gz.enc --passphrase-stdin
$ pass show cipi/sync | sudo cipi sync list /root/backups/shop.tar.gz.enc --passphrase-stdin
```

With `sudo`, a `<` redirect is opened by your own shell, not by root. A file only root can read is read by root: `sudo cat /etc/cipi/.sync_passphrase | sudo cipi sync …`, or a line in root's crontab, as in the [nightly archive](https://cipi.sh/docs/sync#recipes).

`--output` is the archive's name — `shop.tar.gz.enc`, or `shop.tar.gz` and Cipi adds `.enc` — or a folder, where the archive goes as `cipi-sync-<host>-<time>.tar.gz.enc`. Without it the archive is in `/tmp`. A folder that is not there, or that cannot be written, is said before anything is exported.

`export` settles the passphrase before it starts: a passphrase that is too short, two typed ones that differ, or no way to get one stop the command before any database is dumped or any `.env` is copied.

> [!NOTE]
> Without a terminal — cron, a pipeline, `ssh` without `-t`, the panel — Cipi asks nothing. `export`, `import` and `list` with no passphrase say what to pass (`No terminal to ask for the passphrase: --passphrase=… or --passphrase-stdin`); a push with a missing passphrase, a key that is not trusted or a target that does not answer stops with a message too, instead of a prompt nobody would see.

## What travels

| Item | Included |
| --- | --- |
| `.env`, `auth.json`, `deploy.php` | Always |
| App types | Laravel, custom, [WordPress](https://cipi.sh/docs/wordpress-apps), [Symfony](https://cipi.sh/docs/symfony-apps), [Laravel Rust](https://cipi.sh/docs/laravel-rust) and [Laravel Go](https://cipi.sh/docs/laravel-go) apps. Plain Node apps are [not moved yet](https://cipi.sh/docs/sync#limits) |
| Deploy key, SSH config, known hosts | Always: the same key keeps working on GitHub |
| Workers, crontab, PHP version, limits, cipi.yml auto-apply | Always |
| Database dump | `--with-db`. For WordPress, Symfony, Laravel Rust and Laravel Go apps: the database linked to the app. For an app on SQLite: its file |
| [A database elsewhere](https://cipi.sh/docs/create-app#database-elsewhere) | Never its data. The address and the login go with the `.env`: the app reads the same database from the new server, which that database has to let in |
| `shared/storage` | `--with-storage`. For a WordPress app: its uploads (`wp-content/uploads`, `web/app/uploads` on Bedrock, `public/content/uploads` on Radicle), and on Radicle Acorn's `storage` (logs and sessions) |
| Cipi's `wp-config.php` | Always, as it was (WordPress) |
| Certificates | Never: run `sudo cipi ssl install` after the DNS switch |

## Import: new vs existing apps

| | New app | Existing app (`--update`) |
| --- | --- | --- |
| User, directories, vhost, pool, workers | Created | Regenerated |
| Database credentials | **New** random password, written to `.env` | Target keeps its own |
| Rest of `.env` (`APP_KEY`, mail…) | From the archive | From the archive |
| Database data | Imported | Tables replaced |
| PHP version | As source (must be installed) | Migrated if it changed |

**WordPress, Symfony, Laravel Rust and Laravel Go apps** are not rebuilt piece by piece: the import runs `sudo cipi app create` with the options the app had, so the pool, the vhost, the blue/green slots and the Rust or Go toolchain are the ones a new app gets on this server. Then the archive goes over it: the deploy key, the `.env` with the new database (and Valkey) in it, the data, the uploads or the storage, Symfony's workers, the aliases and deploy settings.

| On the target, for these three | |
| --- | --- |
| Ports, PHP version, Valkey instance | The target's own |
| The webhook secret | The source's: the Git provider keeps signing with it |
| Reverb (Laravel Rust, Laravel Go) | Off: `sudo cipi app reverb enable <app>` |
| Inertia SSR (Laravel Rust) | Off when another app has it on the target, and said |
| Inertia SSR (Laravel Go) | Kept, on a port that is free on the target |
| A Laravel Rust or Laravel Go app's code | Compiled by its first deploy there: several minutes |

Pre-flight checks block an import that would clash with an existing app or domain. New passwords are printed once at the end. `push --import` imports with `--update`: apps that are already on the target are updated, the others created.

## From the panel, the API, cipi-cli and the SDK

The same push without a shell on either server. The server you start from is the **source**.

![Transfer tab of a server: step 1 What — every app or chosen apps, databases, uploaded files; step 2 Where — a server that is not in this panel, its SSH address and port, the key it has to trust and Check the connection](https://cipi.sh/img/gui/server-transfer-light.webp)

*Server → **Transfer**: the apps of `production` to a server outside the panel, which trusts this one first.*

**In the [web panel](https://cipi.sh/docs/gui-overview)**, the server page has a **Transfer** tab — a wizard in three steps:

| Step | What you do |
| --- | --- |
| **1 · What** | Every app of the server or the ones you tick, with **Databases** and **Uploaded files** or without |
| **2 · Where** | A server of the panel, or *A server that is not in this panel* and its address. Then **Check the connection**: the answer of `sudo cipi sync check`, in words |
| **3 · Encryption and transfer** | **Start the transfer**, after a confirmation that says what is sent and what is replaced. It runs as a job, with the command's output live |

| | |
| --- | --- |
| **A target that is in the panel** | Checking the connection adds the source's key to it, and the key is taken out again when the transfer ends — whatever its end. *Keep this server trusted* leaves it, for transfers that repeat. A key that was trusted before the wizard is left where it was |
| **A target that is not** | The page shows the source's key, its fingerprint and the command to run on the target (`sudo cipi sync trust`) |
| **The address** | The one *the source* reaches the target on over SSH. For a server of the panel it is suggested, and stays editable: a private or mesh address is often the right one |
| **Encryption** | `--auto-passphrase`: there is no passphrase field. It never passes through the panel |
| **Bring apps here** | On the server that receives: the other servers of the panel, each a link to *its* Transfer tab with this server chosen as the target |
| **Node apps** | Listed, greyed out: [not moved yet](https://cipi.sh/docs/sync#limits). A Laravel Rust app is not one of them: it is ticked like the others |
| **Who may** | **Manage** on the source — and on the target, when it is a server of the panel. The token needs the `sync-manage` ability |
| **Off on a new install** | With [`sudo cipi api access-commands`](https://cipi.sh/docs/api#access-commands) off on the source, the page shows the `sudo cipi sync push` to run there. Off on the target, it shows the key and the `sudo cipi sync trust` to run on it, then checks the connection |

| | |
| --- | --- |
| **API** | `GET /api/sync/key`, `POST /api/sync/check`, `POST` and `DELETE /api/sync/trust`, `POST /api/sync/push` (a job of type `sync-push`) — ability `sync-manage` ([endpoints](https://cipi.sh/docs/api#endpoints-sync)) |
| **cipi-cli** | `cipi-cli prod sync push --to staging --with-db` — `--to` names the target by its profile and does the trust for you. `sync check`, `sync key`, `sync trust --from prod`, `sync untrust` ([cipi-cli](https://cipi.sh/docs/cli-client#sync)) |
| **PHP SDK** | `$source->sync()->key()`, `$target->sync()->trust($key)`, `$source->sync()->ready($host)`, `$source->wait($source->sync()->push($host, ['shop'], withDb: true))` ([PHP SDK](https://cipi.sh/docs/php-sdk#server)) |

A transfer started this way is followed for up to two hours.

> [!IMPORTANT]
> `sync-manage` is as strong as `ssh-manage`: whoever holds a token with it can have the server send its apps — databases included — to a host of their choosing, and can let another server's key sign in as `cipi`. Tokens made from a list of abilities do not have it until they are created again. Exports to a file (`export`, `import`, `list`) stay at the server's shell: the API cannot ask for an archive at a path it names.

## Recipes

**Migrate a whole server** (e.g. AWS → Hetzner):

```bash
# on the new server: sudo cipi sync trust (paste the key from: sudo cipi sync pubkey on the old one)
$ sudo cipi sync check --host=NEW_IP
$ sudo cipi sync push --host=NEW_IP --with-db --with-storage --import
# on the new server, after pointing DNS:
$ sudo cipi ssl install shop && sudo cipi ssl install blog
```

**Warm standby every 6 hours** (data-loss window = interval):

```bash
0 */6 * * * /usr/local/bin/cipi sync push --host=STANDBY_IP --with-db --with-storage --import --auto-passphrase >> /var/log/cipi/sync.log 2>&1
```

If the primary fails: point DNS at the standby, `sudo cipi ssl install` each app, done.

**Portable nightly archive:**

```bash
0 3 * * * /usr/local/bin/cipi sync export --with-db --with-storage --output=/root/backups/cipi-$(date +\%F).tar.gz.enc --passphrase-stdin < /etc/cipi/.sync_passphrase
```

## What sync does not do

| | |
| --- | --- |
| **Node apps** | Plain Node frontends (`--node`) are not moved yet: an import skips them, by name. Create the app on the target — it deploys from Git — and move its database with [`sudo cipi db backup` / `restore`](https://cipi.sh/docs/databases) |
| **Database** | A full replace on the target, not a merge |
| **Storage** | A full extract: a file deleted on the source since the last sync stays on the target |
| **Certificates** | Issued on the target after DNS points at it |
| **History** | One copy, as of now. For point-in-time history use [Backups](https://cipi.sh/docs/backups) |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
