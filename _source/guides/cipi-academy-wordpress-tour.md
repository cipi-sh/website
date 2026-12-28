---
title: "Cipi Academy | One plugin, one snapshot"
seo_title: "Cipi Academy | One plugin, one snapshot (video)"
description: A WooCommerce update is available. Where should the change be made? Find the source, update one plugin and test checkout.
seo_description: A WooCommerce update is available. Where should the change be made? Find the source, update one plugin and test checkout.
lead: A WooCommerce update is available. Where should the change be made? Test an order after the update.
category: academy
order: 18
published: 2026-12-27
updated: 2026-12-27
video: wordpress
keywords: Cipi Academy, WordPress, Cipi 6.1, Find the source, Update one plugin, Test checkout
related:
  - cipi-academy-cache-tour
  - cipi-academy-disk-tour
  - cipi-academy-shell-tour
docs:
  - wordpress-updates
  - wordpress-apps
faq:
  - Does the snapshot include uploads? | It covers the database and files about to change. Keep a separate backup of the uploads.
  - What if the home page works but checkout breaks? | The automatic check can miss a functional problem. Test the order confirmation and review writes made since the snapshot before considering a restore.
  - Can I follow along without sound? | Yes. Choose English or Italian captions and use the chapter links to replay a step.
---
A shop needs a plugin update. On one server the files are managed in place. On another, every deploy brings a fresh copy from Git. This tour follows [the WordPress guide](/docs/wordpress-updates) through one example.

<cipi-academy video="wordpress"></cipi-academy>

This is course 18 of the [Cipi Academy](/academy#wordpress). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](#t=0) **Before you start.** Use a file-managed WordPress staging site with WP-CLI, a tested backup and a payment sandbox.

## 2. Find the source

- [0:14](#t=14) **Read the source.** List the sites and read the source column. For a site managed in Git, make the change in the repository. `sudo cipi wp`  blog → `files` · shop → `git` · Test target → `blog`.
- [0:24](#t=24) **Choose one plugin.** Here we're using a separate test site managed as files. Check the backup and select just the shop plugin for this update. `sudo cipi wp blog update plugins --only=woocommerce`  Site → `blog` · Selected → `woocommerce` · Other plugins → `Unchanged`.

## 3. Update one plugin

- [0:34](#t=34) **Watch the snapshot.** The update takes a snapshot of the database and the files about to change. Then it checks that the site still answers.  Database → `Included` · Changed files → `Included` · Uploads → `Excluded`.
- [0:44](#t=44) **Run a test order.** List the snapshots. A working home page is a start. Now put an item in the cart and complete a test purchase. `sudo cipi wp blog snapshots`  Snapshot → `Check timestamp` · Home page → `Loads` · Checkout → `Test payment`.

## 4. Test checkout

- [0:54](#t=54) **Check later writes.** If you need to restore, remember the database goes back too. Account for orders placed after the snapshot.  Snapshot → `09:00` · New order → `09:10` · At risk → `Later changes`.
- [1:04](#t=64) **What to check.** Test an order after the update. A restore can overwrite newer orders.

## Try it on your own app

On a file-managed staging site, record plugin versions before and after the update. Place one sandbox order. Verify the total and the order record. Compare its timestamp with the snapshot and write down which data a restore would replace.

Next in the series · [Who filled the disk?](/guides/cipi-academy-disk-tour).
