# Cipi vs 20i

> Cipi on your own VPS vs 20i managed and reseller hosting: what you gain and lose, costs, and how to move a Laravel or PHP site from 20i to a server you control.

URL: https://cipi.sh/alternative-to-20i · Last updated: 2026-11-23 · 20i: Hosting company · hosting plans · Prices and features from public pages; check them before deciding

## Choose Cipi if

- You want root access and Laravel features without limits
- You want to pick any provider

## Choose 20i if

- You want hosting with nothing to manage, including mail

## In 30 seconds

20i is a UK hosting company: you buy a plan and they run the servers, with their own panel, e-mail and backups. Cipi is software: you rent a VPS anywhere and Cipi runs it for your apps, with full root access, queues, Octane and Git releases. Choose 20i if you want hosting with nothing to manage and mail included; choose Cipi for full control of Laravel apps and predictable server pricing.

## At a glance

|  | Cipi | 20i |
| --- | --- | --- |
| What you buy | Nothing: Cipi is free; you rent a VPS anywhere | A hosting plan from 20i |
| Root access | Yes | No on shared plans |
| Laravel queues, Horizon, Octane, Reverb | Built in | Limited by the plan |
| E-mail hosting | Not included | Included |
| Where it runs | Any provider | 20i's infrastructure |

