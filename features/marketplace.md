# 26 open source applications, ready to use

> Install Matomo, Moodle, Kimai and 23 more open source applications on your own Ubuntu server with one command: database, settings, cron and login done.

URL: https://cipi.sh/features/marketplace · Last updated: 2027-01-02

Marketplace

## Matomo, Moodle, Kimai. Installed for you.

26 open source applications, installed and configured on your own server. Choose one, give it a domain, and read its address and its password at the end. The database, the settings, the scheduled commands and the administrator are done.

[Install one](https://cipi.sh/docs/marketplace) [Watch the demo](https://cipi.sh/features/marketplace#demo)

- 26 applications
- Open source, no containers
- Shell, panel and API

![The end of an installation in the Cipi panel: the address of Kimai, its administrator and the password, shown once](https://cipi.sh/img/gui/marketplace-result-light.webp)

For the office **Kimai** **Kanboard** **Snipe-IT** **FreeScout** **osTicket** **BookStack** **Moodle**

For the web **Matomo** **WordPress** **Flarum** **MediaWiki** **Shlink** **Roundcube** **phpMyAdmin**

After the command

### What you find when it ends

All 26, photographed on a test server after `cipi marketplace install` and the first sign-in. Roundcube is at its sign-in page: people enter with their own mailbox. Shlink has no pages of its own, so it is seen from its web client. Some have a few records of ours in them.

![Boogle, signed in after the installation](https://cipi.sh/img/marketplace/boogle.webp)

***Boogle** Errors and uptime of Laravel apps*

![BookStack, signed in after the installation](https://cipi.sh/img/marketplace/bookstack.webp)

***BookStack** Documentation and wiki*

![Checkin, signed in after the installation](https://cipi.sh/img/marketplace/checkin.webp)

***Checkin** Single sign-on for your applications*

![Flarum, signed in after the installation](https://cipi.sh/img/marketplace/flarum.webp)

***Flarum** Forum and discussions*

![FreeScout, signed in after the installation](https://cipi.sh/img/marketplace/freescout.webp)

***FreeScout** Help desk and shared mailbox*

![Grocy, signed in after the installation](https://cipi.sh/img/marketplace/grocy.webp)

***Grocy** Pantry, recipes and chores*

![Hackly, signed in after the installation](https://cipi.sh/img/marketplace/hackly.webp)

***Hackly** Security scans of your sites*

![IndieStats, signed in after the installation](https://cipi.sh/img/marketplace/indiestats.webp)

***IndieStats** Web analytics without cookies*

![Jirafeau, signed in after the installation](https://cipi.sh/img/marketplace/jirafeau.webp)

***Jirafeau** Files as links that expire*

![Kanboard, signed in after the installation](https://cipi.sh/img/marketplace/kanboard.webp)

***Kanboard** Projects on a Kanban board*

![Kimai, signed in after the installation](https://cipi.sh/img/marketplace/kimai.webp)

***Kimai** Time tracking and invoices*

![Matomo, signed in after the installation](https://cipi.sh/img/marketplace/matomo.webp)

***Matomo** Full web analytics*

![MediaWiki, signed in after the installation](https://cipi.sh/img/marketplace/mediawiki.webp)

***MediaWiki** The wiki of Wikipedia*

![Moodle, signed in after the installation](https://cipi.sh/img/marketplace/moodle.webp)

***Moodle** Online courses and quizzes*

![Newsletter, signed in after the installation](https://cipi.sh/img/marketplace/newsletter.webp)

***Newsletter** Newsletters and automations*

![osTicket, signed in after the installation](https://cipi.sh/img/marketplace/osticket.webp)

***osTicket** Support tickets*

![PHP Server Monitor, signed in after the installation](https://cipi.sh/img/marketplace/phpservermon.webp)

***PHP Server Monitor** Checks on websites and services*

![phpMyAdmin, signed in after the installation](https://cipi.sh/img/marketplace/phpmyadmin.webp)

***phpMyAdmin** MySQL and MariaDB databases*

![phpMyFAQ, signed in after the installation](https://cipi.sh/img/marketplace/phpmyfaq.webp)

***phpMyFAQ** Questions and answers*

![PrivateBin, a text ready to be sent, after the installation](https://cipi.sh/img/marketplace/privatebin.webp)

***PrivateBin** Encrypted texts that expire*

![Roundcube, the sign-in page after the installation](https://cipi.sh/img/marketplace/roundcube.webp)

***Roundcube** Webmail, the classic one*

![Shlink, its short links in the web client of the project, after the installation](https://cipi.sh/img/marketplace/shlink.webp)

***Shlink** Short links on your own domain*

![SnappyMail, signed in after the installation](https://cipi.sh/img/marketplace/snappymail.webp)

***SnappyMail** Light webmail*

![Snipe-IT, signed in after the installation](https://cipi.sh/img/marketplace/snipeit.webp)

***Snipe-IT** IT assets and licences*

![Tiny File Manager, signed in after the installation](https://cipi.sh/img/marketplace/tinyfilemanager.webp)

***Tiny File Manager** Files in the browser*

![WordPress, signed in after the installation](https://cipi.sh/img/marketplace/wordpress.webp)

***WordPress** With page and object cache on*

Product demo

### From the list to the login

Matomo from the shell, then Kimai from the web panel.

[All videos](https://cipi.sh/help#videos)

Demo · Terminal and panel · 0:44

#### The marketplace: from the list to the login

What an application needs, Matomo installed from the shell, and Kimai from the web panel.

1. What there is, and what it needs
2. Matomo, installed
3. The same, from the panel

[Video: The marketplace: from the list to the login (0:44)](https://cipi.sh/video/explainers/demo-marketplace.mp4). The list of the marketplace in the shell, and what Kimai needs: its licence, its database and what is on the server already. Then Matomo installed with one command, down to its address, its administrator and a password shown once. Last, the same from the web panel: New app, Marketplace, Kimai, and the box in its Overview that makes a new password and updates it.

Before

#### Read what it adds to the server

`show` says what an application is for, its licence, the PHP it runs on, its database and how it is updated. Under *On this server*, what is there already has a check. What is missing is installed with it, after your yes.

- The PHP version the application asks for, next to the others
- Extra tools only where they are needed: the scanners of Hackly
- A database of its own, with a user of its own

[What is added](https://cipi.sh/docs/marketplace#needs)

```
$ sudo cipi marketplace list
$ sudo cipi marketplace show kimai
```

During

#### One command, down to the administrator

The app, its database, its settings, its scheduled commands and its first administrator. Nothing is left to fill in on a setup page, and no installer is left open for the first visitor who finds it.

- A password made for this installation, shown once
- The current version, from the project’s own site or repository
- If a step stops, the last lines say why and which command to run

[Every flag](https://cipi.sh/docs/marketplace#install) [Guide: three applications, one server](https://cipi.sh/guides/self-host-matomo-moodle-kimai)

```
$ sudo cipi marketplace install matomo --domain=stats.example.com --user=stats
```

After

#### A new password, a new version, when you want

The app’s Overview in the panel says which application it is. *New password* is for the day it is lost. *Update* puts the current release in place and keeps the settings, the files and the plugins you added.

- Backups take the files and the database, like every app
- HTTPS, page rules, limits and logs as for the others
- Nothing updates by itself

[Versions and updates](https://cipi.sh/docs/marketplace#versions)

![From the marketplace, a box in the Overview of an app: Kimai, its administrator, New password and Update](https://cipi.sh/img/gui/app-marketplace-lp-light.webp)

The list

### All 26 applications

Open source, maintained, and on a PHP version that still gets security fixes. The docs have the database, the licence and the updates of each.

- [**Boogle** Errors and uptime of your Laravel applications](https://cipi.sh/docs/marketplace#list)
- [**BookStack** Documentation and wiki, in books, chapters and pages](https://cipi.sh/docs/marketplace#list)
- [**Checkin** Single sign-on for your applications (OpenID Connect)](https://cipi.sh/docs/marketplace#list)
- [**Flarum** Forum and discussions, light and fast](https://cipi.sh/docs/marketplace#list)
- [**FreeScout** Help desk and shared mailbox](https://cipi.sh/docs/marketplace#list)
- [**Grocy** Groceries, stock and household chores](https://cipi.sh/docs/marketplace#list)
- [**Hackly** Security scanner for websites and repositories](https://cipi.sh/docs/marketplace#list)
- [**IndieStats** Web analytics without cookies](https://cipi.sh/docs/marketplace#list)
- [**Jirafeau** Send a file, get a link that expires](https://cipi.sh/docs/marketplace#list)
- [**Kanboard** Projects on a Kanban board](https://cipi.sh/docs/marketplace#list)
- [**Kimai** Time tracking and invoices](https://cipi.sh/docs/marketplace#list)
- [**Matomo** Full web analytics, on your own server](https://cipi.sh/docs/marketplace#list)
- [**MediaWiki** The wiki of Wikipedia](https://cipi.sh/docs/marketplace#list)
- [**Moodle** Online courses, assignments and quizzes](https://cipi.sh/docs/marketplace#list)
- [**Newsletter** Newsletters, subscribers and automations](https://cipi.sh/docs/marketplace#list)
- [**osTicket** Support tickets by email, form and phone](https://cipi.sh/docs/marketplace#list)
- [**PHP Server Monitor** Is it up? Checks on websites and services](https://cipi.sh/docs/marketplace#list)
- [**phpMyAdmin** MySQL and MariaDB databases in the browser](https://cipi.sh/docs/marketplace#list)
- [**phpMyFAQ** Questions and answers, with search](https://cipi.sh/docs/marketplace#list)
- [**PrivateBin** Texts and secrets encrypted in the browser, that expire](https://cipi.sh/docs/marketplace#list)
- [**Roundcube** Webmail, the classic one](https://cipi.sh/docs/marketplace#list)
- [**Shlink** Short links on your own domain, with statistics](https://cipi.sh/docs/marketplace#list)
- [**SnappyMail** Webmail for the mail server you already have](https://cipi.sh/docs/marketplace#list)
- [**Snipe-IT** IT assets, licences and who has them](https://cipi.sh/docs/marketplace#list)
- [**Tiny File Manager** Files in the browser, in a single page](https://cipi.sh/docs/marketplace#list)
- [**WordPress** The latest WordPress, with Cipi's page and object cache on](https://cipi.sh/docs/marketplace#list)

Boogle, Checkin, Hackly, IndieStats and Newsletter are made by the author of Cipi. PHP Server Monitor is installed [from its development branch](https://cipi.sh/docs/marketplace#versions). Something else in mind? [What is not in the list](https://cipi.sh/docs/marketplace#not-listed).

Your data

#### Here, in a file, or on another machine

An application takes a new database on the server. Where it can, it runs on SQLite. Or give it a database you have elsewhere: a managed one, another server. Cipi connects before it makes anything. If the answer is no, nothing is created and you read the reason.

[A database elsewhere](https://cipi.sh/docs/create-app#database-elsewhere) [A server without one](https://cipi.sh/docs/installation#database)

```
$ sudo cipi app create --user=api --domain=api.example.com --repository=git@github.com:you/api.git --db-host=db.example.com --db-password-stdin < db-password
```

Cipi Academy

### Learn it in a minute

One case, read in the panel and in the shell, with a question at the end.

Video: [Cipi Academy | An application, ready to use, 1 minute 9 seconds](https://cipi.sh/video/cipi-academy-marketplace.mp4)

Chapters

1. [0:00 The case](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=0)
2. [0:14 Before you install](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=14)
3. [0:24 After the job](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=24)
4. [0:34 In the months after](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=34)
5. [0:44 Check from the CLI](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=44)
6. [0:54 Make the call](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=54)
7. [1:04 What to remember](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=64)

*An application, ready to use, 1:09. [Download the MP4](https://cipi.sh/video/cipi-academy-marketplace.mp4) · [English captions](https://cipi.sh/video/cipi-academy-marketplace.vtt) · [Italian captions](https://cipi.sh/video/cipi-academy-marketplace.it.vtt)*

Docs & guides

### Go deeper

[Docs **Marketplace** The list, every flag, sign-in, updates, email.](https://cipi.sh/docs/marketplace) [Guide **Matomo, Moodle and Kimai on one server** Size, domains, backups and updates.](https://cipi.sh/guides/self-host-matomo-moodle-kimai) [Docs **Create an app** Your own code, for every app type.](https://cipi.sh/docs/create-app) [Docs **Backups** To S3 and SFTP, encrypted, verified.](https://cipi.sh/docs/backups) [Docs **Docker services** For what only ships as an image.](https://cipi.sh/docs/docker-services) [Docs **What’s new** Cipi 6.3 and the versions before.](https://cipi.sh/docs/whats-new)

FAQ

### Questions about the marketplace

#### Is the marketplace free?

Yes. It is part of Cipi, which is free and open source, and the 26 applications are open source too. Each one keeps its own licence, which the list shows before you install.

#### Does it use Docker?

No. An application is an app of Cipi like the others: its own Linux user, PHP-FPM pool, database and logs, served by Nginx. An application that only ships as an image runs as a Docker service instead.

#### Where is the password?

At the end of the installation, once. Cipi makes it for that installation and does not keep it in the panel. If it is lost, sudo cipi marketplace password makes a new one, and so does the app's Overview in the panel.

#### Do the applications update by themselves?

No. You choose when: sudo cipi marketplace update for an application that comes as release files, sudo cipi deploy for one that comes from its repository, and sudo cipi wp update for WordPress. Settings, files and data stay.

#### Can the database be on another server?

Yes, with --db-host=, for the applications that use a database. Ten of them run on SQLite or with no database at all, so they fit a server without a database server too.

#### Can I ask for another application?

Yes, with an issue on GitHub. The list takes applications that are open source, maintained, and run on a supported PHP version without a container.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
