---
title: "Cipi Academy | Can we get one file back?"
seo_title: "Cipi Academy | Can we get one file back? (video)"
description: The nightly job finished. A customer needs the original invoice from yesterday. Check exclusions, verify the archive and recover one file.
seo_description: The nightly job finished. A customer needs the original invoice from yesterday. Check exclusions, verify the archive and recover one file.
lead: The nightly job finished. A customer needs the original invoice from yesterday. Verify the file by opening it.
category: academy
order: 12
published: 2026-12-27
updated: 2026-12-27
video: backup
keywords: Cipi Academy, Backup verification, Cipi 6.1, Check exclusions, Verify the archive, Recover one file
related:
  - cipi-academy-pitr-tour
  - cipi-academy-uploads-tour
  - cipi-academy-shell-tour
docs:
  - backups
  - point-in-time-recovery
faq:
  - What does a dry run prove? | It shows the current exclusions. It cannot prove what was inside a run from last week.
  - Is the latest archive enough? | Only if it covers the time you need. Fetch the exact older run when a file disappeared before the latest backup.
  - Can I follow along without sound? | Yes. Choose English or Italian captions and use the chapter links to replay a step.
---
A customer wants yesterday's invoice. Our backup finished overnight, but we need to know whether the file is actually inside. This tour follows [the backup verification guide](/docs/backups) through one example.

<cipi-academy video="backup"></cipi-academy>

This is course 12 of the [Cipi Academy](/academy#backup). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](#t=0) **Before you start.** Use a test profile called nightly, a known invoice and a private restore directory outside the web root.

## 2. Check exclusions

- [0:14](#t=14) **Check exclusions.** Start with a dry run of the nightly profile. Read the exclusions and check where the shop stores its invoices. `sudo cipi backup run --profile=nightly --dry-run`  Test file → `invoice-27.pdf` · Folder → `storage/invoices` · Excluded? → `Check the list`.
- [0:24](#t=24) **Pick the run.** List the completed backups. Pick a run from after the invoice was created and before the original file went missing. `sudo cipi backup list --profile=nightly`  Invoice saved → `18:00 Monday` · Backup → `02:00 Tuesday` · File removed → `08:00 Tuesday`.

## 3. Verify the archive

- [0:34](#t=34) **Test the latest.** A deep check downloads and tests the latest archives. An older run still needs a test of its own. `sudo cipi backup verify --deep`  Target → `Newest archives` · Check → `Decompression` · Older run → `Test separately`.
- [0:44](#t=44) **Fetch privately.** Fetch the run you chose into an empty, private directory. Keep it away from the files the live shop serves. `sudo cipi backup fetch nightly 2026-11-03_020000 --dest=/root/restore`  Profile → `nightly` · Destination → `/root/restore` · Public access → `None`.

## 4. Recover one file

- [0:54](#t=54) **Open the file.** Open the archive in isolation. Compare the restored invoice with a known test copy. Now we know that file can come back. `sudo tar -tzf /root/restore/apps/shop/files.tar.gz`  Find → `invoice-27.pdf` · Extract → `In isolation` · Compare → `Original test copy`.
- [1:04](#t=64) **What to check.** Verify the file by opening it. List the archive first, then open a restored copy.

## Try it on your own app

Save a test invoice and keep a checksum outside the app. Once a test backup includes it, fetch that run into an empty private directory. List the archive before extraction. Compare the restored file with the original using `sha256sum` and record the time the drill took.

Next in the series · [One upload, two releases](/guides/cipi-academy-uploads-tour).
