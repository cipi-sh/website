# SSH port

> Change the SSH port of a server at install or later: both ports answer until you confirm from the new one, and an unconfirmed change reverts by itself.

URL: https://cipi.sh/docs/ssh-port · Last updated: 2026-12-19 · Section: Security

SSH answers on port 22 unless you say otherwise — at install, or any time after. Moving the port of the one door into a server is how people lock themselves out, so Cipi does it **in two steps**: both ports answer until you've come in through the new one and said so.

The SSH port, in two steps:

```console
$ sudo cipi ssh port 2222
✓ SSH answers port 2222 too — port 22 still works
  1. Keep this session. In another terminal:  ssh -p 2222 cipi@<this server>
  2. From that session:  cipi ssh port confirm   — port 22 is closed then
  Not confirmed within 10 minutes, it goes back to 22 alone by itself.
$ sudo cipi ssh port confirm
[ERROR] This session did not come in through port 2222 (it came through 22)
  — from the new session:
$ sudo cipi ssh port confirm
✓ SSH answers port 2222 — port 22 is closed
```

```bash
$ sudo cipi ssh port                 # the port, and a change that waits to be confirmed   (--json)
$ sudo cipi ssh port 2222            # SSH answers 22 and 2222 — for ten minutes
$ ssh -p 2222 cipi@your-server       # come in through the new port…
$ sudo cipi ssh port confirm         # …and close the old one
$ sudo cipi ssh port revert          # or give the change up
```

## At install

```bash
$ wget -O - https://cipi.sh/setup.sh | SSH_PORT=2222 bash
```

`SSH_PORT` is 22, or a port from 1024 to 65535. The server comes up with SSH on that port only, the firewall open for it and fail2ban watching it. Without it, 22 — and nothing changes for anyone.

## Afterwards: two steps

```bash
$ sudo cipi ssh port 2222
  ✓ SSH answers port 2222 too — port 22 still works
  1. Keep this session. In another terminal:  ssh -p 2222 cipi@<this server>
  2. From that session:  cipi ssh port confirm   — port 22 is closed then
  Not confirmed within 10 minutes, it goes back to 22 alone by itself. To give it up now: cipi ssh port revert
```

**Step one** opens the new port next to the old one: sshd listens on both, the firewall lets both in. Your current session stays as it is.

**Step two** is yours: open a *second* terminal, sign in through the new port, and run `confirm` from there. Cipi checks that the session asking really came in through the new port — a `confirm` typed in the old session is refused, because it proves nothing.

Only then is the old port closed — in sshd, in the firewall, in fail2ban, and in the SSH hostname of a [Cloudflare tunnel](https://cipi.sh/docs/zero-trust) if the server has one.

**A change nobody confirms goes back by itself** after ten minutes (`--minutes=` for more). If your provider's firewall, your office's network or a typo keeps you out of the new port, you do nothing: wait, and the server is as it was.

```bash
$ sudo cipi ssh port revert         # don't wait: back to the port of before, now
```

## What to open first

Cipi opens the new port in the **server's** firewall. It can't open it in what sits in front of the server:

- **Your provider's firewall** — a security group on AWS, a cloud firewall on Hetzner, DigitalOcean, Vultr. Add the new port there *before* step one.
- **Your own network.** Some offices and hotels let only 22, 80 and 443 out.

Both mistakes cost you ten minutes, not the server: that's what the two steps are for.

## Why move it, and what it doesn't do

A server on port 22 gets thousands of login attempts a day from scripts that try every address on the internet. On another port, nearly all of that noise is gone: quieter logs, fewer bans to keep, less to read when something real happens.

It is **not** what keeps anyone out. What does is what Cipi sets up already — [keys only, no passwords, no root login](https://cipi.sh/docs/ssh-keys), fail2ban — and, if you want the door invisible, [SSH reachable only over a private network](https://cipi.sh/docs/mesh-network). A port number is found by a scan in seconds.

## Your tools after the move

```bash
$ ssh -p 2222 cipi@your-server
$ scp -P 2222 file cipi@your-server:
```

Or once, in `~/.ssh/config`:

```bash
Host your-server
    Port 2222
    User cipi
```

App users' SSH and SFTP use the same port: tell whoever deploys or uploads. [`cipi sync`](https://cipi.sh/docs/sync) to this server takes `--port=`. Git deploys aren't affected — the server calls your Git provider, not the other way round.

## In one step

```bash
$ sudo cipi ssh port 2222 --now
```

No second port, nobody to confirm: the old port is closed at once. For the installer and for **a console that isn't SSH** — your provider's web console — where there is no session to lose. Not from an SSH session, unless you like suspense.

## From the API, the SDK and cipi-cli

Only the two-step form exists outside the shell: nothing remote can close the port it didn't come through.

| | |
| --- | --- |
| **[REST API](https://cipi.sh/docs/api)** | `GET /api/ssh/port`; `PUT /api/ssh/port` `{port}` (step one — on the server, `cipi ssh port move <n>`: the two-step change and nothing else, so the panel's sudoers line can end in a plain `*` that sudo-rs on Ubuntu 26.04 matches, and still never reach `--now`); `POST /api/ssh/port/confirm`; `POST /api/ssh/port/revert`. Abilities `ssh-view`, `ssh-manage` |
| **[PHP SDK](https://cipi.sh/docs/php-sdk)** | `$cipi->sshPort()->get()`, `->move(2222)`, `->confirm()`, `->revert()` |
| **[cipi-cli](https://cipi.sh/docs/cli-client)** | `cipi-cli ssh-port show`, `ssh-port move 2222`, `ssh-port confirm`, `ssh-port revert` |

From the API, `confirm` can't see which port *you* came in through — the request arrives over HTTPS, so it takes your word. It still checks that SSH answers on the new port on the server itself, but only you can know that the way in from outside works: **sign in through the new port first, then confirm.** If you don't, the ten minutes are still there to save you.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
