# Cipi Academy | Files, alerts and email

> Use Cipi GUI and the command line to check backup coverage, shared files, alert delivery and the route of an invoice to a test inbox.

URL: https://cipi.sh/guides/cipi-academy-continuity-practice · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

Exercises 70–73 of the [Cipi Academy](https://cipi.sh/academy#practice). Use a test app and a server you administer. Start in the [web panel](https://cipi.sh/docs/gui-overview), then connect over SSH to the same managed server. Replace the sample names and paths. Keep any private output on that server.

## 70. Can we restore a whole order?

Last night’s job succeeded. The order needs a database row and an uploaded receipt. Find out if both survived.

**In the panel.** Open **Backups** on the server. Find the app and its database in the coverage matrix. For each, record the profile, last completed run and destination.

**Over SSH**

```bash
$ sudo cipi backup status --json
```

**Check your result.** Check the report for overdue or uncovered items. Choose a pair of archives from a compatible interval. On an isolated restore, open one sample order and its receipt together before signing off.

[Read the docs on Backups to S3 & SFTP](https://cipi.sh/docs/backups)

## 71. Will a new upload survive a deploy?

A plugin writes images into a custom folder under public. Its thumbnails disappeared after the last release.

**In the panel.** Open the app’s **Overview** and review the shared directories. Find the exact path used by the plugin. Include the folders already shared by this type of app.

**Over SSH**

```bash
$ sudo cipi app show shop
```

**Check your result.** Compare the path with the shared list and the currently serving release. A newly added shared directory takes effect on the next deploy. Use a disposable file on staging to check continuity across the next planned release.

[Read the docs on Shared directories](https://cipi.sh/docs/shared-directories)

## 72. An alert went to the wrong room

A test channel received the deploy message. The person covering failures heard nothing. Check where the event was filtered.

**In the panel.** In **Notifications** choose the two channels and note their event filters. Inspect whether the trigger is enabled on the server. Keep webhook addresses out of your notes.

**Over SSH**

```bash
$ sudo cipi notification events
$ sudo cipi notification triggers
```

**Check your result.** Predict which channel should receive one success and one failure. Compare with existing test events. Sending a test to a real channel could wake somebody, so use the existing records first.

[Read the docs on Notifications](https://cipi.sh/docs/notifications)

## 73. The invoice exists. Did it leave the server?

The PDF opens in the shop, yet the customer has no email. The team is about to restart the document converter.

**In the panel.** Open **Mailer** on the server. Identify the sending domain and review its status. Use a staging sender and a recipient whose inbox you control.

**Over SSH**

```bash
$ sudo cipi mailer
$ sudo cipi mailer domain show example.com
```

**Check your result.** Replace example.com with your sending domain. Compare the domain records, then match the test message identifier to a delivery response. A correct domain configuration cannot prove that a particular message arrived.

[Read the docs on Mailer (SMTP)](https://cipi.sh/docs/mailer)

## Reference docs

- [Backups to S3 & SFTP](https://cipi.sh/docs/backups)
- [Shared directories](https://cipi.sh/docs/shared-directories)
- [Notifications](https://cipi.sh/docs/notifications)
- [Mailer (SMTP)](https://cipi.sh/docs/mailer)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
