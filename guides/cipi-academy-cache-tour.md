# Cipi Academy | Why this page skips the cache

> A product page is fast until someone filters by colour. What changed? Warm the cache, add a filter and read the skip reason.

URL: https://cipi.sh/guides/cipi-academy-cache-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

Two visitors open the same shoe catalogue. One sees every colour. The other only wants red shoes. Can they share a cached page? This tour follows [the page cache guide](https://cipi.sh/docs/page-cache) through one example.

**Video: [Cipi Academy | Why this page skips the cache](https://cipi.sh/video/cipi-academy-cache.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-cache.vtt, Italian captions: https://cipi.sh/video/cipi-academy-cache.it.vtt)

A product page is fast until someone filters by colour. What changed? Check the headers and compare the products.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-cache-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-cache-tour#t=14) Read the headers
- [0:24](https://cipi.sh/guides/cipi-academy-cache-tour#t=24) Repeat the request
- [0:34](https://cipi.sh/guides/cipi-academy-cache-tour#t=34) Filter by colour
- [0:44](https://cipi.sh/guides/cipi-academy-cache-tour#t=44) Find the reason
- [0:54](https://cipi.sh/guides/cipi-academy-cache-tour#t=54) Compare the pages
- [1:04](https://cipi.sh/guides/cipi-academy-cache-tour#t=64) What to check

This is course 17 of the [Cipi Academy](https://cipi.sh/academy#cache). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](https://cipi.sh/guides/cipi-academy-cache-tour#t=0) **Before you start.** Use a cacheable public page on a staging shop with page caching enabled. Send requests without a session cookie.

## 2. Warm the cache

- [0:14](https://cipi.sh/guides/cipi-academy-cache-tour#t=14) **Read the headers.** Our test shop caches public pages. We'll make two requests without cookies and read the headers that explain each answer. `curl -sI https://shop.example.com/shoes/`  Request → `No cookies` · Query string → `Empty` · Cold cache → `MISS`.
- [0:24](https://cipi.sh/guides/cipi-academy-cache-tour#t=24) **Repeat the request.** Visit the plain address twice. The first request fills an empty cache. On the second request, look for a hit. `curl -sI https://shop.example.com/shoes/`  Request → `Same URL` · X-Cache-Status → `HIT` · Source → `Cached page`.

## 3. Add a filter

- [0:34](https://cipi.sh/guides/cipi-academy-cache-tour#t=34) **Filter by colour.** Now add the colour filter to the address. This request goes through to the app so it can select the right products. `curl -sI 'https://shop.example.com/shoes/?color=red'`  Parameter → `color=red` · X-Cache-Status → `BYPASS` · Source → `Application`.
- [0:44](https://cipi.sh/guides/cipi-academy-cache-tour#t=44) **Find the reason.** Look at the second header. It tells us the query string caused the bypass. The cache is still working on the original page.  X-Cache-Status → `BYPASS` · X-Cache-Skip → `args` · Plain URL → `Still cached`.

## 4. Read the skip reason

- [0:54](https://cipi.sh/guides/cipi-academy-cache-tour#t=54) **Compare the pages.** Compare the products on both pages. If the filter changes what people see, keep those answers separate.  All colours → `24 products` · Red only → `6 products` · Result → `Different pages`.
- [1:04](https://cipi.sh/guides/cipi-academy-cache-tour#t=64) **What to check.** Check the headers and compare the products. A filter that changes the answer must remain distinct.

## Try it on your own app

Replace the example domain with a staging host. Use a public page where a filter changes the products. Repeat the plain request without cookies, then try the filtered URL. Compare `X-Cache-Status`, `X-Cache-Skip` and the products in the response bodies.

Next in the series · [One plugin, one snapshot](https://cipi.sh/guides/cipi-academy-wordpress-tour).

## Reference docs

- [Page cache](https://cipi.sh/docs/page-cache)
- [WordPress apps](https://cipi.sh/docs/wordpress-apps)

## Questions

### Does every parameter bypass the cache?

Cipi can group recognised tracking parameters with the original URL. A colour filter changes the products and needs its own answer.

### Why do I see a different skip reason?

Cookies, paths and other rules can also bypass the cache. Read both headers for the actual request.

### Can I follow along without sound?

Yes. Choose English or Italian captions and use the chapter links to replay a step.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
