# Encryption at rest

> Encrypt apps, databases and logs at rest on a Cipi server with LUKS2 and AES: same paths and permissions, a key file or a passphrase, and almost no performance cost.

URL: https://cipi.sh/docs/encryption · Last updated: 2026-12-18 · Section: Security

Encryption at rest puts **the apps, the databases and the logs** on a volume that is unreadable without its key. A disk that leaves the server — a detached volume, a snapshot, a backup of the disk, a machine handed back to the provider — holds nothing anyone can read. The apps don't know: same paths, same owners, same permissions.

Encryption at rest:

```console
$ sudo cipi encryption check --size=40G
Encryption at rest — what it takes
  ✓ The CPU has AES instructions: a few percent on disk-heavy work, nothing a visitor sees
  apps   /home/shop                         6.1 GB
  db     /var/lib/mysql                     3.1 GB
  logs   /var/log/cipi-apps                 0.4 GB
  Data to move: 9.6 GB — the volume should be at least 13.5 GB (room to grow)
  ✓ 40G as a file on this disk (61.2 GB free; the plain copies stay until cipi encryption finish)
  While it moves, the apps and the databases are stopped: about a minute per 5–10 GB on SSD.
$ sudo cipi encryption enable --size=40G --yes
→ LUKS2, AES-XTS 512...
→ Stopping what uses the data...
→ /home/shop → the volume...
→ Starting the services again...
✓ Encryption at rest is on: 3 places on /var/lib/cipi-encrypted.img
```

```bash
$ sudo cipi encryption check --size=40G   # can this server do it? how much would it move, how long?
$ sudo cipi encryption enable --size=40G       # a volume in a file on this disk
$ sudo cipi encryption enable --device=/dev/sdb   # or on an attached disk of its own
$ sudo cipi encryption                         # on or off, locked or not, the room left   (--json)
$ sudo cipi encryption finish                  # delete the unencrypted copies, once you've checked
$ sudo cipi encryption grow --size=80G         # a bigger volume, with everything running
$ sudo cipi encryption benchmark               # how fast this CPU encrypts
```

## How it works

One **LUKS2** volume — AES-XTS, done by the CPU's own AES instructions — with a file system in it. Each place that holds data is then **mounted from the volume over the path it always had**:

| On the volume | Path, unchanged |
| --- | --- |
| **Apps** | Every app's home: `/home/<app>` — code, `.env`, uploads, releases |
| **Databases** | The data folders of MariaDB or MySQL, PostgreSQL and Valkey |
| **Logs** | The apps' logs: `/var/log/cipi-apps` |

`--only=apps,db,logs` picks which (all three by default).

Nothing above the file system changes. Paths, owners, modes, ACLs and extended attributes are copied as they are: PHP-FPM, Nginx, the database, a deploy, a backup all work exactly as before, and **there are no new permission problems to solve** — the program never knows the disk is encrypted.

The SSH user's home is **never** on the volume. Whatever happens to the volume, you can still log in.

## What it costs

On any server whose CPU has AES instructions — every current x86 and ARM server does — encryption costs a few percent on disk-heavy work and nothing a visitor can measure: a page served from PHP's memory and the database's cache touches the disk little.

```bash
$ sudo cipi encryption check
  ✓ The CPU has AES instructions: a few percent on disk-heavy work, nothing a visitor sees
$ sudo cipi encryption benchmark       # the numbers for this machine
```

`check` refuses nothing and changes nothing: it says whether the server can do it, how much room the volume needs, what would be moved and roughly how long the copy takes.

## The key: a file, or a passphrase

This is the one real choice, and it decides what you're protected from.

