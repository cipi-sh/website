# SSH keys

> The cipi admin user is key-only: no passwords, no root login. Add, list and remove SSH keys from the CLI, the API or the panel, with guards against lock-out.

URL: https://cipi.sh/docs/ssh-keys · Last updated: 2026-12-23 · Section: Security

The `cipi` user is the admin entry point: **key-only**, no passwords, no root login. Manage its keys from the CLI, with guards against locking yourself out.

## Admin keys

```bash
$ sudo cipi ssh list                    # keys, fingerprints, current-session marker
$ sudo cipi ssh add "ssh-ed25519 AAAA… john@laptop"
$ sudo cipi ssh rename 2 "john-macbook"
$ sudo cipi ssh remove 2
```

| Guard | Effect |
| --- | --- |
| Format validation, duplicate check | No broken or repeated keys |
| Current-session protection | You can't remove the key you're logged in with |
| Last-key protection | You can't remove the last key |
| Alerts | Every add, remove, rename notified with fingerprint and remaining count |

Also via REST (`GET|POST /api/ssh/keys`) and the panel. Adding a key from there needs [`sudo cipi api access-commands on`](https://cipi.sh/docs/api#access-commands): on a new install it is off, and the panel shows the command to run here.

## The hardening level

A server is installed at one of two [SSH levels](https://cipi.sh/docs/installation#ssh-level): high, the default this page describes, or low, where who logs in and how is left as the server's image has it.

```bash
$ sudo cipi ssh hardening            # the level, and what sshd actually applies
$ sudo cipi ssh hardening --json
$ sudo cipi ssh hardening high       # from low to high
```

Raising asks for a key of the `cipi` user first, so you are not locked out. The new `sshd_config` is tested on a copy, the old one is kept as a backup, and SSH is reloaded, not restarted: open sessions stay. Nothing lowers the level: that is an edit of `sshd_config`, yours to make.

To move SSH off port 22 — at install, or later in two steps that can't lock you out — see [the SSH port](https://cipi.sh/docs/ssh-port).

## App users' SSH and SFTP

Each app user can log in with its own password and keys; the server's admin keys always work for every app (`ssh shop@server` with your usual key). Decide per app, or for all of them, whether more is allowed from outside:

```bash
$ sudo cipi ssh apps               # every app: enabled or disabled
$ sudo cipi ssh apps disable shop  # from outside: admin keys only
$ sudo cipi ssh apps enable shop   # also its password and its own keys
$ sudo cipi ssh apps disable --all  # every app, and new apps from now on
```

| State | From another machine | From the server (deploys) |
| --- | --- | --- |
| Enabled | Admin keys, app password, app's own keys | Unchanged |
| Disabled | Admin keys only | Unchanged |

New servers create apps **disabled** (safer for agencies handing out SFTP rarely). Changes are validated with `sshd -t` on a copy and applied with a reload, so a bad config never replaces the live one. Removing a key with `sudo cipi ssh remove` revokes it for every app at once.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
