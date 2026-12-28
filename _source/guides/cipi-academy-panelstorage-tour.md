---
title: "Cipi Academy | Where did the export go?"
seo_title: "Cipi Academy | Where did the export go?"
description: Investigate an older export in Cipi Storage. Review the bucket’s expiry, prefix and linked apps in the panel and verify the rule over SSH.
seo_description: Investigate an older export in Cipi Storage. Review the bucket’s expiry, prefix and linked apps in the panel and verify the rule over SSH.
lead: Yesterday's export opens. Last month's file is gone. Before assuming the upload failed, check how long this bucket keeps its objects.
category: academy
order: 61
published: 2026-12-27
updated: 2026-12-27
video: panelstorage
keywords: Cipi Academy, Cipi GUI, Cipi CLI, Storage (S3), Storage
related:
  - cipi-academy-storage-tour
  - cipi-academy-continuity-practice
  - cipi-academy-gui-tour
docs:
  - storage
  - backups
  - gui-overview
---
**Why did an older file disappear?** Open **Server → Storage**. The video uses the panel’s demo data. For the shell check use your own test server and replace the example names.

<cipi-academy video="panelstorage"></cipi-academy>

[0:00](#t=0) **The case.** The exports bucket shows a 30-day expiry. Check the prefix and creation date before concluding that a lifecycle rule explains the loss. A file that still exists but cannot be read calls for an access check with the intended app.

## Read the panel

- [0:14](#t=14) **Locate the exports row.** Open Storage on the server. The total at the top covers both buckets. Find the row named exports.
- [0:24](#t=24) **Read the expiry line.** Read the small line under its name. Objects expire after thirty days. Compare that rule with the date of the missing file.
- [0:34](#t=34) **Compare the Apps column.** Now compare the apps. The console uses both buckets. The shop uses media. A public media address tells us nothing about exports.

## Check from the command line

[0:44](#t=44) In the terminal, inspect the exports bucket by name. Check whether the expiry rule covers every object or just one prefix. Compare the prefix with the start of the missing object’s key.

```bash
$ sudo cipi storage bucket show exports
```

[Read the full command reference](/docs/storage)

## Make the call

[0:54](#t=54) **Will a new rule bring back an expired export?** Pause the video and decide which observation supports your answer.

[1:04](#t=64) **No. Look for a backup.** Compare the object date with the rule. For an expired file, find a copy made before expiry.

Try exercise 70 — [Can we restore a whole order?](/guides/cipi-academy-continuity-practice#note-70) — or go back to [the learning paths](/academy#path).
