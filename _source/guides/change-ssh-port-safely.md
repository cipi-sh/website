---
title: "Change the SSH port without locking yourself out"
seo_title: "Change the SSH port on Ubuntu without locking yourself out | Cipi"
description: "Moving SSH off port 22 is a five-minute job that goes wrong in a specific way: the new port doesn't answer and the old one is already closed. How to do it in two steps so that can't happen — both ports open until you've signed in through the new one — what to open in your provider's firewall first, what else follows the port (the firewall, fail2ban, tunnels, your tools), and what changing the port does and doesn't do for security."
seo_description: "Move SSH off port 22 safely: both ports stay open until you confirm from the new one, and an unconfirmed change reverts by itself."
lead: "Everyone who has changed an SSH port by hand has had the moment: the session closes, the new port doesn't answer, and the server is somewhere you can't reach. It's avoidable, and not by being careful."
category: security
order: 11
published: 2026-12-18
updated: 2026-12-18
howto: yes
keywords: change ssh port ubuntu, ssh port 22 change safely, sshd port ubuntu 24.04 ssh.socket, locked out after changing ssh port, ssh non standard port security, ufw fail2ban custom ssh port
docs:
  - ssh-port
  - ssh-keys
  - firewall
  - mesh-network
  - installation
related:
  - ssh-security-best-practices
  - tailscale-netbird-private-server-access
  - cipi-private-network
faq:
  - Does changing the port make SSH more secure? | Not by itself: a scan finds the new port in seconds. What it does is remove nearly all the automated login attempts, so your logs are quiet and a real attempt stands out. Security comes from keys-only logins, no root login and fail2ban — which Cipi sets up already.
  - Which port should I pick? | Any free port from 1024 to 65535 that your own networks let out. Avoid ports other software commonly uses (3306, 5432, 8080). 2222 is popular and scanned for that reason; something less obvious is quieter.
  - Why is it different on Ubuntu 24.04? | SSH is started by systemd's socket (ssh.socket), which listens on the port — changing sshd_config alone does nothing until the socket is regenerated. Cipi handles both.
  - What if I confirm and the new port doesn't work from outside? | Confirming from an SSH session requires that the session itself came in through the new port — that's the proof. If you can't get in through it, don't confirm: the change goes back by itself after ten minutes.
  - Will my deploys break? | No. Deploys are the server calling your Git provider. What changes is how people and tools reach the server: ssh, scp, SFTP clients, another server pushing with cipi sync.
  - Can I do it at install? | Yes: SSH_PORT=2222 in front of the installer. The server comes up on that port only.
---
## Why it goes wrong by hand {#why}

The manual recipe: edit `/etc/ssh/sshd_config`, restart sshd, open the port in UFW. The ways it fails:

- UFW wasn't updated first, and the new port is closed.
- Your **provider's** firewall doesn't let the new port in.
- On Ubuntu 24.04 the port belongs to `ssh.socket`, not to sshd — the edit did nothing, and you "fixed" it by removing port 22.
- Another file in `sshd_config.d` still says `Port 22`, or says another one.
- Fail2ban still watches 22.

Every one of them is discovered the same way: after the old port is gone.

## Do it in two steps {#steps}

```bash
$ sudo cipi ssh port 2222
  ✓ SSH answers port 2222 too — port 22 still works
  1. Keep this session. In another terminal:  ssh -p 2222 cipi@<this server>
  2. From that session:  cipi ssh port confirm   — port 22 is closed then
  Not confirmed within 10 minutes, it goes back to 22 alone by itself.
```

**Before** that command, open the new port in your provider's firewall — a security group, a cloud firewall — if you use one. Cipi opens the server's own; it can't reach the one in front of it.

Now, **in a second terminal**, keeping the first one open:

```bash
$ ssh -p 2222 cipi@your-server
$ sudo cipi ssh port confirm
  ✓ SSH answers port 2222 — port 22 is closed
```

`confirm` checks that the session asking **came in through the new port**. Typed in the old session, it's refused: that would prove nothing.

Only now does port 22 close — in sshd, in the firewall, in fail2ban, in a Cloudflare tunnel's SSH hostname if there is one.

## If it doesn't work {#fail}

You can't connect on 2222. A provider firewall, an office network that only lets 22 out, a typo.

**Do nothing.** After ten minutes the server is exactly as it was. Or, from the session you kept:

```bash
$ sudo cipi ssh port revert
```

The whole design is that the failure costs ten minutes instead of a rescue console.

## Tell your tools {#tools}

```
# ~/.ssh/config
Host shop-server
    HostName 203.0.113.5
    Port 2222
    User cipi
```

Then `ssh shop-server` and `scp file shop-server:` work without flags. Also update:

| | |
| --- | --- |
| **SFTP clients and IDEs** | The port, in each saved connection — app users' SFTP is on the same port |
| **Another Cipi server that pushes here** | `sudo cipi sync push … --port=2222` |
| **CI jobs that SSH in** | Their `ssh -p` or their action's `port:` input |
| **Database clients over an SSH tunnel** | The tunnel's port |
| **Monitoring that checks port 22** | It will now say SSH is down |

Git deploys aren't affected.

## At install {#install}

```bash
$ wget -O - https://cipi.sh/setup.sh | SSH_PORT=2222 bash
```

The server comes up with SSH on 2222 only. Open that port in the provider's firewall when you create the server.

## What it's worth {#worth}

A server on port 22 logs thousands of failed logins a day from scripts that try every address on the internet. On another port, almost none. That's the benefit: **quiet**. Fewer bans to keep, logs you can read, a real attempt that stands out.

It isn't a wall. Keys-only logins and no root login are the wall, and Cipi sets those up at install. If you want the door not to exist at all for the internet, [put SSH on a private network](/guides/tailscale-netbird-private-server-access) — then the port number stops mattering.
