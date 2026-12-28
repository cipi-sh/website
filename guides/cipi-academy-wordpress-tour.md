# Cipi Academy | One plugin, one snapshot

> A WooCommerce update is available. Where should the change be made? Find the source, update one plugin and test checkout.

URL: https://cipi.sh/guides/cipi-academy-wordpress-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

A shop needs a plugin update. On one server the files are managed in place. On another, every deploy brings a fresh copy from Git. This tour follows [the WordPress guide](https://cipi.sh/docs/wordpress-updates) through one example.

**Video: [Cipi Academy | One plugin, one snapshot](https://cipi.sh/video/cipi-academy-wordpress.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-wordpress.vtt, Italian captions: https://cipi.sh/video/cipi-academy-wordpress.it.vtt)

A WooCommerce update is available. Where should the change be made? Test an order after the update.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-wordpress-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-wordpress-tour#t=14) Read the source
- [0:24](https://cipi.sh/guides/cipi-academy-wordpress-tour#t=24) Choose one plugin
- [0:34](https://cipi.sh/guides/cipi-academy-wordpress-tour#t=34) Watch the snapshot
- [0:44](https://cipi.sh/guides/cipi-academy-wordpress-tour#t=44) Run a test order
- [0:54](https://cipi.sh/guides/cipi-academy-wordpress-tour#t=54) Check later writes
- [1:04](https://cipi.sh/guides/cipi-academy-wordpress-tour#t=64) What to check

This is course 18 of the [Cipi Academy](https://cipi.sh/academy#wordpress). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](https://cipi.sh/guides/cipi-academy-wordpress-tour#t=0) **Before you start.** Use a file-managed WordPress staging site with WP-CLI, a tested backup and a payment sandbox.

## 2. Find the source

- [0:14](https://cipi.sh/guides/cipi-academy-wordpress-tour#t=14) **Read the source.** List the sites and read the source column. For a site managed in Git, make the change in the repository. `sudo cipi wp`  blog → `files` · shop → `git` · Test target → `blog`.
- [0:24](https://cipi.sh/guides/cipi-academy-wordpress-tour#t=24) **Choose one plugin.** Here we're using a separate test site managed as files. Check the backup and select just the shop plugin for this update. `sudo cipi wp blog update plugins --only=woocommerce`  Site → `blog` · Selected → `woocommerce` · Other plugins → `Unchanged`.

## 3. Update one plugin

- [0:34](https://cipi.sh/guides/cipi-academy-wordpress-tour#t=34) **Watch the snapshot.** The update takes a snapshot of the database and the files about to change. Then it checks that the site still answers.  Database → `Included` · Changed files → `Included` · Uploads → `Excluded`.
- [0:44](https://cipi.sh/guides/cipi-academy-wordpress-tour#t=44) **Run a test order.** List the snapshots. A working home page is a start. Now put an item in the cart and complete a test purchase. `sudo cipi wp blog snapshots`  Snapshot → `Check timestamp` · Home page → `Loads` · Checkout → `Test payment`.

## 4. Test checkout

- [0:54](https://cipi.sh/guides/cipi-academy-wordpress-tour#t=54) **Check later writes.** If you need to restore, remember the database goes back too. Account for orders placed after the snapshot.  Snapshot → `09:00` · New order → `09:10` · At risk → `Later changes`.
- [1:04](https://cipi.sh/guides/cipi-academy-wordpress-tour#t=64) **What to check.** Test an order after the update. A restore can overwrite newer orders.

## Try it on your own app

On a file-managed staging site, record plugin versions before and after the update. Place one sandbox order. Verify the total and the order record. Compare its timestamp with the snapshot and write down which data a restore would replace.

Next in the series · [Who filled the disk?](https://cipi.sh/guides/cipi-academy-disk-tour).

## Reference docs

- [WordPress updates & login](https://cipi.sh/docs/wordpress-updates)
- [WordPress apps](https://cipi.sh/docs/wordpress-apps)

## Questions

### Does the snapshot include uploads?

It covers the database and files about to change. Keep a separate backup of the uploads.

### What if the home page works but checkout breaks?

The automatic check can miss a functional problem. Test the order confirmation and review writes made since the snapshot before considering a restore.

### Can I follow along without sound?

Yes. Choose English or Italian captions and use the chapter links to replay a step.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
