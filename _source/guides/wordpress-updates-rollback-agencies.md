---
title: "WordPress maintenance for agencies: updates that undo themselves, and no shared passwords"
seo_title: "WordPress updates with automatic rollback, for agencies | Cipi"
description: "How to keep ten, forty or a hundred WordPress sites updated without the Monday-morning fear: see what every site on a server needs in one command, update with a snapshot and an automatic rollback when the site stops answering, sign in to any wp-admin with a one-time link instead of a spreadsheet of passwords, and handle the two kinds of site — the ones edited in wp-admin and the ones deployed from Git — the way each needs."
seo_description: "Maintain many WordPress sites: updates with a snapshot and automatic rollback, one-time logins to wp-admin, and one command to see what needs updating."
lead: "WordPress maintenance at an agency is two fears and a spreadsheet. The fear that an update breaks a client's shop while nobody is looking, the fear of the update you didn't do — and the spreadsheet with forty admin passwords in it. All three can go."
category: php
order: 7
published: 2026-12-18
updated: 2026-12-18
howto: yes
keywords: wordpress updates rollback, wordpress maintenance agency many sites, wp-cli update with backup, wordpress auto update safe, wordpress one time login link, managewp alternative self hosted, mainwp alternative, update woocommerce safely
docs:
  - wordpress-updates
  - wordpress-apps
  - custom-apps
  - security-scanner
  - page-cache
related:
  - deploy-wordpress-custom-app
  - wordpress-git-zero-downtime
  - woocommerce-vps
  - security-scan-laravel-wordpress-apps
faq:
  - What exactly does the automatic rollback check? | After the update, that WordPress still loads with every plugin active and that the home page still answers. If either fails, the snapshot — files and database — is put back and the command says which update did it.
  - What if an update breaks something the check can't see? | A layout, a checkout step: the check won't catch those. The snapshot is still there — `sudo cipi wp <app> rollback` puts it back by hand. Look at the site after an update of anything that touches the front end.
  - Are the uploads in the snapshot? | No. An update doesn't change them, and they're the large part. The snapshot is the database plus WordPress' own files, the plugins and the themes.
  - Why won't it update my Bedrock site? | Because its code comes from Git: the next deploy would put the old versions back. Update it where its code lives — composer update, commit, deploy — and use `cipi wp` for the status, the database update and logins.
  - Is the login link safe? | It works once, within a minute, for one administrator. WordPress stores only a hash of it. No password is read or changed, and every link made raises a notification.
  - Can I schedule the updates? | Yes, with cron on the server or from your own scripts through the API: the same command, the same snapshot and check. Start by hand on the sites you know least.
---
## 1. See every site at once {#list}

```bash
$ sudo cipi package install wp-cli      # once per server
$ sudo cipi wp
```

```
  APP              VERSION    UPDATES   CODE     DOMAIN
  bakery           6.7.1      0         files    bakery.example.com
  lawfirm          6.6.2      7         files    lawfirm.example.com
  shop             6.7.1      2         git      shop.example.com
```

One line per site: its WordPress version, how many updates are waiting, and where its code comes from. That last column decides how you update it.

For one site in detail — every plugin and theme, its version, what has an update:

```bash
$ sudo cipi wp lawfirm
```

## 2. Update, with a way back {#update}

```bash
$ sudo cipi wp lawfirm update
```

Three steps, in this order:

1. **A snapshot**: the database, and the files that are about to change.
2. **The update**: core, plugins, themes.
3. **A check**: WordPress still loads with every plugin; the home page still answers.

```
→ A snapshot of 'lawfirm' first (the database, and the files about to change)...
→ WordPress → 6.7.1...
→ Plugins: contact-form-7 wordpress-seo wpforms-lite...
✓ 'lawfirm' is updated, still loads, and its home page answers:
    WordPress  6.6.2 → 6.7.1
    plugin     contact-form-7  5.9.8 → 6.0.1
  To go back: cipi wp lawfirm rollback 20261218-031204
```

