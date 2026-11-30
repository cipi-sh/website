# Update & remove

> Keep the web panel current with Composer and migrations, upgrade it, repair an install or remove it, and keep each server's API in step with it.

URL: https://cipi.sh/docs/gui-maintenance · Last updated: 2026-11-28 · Section: Web panel

## Update

The panel is the `cipi/gui` Composer package, so updating is Composer plus migrations.

| Command | What it does | When |
| --- | --- | --- |
| `sudo cipi gui update` | `composer update cipi/gui`, migrations, theme refresh | Routine updates |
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

## Remove

```bash
$ sudo cipi gui remove      # alias: uninstall
$ sudo cipi gui remove --force  # no confirmation
```

Removes the vhost, FPM pool, scheduler, app, config and the panel's certificate (one still used by an app is kept). Servers and apps are untouched: the panel is only an API client. A panel on the Cloudflare tunnel must come off it first (`sudo cipi zt hostname remove --gui`). The API on each server stays; remove it with [`sudo cipi api remove`](https://cipi.sh/docs/api) if nothing else uses it.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
