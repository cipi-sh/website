---
title: Install Cipi on Webdock
description: A Webdock server with Cipi on it, from the web panel in one form (Cipi installs as the server starts) or by hand: the image, the key, the profile, then DNS, snapshots and what to check when something stops.
category: providers
order: 5
published: 2026-12-21
updated: 2026-12-21
howto: yes
keywords: laravel webdock, webdock vps laravel, install cipi webdock, laravel hosting denmark, gdpr laravel vps eu
related:
  - cipi-hetzner
  - cipi-vultr-linode-ovhcloud
  - deploy-laravel-ubuntu-vps
docs:
  - installation
  - gui-connectors
  - firewall
  - backups
faq:
  - Which image? | Ubuntu Noble (slug webdock-ubuntu-noble-cloud): Ubuntu 24.04 with no web server. Not a Perfect Server Stack (LAMP, LEMP): it already has a web server, and Cipi installs its own.
  - Does it work on any Webdock server? | On a KVM one, which is what Webdock makes today. A legacy LXD server of Webdock is a container: Cipi's installer stops there and says why.
  - Is Webdock good for GDPR? | Webdock is a Danish company and runs its servers in Denmark, so the data stays in the EU. Your obligations as controller stay yours.
  - Do I need the web panel for this? | No. The by-hand steps work with Webdock's dashboard and SSH alone. The optional [web panel](/features/web-panel) does the creation and the install in one form.
  - Can I resize the server later? | Yes: a new profile at Webdock keeps the disk and restarts the server. From the panel, Webdock's dry run comes first and a warning stops it.
  - What if the install from the panel fails? | Read /var/log/cipi-install.log on the server, and the Events tab of Webdock in the panel. The troubleshooting table above has the usual causes.
---
Webdock is a Danish provider with its own data centre in Denmark: the data of your apps stays in the EU. Its servers are KVM virtual machines, which is what Cipi needs, and its API lets the [web panel](/features/web-panel) create one that **installs Cipi as it starts**. Below, that way first, then the same by hand.

## Key ideas, in plain words {#ideas}

| Term | Meaning |
| --- | --- |
| **Profile** | Webdock's word for the plan: CPU, memory, disk and price |
| **Image** | What the server starts with. **Ubuntu Noble** is a clean Ubuntu 24.04; a **Perfect Server Stack** (LAMP, LEMP) comes with a web server, which Cipi would conflict with |
| **Shell user** | A user Webdock makes on the server for you, with your key |
| **Script** | A script kept in your Webdock account; Webdock runs it as root on a server, including once at creation |
| **SSH key** | How you log in: the public half goes to Webdock, the private half stays on your laptop ([basics](/guides/vps-ssh-dns-basics)) |

## Before you start {#before}

- A Webdock account with a payment method.
- An SSH key on your laptop (`ssh-keygen -t ed25519`), see [VPS, SSH and DNS basics](/guides/vps-ssh-dns-basics).
- A domain whose DNS you can edit.

## From the web panel, in one form {#panel}

1. **An API key.** On webdock.io: Account → the **API & Integrations** card → create a key from its menu, with a label, and the permissions for servers, snapshots, scripts, shell users, public keys and events. Webdock shows it once.
2. **The account in the panel.** Integrations → Webdock → paste the key. The panel checks it with Webdock before it saves it.
3. **Your key at Webdock.** Infrastructure → Webdock → **SSH keys** → *Add a key*, with your `id_ed25519.pub` (skip it if the key is already in the account).
4. **The server.** **Servers** → *New server*: a location, a profile, the image **Ubuntu Noble** (already chosen), **Install Cipi as it starts** (already ticked) and **the key of the cipi user**: the one you just added.

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/infra-webdock-new-light.webp" width="512" height="636" alt="New server on Webdock in the panel: Ubuntu Noble, Install Cipi as it starts, the key of the cipi user" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/infra-webdock-new.webp" width="512" height="636" alt="New server on Webdock in the panel: Ubuntu Noble, Install Cipi as it starts, the key of the cipi user" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>A new Webdock server from the panel: the image and the box are already chosen; the key is the one you will log in with as <code>cipi</code>.</figcaption>
</figure>

