---
title: "Cipi Academy | A fast blog and a private cart"
seo_title: "Cipi Academy | A fast blog and a private cart"
description: Compare the Nginx page cache with the WordPress object cache in Cipi. Read both settings in the shell and test two separate carts on staging.
seo_description: Compare the Nginx page cache with the WordPress object cache in Cipi. Read both settings in the shell and test two separate carts on staging.
lead: A public blog post and a private shopping cart need different treatment. Let's read the two cache cards in a WordPress app.
category: academy
order: 58
published: 2026-12-27
updated: 2026-12-27
video: panelcache
keywords: Cipi Academy, Cipi GUI, Cipi CLI, Page cache, Cache
related:
  - cipi-academy-cache-tour
  - cipi-academy-diagnostics-practice
  - cipi-academy-gui-tour
docs:
  - page-cache
  - wordpress-apps
  - gui-overview
---
**Which cache can help at checkout?** Open **Apps → blog → Cache**. The video uses the panel’s demo data. For the shell check use your own test server and replace the example names.

<cipi-academy video="panelcache"></cipi-academy>

[0:00](#t=0) **The case.** The example shows the page cache switched off while the object cache is connected. The proposed 256 MB page cache would reserve up to 320 MB in memory. Do not count this as memory already used by the object cache.

## Read the panel

- [0:14](#t=14) **Read the current state.** Page cache is off here. The selected ten minutes would apply to pages that give no lifetime of their own.
- [0:24](#t=24) **Look beyond the size limit.** Look at the storage choice. Keeping pages in memory costs more than the size you select. Read the total before reserving space.
- [0:34](#t=34) **Check WordPress object cache.** Now look at Object cache. WordPress can reuse database results while it builds a fresh page for each signed-in customer.

## Check from the command line

[0:44](#t=44) From the shell, check the page cache and object cache separately. One can be off while the other is working. Compare the storage limits as well as the current state.

```bash
$ sudo cipi cache blog
$ sudo cipi cache blog object
```

[Read the full command reference](/docs/page-cache)

## Make the call

[0:54](#t=54) **Can a cache help without sharing an entire cart?** Pause the video and decide which observation supports your answer.

[1:04](#t=64) **Yes. Reuse objects.** Put one item in a test cart. Confirm that a second account still has an empty cart.

Try exercise 69 — [Why is a campaign link slow?](/guides/cipi-academy-diagnostics-practice#note-69) — or go back to [the learning paths](/academy#path).
