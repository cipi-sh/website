---
title: "Encrypt a VPS at rest — apps, databases and logs — without breaking anything"
seo_title: "Encrypt a VPS at rest with LUKS: apps, databases, logs | Cipi"
description: "What encryption at rest protects on a rented server and what it doesn't, how to move the apps, the databases and the logs of a running server onto a LUKS2 volume without changing a path or a permission, the one real decision — a key file or a passphrase — with the threat each one answers, what it costs in performance, how to check before you start, and what to write in your GDPR and security documents afterwards."
seo_description: "Encrypt apps, databases and logs on a VPS with LUKS2: what it protects, key file or passphrase, performance, and how to do it on a running server."
lead: "A questionnaire asks: is customer data encrypted at rest? On a VPS the honest answer is usually no — the provider's disk may be, yours isn't. Here is how to make it yes, on a running server, in one evening, and what that yes is worth."
category: security
order: 10
published: 2026-12-18
updated: 2026-12-18
howto: yes
keywords: encrypt vps disk, luks ubuntu server encrypt data, encryption at rest gdpr vps, encrypt mysql data directory, luks performance aes-ni, disk encryption laravel server, encrypt database at rest self hosted, luks keyfile vs passphrase
docs:
  - encryption
  - vault
  - backups
  - security-model
  - compliance
related:
  - nis2-cada-gdpr-hosting-compliance
  - laravel-security-checklist
  - backup-vps-s3
faq:
  - Doesn't my provider already encrypt the disks? | Some do, with keys they hold. That protects against someone walking out of the data centre with a drive. It doesn't protect a snapshot, a detached volume, or the image of your server from anyone who can reach them through the provider's own systems — or from the provider. Your own encryption, with your own key, does.
  - Does encryption at rest protect me if the server is hacked? | No. To a running server the volume is open — that's how the apps read their data. Encryption at rest protects the disk, not the session. Hacks are what the firewall, SSH keys, patching and a WAF are for.
  - How much slower is it? | On any current server CPU, a few percent on disk-heavy work and nothing a visitor can measure. AES is done by the processor's own instructions. `sudo cipi encryption benchmark` shows the numbers for your machine.
  - Key file or passphrase? | A key file lets the server reboot by itself and protects a data volume that leaves the server on its own. A passphrase protects a copy of the whole server too, at the price of typing it after every reboot. Choose by which copy you're worried about.
  - What if I lose the key? | The data is gone. That's what encryption means. Add a passphrase next to a key file, keep it off the server, and keep backups.
  - Is it enough for GDPR? | GDPR names encryption as an example of an appropriate measure; it doesn't make anything compliant by itself. It's one line in your record of technical measures — a real one, that you can show.
---
"Encryption at rest" is one of those phrases that's easy to nod at. Before running a command, be exact about what it does.

## What it protects, and what it doesn't {#threats}

| Someone gets | Without encryption | With it |
| --- | --- | --- |
| **A snapshot or a backup of the data volume** | Every database, every upload, every `.env` | Noise |
| **A detached volume**, or the disk after you cancel the server | The same | Noise |
| **The physical drive** | The same | Noise |
| **A copy of the whole server**, system disk included | Everything | Depends on the key: [see below](#key) |
| **A shell on the running server** | Everything the user can read | **The same.** The volume is open while the server runs |

So: it answers *"what if the storage leaves my control?"*. It does not answer *"what if someone gets in?"* — that's [the rest of the security model](/docs/security-model).

For the first question it's the only answer there is. And it's the one auditors, customers' security questionnaires and data-protection assessments ask about by name.

## What gets encrypted {#what}

One LUKS2 volume (AES-XTS), and on it:

- **the apps** — code, `.env` files, uploads, releases;
- **the databases** — the data folders of MariaDB or MySQL, PostgreSQL, Valkey;
- **the apps' logs** — which hold visitors' addresses.

Each stays **at the path it always had**, with the same owner and the same permissions. PHP, Nginx, the database, your deploys and your backups don't change and don't know.

## 1. Check first {#check}

```bash
$ sudo cipi encryption check --size=40G
```

It changes nothing. It tells you: whether the CPU has AES instructions, how much data would move, how large the volume should be, whether the disk has room for it — and that while the data moves the sites are stopped, about a minute per 5–10 GB on SSD.

Two ways to hold the volume:

| | `--size=40G` | `--device=/dev/sdb` |
| --- | --- | --- |
| The volume is | A file on the server's own disk | An attached volume of its own (it's emptied) |
| Needs | Free space for the file, plus the plain copies until you finish | A second volume from your provider |
| Best for | A server you already have | Keeping data and key on different disks |