If step 3 fails, **the snapshot is put back by itself** and you're told which update broke the site. The client never saw it.

Be careful where care is cheap:

```bash
$ sudo cipi wp shopsite update plugins --only=woocommerce       # the risky one alone
$ sudo cipi wp shopsite update plugins                          # then the rest
$ sudo cipi wp shopsite update core
```

On a shop, update WooCommerce by itself, place a test order, then do the rest. If the test order fails:

```bash
$ sudo cipi wp shopsite rollback
```

A rollback restores the database of that moment: on a busy shop, orders taken in between go with it. Roll back quickly, or not at all — and for the "not at all" case, [point-in-time recovery](/guides/mysql-point-in-time-recovery-slow-queries) can give you those orders back.

## 3. Two kinds of site {#kinds}

| | `files` — edited in wp-admin | `git` — deployed from a repository |
| --- | --- | --- |
| Typical | A classic WordPress on a [custom app](/guides/deploy-wordpress-custom-app) | Bedrock, Radicle, a [`--wordpress` app with releases](/guides/wordpress-git-zero-downtime) |
| Plugins are installed | From wp-admin | With Composer, in the repository |
| Update with | `sudo cipi wp <app> update` | `composer update`, commit, deploy |
| Way back | The snapshot | The previous release |
| `cipi wp` does | Everything | Status, `update --db` after a deploy, logins |

`update` on a Git site is refused, on purpose: the next deploy would silently undo it. After a deploy that brought a new WordPress:

```bash
$ sudo cipi wp shop update --db
```

## 4. Into any wp-admin, without its password {#login}

```bash
$ sudo cipi wp lawfirm login

  https://lawfirm.example.com/?cipi-login=4f1c…

  Signs in as admin, once, within a minute. No password was read or changed.
```

Open the link: you're in. It works once, for sixty seconds.

What this replaces:

- **The spreadsheet.** You don't need an account on the client's site. Nothing to store, nothing to leak, nothing to rotate when someone leaves the agency.
- **"I forgot my password."** `sudo cipi wp lawfirm login --user=maria`, send the link to Maria, she sets a new one.
- **The agency account with a password from 2019** that exists on every site. Delete it.

Every link made raises a notification, so a link nobody asked for doesn't go unnoticed.

## 5. Know about the dangerous plugins first {#scanner}

Updates fix vulnerabilities — once you know which ones matter. Turn on [the Security Scanner](/guides/security-scan-laravel-wordpress-apps) for the sites you maintain:

```bash
$ sudo cipi secscan lawfirm on --schedule=weekly
```

Every week it checks core, plugins and themes against known vulnerabilities, along with `xmlrpc.php`, listable users, a readable `debug.log` — and tells you only when something is new. An update that closes a critical issue goes to the front of the queue; the other thirty can wait for the monthly round.

## 6. A monthly round {#routine}

```bash
#!/bin/bash
# maintenance.sh — every WordPress on this server whose files are its own
for app in $(sudo cipi wp --json | jq -r '.apps[] | select(.managed == "files" and .updates > 0) | .app'); do
    echo "== $app"
    sudo cipi wp "$app" update || echo "!! $app: rolled back — look at it by hand"
done
```

Every site with updates waiting gets its snapshot, its update and its check. The ones that fail are back as they were, and their names are on your screen. An hour of clicking through forty dashboards becomes ten minutes of reading a list.

From your laptop, across servers, the same with [cipi-cli](/docs/cli-client): `cipi-cli wp list`, `cipi-cli wp update lawfirm`.

## What still needs a person {#limits}

- **Looking at the site.** The check knows the home page answers, not that the slider still slides.
- **Major versions of big plugins.** WooCommerce 9 to 10, a page builder's new generation: read the changelog, try it on a [staging copy](/docs/preview-environments) first.
- **Abandoned plugins.** No update will ever come. The scanner flags the vulnerable ones; replacing them is a conversation with the client.

The rest — the forty sites that just need this month's updates and nobody watching in fear — is now a loop.
