# Cipi Academy | Where did the export go?

> Investigate an older export in Cipi Storage. Review the bucket’s expiry, prefix and linked apps in the panel and verify the rule over SSH.

URL: https://cipi.sh/guides/cipi-academy-panelstorage-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

**Why did an older file disappear?** Open **Server → Storage**. The video uses the panel’s demo data. For the shell check use your own test server and replace the example names.

**Video: [Cipi Academy | Where did the export go?](https://cipi.sh/video/cipi-academy-panelstorage.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-panelstorage.vtt, Italian captions: https://cipi.sh/video/cipi-academy-panelstorage.it.vtt)

Yesterday's export opens. Last month's file is gone. Before assuming the upload failed, check how long this bucket keeps its objects.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-panelstorage-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-panelstorage-tour#t=14) Two buckets
- [0:24](https://cipi.sh/guides/cipi-academy-panelstorage-tour#t=24) One rule
- [0:34](https://cipi.sh/guides/cipi-academy-panelstorage-tour#t=34) Two apps
- [0:44](https://cipi.sh/guides/cipi-academy-panelstorage-tour#t=44) Check from the CLI
- [0:54](https://cipi.sh/guides/cipi-academy-panelstorage-tour#t=54) Make the call
- [1:04](https://cipi.sh/guides/cipi-academy-panelstorage-tour#t=64) What to remember

[0:00](https://cipi.sh/guides/cipi-academy-panelstorage-tour#t=0) **The case.** The exports bucket shows a 30-day expiry. Check the prefix and creation date before concluding that a lifecycle rule explains the loss. A file that still exists but cannot be read calls for an access check with the intended app.

## Read the panel

- [0:14](https://cipi.sh/guides/cipi-academy-panelstorage-tour#t=14) **Locate the exports row.** Open Storage on the server. The total at the top covers both buckets. Find the row named exports.
- [0:24](https://cipi.sh/guides/cipi-academy-panelstorage-tour#t=24) **Read the expiry line.** Read the small line under its name. Objects expire after thirty days. Compare that rule with the date of the missing file.
- [0:34](https://cipi.sh/guides/cipi-academy-panelstorage-tour#t=34) **Compare the Apps column.** Now compare the apps. The console uses both buckets. The shop uses media. A public media address tells us nothing about exports.

## Check from the command line

[0:44](https://cipi.sh/guides/cipi-academy-panelstorage-tour#t=44) In the terminal, inspect the exports bucket by name. Check whether the expiry rule covers every object or just one prefix. Compare the prefix with the start of the missing object’s key.

```bash
$ sudo cipi storage bucket show exports
```

[Read the full command reference](https://cipi.sh/docs/storage)

## Make the call

[0:54](https://cipi.sh/guides/cipi-academy-panelstorage-tour#t=54) **Will a new rule bring back an expired export?** Pause the video and decide which observation supports your answer.

[1:04](https://cipi.sh/guides/cipi-academy-panelstorage-tour#t=64) **No. Look for a backup.** Compare the object date with the rule. For an expired file, find a copy made before expiry.

Try exercise 70 — [Can we restore a whole order?](https://cipi.sh/guides/cipi-academy-continuity-practice#note-70) — or go back to [the learning paths](https://cipi.sh/academy#path).

## Reference docs

- [Storage (S3)](https://cipi.sh/docs/storage)
- [Backups to S3 & SFTP](https://cipi.sh/docs/backups)
- [Panel overview](https://cipi.sh/docs/gui-overview)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
