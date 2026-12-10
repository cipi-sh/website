# Stack upgrades

> Security patches for the whole stack without surprise restarts: Cipi upgrades Nginx, MariaDB, PostgreSQL, Valkey and Node.js one at a time, at a quiet hour.

URL: https://cipi.sh/docs/stack-upgrades · Last updated: 2026-12-10 · Section: Server & runtime

Security patches for the whole stack, without surprise restarts. Ubuntu's unattended upgrades would restart Nginx or a database whenever they run; Cipi takes those packages over and patches them at a quiet hour, one at a time, checking each one.

| Component | Patched by | When |
| --- | --- | --- |
| Ubuntu (kernel, libraries…) | unattended-upgrades | Daily |
| PHP | [cipi php upgrade](https://cipi.sh/docs/php#security) | Daily, 03:30 |
| Nginx, MariaDB (or MySQL), PostgreSQL, Valkey, Node.js, Composer, FrankenPHP | `sudo cipi autoupdate` | Nightly, 04:20 |
| CrowdSec, cloudflared, Tailscale, NetBird (while in use) | `sudo cipi autoupdate` | Nightly, 04:20 |
| Reboot for a new kernel | `sudo cipi reboot auto` | Off unless you turn it on |

## Nightly patches: `sudo cipi autoupdate`

```bash
$ sudo cipi autoupdate               # what's on, how the last run went
$ sudo cipi autoupdate off mariadb   # patch this one yourself
$ sudo cipi autoupdate on
$ sudo cipi autoupdate run [name]    # now
```

| Rule | Why |
| --- | --- |
| Patch releases only (`--only-upgrade`) | No major jumps overnight |
| Your config files are kept; `nginx -t` before reload | A patch never breaks the config |
| Node runtimes checked against SHA-256; Composer rolled back if it won't start | Verified binaries only |
| One at a time, databases last; skipped during a dump or deploy | No restart in the middle of your work |
| Octane builds stay on their PHP minor, health-checked, rolled back if silent | [FrankenPHP pinning](https://cipi.sh/docs/octane#cli-frankenphp) |
| Each upgrade notified; failures alert and show in `sudo cipi pending` | You always know |

Log: `/var/log/cipi/autoupdate.log`.

### The tools that guard the server and let you in

[CrowdSec](https://cipi.sh/docs/crowdsec), [cloudflared](https://cipi.sh/docs/zero-trust) (the Cloudflare Tunnel) and the [Tailscale or NetBird](https://cipi.sh/docs/mesh-network) client come from their vendors' apt repositories. Ubuntu's unattended upgrades don't follow those repositories, and none of these tools updates itself: Cipi starts cloudflared with its own updater off. So `sudo cipi autoupdate` patches them too, as the components `crowdsec`, `cloudflared`, `tailscale` and `netbird`:

```bash
$ sudo cipi autoupdate run cloudflared   # now
$ sudo cipi autoupdate off tailscale     # patch it yourself
```

| Rule | Why |
| --- | --- |
| Only while its feature is on: CrowdSec installed, Zero Trust enabled, the server's mesh network | A cloudflared or Tailscale installed for something else is yours |
| Only its own packages, from its own repository, `--only-upgrade`, configuration kept | Nothing else moves |
| Restarted only when the package didn't restart it | Its users notice a few seconds at most |
| **The way in is checked, not only the service**: cloudflared registers its connections again, the mesh client is back on its network, CrowdSec's engine answers and its bouncer runs | A service can run and still let nobody in |
| **A tool that doesn't come back within a minute is put back on the version it had**, and you get an urgent notification | With port 22 closed behind a [tunnel or a mesh](https://cipi.sh/docs/mesh-network#lock), a broken update would lock everybody out |

A failed update is retried the next night. Until then, `sudo cipi pending` names it, because the tool still runs without the newer fixes. The same list names an update waiting for a tool whose automatic update you switched off. A server where automatic updates were off for every component keeps these four off after upgrading Cipi.

## By hand

```bash
$ sudo cipi nginx upgrade [--yes]
$ sudo cipi db upgrade [mariadb|pgsql] [--yes]  # mariadb: MySQL's packages where it runs
$ sudo cipi service upgrade valkey [--yes]
$ sudo cipi service upgrade            # installed vs available
```

Package patterns are pinned (a loose match can't drag PHP in), vendor repositories are re-asserted if missing, and a lock prevents two upgrades from overlapping. These are not exposed to the panel: patching a database is an operator decision.

## What needs you: `sudo cipi pending`

A server can be fully patched and still run last month's kernel. `sudo cipi pending` lists what an update can't do by itself, each with the command to run:

```bash
$ sudo cipi pending [--json]
```

| Item | Example |
| --- | --- |
| Reboot required | New kernel installed, old one running |
| Below a security release | PHP, Nginx, Composer, Node.js |
| Old binary still running | Nginx upgraded on disk, workers not yet replaced |
| Updates waiting | A component with autoupdate off, or whose last run failed, including CrowdSec, cloudflared, Tailscale and NetBird |
| Unmanaged code | PHP extensions built by hand or with PECL |
| App hygiene | Horizon installed but not running; apps on the shared Valkey |

Checked every morning; mailed when the list changes, and weekly while something stays on it. `sudo cipi status` shows it too.

## Reboots

```bash
$ sudo cipi reboot                    # needed? since when? which kernel?
$ sudo cipi reboot now [--yes]
$ sudo cipi reboot auto on --at=04:45  # only on nights one is required
$ sudo cipi reboot auto off           # back to rebooting by hand
```

Automatic reboots notify, warn two minutes ahead, and wait for the next night while a package install, dump, deploy or other `cipi` command is running.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