The panel writes a script to your Webdock account for that key, `Cipi install · <key>` (one per key, used again for the next server), and Webdock runs it as root once the server is up:

```bash
apt-get update
apt-get -y full-upgrade                                                    # Ubuntu up to date first
wget -O - https://cipi.sh/setup.sh | SSH_PUBKEY='ssh-ed25519 AAAA…' bash   # the installer, unattended
# all of it in /var/log/cipi-install.log
```

The panel shows Webdock at work; **Check again** asks how it stands until the server is up. The install itself takes about ten minutes more. Then:

```bash
$ ssh cipi@203.0.113.10                    # the key you chose
$ sudo cipi pending                        # a restart due after the update? It says so
$ sudo cipi api api.example.com            # the API, for the panel to reach the server
$ sudo cipi api token create --name=gui --full-access
```

And in the panel: **Servers → Add server**, with the API's address and that token. The panel refuses Cipi on an image with a web server, and without a key; untick the box for a server without Cipi.

## By hand {#by-hand}

1. **Create the server** in Webdock's dashboard: your location and profile, the image **Ubuntu Noble**, not a Perfect Server Stack.
2. **A shell user with your key and Passwordless Sudo**, from the server's Shell Users page at Webdock, as Webdock's own guides do for other control panels.
3. **Install**, as that user:

```bash
$ ssh you@203.0.113.10
$ sudo -i
$ apt update && apt full-upgrade -y        # Ubuntu up to date first
$ reboot
$ ssh you@203.0.113.10                     # a minute later
$ sudo -i
$ wget -O - https://cipi.sh/setup.sh | bash
$ ssh cipi@203.0.113.10                    # afterwards
```

At its default SSH level (high), Cipi lets only `cipi` log in over SSH: from now on, log in as `cipi` with the key you gave the installer. The level, and what it changes, is on [Installation](/docs/installation#ssh-level).

## DNS and first app {#dns}

Create the `A`/`AAAA` records and follow [the main guide](/guides/deploy-laravel-ubuntu-vps) from step 4.

```bash
$ dig +short shop.example.com      # must print the server IP
```

## Webdock extras that fit {#extras}

| Need | Use |
| --- | --- |
| A way back before a big change | A snapshot, from Webdock's dashboard or the panel (Servers → *Take a snapshot*); it is restored from the same places |
| More room | A new profile at Webdock: the disk is kept, the server restarts. From the panel, Webdock's dry run comes first |
| Off-site backups | `sudo cipi backup` to an S3-compatible bucket at another provider, or another region ([backups to S3](/guides/backup-vps-s3)) |
| A second server | Move or replicate apps with [`sudo cipi sync`](/guides/migrate-server-cipi-sync) |

> [!tip] **From the web panel.** The **Webdock** connector lists the servers of the account with each Cipi server named, starts, reboots and stops them, takes and restores snapshots, changes profiles, manages shell users, SSH keys and scripts, and shows the account's events. See [Connectors](/docs/gui-connectors#webdock).

## Troubleshooting {#troubleshooting}

| Problem | Fix |
| --- | --- |
| Installer stops: container detected | A legacy LXD server of Webdock (the panel shows its kind: `container`): make a new server, which is KVM |
| The panel refuses Cipi on the image | The image has a web server (a Perfect Server Stack): choose Ubuntu Noble |
| No `cipi` user after ten minutes | Read `/var/log/cipi-install.log`: while Cipi is not installed, a shell user made at Webdock still logs in. The Events tab of Webdock in the panel says whether the script ran |
| `Permission denied (publickey)` after the install | Log in as `cipi`, with the key you chose for it |
| Certificate fails | DNS not pointing at the server yet, or port 80 closed |
| Notification e-mail never arrives | If outbound port 25 is closed, send through an SMTP service on 587 |
