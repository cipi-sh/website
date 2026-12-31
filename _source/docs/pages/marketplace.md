@section marketplace

`cipi marketplace` installs a ready-made application: the app, its database, its settings, its scheduled commands, its first deploy and its administrator. It says first what it adds to the server, and asks. The list is closed: 26 applications, all open source, that run on a PHP still supported and need no containers. From Cipi 6.3.0.

<cipi-academy-cta video="marketplace"></cipi-academy-cta>

```bash
$ sudo cipi marketplace                   # what there is   (--json)
$ sudo cipi marketplace show kimai        # what it is for, its licence, what it needs here
$ sudo cipi marketplace install kimai --domain=hours.example.com
$ sudo cipi marketplace password kimai    # a new password for its administrator
$ sudo cipi marketplace update kimai      # its current version, with its settings kept
```

The same list is the last **App type** of `sudo cipi app create`, and **Apps → New app → Marketplace** in the [panel](/docs/gui-overview).

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/create-app-marketplace-light.webp" width="672" height="1350" alt="The panel's Create app dialog with Marketplace chosen: the list of applications, Kimai with its description, licence and what it needs on the server, then the app's name, the domain and the administrator" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/create-app-marketplace.webp" width="672" height="1350" alt="The panel's Create app dialog with Marketplace chosen: the list of applications, Kimai with its description, licence and what it needs on the server, then the app's name, the domain and the administrator" loading="lazy" decoding="async">
</div>
<figcaption>The marketplace in the panel: what the application is for, what it needs on the server, then a name, a domain and the administrator.</figcaption>
</figure>

## The applications {#list}

