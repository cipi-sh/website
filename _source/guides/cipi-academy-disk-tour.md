---
title: "Cipi Academy | Who filled the disk?"
seo_title: "Cipi Academy | Who filled the disk? (video)"
description: The disk is almost full. The largest app uses just three gigabytes. Read the totals, check databases and set a soft limit.
seo_description: The disk is almost full. The largest app uses just three gigabytes. Read the totals, check databases and set a soft limit.
lead: The disk is almost full. The largest app uses just three gigabytes. An alert gives you time to act.
category: academy
order: 19
published: 2026-12-27
updated: 2026-12-27
video: disk
keywords: Cipi Academy, Disk usage, Cipi 6.1, Read the totals, Check databases, Set a soft limit
related:
  - cipi-academy-wordpress-tour
  - cipi-academy-access-tour
  - cipi-academy-shell-tour
docs:
  - disk
  - limits
faq:
  - Does the limit stop new uploads? | It is a soft limit. The site can still write files while there is space on the filesystem.
  - Can I add the two reports together? | An app total already includes its database. Use the database report to explain a total, otherwise you may count the same bytes twice.
  - Can I follow along without sound? | Yes. Choose English or Italian captions and use the chapter links to replay a step.
---
A disk warning arrives. The largest shop uses just three gigabytes, but the server is almost full. Where did the rest go? This tour follows [the disk usage guide](/docs/disk) through one example.

<cipi-academy video="disk"></cipi-academy>

This is course 19 of the [Cipi Academy](/academy#disk). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](#t=0) **Before you start.** Use a server with several apps and a separate test database. Read the report before changing any limits.

## 2. Read the totals

- [0:14](#t=14) **Read the totals.** Start with the filesystem total. The app rows include files and databases. The remaining space in use appears under everything else. `sudo cipi disk`  Used → `94 GB` · All apps → `4 GB` · Everything else → `90 GB`.
- [0:24](#t=24) **Look outside apps.** Compare the totals. That last row can include old backups, system packages and databases that belong to no app.  Local backups → `Check retention` · System → `Packages and logs` · Databases → `Unassigned data`.

## 3. Check databases

- [0:34](#t=34) **List databases.** List the databases separately. In this example, a large archive has no app attached. Find its owner before deciding what to keep. `sudo cipi disk db`  shop → `1 GB` · archive_test → `62 GB` · Owner → `Confirm first`.
- [0:44](#t=44) **Set a soft limit.** For future growth, set a ten gigabyte warning on the test shop. Read the report again and look at the limit column. `sudo cipi app limits shop --disk=10`  Test app → `shop` · Unit → `GB` · Alert limit → `10 GB`.

## 4. Set a soft limit

- [0:54](#t=54) **Read the limit.** That's a soft limit. It can warn you while the shop keeps taking orders. You still need free space on the server. `sudo cipi disk`  Shop total → `3 GB` · Soft limit → `10 GB` · Used → `30% of limit`.
- [1:04](#t=64) **What to check.** An alert gives you time to act. A soft limit does not stop writes or free disk space.

## Try it on your own app

Record used space, the total for all apps and the remainder. Locate one database in the second report and find out whether it already belongs to an app. Confirm ownership and retention requirements before planning any cleanup.

Next in the series · [A 403 from the panel](/guides/cipi-academy-access-tour).
