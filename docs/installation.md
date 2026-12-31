# Install Cipi

> Install Cipi with one command on a fresh Ubuntu 24.04 or 26.04 VPS: server requirements, SSH keys, what the installer sets up and how to log in afterwards.

URL: https://cipi.sh/docs/installation · Last updated: 2026-12-31 · Section: Start here

One command turns a fresh Ubuntu server into a hardened, production-ready host. This page covers what the server needs, the SSH key, the update before the installer, the installer and how you log in afterwards.

**Cipi Academy:** [Cipi Academy: the shell tour](https://cipi.sh/guides/cipi-academy-shell-tour), 10:51. From a fresh Ubuntu server to a live Laravel app with HTTPS, then every other command: apps, deploys, cipi.yml, domains, databases, cache, backups, the firewall, Zero Trust, monitoring and updates.

## Requirements

| Need | Why |
| --- | --- |
| **Ubuntu 24.04 or 26.04 LTS**, fresh install | Cipi owns the whole stack; an existing web stack would conflict |
| **Full VM or bare metal** (KVM, VMware, Hyper-V, Xen HVM) | Cipi tunes the firewall, swap and kernel, which needs its own kernel |
| **An IPv4 address**, ports 22, 80, 443 open | A public one, so Let's Encrypt and your visitors reach the server. A server on a private network installs too, with [its internal address](https://cipi.sh/docs/installation#address) |
| Root or sudo access | To install packages and harden SSH |

Works on DigitalOcean, Hetzner, AWS EC2, Vultr, Linode, Google Cloud, OVH, Scaleway, Webdock and any KVM or bare-metal host. The installer checks the environment first: in a container (Docker, LXC, OpenVZ, WSL, OrbStack…) it stops and tells you why.

> [!WARNING]
> **Cipi is for real servers, not laptops.** A local VM or container may look like it works, but certificates, domains and deploys will not. See [Why not local?](https://cipi.sh/docs/design-decisions#why-not-local).

## Install

1. **SSH key** — on your laptop
2. **Update** — Ubuntu, then a restart
3. **Installer** — on the server
4. **Unattended** — for scripts and images
5. **Hardening** — what gets secured
6. **Log in** — as cipi, credentials saved

The installer, start to finish:

```console
$ wget -O - https://cipi.sh/setup.sh | bash
Cipi 5.18.0 installer
✓ Ubuntu 24.04 LTS on KVM, public IPv4 203.0.113.10
Paste your SSH public key:
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIK3f…q9 you@laptop
✓ Key accepted  SHA256:3f9cQd…4Ws
Add another SSH public key? [y/N]
Plan: nginx, PHP 8.6, MariaDB, Valkey, Supervisor, Fail2ban, UFW, Certbot, Deployer
SSH:  cipi with your key only; root login disabled; passwords off
Proceed with the installation? [Y/n] y
Packages and services … done
Hardening: SSH, UFW, Fail2ban … done
✓ Installed in 9m 41s
Root      User: root      Password: ••••••••••••••••
MariaDB   User: root      Password: ••••••••••••••••
Valkey    User: default   Password: ••••••••••••••••
Have you saved these credentials? [y/N] y
Where are your repositories? 1) GitHub 2) GitLab 3) Bitbucket 4) Azure DevOps (Enter to skip)
Install the panel API now? [y/N]   Install the web GUI on this server now? [y/N]
```

### 1. Get your SSH public key

On **your computer** (not the server), print your public key, or create one if you have none:

```bash
$ cat ~/.ssh/id_ed25519.pub                       # existing key
$ ssh-keygen -t ed25519 -C "you@example.com"     # create one (Enter = default path)
```

Copy the whole `ssh-ed25519 AAAA… comment` line. Only the `.pub` file is public; never paste the private `id_ed25519`.

### 2. Update Ubuntu and restart

A provider's Ubuntu image is often weeks or months old. Bring it up to date and restart before you install, while the server is empty and nothing can be interrupted:

```bash
$ ssh root@your-server-ip
$ apt update && apt full-upgrade -y
$ reboot                          # the connection closes: log in again in a minute
```

On AWS, log in as `ubuntu` and run `sudo -s` first.

| Why first | What it changes |
| --- | --- |
| The installer starts Nginx, MariaDB, PHP-FPM and a hardened sshd | They start on the current OpenSSL, OpenSSH, glibc and kernel, not the image's, and no library is replaced under them a few hours later |
| Ubuntu's automatic updates are security fixes only | The other fixes (systemd, cloud-init, apt…) arrive with an update like this one, never on their own |
| A first boot is often still updating | The installer waits for apt up to five minutes; after the update there is nothing to wait for |
| A new kernel needs a restart | On an empty server it costs nothing. Later, `sudo cipi pending` tells you when one is due |

`full-upgrade`, not `upgrade`: it also installs a new kernel that comes with new packages. If apt asks about a configuration file the provider changed (`sshd_config`, say), keep the installed version: it is the default, and the one that lets you in today.

### 3. Run the installer on the server

```bash
$ ssh root@your-server-ip
$ wget -O - https://cipi.sh/setup.sh | bash
```

On AWS, `sudo -s` again. The installer then:

1. Asks how far to [harden SSH](https://cipi.sh/docs/installation#ssh-level) — Enter keeps the strict default — and for your public key (and any more: a second laptop, a colleague). Then which [database server](https://cipi.sh/docs/installation#database) you want: Enter keeps MariaDB. All of it before installing anything.
2. Shows its plan: IP, OS, SSH access, stack, passwords. Answer `n` and nothing has changed.
3. Installs Nginx, PHP, MariaDB (unless you chose none), Valkey, Supervisor, Composer, Deployer, Certbot, UFW and Fail2ban, and hardens SSH.
4. Prints the credentials (root, MariaDB, Valkey) and waits until you confirm you saved them.
5. Offers the optional extras: a Git provider token (so deploy keys and webhooks are set up for you), the panel API and the web panel.

### Unattended install

Pass the key in `SSH_PUBKEY` (several keys: one per line). Without a terminal the installer asks nothing. Set the variable on `bash`, the side of the pipe that runs the installer (or `export` it first): placed before `wget`, only `wget` would see it.

```bash
$ wget -O - https://cipi.sh/setup.sh | SSH_PUBKEY="ssh-ed25519 AAAA..." bash
```

| Variable | Meaning | Without it |
| --- | --- | --- |
| `SSH_PUBKEY` | The public key of the `cipi` user; several, one per line | Asked at a terminal |
| `SSH_HARDENING` | `high` or `low`: [the SSH level](https://cipi.sh/docs/installation#ssh-level) | `high` |
| `DATABASE` | `mariadb` or `none`: [the database server](https://cipi.sh/docs/installation#database) | `mariadb` |
| `SERVER_IP` | [The server's address](https://cipi.sh/docs/installation#address), when it is not the one the installer finds | Found by itself |

From cloud-init, the user data most providers take at creation, the [update](https://cipi.sh/docs/installation#update-first) comes first too. cloud-init upgrades Ubuntu (a `full-upgrade`), restarts if the update needs it, and runs the installer after:

```yaml
#cloud-config
package_update: true
package_upgrade: true
package_reboot_if_required: true
runcmd:
  - [bash, -c, 'wget -O - https://cipi.sh/setup.sh | SSH_PUBKEY="ssh-ed25519 AAAA..." bash > /var/log/cipi-install.log 2>&1']
```

## What the installer secures

| Area | Setting |
| --- | --- |
| SSH | Root login off; `cipi` user with **key only**; 3 attempts, 20 s grace; X11 off — at the default [level](https://cipi.sh/docs/installation#ssh-level) |
| Firewall | UFW allows only 22, 80, 443 |
| Brute force | Fail2ban with progressive bans |
| Patches | Unattended security upgrades |
| Secrets | Root, database and Valkey passwords are random and stored **encrypted** (AES-256) in `/etc/cipi/server.json` |
| Logs | Rotation and retention for app, security and HTTP logs ([Log retention](https://cipi.sh/docs/log-retention)) |

### The SSH level

The installer asks one question about SSH. **Enter keeps `high`**, and so does an install without a terminal: only an explicit `low` chooses the other.

| | High (default) | Low |
| --- | --- | --- |
| Who logs in | The `cipi` user only | Whoever the server's image already lets in: root, other users |
| How | With a key | As the image has it: keys, and passwords where it allows them |
| Root over SSH | Off | As the image has it |
| A key for `cipi` | Required | Optional |
| Everything else | Firewall, Fail2ban, patches, encrypted secrets | The same |

Low is for a server whose SSH access is decided somewhere else: a provider's bastion, a configuration tool, a team that logs in as root. It changes what Cipi writes to `sshd_config`, and nothing else.

```bash
$ wget -O - https://cipi.sh/setup.sh | SSH_HARDENING=low bash   # at install
$ sudo cipi ssh hardening            # the level, and what sshd applies
$ sudo cipi ssh hardening high       # raise a server installed low
```

A server installed low is [raised with one command](https://cipi.sh/docs/ssh-keys#hardening), once the `cipi` user has a key. No command lowers a server.

### The SSH port

SSH answers on 22 unless the installer is told otherwise:

```bash
$ wget -O - https://cipi.sh/setup.sh | SSH_PORT=2222 bash
```

`SSH_PORT` is 22, or a port from 1024 to 65535; the firewall and Fail2ban follow it. Open the port in your provider's firewall first. Later, [the port moves in two steps](https://cipi.sh/docs/ssh-port), so a mistake can't lock you out.

### The server's address

Cipi shows the address the server is reached at in its summaries, and checks DNS records against it before it asks for a certificate. The installer asks public services for it. When none answers — a server on a private network, in a VPC with no public address — it takes the address of the server's own network interface.

| The server | The address Cipi uses |
| --- | --- |
| Has a public address | That one |
| Is behind NAT: the public address is not on the server | The public one, with the internal one shown next to it |
| Is on a private network only | The internal one |
| You say which | `SERVER_IP=…` at install, `sudo cipi server ip <address>` later |

```bash
$ wget -O - https://cipi.sh/setup.sh | SERVER_IP=10.0.0.5 bash
$ sudo cipi server ip               # public, internal, and the one declared
$ sudo cipi server ip 10.0.0.5      # declare it
$ sudo cipi server ip auto          # forget it: found by itself again
```

> [!NOTE]
> Let's Encrypt validates from the public internet. A server only a private network reaches gets its certificates from [your company's ACME CA](https://cipi.sh/docs/ssl#acme), through [Cloudflare DNS](https://cipi.sh/docs/ssl#validation), or serves [a certificate of your own](https://cipi.sh/docs/ssl#custom). The whole setup, step by step: [Cipi on a private network](https://cipi.sh/guides/cipi-private-network).

### The database server

The installer asks where the databases of your apps live. **Enter keeps MariaDB**, and so does an install without a terminal: only an explicit `none` leaves it out.

| | MariaDB (default) | None |
| --- | --- | --- |
| On this server | MariaDB, on port 3306 of localhost | The command-line client alone, which `schema:dump` and dumps of a remote database need |
| A new Laravel, Symfony, Laravel Rust or Laravel Go app | Gets a database and a user of its own | [You are asked](https://cipi.sh/docs/create-app#database-elsewhere): a database elsewhere, or SQLite. Without a terminal, SQLite |
| A new WordPress app | Gets a database and a user of its own | Needs the address of a MySQL or MariaDB elsewhere (`--db-host=`) |
| The cache of a new Laravel app | In its database | On its [Valkey](https://cipi.sh/docs/valkey#cache-store) |
| Credentials to save | Root, MariaDB, Valkey | Root, Valkey |

None is for a server whose apps read their database somewhere else: [Amazon RDS](https://cipi.sh/docs/aws#data), a managed database, another server, or one you manage with [Mario](https://mario.web.ap.it). MariaDB then takes no memory here.

```bash
$ wget -O - https://cipi.sh/setup.sh | DATABASE=none bash   # at install
$ sudo cipi db engines             # which database servers are here
$ sudo cipi app create             # asks where the app's database is
$ sudo cipi app env myapp          # to change it later: DB_HOST, DB_DATABASE…
$ sudo cipi db install mariadb     # a server here after all
```

For PostgreSQL alone, choose none and run `sudo cipi db install pgsql`: the first engine installed is the default one. A server that already has MariaDB gets to the same place with [`sudo cipi db uninstall mariadb --remove`](https://cipi.sh/docs/databases#uninstall).

> [!NOTE]
> Before Cipi 6.3.0 a new Laravel app on such a server had an `.env` for a database that was not there, and its first deploy stopped at the migrations. The update moves the ones that were never deployed to SQLite: run `sudo cipi deploy <app>` again. One that is live is not touched: if its `.env` still names `127.0.0.1`, the update says which it is.

## Log in after the install

| Who | How |
| --- | --- |
| You (admin) | `ssh cipi@server` with your key, then `sudo cipi …` (no password) |
| Root | From the `cipi` session: `su root` with the root password from the summary |
| An app | `ssh myapp@server` with the app's password, or `su - myapp` as root |

```bash
$ ssh cipi@your-server-ip
$ sudo cipi status          # any cipi command, no password
$ su root                   # full root shell when you need one
```

> [!TIP]
> Lost the credentials? `sudo cipi credentials` prints them again; `sudo cipi credentials export` writes a CSV your password manager can import.

## Common problems

| Problem | Fix |
| --- | --- |
| Installer refuses the OS | Reinstall the VPS with plain Ubuntu 24.04 or 26.04 LTS |
| *System updates in progress, waiting for apt to be available…* | The server's first boot is still installing updates; the installer waits up to five minutes. [Update first](https://cipi.sh/docs/installation#update-first) and it has nothing to wait for |
| Pasted key refused | Paste the **public** key (`.pub`), one line starting with `ssh-ed25519` or `ssh-rsa` |
| Can't log in after the install | Root login is disabled: `ssh cipi@IP`. Lost the key? Use the provider's web console |
| The summary shows a private address | No public address was found: fine on a private network. Otherwise say which it is: `sudo cipi server ip <address>` |
| Install interrupted | Run the same command again; steps already done are skipped |

## Questions

| Question | Answer |
| --- | --- |
| Can I install on a server with other software? | No. Cipi needs a fresh server: it configures Nginx, PHP, users and the firewall its own way. |
| Do I have to update Ubuntu first? | It isn't required: the installer works on the image as it comes, and Ubuntu's security fixes arrive within a day. [Updating first](https://cipi.sh/docs/installation#update-first) brings the other fixes and the new kernel too, while a restart costs nothing. |
| Which size? | 1 GB RAM works for a small app; 2–4 GB is comfortable for several. |
| Where are the credentials? | Printed at the end of the install, once. Save them in a password manager. |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