## 2. Choose the key {#key}

| | Key file (default) | Passphrase |
| --- | --- | --- |
| Lives | On the server's system disk, readable by root | With you |
| After a reboot | Everything starts by itself | Apps and databases wait for `sudo cipi encryption unlock`; SSH and Nginx are up |
| A data volume or its snapshot leaks | **Protected** | **Protected** |
| The whole server's image leaks | Not protected: the key is in it | **Protected** |
| An unattended reboot at 3 a.m. | Fine | The sites are down until you're awake |

The honest summary: **a key file with a separate data volume** (`--device`) covers the realistic cases — the volume, its snapshots, its backups — and keeps the server self-sufficient. **A passphrase** is for when the image of the whole machine is the worry, and you accept being the one who brings the server back after every restart.

With a key file, add a passphrase as a spare:

```bash
$ sudo cipi encryption passphrase
```

Write it somewhere that isn't the server. If the key file is ever lost, it's the only way in.

## 3. Turn it on {#enable}

Take a backup first. Then, in a quiet hour:

```bash
$ sudo cipi backup run
$ sudo cipi encryption enable --size=40G
```

It makes the volume, stops what writes the data, copies each place, **checks the copy**, mounts the volume over the original paths and starts everything again. The sites are down for the length of the copy — the check told you how long.

Then look around. Load the sites. Log in. Run a deploy.

```bash
$ sudo cipi encryption                 # on, unlocked, what is on the volume, the room left
```

The unencrypted originals are still on the disk, set aside. When you're sure:

```bash
$ sudo cipi encryption finish          # delete the plain copies
```

Until `finish`, going back is instant and the data is still on disk in the clear. After it, the only copy is the encrypted one — that's the moment the answer to the questionnaire becomes "yes".

## 4. Live with it {#after}

- **New apps** are created on the volume by themselves.
- **Room**: `sudo cipi encryption` shows what's left. `sudo cipi encryption grow --size=80G` makes it bigger with everything running.
- **Reboots** with a key file: nothing to do. With a passphrase: `sudo cipi encryption unlock`, and put the site under an uptime monitor so you know.
- **Backups** read files through the open volume: what they upload is *not* encrypted by this. Use `--encrypt` on [the backup profile](/docs/backups) — a different key, for a different copy.

## What it costs {#cost}

```bash
$ sudo cipi encryption benchmark
```

A web request is mostly PHP and the database's memory cache; the disk is touched for a small part of it, and AES on that part is done by the CPU's own instructions. On disk-heavy work — a large import, a backup — count a few percent. If `check` says the CPU has *no* AES instructions, don't: that server is the wrong one for this.

## What to write down {#gdpr}

For your record of technical and organisational measures, a security questionnaire, or [an audit](/guides/nis2-cada-gdpr-hosting-compliance):

> Application data, databases and application logs are stored on a LUKS2 volume encrypted with AES-XTS. The key is held [in a key file on the system volume, separate from the data volume / as a passphrase known to two named administrators]. Backups are encrypted separately before leaving the server. Encryption at rest protects stored data against loss or disclosure of storage media, volumes, snapshots and backups; access to the running system is controlled separately.

Say the last sentence too. Whoever reads it will trust the rest more.

And one thing that isn't in any panel: `enable`, `unlock`, `lock` and `disable` exist **only at the server's shell**. The panel, the API and AI agents can read the status and nothing else. A disk's key doesn't travel through a browser.
