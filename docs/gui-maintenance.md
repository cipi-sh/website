# Update & remove

> Keep the web panel current with Composer and migrations, upgrade it, repair an install or remove it, and keep each server's API in step with it.

URL: https://cipi.sh/docs/gui-maintenance · Last updated: 2026-12-22 · Section: Web panel

## Update

The panel is the `cipi/gui` Composer package, so updating is Composer plus migrations. Every server with a panel does it by itself at night. It installs the latest [release](https://github.com/cipi-sh/gui/releases), never the code in development (from Cipi 6.0.5).

| Command | What it does | When |
| --- | --- | --- |
| `sudo cipi gui update` | The latest release of `cipi/gui`, migrations, theme refresh | Now, without waiting for the night |
| `sudo cipi gui upgrade` | Rebuilds the app code from scratch | Major releases, or a drifted install |
| `sudo cipi gui refresh-theme` | Recompiles the theme only | After a theme tweak |

> [!TIP]
> Keep the panel and each server's API current together (`sudo cipi gui update`, `sudo cipi api update`) so forms and lists match what servers offer.

## Operations

| Command | What it does |
| --- | --- |
| `sudo cipi gui status` | Installed or not, domain, health of its services |
| `sudo cipi gui fix-permissions` | Repairs the FPM `open_basedir` and runtime permissions; run it on permission or autoload errors after an update |
| `sudo cipi gui reset-user` | Rewrites an admin's e-mail, name and password and clears their 2FA (alias `reset-password`); with [2FA required](https://cipi.sh/docs/gui-install#two-factor-required) they set it up again at the next sign-in. For other accounts, *Reset 2FA* in Team does it from the panel |

Locked out by [SSO-only](https://cipi.sh/docs/gui-sso)? `sudo cipi gui sso only off` brings password sign-in back first.

## Move the panel to another server

The panel keeps everything it knows in its own database: its users with their 2FA and passkeys, the servers it manages and their API tokens, teams, connectors, notification settings. Moving it takes two commands, not an afternoon of adding every server again.

On the server the panel runs on now:

```bash
$ sudo cipi gui export
✓ Panel exported: /root/cipi-gui-old-20261206_101500.tar.gz.enc (184K)
```

On the new server, with the panel installed (`sudo cipi gui panel.example.com`), copy the archive over and:

```bash
$ sudo cipi gui import cipi-gui-old-20261206_101500.tar.gz.enc
```

| | |
| --- | --- |
| What the archive holds | The panel's database, the `APP_KEY` that decrypts the tokens in it, and the single sign-on settings |
| How it is protected | Encrypted with a passphrase you choose (asked, or `--passphrase-stdin` for scripts); keep the file as you keep the API tokens it holds |
| What the import does | Keeps the new panel's own database and key aside, puts the old ones in, and migrates them to the panel installed there |
| What it does not move | The panel's domain and certificate: the new server has its own, from `sudo cipi gui <domain>` |
| `--output=FILE` / `--yes` | Where to write the archive / no question before replacing the new panel's data |

The servers the panel manages keep their addresses. An API that admits clients by address ([IP allowlist](https://cipi.sh/docs/api#cipi-api-ip-whitelist)) has to admit the new panel's before it can reach it. The old panel keeps working until you remove it.

## Remove

```bash
$ sudo cipi gui remove      # alias: uninstall
$ sudo cipi gui remove --force  # no confirmation
```

Removes the vhost, FPM pool, scheduler, app, config and the panel's certificate (one still used by an app is kept). Servers and apps are untouched: the panel is only an API client. A panel on the Cloudflare tunnel must come off it first (`sudo cipi zt hostname remove --gui`). The API on each server stays; remove it with [`sudo cipi api remove`](https://cipi.sh/docs/api) if nothing else uses it.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
