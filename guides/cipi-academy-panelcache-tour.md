# Cipi Academy | A fast blog and a private cart

> Compare the Nginx page cache with the WordPress object cache in Cipi. Read both settings in the shell and test two separate carts on staging.

URL: https://cipi.sh/guides/cipi-academy-panelcache-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

**Which cache can help at checkout?** Open **Apps → blog → Cache**. The video uses the panel’s demo data. For the shell check use your own test server and replace the example names.

**Video: [Cipi Academy | A fast blog and a private cart](https://cipi.sh/video/cipi-academy-panelcache.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-panelcache.vtt, Italian captions: https://cipi.sh/video/cipi-academy-panelcache.it.vtt)

A public blog post and a private shopping cart need different treatment. Let's read the two cache cards in a WordPress app.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-panelcache-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-panelcache-tour#t=14) A public article
- [0:24](https://cipi.sh/guides/cipi-academy-panelcache-tour#t=24) The cost in RAM
- [0:34](https://cipi.sh/guides/cipi-academy-panelcache-tour#t=34) A private checkout
- [0:44](https://cipi.sh/guides/cipi-academy-panelcache-tour#t=44) Check from the CLI
- [0:54](https://cipi.sh/guides/cipi-academy-panelcache-tour#t=54) Make the call
- [1:04](https://cipi.sh/guides/cipi-academy-panelcache-tour#t=64) What to remember

[0:00](https://cipi.sh/guides/cipi-academy-panelcache-tour#t=0) **The case.** The example shows the page cache switched off while the object cache is connected. The proposed 256 MB page cache would reserve up to 320 MB in memory. Do not count this as memory already used by the object cache.

## Read the panel

- [0:14](https://cipi.sh/guides/cipi-academy-panelcache-tour#t=14) **Read the current state.** Page cache is off here. The selected ten minutes would apply to pages that give no lifetime of their own.
- [0:24](https://cipi.sh/guides/cipi-academy-panelcache-tour#t=24) **Look beyond the size limit.** Look at the storage choice. Keeping pages in memory costs more than the size you select. Read the total before reserving space.
- [0:34](https://cipi.sh/guides/cipi-academy-panelcache-tour#t=34) **Check WordPress object cache.** Now look at Object cache. WordPress can reuse database results while it builds a fresh page for each signed-in customer.

## Check from the command line

[0:44](https://cipi.sh/guides/cipi-academy-panelcache-tour#t=44) From the shell, check the page cache and object cache separately. One can be off while the other is working. Compare the storage limits as well as the current state.

```bash
$ sudo cipi cache blog
$ sudo cipi cache blog object
```

[Read the full command reference](https://cipi.sh/docs/page-cache)

## Make the call

[0:54](https://cipi.sh/guides/cipi-academy-panelcache-tour#t=54) **Can a cache help without sharing an entire cart?** Pause the video and decide which observation supports your answer.

[1:04](https://cipi.sh/guides/cipi-academy-panelcache-tour#t=64) **Yes. Reuse objects.** Put one item in a test cart. Confirm that a second account still has an empty cart.

Try exercise 69 — [Why is a campaign link slow?](https://cipi.sh/guides/cipi-academy-diagnostics-practice#note-69) — or go back to [the learning paths](https://cipi.sh/academy#path).

## Reference docs

- [Page cache](https://cipi.sh/docs/page-cache)
- [WordPress apps](https://cipi.sh/docs/wordpress-apps)
- [Panel overview](https://cipi.sh/docs/gui-overview)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
