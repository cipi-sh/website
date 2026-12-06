# Server commands & updates

> Everyday commands for a Cipi server: cipi status, credentials export, the nightly self-update and shell completion, with every sensitive action logged.

URL: https://cipi.sh/docs/server-commands · Last updated: 2026-12-04 · Section: Server & runtime

The everyday commands for the server itself.

Server status and updates:

```console
$ sudo cipi status
Cipi 5.18.0  production  203.0.113.10  up 6 weeks
  CPU 18%    RAM 66% of 7.8 GB    Disk 40% of 154 GB    Apps 6
  ● nginx  ● php8.6-fpm  ● mariadb  ● postgresql  ● valkey  ● supervisor
$ sudo cipi self-update --check
Installed 5.15.0, latest 5.18.0
$ sudo cipi self-update
Migrations 5.15.0 → 5.18.0 … done
✓ Cipi 5.18.0
```

| Command | Shows or does |
| --- | --- |
| `sudo cipi status` | CPU, RAM, disk, services, PHP versions, apps, pending items |
| `sudo cipi disk` | Disk usage of the server and each app ([Disk usage](https://cipi.sh/docs/disk)) |
| `sudo cipi pending` | What needs a human ([Stack upgrades](https://cipi.sh/docs/stack-upgrades#pending)) |
| `sudo cipi server ip` | The server's address: public, internal, the one you declared ([the address](https://cipi.sh/docs/installation#address)) |
| `sudo cipi version` | Installed Cipi version |
| `sudo cipi help [topic]` | Every command, grouped |

## Credentials

```bash
$ sudo cipi credentials                  # root, MariaDB, PostgreSQL, Valkey, Meilisearch, backup key
$ sudo cipi credentials export > cipi.csv  # CSV for any password manager
$ sudo cipi reset root-password
$ sudo cipi reset db-password [--engine=pgsql]
$ sudo cipi reset valkey-password        # restarts the shared Valkey
```

Run the export from your laptop (`ssh cipi@server sudo cipi credentials export > cipi.csv`) so no copy stays on the server. Every show or export is logged and notified (`credentials_show`). Secrets are stored encrypted ([Vault](https://cipi.sh/docs/vault)).

## Updating Cipi

```bash
$ sudo cipi self-update --check
$ sudo cipi self-update
$ sudo cipi self-update policy   # signed releases only, a delay — optional
```

1. **Download** — from GitHub
   `sudo cipi self-update` downloads the new version of Cipi from GitHub.
2. **Back up** — /opt/cipi.bak.<timestamp>
   The current installation is copied to `/opt/cipi.bak.<timestamp>`, so you can go back.
3. **Replace CLI** — scripts and libraries
   The CLI's scripts and libraries are replaced.
4. **Migrations** — in order, each idempotent
   Migrations bring older servers up to date, in order. Each is safe to run twice.
5. **Done** — apps untouched
   Your apps keep running throughout: no deploy, no restart of your code.

Updates never deploy your apps or touch their code and data. Migrations bring existing servers in line with new defaults (a security setting, a new hook); each one is written to be safe to re-run and to degrade to a warning instead of breaking the update. A nightly job (03:50) applies updates automatically; run it yourself first if you'd rather watch. To install only releases signed by a trusted key, or to wait some hours before a new release lands, see [Safer self-updates](https://cipi.sh/docs/self-update) — both optional, both off by default. What changed in each release: [History](https://cipi.sh/docs/history) and the [changelog on GitHub](https://github.com/cipi-sh/cipi/blob/master/CHANGELOG.md).

## Tab completion

Installed for you for bash and zsh, for root and the `cipi` user, in login and non-login shells (`su`, tmux), including after `sudo`:

```bash
$ sudo cipi dep<Tab>          # → deploy
$ sudo cipi deploy sh<Tab>    # → shop  shopstg   (your apps)
$ sudo cipi completion zsh --print # the script, for another user or rc file
```

It completes commands, sub-commands, flags, help topics and app names.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