| | `--key=keyfile` (default) | `--key=passphrase` |
| --- | --- | --- |
| **Where the key is** | A file on the server's own system disk, readable by root only | In your head, or your password manager |
| **After a reboot** | The server comes back by itself | The apps and databases **wait** until you run `sudo cipi encryption unlock`. SSH, Nginx and the panel are up |
| **Protects from** | A data volume that is detached, resold or snapshotted on its own; a backup of that volume | All of that, **and** a copy of the whole server, a stolen disk, a provider's staff with the image |
| **Doesn't protect from** | A copy of the *whole* server: the key travels with it | Someone already inside the running server |

With `--device` on an attached volume the key file is at its most useful: the data is on one disk and the key on another. With `--size` (a file on the same disk) a snapshot of the whole disk includes the key — choose `passphrase` if that is the threat you care about.

```bash
$ sudo cipi encryption passphrase   # add a passphrase next to the key file: a way in if the file is lost
```

**Lose every key and the data is gone.** That is what encryption means. Keep the passphrase somewhere that isn't the server, and keep [backups](https://cipi.sh/docs/backups).

No encryption at rest protects a *running* server from someone who got in: to the system, and to an attacker with root, the volume is open. It protects the disk, not the session. For that side: [the firewall](https://cipi.sh/docs/firewall), [SSH keys](https://cipi.sh/docs/ssh-keys), [Shield](https://cipi.sh/docs/shield).

## Turning it on

```bash
$ sudo cipi encryption check --size=40G
$ sudo cipi encryption enable --size=40G --key=keyfile
```

`enable` is careful, in this order:

1. It creates the volume and its file system.
2. It **stops** what writes the data — the apps' PHP pools and workers, the databases — and copies each place onto the volume.
3. It **checks the copy** against the original.
4. Only then it mounts the volume over the original paths and starts everything again.
5. The unencrypted originals are **kept**, out of the way, until you say otherwise.

The sites are down for the length of the copy: `check` tells you how long beforehand. Pick a quiet hour.

When you've seen that everything works:

```bash
$ sudo cipi encryption finish           # delete the unencrypted copies
```

Until `finish`, the data is still on the disk in the clear — and going back is instant. After it, the only copy is the encrypted one.

## Day to day

```bash
$ sudo cipi encryption                  # status
$ sudo cipi encryption grow --size=80G  # with everything running (a file-backed volume)
$ sudo cipi encryption lock             # stop what uses the data and close the volume
$ sudo cipi encryption unlock           # open it again
$ sudo cipi encryption disable          # everything back on the plain disk
```

New apps are created on the volume by themselves; a deleted app's home leaves it. `status` shows the room left: a full volume is a full disk for every app at once, and it isn't the server's disk that [the disk alerts](https://cipi.sh/docs/disk) watch — look at it when you look at the server, and `grow` it before it fills.

## Backups

A backup made by [`cipi backup`](https://cipi.sh/docs/backups) reads files through the mounted volume, so **what it uploads is not encrypted by this feature**. Encrypt it where it goes: server-side encryption on the bucket, or a provider that encrypts at rest. The two protect different things — this one the server's disk, that one the copy elsewhere.

A provider's snapshot of the disk, on the other hand, *is* a copy of the encrypted volume: unreadable without the key.

## From the panel and the API: read-only, on purpose

`enable`, `unlock`, `lock`, `passphrase` and `disable` are for **a shell on the server and nowhere else**. A disk's key doesn't travel through a panel, an API token or an AI agent.

What the others can do is look:

| | |
| --- | --- |
| **[REST API](https://cipi.sh/docs/api)** | `GET /api/encryption` — on or off, locked or not, the kind of key, what is on the volume, the room left. Ability `status-view` |
| **[PHP SDK](https://cipi.sh/docs/php-sdk)** | `$cipi->encryption()->status()` |
| **[cipi-cli](https://cipi.sh/docs/cli-client)** | `cipi-cli encryption status` |
| **[MCP](https://cipi.sh/docs/mcp)** | An agent can read the status |

With a passphrase, nothing tells you the server restarted except the sites not answering: put the server under [an uptime monitor](https://cipi.sh/docs/health-checks), and after a reboot run `sudo cipi encryption unlock`.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
