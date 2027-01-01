# Host Matomo, Moodle and Kimai on your own server

> Three open source applications on one Ubuntu server, without containers: analytics, courses and time tracking. What each one needs, the commands to install them, HTTPS, email, backups you can restore, and updates when you decide.

URL: https://cipi.sh/guides/self-host-matomo-moodle-kimai · Last updated: 2026-12-31 · By Andrea Pollastri · 3 min read · Category: PHP, WordPress & e-commerce

Each of these has a setup page that waits for the first visitor, a cron line that is easy to forget, and a folder the web must not serve. [Cipi's marketplace](https://cipi.sh/docs/marketplace) does those parts, and leaves you an address and a password.

[Video: The marketplace: from the list to the login (0:44)](https://cipi.sh/video/explainers/demo-marketplace.mp4). The list of the marketplace in the shell, and what Kimai needs: its licence, its database and what is on the server already. Then Matomo installed with one command, down to its address, its administrator and a password shown once. Last, the same from the web panel: New app, Marketplace, Kimai, and the box in its Overview that makes a new password and updates it.

## Look before you install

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

Moodle is the one that grows: with its courses, its files and the people in it at the same time. If the server is small, put Moodle on another one, or start with the other two and look at [`sudo cipi disk`](https://cipi.sh/docs/disk) and at the [metrics](https://cipi.sh/docs/metrics) after a month.

## Point the domains

One name for each application, with an `A` record to the server: `stats.example.com`, `learn.example.com`, `hours.example.com`. Do this first, so that the certificate can be made with the installation.

## Install the three

```bash
$ sudo cipi marketplace install matomo --domain=stats.example.com --user=stats --ssl
$ sudo cipi marketplace install moodle --domain=learn.example.com --user=learn --ssl
$ sudo cipi marketplace install kimai --domain=hours.example.com --user=hours --ssl
```

Matomo, from the marketplace:

```console
$ sudo cipi marketplace install matomo --domain=stats.example.com --user=stats
  Matomo — Full web analytics, on your own server
  Database:   a new one on this server
  Sign-in:    admin  with a password Cipi makes, shown at the end
Downloading Matomo 6.0.1 … done
✓ Matomo 6.0.1
✓ User
✓ Database stats (MariaDB)
✓ PHP-FPM 8.6
✓ Nginx → stats.example.com
✓ config.ini.php, tables, the first website
✓ Administrator
  Matomo IS INSTALLED: stats
  Address:    http://stats.example.com
  Username:   admin
  Password:   …  shown only now
  Updates:    cipi marketplace update stats
```

Each one ends with an address, a user name and a password. **Copy the password now**: Cipi does not keep it. If it gets lost, `sudo cipi marketplace password hours` makes a new one.

Without `--ssl`, or when the domain does not reach the server yet, the application is installed on `http://`. Then:

```bash
$ sudo cipi ssl install hours
```

The addresses in the settings of the application are moved to `https://` with the first certificate.

## The first ten minutes in each

| Application | Do this first |
| --- | --- |
| Matomo | *Administration → Websites*: add your website, then put its tracking code in your pages. The website that is there already is Matomo itself |
| Moodle | *Site administration → Server → Email*: the mail server. Without it nobody can confirm an account or reset a password |
| Kimai | A customer, a project and an activity: hours need the three. Its mail settings are `MAILER_URL` and `MAILER_FROM` in `~/htdocs/.env` |

For the mail you can use a provider you have, or [an SMTP service on your own server](https://cipi.sh/guides/self-hosted-smtp-dkim-spf-dmarc).

Matomo keeps data on people. Whether you need a consent banner depends on how you set it and on where your visitors are: its *Privacy* page has the options.

## Back them up, then restore one

A [backup profile](https://cipi.sh/docs/backups) takes the files and the database of every app, these three too. Before you rely on it, try the way back once, on a day when nothing is wrong:

```bash
$ sudo cipi backup run hours
$ sudo cipi db backup hours
```

The [backup docs](https://cipi.sh/docs/backups) have the restore, on this server or on another one.

## Update when you decide

Nothing updates by itself. Once a month, or when a security release is announced:

```bash
$ sudo cipi backup run stats
$ sudo cipi marketplace update stats
```

The new version takes the place of the old one. The settings, the files people uploaded and the plugins you added stay. Then sign in and look at one thing you know: last week's visits, a course, yesterday's hours.

## Give one a limit

If a busy day in Moodle must not take the memory of the shop beside it, say how many PHP processes it may run and how much each may use:

```bash
$ sudo cipi app limits learn --fpm-max-children=10 --memory-limit=512M
```

An app has 5 processes unless you say otherwise. [Limits](https://cipi.sh/docs/limits) has the others, the disk too.

## When this is not the right way

A hosted service is the better pick when nobody on the team will look at updates and backups, or when a school of thousands needs somebody to call at night. The marketplace is for who has a server, or wants one, and prefers the data there.

## Reference docs

- [Marketplace](https://cipi.sh/docs/marketplace)
- [Backups to S3 & SFTP](https://cipi.sh/docs/backups)
- [SSL certificates](https://cipi.sh/docs/ssl)

## Questions

### Can they share a server with my Laravel apps?

Yes. Each one is an app of Cipi with a Linux user, a PHP-FPM pool and a database of its own. One of them cannot read the files of another, and cipi app limits says how many PHP processes each may run and how much memory they may take.

### Do I need Docker?

No. The three are PHP applications and run on the PHP, the Nginx and the MariaDB of the server.

### Is Matomo too much for a small website?

It may be. For visits and pages without cookies, IndieStats is lighter and is in the marketplace too. Cipi can also read the numbers from the logs of Nginx, with no script on the page.

### What if the server has no database server?

The three need MySQL or MariaDB. Give each a database on another machine with --db-host=, or install MariaDB with cipi db install mariadb.

### How do I remove one?

sudo cipi app delete hours removes the app with its files and its user. Its database stays until sudo cipi db delete hours. Make a backup of both first.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
