---
title: "Cipi Academy | Before the migration"
seo_title: "Cipi Academy | Before the migration (video)"
description: A release changes the orders table. Should it proceed if the backup fails? Check the database, choose a failure policy and confirm the release.
seo_description: A release changes the orders table. Should it proceed if the backup fails? Check the database, choose a failure policy and confirm the release.
lead: A release changes the orders table. Should it proceed if the backup fails? Require the copy when it matters.
category: academy
order: 10
published: 2026-12-27
updated: 2026-12-27
video: snapshot
keywords: Cipi Academy, Database snapshots, Cipi 6.1, Check the database, Choose a failure policy, Confirm the release
related:
  - cipi-academy-health-tour
  - cipi-academy-pitr-tour
  - cipi-academy-shell-tour
docs:
  - safe-deploy
  - backups
faq:
  - Does the required flag stop a migration after it starts? | The decision comes before the migration. If the required dump fails, the deploy stops at that point.
  - Where is the snapshot kept? | The dump is local to this server under `/var/log/cipi/backups/`. Keep a separate off-site backup in case the server is lost.
  - Can I follow along without sound? | Yes. Choose English or Italian captions and use the chapter links to replay a step.
---
A migration is about to change every order in the shop. Once it runs, switching back to yesterday's code won't put the rows back. This tour follows [the database snapshots guide](/docs/safe-deploy) through one example.

<cipi-academy video="snapshot"></cipi-academy>

This is course 10 of the [Cipi Academy](/academy#snapshot). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](#t=0) **Before you start.** Use a disposable Laravel app with a local database, a tested backup and a migration you can repeat.

## 2. Check the database

- [0:14](#t=14) **Take the snapshot.** On a test server, take a snapshot before the deploy. This saves a local copy of the database before the migration starts. `sudo cipi deploy shop --snapshot`  First → `Database dump` · Then → `Deploy` · Storage → `Local disk`.
- [0:24](#t=24) **A failed dump.** With the first option, a failed dump gives you a warning. The release can still go ahead without a new copy.  Database copy → `Failed` · Result → `Warning` · Deploy → `Continues`.

## 3. Choose a failure policy

- [0:34](#t=34) **Stop on failure.** If the migration needs that restore point, make the snapshot required. Now the same error stops the deploy before the migration. `sudo cipi deploy shop --snapshot-required`  Database copy → `Failed` · Deploy → `Stopped` · Migration → `Not started`.
- [0:44](#t=44) **Check the release.** Check which release is active. On our test server, the previous release is still serving orders. `sudo cipi deploy shop --releases`  Before → `42` · After failure → `42` · Traffic → `Still on 42`.

## 4. Confirm the release

- [0:54](#t=54) **Test the copy.** After a successful run, find the dump and test it separately. Restoring it later could undo orders placed since the snapshot. `sudo ls -lh /var/log/cipi/backups/`  Next attempt → `Successful` · File → `shop_*.sql.gz` · Test restore → `Separate database`.
- [1:04](#t=64) **What to check.** Require the copy when it matters. Account for writes made after the snapshot.

## Try it on your own app

On a disposable copy, record the active release before a deploy. In a controlled test fixture with a failed dump, compare the warning with the required option. Check that the release and the schema stay put in the second case. Never fill a disk to force this test.

Next in the series · [One minute before the import](/guides/cipi-academy-pitr-tour).
