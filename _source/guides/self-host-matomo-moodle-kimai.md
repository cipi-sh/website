---
title: "Host Matomo, Moodle and Kimai on your own server"
seo_title: "Self-host Matomo, Moodle and Kimai on one VPS | Cipi"
description: "Three open source applications on one Ubuntu server, without containers: analytics, courses and time tracking. What each one needs, the commands to install them, HTTPS, email, backups you can restore, and updates when you decide."
seo_description: "Install Matomo, Moodle and Kimai on one Ubuntu VPS with one command each: what they need, HTTPS, email, backups you can restore, and updates."
lead: "Analytics, courses and time tracking are three subscriptions, or three applications on a server you have already. The installation is one command each. What is left to you is the part that matters: a domain, a mail server, a backup you have tried, and the day of the update."
category: php
order: 40
published: 2026-12-31
updated: 2026-12-31
howto: yes
keywords: self host matomo, install moodle ubuntu vps, kimai self hosted, matomo without docker, moodle nginx php, open source time tracking server, self hosted google analytics alternative
docs:
  - marketplace
  - backups
  - ssl
related:
  - cipi-academy-marketplace-tour
  - self-hosted-smtp-dkim-spf-dmarc
  - cookieless-analytics-nginx-logs
faq:
  - Can they share a server with my Laravel apps? | Yes. Each one is an app of Cipi with a Linux user, a PHP-FPM pool and a database of its own. One of them cannot read the files of another, and cipi app limits says how many PHP processes each may run and how much memory they may take.
  - Do I need Docker? | No. The three are PHP applications and run on the PHP, the Nginx and the MariaDB of the server.
  - Is Matomo too much for a small website? | It may be. For visits and pages without cookies, IndieStats is lighter and is in the marketplace too. Cipi can also read the numbers from the logs of Nginx, with no script on the page.
  - What if the server has no database server? | The three need MySQL or MariaDB. Give each a database on another machine with --db-host=, or install MariaDB with cipi db install mariadb.
  - How do I remove one? | sudo cipi app delete hours removes the app with its files and its user. Its database stays until sudo cipi db delete hours. Make a backup of both first.
---
Each of these has a setup page that waits for the first visitor, a cron line that is easy to forget, and a folder the web must not serve. [Cipi's marketplace](/docs/marketplace) does those parts, and leaves you an address and a password.

<cipi-xv name="demo-marketplace"></cipi-xv>

## Look before you install {#look}

```bash
$ sudo cipi marketplace show moodle
```

`show` has the licence, the PHP versions, the database, and what is on your server already. The three of this guide need MySQL or MariaDB, and run on PHP 8.6.

This is what they take on our test server just after the installation, before any data of yours:

| Application | Its files | Tables | Its cron |
| --- | --- | --- | --- |
| Matomo | 125 MB | 37 | Reports, every hour |
| Kimai | 348 MB | 35 | None |
| Moodle | 630 MB | 499 | Every minute |

Moodle is the one that grows: with its courses, its files and the people in it at the same time. If the server is small, put Moodle on another one, or start with the other two and look at [`sudo cipi disk`](/docs/disk) and at the [metrics](/docs/metrics) after a month.

## Point the domains {#domains}

One name for each application, with an `A` record to the server: `stats.example.com`, `learn.example.com`, `hours.example.com`. Do this first, so that the certificate can be made with the installation.

## Install the three {#install}

```bash
$ sudo cipi marketplace install matomo --domain=stats.example.com --user=stats --ssl
$ sudo cipi marketplace install moodle --domain=learn.example.com --user=learn --ssl
$ sudo cipi marketplace install kimai --domain=hours.example.com --user=hours --ssl
```

<cipi-term name="marketplace-install"></cipi-term>

Each one ends with an address, a user name and a password. **Copy the password now**: Cipi does not keep it. If it gets lost, `sudo cipi marketplace password hours` makes a new one.

Without `--ssl`, or when the domain does not reach the server yet, the application is installed on `http://`. Then:

```bash
$ sudo cipi ssl install hours
```

The addresses in the settings of the application are moved to `https://` with the first certificate.

## The first ten minutes in each {#first-steps}

| Application | Do this first |
| --- | --- |
| Matomo | *Administration → Websites*: add your website, then put its tracking code in your pages. The website that is there already is Matomo itself |
| Moodle | *Site administration → Server → Email*: the mail server. Without it nobody can confirm an account or reset a password |
| Kimai | A customer, a project and an activity: hours need the three. Its mail settings are `MAILER_URL` and `MAILER_FROM` in `~/htdocs/.env` |

For the mail you can use a provider you have, or [an SMTP service on your own server](/guides/self-hosted-smtp-dkim-spf-dmarc).

Matomo keeps data on people. Whether you need a consent banner depends on how you set it and on where your visitors are: its *Privacy* page has the options.

## Back them up, then restore one {#backups}

A [backup profile](/docs/backups) takes the files and the database of every app, these three too. Before you rely on it, try the way back once, on a day when nothing is wrong:

```bash
$ sudo cipi backup run hours
$ sudo cipi db backup hours
```

The [backup docs](/docs/backups) have the restore, on this server or on another one.

## Update when you decide {#updates}

Nothing updates by itself. Once a month, or when a security release is announced:

```bash
$ sudo cipi backup run stats
$ sudo cipi marketplace update stats
```

The new version takes the place of the old one. The settings, the files people uploaded and the plugins you added stay. Then sign in and look at one thing you know: last week's visits, a course, yesterday's hours.

## Give one a limit {#limits}

If a busy day in Moodle must not take the memory of the shop beside it, say how many PHP processes it may run and how much each may use:

```bash
$ sudo cipi app limits learn --fpm-max-children=10 --memory-limit=512M
```

An app has 5 processes unless you say otherwise. [Limits](/docs/limits) has the others, the disk too.

## When this is not the right way {#when-not}

A hosted service is the better pick when nobody on the team will look at updates and backups, or when a school of thousands needs somebody to call at night. The marketplace is for who has a server, or wants one, and prefers the data there.