| Application | What it is for | Database | Updates | Licence |
| --- | --- | --- | --- | --- |
| [Boogle](https://boogle.web.ap.it) `boogle` | Errors of your Laravel apps, grouped and reported, and uptime checks from outside | Any, or SQLite | `deploy` | MIT |
| [BookStack](https://www.bookstackapp.com) `bookstack` | Documentation and wiki: shelves, books, chapters, pages, search and permissions | MySQL, MariaDB | `deploy` | MIT |
| [Checkin](https://checkin.web.ap.it) `checkin` | Single sign-on over OpenID Connect, with passkeys and two-factor. Needs HTTPS | Any, or SQLite | `deploy` | MIT |
| [Flarum](https://flarum.org) `flarum` | A forum: tags, mentions, likes, private messages, moderation | MySQL, MariaDB | `update` | MIT |
| [FreeScout](https://freescout.net) `freescout` | A help desk on the mailboxes you have: assignments, notes, saved replies | MySQL, MariaDB | `update` | AGPL-3.0 |
| [Grocy](https://grocy.info) `grocy` | Pantry, shopping lists, recipes and chores, for a household or a small kitchen | None | `update` | MIT |
| [Hackly](https://hackly.web.ap.it) `hackly` | Scans your websites and repositories for vulnerabilities, leaked secrets and old dependencies | Any, or SQLite | `deploy` | MIT |
| [IndieStats](https://indiestats.web.ap.it) `indiestats` | Web analytics without cookies, from one small script | Any, or SQLite | `deploy` | MIT |
| [Jirafeau](https://jirafeau.net) `jirafeau` | Send a file and get a link that expires | None | `update` | AGPL-3.0 |
| [Kanboard](https://kanboard.org) `kanboard` | Projects on a Kanban board, with subtasks, files and time | MySQL, MariaDB | `update` | MIT |
| [Kimai](https://www.kimai.org) `kimai` | Hours by customer and project, with rates, reports and invoices | MySQL, MariaDB | `update` | AGPL-3.0 |
| [Matomo](https://matomo.org) `matomo` | Full web analytics: visits, campaigns, goals, e-commerce, segments | MySQL, MariaDB | `update` | GPL-3.0 |
| [MediaWiki](https://www.mediawiki.org) `mediawiki` | The wiki of Wikipedia. Everybody reads, people with an account write | MySQL, MariaDB | `update` | GPL-2.0-or-later |
| [Moodle](https://moodle.org) `moodle` | Online courses, assignments, quizzes and certificates. The largest here: give it memory to spare | MySQL, MariaDB | `update` | GPL-3.0 |
| [Newsletter](https://newsletter.web.ap.it) `newsletter` | Lists, subscribers, campaigns and automations, through the mail provider you have | Any, or SQLite | `deploy` | MIT |
| [osTicket](https://osticket.com) `osticket` | Support tickets by email, form and phone. People on the home page, agents under `/scp` | MySQL, MariaDB | `update` | GPL-2.0 |
| [PHP Server Monitor](https://www.phpservermonitor.org) `phpservermon` | Checks on websites and services every five minutes, with alerts. [From its development branch](#versions) | MySQL, MariaDB | `update` | GPL-3.0-or-later |
| [phpMyAdmin](https://www.phpmyadmin.net) `phpmyadmin` | MySQL and MariaDB in the browser, [behind a password asked by Nginx](#sign-in) | MySQL, MariaDB | `update` | GPL-2.0 |
| [phpMyFAQ](https://www.phpmyfaq.de) `phpmyfaq` | Questions and answers, with search, comments and several languages | MySQL, MariaDB | `update` | MPL-2.0 |
| [PrivateBin](https://privatebin.info) `privatebin` | Texts encrypted in the browser, that expire. [Open to anybody](#sign-in). Needs HTTPS | None | `update` | Zlib |
| [Roundcube](https://roundcube.net) `roundcube` | The classic webmail, for [a mail server you have](#mail) | MySQL, MariaDB | `update` | GPL-3.0 |
| [Shlink](https://getshlink.org) `shlink` | Short links on your own domain, with statistics. [An API, no pages](#sign-in) | MySQL, MariaDB | `update` | MIT |
| [SnappyMail](https://snappymail.eu) `snappymail` | A light webmail: your mail server is set in its admin panel, under Domains | None | `update` | AGPL-3.0 |
| [Snipe-IT](https://snipeitapp.com) `snipeit` | IT assets, licences and accessories: who has what, since when | MySQL, MariaDB | `deploy` | AGPL-3.0 |
| [Tiny File Manager](https://tinyfilemanager.github.io) `tinyfilemanager` | Files of one folder, in the browser. Its page loads styles and scripts from public CDNs | None | `update` | GPL-3.0 |
| [WordPress](https://wordpress.org) `wordpress` | The current WordPress, with Cipi's [page cache](/docs/page-cache), object cache and a real cron | MySQL, MariaDB | [`wp`](/docs/wordpress-updates) | GPL-2.0-or-later |

**Updates**: `update` is `sudo cipi marketplace update <app>`, `deploy` is `sudo cipi deploy <app>`, `wp` is `sudo cipi wp <app> update` ([more](#versions)). *Any* is MySQL, MariaDB or PostgreSQL, whichever the server has. An application that needs MySQL or MariaDB on a server without one takes [a database elsewhere](#database).

> [!note] Boogle, Checkin, Hackly, IndieStats and Newsletter are made by the author of Cipi.

Three of them, as they are after `install` and the first sign-in, with a few records of ours. [More are here](/features/marketplace#gallery-title).

<div class="gui-shot-grid">
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i></div>
<img src="/img/marketplace/kimai.webp" width="960" height="600" alt="Kimai, signed in after the installation" loading="lazy" decoding="async">
</div>
<figcaption>Kimai: the hours of a week.</figcaption>
</figure>
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i></div>
<img src="/img/marketplace/matomo.webp" width="960" height="600" alt="Matomo, signed in after the installation" loading="lazy" decoding="async">
</div>
<figcaption>Matomo: the visits of a website.</figcaption>
</figure>
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i></div>
<img src="/img/marketplace/kanboard.webp" width="960" height="600" alt="Kanboard, signed in after the installation" loading="lazy" decoding="async">
</div>
<figcaption>Kanboard: a project on its board.</figcaption>
</figure>
</div>

## Install one {#install}

<cipi-term name="marketplace-install"></cipi-term>

At the end you read the address, the administrator and the password:

```bash
$ sudo cipi marketplace install kanboard --domain=board.example.com --user=board
…
  Kanboard IS INSTALLED: board
  Address:    http://board.example.com/login
  Username:   admin
  Password:   …
  Shown only now. A new one: cipi marketplace password board

  Mail:       not set  MAIL_* in ~/htdocs/config.php: config.default.php has them all
  Updates:    cipi marketplace update board
  No certificate yet — once the domain points to this server: cipi ssl install board
```

| Flag | Meaning | Default |
| --- | --- | --- |
| `--domain` | The address of the application | asked |
| `--user` | The app's name and Linux user | the application's name |
| `--admin-email`, `--admin-user` | The administrator, by email or user name: `show` says which | `admin@<domain>`, `admin` |
| `--admin-password-stdin` | A password of yours, on the first line of standard input | Cipi makes one |
| `--ssl` | The certificate too: the domain must point to the server already | off |
| `--php`, `--engine` | Another PHP version, another database engine | [the server's own](#versions) |
| `--sqlite`, `--db-host=` | SQLite, or [a database elsewhere](#database) | a new database on this server |
| `--imap-host`, `--smtp-host` | [Roundcube](#mail): your mail server | asked |
| `--yes` | Do not ask before installing what is missing. Without a terminal it is required when something is | |

What comes out is an app like the others: `sudo cipi app list` shows it, [backups](/docs/backups) take it with its database, `sudo cipi ssl install` gives it a certificate, `sudo cipi app delete` removes it. When the first certificate arrives, the applications that keep their own address in their settings are moved to `https://`.

### From the panel {#in-the-panel}

**Apps → New app → Marketplace**, then a name, a domain and the administrator. The job ends with the same lines as the shell. The panel does not keep the password.

<cipi-clips name="marketplace"></cipi-clips>

<div class="gui-shot-grid">
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/marketplace-result-light.webp" width="768" height="661" alt="The end of the Install Kimai job: address, administrator and password with buttons to reveal and copy, and the log" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/marketplace-result.webp" width="768" height="661" alt="The end of the Install Kimai job: address, administrator and password with buttons to reveal and copy, and the log" loading="lazy" decoding="async">
</div>
<figcaption>The end of the job: copy the password before you press Done.</figcaption>
</figure>
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/app-overview-marketplace-light.webp" width="768" height="1106" alt="Overview of an app made from the marketplace, with the box From the marketplace: Kimai, New password and Update" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/app-overview-marketplace.webp" width="768" height="1106" alt="Overview of an app made from the marketplace, with the box From the marketplace: Kimai, New password and Update" loading="lazy" decoding="async">
</div>
<figcaption>Later, in the app's Overview: a new password, or the current version.</figcaption>
</figure>
</div>

## What is added to the server {#needs}

`show` lists what an application needs, with a line on what each thing is for and whether it is there already. `install` prints the same list and asks before adding anything.

| What | For |
| --- | --- |
| A PHP version | The application, when no installed one suits: [the versions](#versions) |
| Node.js 22 | Checkin and Newsletter, whose pages are built at every deploy |
| [WP-CLI](/docs/packages) | WordPress |
| [Packages](/docs/packages) of Cipi | Hackly, for its scans: Nmap with dig and whois, Gitleaks, Nuclei, OWASP ZAP with a Java runtime, Nikto, WPScan, Trivy, Semgrep, Checkov |

They stay when the application is deleted, for the other apps that may use them.

## Signing in {#sign-in}

Each application leaves with one administrator. Cipi makes the password, prints it once and keeps no copy: `sudo cipi marketplace password <app>` sets a new one. An account the project ships with, with a password everybody knows, is replaced. A few differ:

| Application | How one signs in |
| --- | --- |
| phpMyAdmin | A user and a password asked by Nginx, before its own page. There, each database opens with its own user; `root` cannot sign in |
| Jirafeau | One password, for sending files and for `/admin.php`. Whoever has a link needs none |
| Shlink | An API key. It has no pages: use [its web client](https://app.getshlink.org), its API, or the command line |
| Roundcube | People sign in with their own mailbox: there is no administrator |
| PrivateBin | Nobody signs in: whoever opens the page can write. For yourself or your team, put [basic auth](/docs/basic-auth) in front of it |

> [!warning] Checkin and PrivateBin work over HTTPS only. Run `sudo cipi ssl install <app>` before you use them.

## Mail {#mail}

An application that sends mail needs a server to send it through, and the last lines of `install` say where its settings are. The [Mailer](/docs/mailer) of Cipi can be that server.

Roundcube reads and sends the mail of a server you have. It is asked for its address, a host or `host:port`:

```bash
$ sudo cipi marketplace install roundcube --domain=webmail.example.com \
    --imap-host=mail.example.com --smtp-host=mail.example.com:465
```

## The database {#database}

A new one on this server, with its own user. On a server [without a database server](/docs/installation#database) the ones that run on SQLite start there; the others take a database elsewhere, with the flags of [`sudo cipi app create`](/docs/create-app#database-elsewhere):

```bash
$ sudo cipi marketplace install kimai --domain=hours.example.com \
    --db-host=db.example.com --db-name=kimai --db-user=kimai --db-password-stdin
```

## Versions and updates {#versions}

Each application is installed in its current version, on the server's default PHP when it runs there, else on the newest installed one it takes. Most run on PHP 8.6. Grocy needs 8.5, Snipe-IT runs up to 8.5 and osTicket up to 8.4: that version is installed next to the others, after your yes.

| Came from | Update |
| --- | --- |
| Its public repository (`deploy` in the table) | `sudo cipi deploy <app>`: the current version, with its migrations, as a release you can roll back |
| Its release files (`update`) | `sudo cipi marketplace update <app>`: the new version in place of the old one, with your settings, your files and the plugins you added |
| WordPress | [`sudo cipi wp <app> update`](/docs/wordpress-updates), with a snapshot and a way back, or wp-admin |

Nothing updates by itself. Before a big jump, make a [backup](/docs/backups).

> [!note] PHP Server Monitor is installed from its development branch, with its libraries brought up to date. Its last release is from 2020 and does not run on a supported PHP.

## What is not in the list {#not-listed}

| What you have in mind | Use |
| --- | --- |
| An application distributed as a Docker image only | [Docker services](/docs/docker-services) |
| Another PHP application, or one you want to configure yourself | A [custom app](/docs/custom-apps), from Git or over SFTP |
| A new Laravel, Symfony or WordPress project of yours | Its own type in [`sudo cipi app create`](/docs/create-app), from your repository |
