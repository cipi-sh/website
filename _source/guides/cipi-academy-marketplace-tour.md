---
title: "Cipi Academy | An application, ready to use"
seo_title: "Cipi Academy | An application, ready to use"
description: "Install Kimai from the Cipi marketplace. Read what it needs, keep the password that is shown once, and find the update and the new password later."
seo_description: "Install Kimai from the Cipi marketplace. Read what it needs, keep the password that is shown once, and find the update and the new password later."
lead: "A customer asks for time tracking. Kimai is in the marketplace. Let's read what it adds to the server, then install it."
category: academy
order: 74
published: 2026-12-31
updated: 2026-12-31
video: marketplace
keywords: Cipi Academy, Cipi marketplace, Kimai self hosted, install Kimai
related:
  - cipi-academy-elsewhere-tour
  - cipi-academy-marketplace-practice
  - self-host-matomo-moodle-kimai
docs:
  - marketplace
  - gui-overview
  - backups
---
**What does it add to the server?** Open **Apps → New app → Marketplace**. The panel in the video has demo data; the shell is a real server. It needs Cipi 6.3.0 and the panel of version 5.6.0 or later.

<cipi-academy video="marketplace"></cipi-academy>

[0:00](#t=0) **The case.** A customer wants to track hours by project. Kimai does that, and it is one of the [26 applications](/docs/marketplace#list) of the marketplace. Before the yes, read three things: what it is, what it adds to the server, and how you will sign in.

## Read the panel

- [0:14](#t=14) **Read what it needs.** The box under the list has the description, the licence and the requirements. What the server has already has a check. What is missing is installed with the application, after you confirm.
- [0:24](#t=24) **Copy the password now.** The job ends with the address, the administrator and a password made for this installation. The panel shows it once and does not keep it. Put it in your password manager before you press Done.
- [0:34](#t=34) **Find the two buttons.** The app's Overview has a box, *From the marketplace*. **New password** changes the administrator's password. **Update** puts the current release in place and keeps the settings, the files and the data.

## Check from the command line

[0:44](#t=44) The same answers come from the shell, before you install anything. Read the licence, the database, and the list under *On this server*.

```bash
$ sudo cipi marketplace show kimai
$ sudo cipi marketplace install kimai --domain=hours.example.com --user=hours
```

[Read the full command reference](/docs/marketplace)

## Make the call

[0:54](#t=54) **The password is lost. Is the data lost too?** Pause the video and decide which observation supports your answer.

[1:04](#t=64) **No. Make a new password.** Use *New password* in the Overview, or `sudo cipi marketplace password hours`. The hours, the customers and the invoices stay where they are.

Try exercise 78 — [Which application fits the request?](/guides/cipi-academy-marketplace-practice#note-78) — or go back to [the learning paths](/academy#path).