Prices as published by 20i in November 2026; check [their site](https://www.20i.com) for the current ones.

## What 20i is

20i is a hosting provider offering shared, WordPress, reseller and cloud server hosting managed through its own control panel, with e-mail, DNS and backups included.

## Pros and cons, honestly

**Where 20i is strong**

| Point | What it means for you |
| --- | --- |
| Nothing to manage | They run the servers. |
| Mail and DNS included | One bill for web, mail and domains. |
| Reseller tools | For agencies selling hosting. |

**Where 20i falls short**

| Point | What it means for you |
| --- | --- |
| Shared-hosting limits | Long-running workers, Supervisor and custom services are restricted on shared plans. |
| Less control | No root on shared plans. |
| Tied to one provider | Moving means a migration like this one. |

**Where Cipi is strong**

| Point | What it means for you |
| --- | --- |
| Free and open source | MIT licence, no subscription, no per-server or per-site fees. You pay only the server. |
| Lives on your server | No external control plane: nothing stops working if a vendor changes plans, prices or goes down. |
| Laravel built in | Zero-downtime releases, rollback, queues, Horizon, scheduler, Reverb, Octane, Meilisearch, health checks with auto-rollback. |
| Isolation by default | Every app has its own Linux user, PHP pool, database user and Valkey instance. |
| Configuration as code | `cipi.yml` keeps PHP, workers, domains, backups and deploy steps in the repository, planned and applied all or nothing. |
| Security on autopilot | PHP patched nightly, Nginx and services via autoupdate, firewall, Fail2ban, optional CrowdSec, malware integrity scans, encrypted secrets. |
| Built for automation and AI | Full CLI, REST API, PHP SDK, cipi-cli and two MCP servers for AI assistants, with guardrails and an audit trail. |

**Where Cipi falls short**

| Point | What it means for you |
| --- | --- |
| You create the server yourself | Cipi installs on a VPS you rent (Hetzner, DigitalOcean, AWS…). It doesn't create servers on cloud accounts for you. |
| Ubuntu LTS only | Ubuntu 24.04 or 26.04, on a full virtual machine. No other distributions, no containers. |
| Focused on apps | Laravel, PHP, Node front ends and static sites. No e-mail hosting, DNS server or reseller accounts. |
| No paid support desk | Help comes from the docs, GitHub and the Telegram channel. You (or your team) own the server. |

## Why teams choose Cipi instead

**Real Laravel.** Queue workers, Horizon, Reverb, Octane and the scheduler every minute.

**Root access.** Install what you need with [packages](https://cipi.sh/docs/packages).

**Any provider.** Pick price and region freely.

## Where everything goes in Cipi

Every 20i feature you use today, and its place in Cipi. Use it as your migration checklist.

| In 20i | In Cipi | Docs |
| --- | --- | --- |
| Website | `sudo cipi app create` | [Create an app](https://cipi.sh/docs/create-app) |
| Databases (phpMyAdmin) | `sudo cipi db`, SSH tunnel tools | [Databases](https://cipi.sh/docs/databases) |
| SSL | `sudo cipi ssl install` | [SSL](https://cipi.sh/docs/ssl) |
| Backups | `sudo cipi backup` | [Backups](https://cipi.sh/docs/backups) |
| Email | Not included | Mail provider |
| DNS | Not included | Your registrar or Cloudflare |

## Moving to Cipi, step by step

Export the site's database and files from 20i, rebuild on Cipi, switch DNS and MX.

**Before you start**

- Access to 20i's control panel for the site.
- A plan for e-mail if 20i hosts your mailboxes.

Click a step to jump to it; the map follows you down the page.

1. **Take inventory** — sites, databases, mail
2. **Make a backup** — download everything
3. **Install Cipi** — on a new server
4. **Recreate each site** — Laravel or custom app
5. **Import the databases** — from the .sql files
6. **Cut-over day** — DNS, HTTPS, mail

### 1. Take inventory

List every site in 20i: domain, document root, PHP version, databases, cron jobs. Note what isn't a website: **e-mail accounts, DNS zones, FTP users**. Cipi hosts apps, not mailboxes or DNS, so those need a new home (see *What doesn't move* below).

### 2. Make a backup

From 20i's control panel, export each database with **phpMyAdmin** (Export → SQL) and download the website files over SFTP or the File Manager. 20i also offers backups you can download.

### 3. Install Cipi

Create a **new** VPS with Ubuntu 24.04 or 26.04 and install Cipi:

```bash
$ ssh root@NEW_IP
$ wget -O - https://cipi.sh/setup.sh | bash
```

Then log in as `cipi` (`ssh cipi@NEW_IP`). New to this? [VPS, SSH and DNS basics](https://cipi.sh/guides/vps-ssh-dns-basics).

### 4. Recreate each site

Pick the right kind of app for each site:

| Site | Create it as | Command |
| --- | --- | --- |
| Laravel app in Git | Laravel app | `sudo cipi app create --user=shop --domain=shop.com --repository=git@…` |
| WordPress, PrestaShop, plain PHP | Custom app | `sudo cipi app create --custom --user=blog --domain=blog.com` |
| Static HTML | Custom app | same, then upload the files |

For custom apps, upload the site's files into `~/htdocs` as the app user (SFTP, or `rsync` from the extracted backup), then create its database with `sudo cipi db create --name=blog --app=blog`. Step by step: [WordPress](https://cipi.sh/guides/deploy-wordpress-custom-app), [WooCommerce](https://cipi.sh/guides/woocommerce-vps).

### 5. Import the databases

Copy each `.sql` file from the backup to the server and restore it:

```bash
$ scp blog.sql cipi@NEW_IP:/tmp/
$ ssh cipi@NEW_IP "sudo cipi db restore blog /tmp/blog.sql"
```

Then update the site's config with the new database name, user and password Cipi printed (`wp-config.php` for WordPress, `.env` for Laravel). Database names usually change: hosting panels prefix them with the account name (`acct_blog`), Cipi doesn't.

### Test before anyone sees it

You can open the new copy with your real domain **only on your computer**, before changing DNS. Add one line to your hosts file (`/etc/hosts` on macOS and Linux, `C:\Windows\System32\drivers\etc\hosts` on Windows):

```text
203.0.113.20   shop.example.com
```

Browse the site, log in, place a test order, check e-mails and queued jobs. Remove the line when you're done. (HTTPS will warn until the certificate is issued after the DNS switch; that's expected.)

### 6. Cut-over day

1. **Lower the DNS TTL** — a day before
   At your DNS provider, set the TTL of the domain's records to 300 seconds a day before the move. When you switch, the world follows within minutes instead of hours.
2. **Freeze the old app** — maintenance mode
   Put the old site in maintenance mode (`php artisan down` for Laravel) so nobody writes to the old database during the final copy.
3. **Final data copy** — last dump + files
   Dump the database again, copy it over and restore it with `sudo cipi db restore <app> <file>`. Re-run the files sync (`rsync`): only changes are copied, so it's quick.
4. **Switch DNS** — A record → new IP
   Point the domain's `A` (and `AAAA`) records at the Cipi server. Check with `dig +short yourdomain.com`.
5. **HTTPS** — cipi ssl install
   As soon as DNS answers with the new IP, run `sudo cipi ssl install <app>`. The certificate is issued in seconds and renews by itself.
6. **Keep the old one** — a week, then cancel
   Leave the old server stopped but intact for a week: going back is one DNS change. Then cancel the subscription and delete it.

If the old panel also handled your **e-mail**, move the MX records to your new mail provider at the same time, and keep the old mailboxes until every message has been copied.

### What doesn't move to Cipi

| Thing | What to do instead |
| --- | --- |
| E-mail accounts and mailboxes | Move mail to a mail provider (Google Workspace, Microsoft 365, Fastmail, Zoho, Migadu…) and change the MX records. Cipi sends app e-mail through any SMTP service. |
| DNS zones | Keep DNS at your registrar or move it to Cloudflare (free). |
| FTP accounts | SFTP as each app's own user, with keys or a password. |
| Reseller accounts and hosting packages | Not a Cipi feature: it hosts your apps. Hosting providers can automate Cipi apps with the [WHMCS module](https://cipi.sh/docs/whmcs). |
| Softaculous / one-click installers | Install the CMS yourself (WordPress: [guide](https://cipi.sh/guides/deploy-wordpress-custom-app)). |

## Questions

### Is a VPS harder than shared hosting?

A bit more responsibility, but Cipi does the system administration: security patches, firewall, certificates, backups. [Start here](https://cipi.sh/guides/vps-ssh-dns-basics).

### What about e-mail?

Move mailboxes to a mail provider; Cipi apps send through any SMTP service.

### Is Cipi really free?

Yes. Cipi is MIT licensed with no subscription, no per-server and no per-site fees. You pay only for the VPS, to the provider you choose.

### What do I need to run Cipi?

A VPS (full virtual machine) with Ubuntu 24.04 or 26.04, a public IPv4 and ports 22, 80 and 443. 2 GB of RAM is comfortable for a few apps. See [Installation](https://cipi.sh/docs/installation).

### Can I try Cipi without moving anything?

Yes. Install it on a new, cheap VPS, deploy a copy of one app and compare. Your current setup stays untouched until you change DNS.

### Is there a web dashboard?

Optional and self-hosted: the [Cipi web panel](https://cipi.sh/web-panel) manages several servers, with roles and SSO. Everything also works from the CLI and the [API](https://cipi.sh/api).

### Where do I get help?

The [docs](https://cipi.sh/docs/), the [guides](https://cipi.sh/guides/), GitHub issues, and the [Telegram channel](https://t.me/cipicloud) for releases and security notes. There's no paid support desk.

### Can Cipi host WordPress or non-Laravel PHP?

Yes, as [custom apps](https://cipi.sh/docs/custom-apps), each isolated with its own user, PHP pool and database. [WordPress guide](https://cipi.sh/guides/deploy-wordpress-custom-app).

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
