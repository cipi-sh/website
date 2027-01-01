---
title: Cache WordPress with Cipi, layer by layer
description: Make a WordPress or WooCommerce site fast on your own server — Nginx's page cache on disk or in memory, purges of only what changed, campaign links cached as one page, and an object cache on a Valkey of its own. Each layer in one command, and how to check it.
category: php
order: 2
published: 2026-11-29
updated: 2026-12-31
howto: yes
keywords: wordpress cache nginx, wordpress object cache valkey redis, redis object cache plugin vps, wordpress fastcgi cache tmpfs, woocommerce object cache, wordpress cache utm fbclid, wordpress caching self-hosted
related:
  - deploy-wordpress-custom-app
  - nginx-page-cache-purge
  - woocommerce-vps
faq:
  - Is this the same as the cache stack of a managed WordPress host? | The same pieces: Nginx's page cache, a plugin that purges what a change touches, and an object cache on Redis — here Valkey, which speaks the same protocol. The difference is where the settings live: on the server, under `sudo cipi cache`. A compromised plugin can purge its own site's pages; it can never change the rules or reach another site's cache.
  - Do I still need WP Rocket, W3 Total Cache or LiteSpeed Cache? | Not for pages: Nginx answers them before PHP starts, which no plugin can do. A plugin you keep for minifying or lazy-loading assets is fine — turn its own page cache off, so two caches don't keep the same page.
  - Redis or Valkey? | Valkey is the open-source continuation of Redis, with the same protocol. The plugin Redis Object Cache connects to it exactly as to Redis, through the phpredis extension Cipi installs with every PHP.
  - How much RAM does all this take? | The page cache on disk takes none of its own. In memory, it takes its size and a quarter more; the object cache takes its memory limit, 64 MB by default. Together, the caches Cipi keeps in memory may take a quarter of the server's RAM — Cipi refuses more, with the numbers.
  - Does a reboot lose anything? | The pages in memory and the object cache are empty after a reboot, and are rebuilt as visitors come. Nothing in either is data: posts, orders and settings stay in MariaDB.
  - Does it work with Bedrock and Radicle? | Yes, both layers. WordPress in `/wp/` is kept out of the page cache by rule, as at the root. For the object cache, Cipi writes the `WP_REDIS_*` values in the `.env`, because their configuration is in Git; the project reads them with [four lines you add once](/docs/page-cache#object-cache-bedrock).
  - Does it work with a WordPress app deployed from Git? | Yes, both layers. The page cache is emptied after every deploy, and the object cache's lines go into `~/shared/wp-config.php` (`~/shared/.env` on Bedrock and Radicle), which every release links — a deploy never loses them.
  - What about Object Cache Pro? | Cipi writes the lines of Redis Object Cache. Object Cache Pro is configured through `WP_REDIS_CONFIG`: with it in `wp-config.php`, Cipi refuses to write rather than mix the two, and says so.
  - Can I do all this without the terminal? | Yes: the app's **Cache** tab in the web panel turns on the page cache, chooses disk or memory, and turns on the object cache with its memory. The step inside WordPress is from the dashboard, for a site that installs its plugins there. On a site deployed from Git the plugin comes with the repository, and on Bedrock and Radicle [one command](/docs/page-cache#object-cache-bedrock) enables it.
docs:
  - page-cache
  - valkey
  - custom-apps
  - api
---
A WordPress page is expensive to build. PHP starts, WordPress loads its plugins and theme, and MariaDB answers dozens of queries — the same options, the same menus, the same posts as for the visitor a second ago. Caching is not doing that work again. On a Cipi server it comes in layers, each for a different visitor, each turned on with one command.

| Layer | Keeps | For | Turn it on |
| --- | --- | --- | --- |
| **OPcache** | PHP's compiled code | Every request — PHP still runs | On already |
| **Page cache** | The finished HTML page, on disk or in memory | Visitors who are not signed in: answered by Nginx, **without PHP** | `sudo cipi cache blog on` |
| **Cipi Cache plugin** | — it purges | An edit shows up at once, the rest of the site stays cached | From WordPress |
| **Object cache** | What WordPress asks MariaDB: options, posts, terms, metadata, transients | What the page cache never answers: `/wp-admin`, signed-in users, the cart and the checkout, the first visit to a page | `sudo cipi cache blog object on` |

The app is called `blog` here, with HTTPS on: a WordPress run from its dashboard ([custom app](/guides/deploy-wordpress-custom-app)) or one deployed from Git ([WordPress app](/guides/wordpress-git-zero-downtime)) — every command is the same for both. The commands run on the server as `sudo cipi …`; those of WordPress, as the app's user (`ssh blog@your-server`).

```flow
The page cache | public pages without PHP | #page-cache
How long and where | time, size, disk or memory | #storage
Purge on change | the Cipi Cache plugin | #purge
Campaign links | utm_, fbclid, gclid | #tracking
The object cache | a Valkey of its own | #object-cache
The panel | the app's Cache tab | #panel
Shops | carts and checkouts | #woocommerce
Check it all | headers and numbers | #check
```

## 1. Turn on the page cache {#page-cache}

```bash
$ sudo cipi cache blog on
✓ Page cache on for 'blog' — pages kept 10m, up to 256m on disk
```

Nginx now keeps each page PHP makes for a visitor who isn't signed in, and answers the next visitors with it — about a millisecond, PHP never starts. Ask for the same page twice and look at the header Cipi adds:

```bash
$ curl -sI https://blog.example.com/ | grep -i x-cache-status
X-Cache-Status: MISS
$ curl -sI https://blog.example.com/ | grep -i x-cache-status
X-Cache-Status: HIT
```

| `X-Cache-Status` | Means |
| --- | --- |
| `MISS` | Not kept yet: PHP made it, and it is kept now |
| `HIT` | Answered from the cache, without PHP |
| `BYPASS` | Never cached, on purpose: a signed-in user, the admin, a cart… |
| `EXPIRED` | Kept, but older than its time: PHP made it again |

What is **never cached**, with nothing to set up: a signed-in user or a visitor with a password-protected post open, a commenter, a WooCommerce cart (its cookies), `/wp-admin`, `wp-login.php`, the REST API, `POST` requests, URLs with a query string — except the [links of a campaign](#tracking) — and every response PHP marks private. The dashboard works as before; editors never see a cached page. The full list: [what is never cached](/docs/page-cache#never).

A deploy run by Cipi empties the cache by itself. To empty it by hand: `sudo cipi cache blog clear` — immediate however many pages there are: the folder is swapped for an empty one at once, and the old pages are deleted afterwards at the lowest priority.

## 2. Choose how long, how much and where {#storage}

```bash
$ sudo cipi cache blog ttl 1h        # how long a page is kept: 30s, 10m, 1h, 7d
$ sudo cipi cache blog size 512m     # how much room the pages may take
$ sudo cipi cache blog storage       # on disk or in memory, now
```

**How long.** Without a purge on change, the time is how long an edit takes to show up: 10 minutes is the default, and fine for most sites. With the [plugin of the next step](#purge), pages can be kept for hours.

**How much.** Past the size, Nginx drops the pages asked for least. `sudo cipi cache blog` says how many pages and bytes are kept now: when it stays at the size, give it more.

**On disk or in memory.** A page read often is in RAM already — the kernel keeps the files it reads there — so on a fast disk, memory adds little. It pays on a **slow or shared disk**: a small VPS, network storage, a disk where every `MISS` is a write that waits next to MariaDB's.

```bash
$ sudo cipi cache blog storage memory
✓ The page cache of 'blog' is in memory — a tmpfs of 320 MB, empty now and after a reboot
```

| | On disk (the default) | In memory |
| --- | --- | --- |
| **Where** | `/var/cache/nginx/cipi/blog` | A tmpfs of the app's own, mounted on the same folder |
| **RAM** | None of its own | The size and a quarter more: `256m` is 320 MB at most, used only as pages are kept |
| **After a reboot** | The pages are still there | Empty: cached again as visitors come |
| **Emptying** | A rename, then the old pages deleted in the background | The pages deleted in RAM, at once |
| **For** | Most servers | A disk that makes `MISS` slow |

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/app-page-cache-memory-light.webp" width="752" height="576" alt="Page cache settings in the panel with Keep the pages set to In memory: a tmpfs of its own of 320 MB at most on a server with 4,096 MB, every cache in memory may take 1,024 MB together and the other caches take 128 MB; empty after a reboot" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/app-page-cache-memory.webp" width="752" height="576" alt="Page cache settings in the panel with Keep the pages set to In memory: a tmpfs of its own of 320 MB at most on a server with 4,096 MB, every cache in memory may take 1,024 MB together and the other caches take 128 MB; empty after a reboot" class="shot-dark" loading="lazy" decoding="async">
</div>
</figure>

The same choice is in the panel — the app's **Cache** tab, *Keep the pages* — with the RAM it takes said before saving. Nothing else changes: the same folder, the same purge, the same plugin. Every cache Cipi keeps in memory — the page caches and the [object caches](#object-cache) of all apps together — may take **a quarter of the server's RAM**: on a server with 4 GB, about 1 GB. A size past it is refused with the numbers, and a server under 2 GB or without swap is said. Back on disk: `sudo cipi cache blog storage disk`. More in [on disk or in memory](/docs/page-cache#memory).

> [!tip] Start on disk and look at `X-Cache-Status` for a while. If pages are `HIT` and the site is still slow for signed-in users or in the shop, the object cache helps more than memory for the pages.

## 3. Purge only what changed {#purge}

The [Cipi Cache](https://github.com/cipi-sh/cache-wp) plugin tells Nginx which pages to drop when something changes in WordPress. Update a post and its own page goes, with its categories and tags, its author's archive, the home page, the feeds and the sitemaps — and nothing else: the rest of the site stays cached.

> [!note] `wp` is [WP-CLI](https://wp-cli.org/), which Cipi doesn't install. Once, as the app user: `mkdir -p ~/bin && curl -sSLo ~/bin/wp https://raw.githubusercontent.com/wp-cli/builds/gh-pages/phar/wp-cli.phar && chmod +x ~/bin/wp`, then call it as `~/bin/wp …` (or simply `wp` after logging in again). No WP-CLI? Upload the zip under **Plugins → Add New → Upload Plugin** instead.

```bash
$ ssh blog@your-server
$ cd ~/htdocs
$ wp plugin install https://github.com/cipi-sh/cache-wp/releases/latest/download/cipi-cache.zip --activate
$ wp cipi-cache status
```

Or upload [`cipi-cache.zip`](https://github.com/cipi-sh/cache-wp/releases/latest/download/cipi-cache.zip) under **Plugins → Add New → Upload Plugin**. There is nothing to configure. The plugin has its own menu, **Cipi Cache**: **Check the connection**, at the top of its page, says whether it reaches Cipi; **The page cache**, on the same screen, how the server caches the site — on or off, how long a page is kept, on disk or in memory — with the command that changes each, and **What Cipi never caches**, the rules every site gets. A page a plugin marks `DONOTCACHEPAGE` (a form with a one-time token, a page made for one visitor) [stays out of the cache](/docs/page-cache#wordpress-private). The toolbar gets *Purge this page*, the list of posts *Purge from cache*.

Now an edit no longer waits for pages to expire, so keep them much longer:

```bash
$ sudo cipi cache blog ttl 8h
```

Pages of your own, by hand: from WordPress, **Cipi Cache → Settings → Purge a path** — a page (`/hello-world/`), a section (`/category/news/*`) or a URL pasted from the browser; from the server or the panel, `sudo cipi cache blog purge /hello-world/ '/category/news/*'`. Everything the plugin purges, and when: [the WordPress plugin](/docs/page-cache#wordpress); every way to purge by hand: [purge by hand](/docs/page-cache#wordpress-purge).

## 4. Campaign links: cached as one page {#tracking}

A newsletter, an ad or a social post adds parameters to the link — `?utm_source=newsletter`, `?gclid=…`, `?fbclid=…`. They change nothing in the page, but `fbclid` and `gclid` are **different at every click**, so a cache keyed on the address would make every click a `MISS`: the traffic of a campaign, the moment a site most needs its cache, would all reach PHP.

Cipi keeps a link that carries only such parameters as **one copy for all of them**, next to the page without parameters:

```bash
$ curl -sI 'https://blog.example.com/?fbclid=AAA' | grep -i x-cache-status
X-Cache-Status: MISS
$ curl -sI 'https://blog.example.com/?fbclid=BBB' | grep -i x-cache-status
X-Cache-Status: HIT
$ curl -sI 'https://blog.example.com/?utm_source=newsletter&utm_medium=email' | grep -i x-cache-status
X-Cache-Status: HIT
```

There is nothing to turn on. A link with any other parameter — `?s=`, `?color=red`, `?page=2` — still reaches PHP. Google Analytics, the Meta pixel and WooCommerce's order attribution read the parameters in the browser, so they count the campaign as before.

> [!warning] One copy serves every click. A landing page that writes a parameter's value into its HTML **on the server** — a lead form with the `gclid` in a hidden field, filled in by PHP — would show the first click's value to the others. Keep it out: `sudo cipi cache blog exclude add '/landing/*'`. The list of parameters and the reasons: [links of a campaign](/docs/page-cache#tracking).

## 5. Turn on the object cache {#object-cache}

The page cache doesn't help a signed-in editor, a customer with a cart, or the first visit to each page: WordPress runs, and asks MariaDB the same things at every request. An **object cache** keeps those answers in memory between requests. Fewer queries, a faster `/wp-admin`, and a database that stops being the bottleneck when a shop gets busy.

```bash
$ sudo cipi cache blog object on
✓ Object cache on for 'blog' — a Valkey of its own, 64mb at most; WP_REDIS_* written in wp-config.php
  One step in WordPress: Plugins → Add New → Redis Object Cache → Install, Activate; then Settings → Redis → Enable Object Cache
```

What Cipi did:

| | |
| --- | --- |
| **A Valkey of the app's own** | `cipi-valkey@blog`, on `127.0.0.1` with a port and a 40-character password of its own, in the same systemd sandbox as a Laravel app's instance |
| **A cache profile** | A memory limit (64 MB unless you say), the keys used least recently going first when it is full, **nothing saved to disk** |
| **Six lines in `wp-config.php`** | The `WP_REDIS_*` constants of the plugin Redis Object Cache, between two lines Cipi writes and removes |

```php
/* BEGIN Cipi object cache — managed by `sudo cipi cache blog object`, do not edit */
define( 'WP_REDIS_HOST', '127.0.0.1' );
define( 'WP_REDIS_PORT', 6402 );
define( 'WP_REDIS_PASSWORD', '…' );
define( 'WP_REDIS_DATABASE', 0 );
define( 'WP_REDIS_TIMEOUT', 1 );
define( 'WP_REDIS_READ_TIMEOUT', 1 );
/* END Cipi object cache */
```

Then the **one step in WordPress**: **Plugins → Add New**, search *Redis Object Cache*, **Install** and **Activate**; then **Settings → Redis → Enable Object Cache**. The plugin reads Cipi's lines — there is nothing to fill in — and installs its drop-in, `wp-content/object-cache.php`. From WP-CLI, the same:

```bash
$ ssh blog@your-server
$ cd ~/htdocs
$ wp plugin install redis-cache --activate
$ wp redis enable
$ wp redis status
```

> [!note] **Bedrock and Radicle**: Cipi writes the lines in the `.env`, not in `wp-config.php`. The plugin comes with Composer, the project needs four `Config::define` lines, once, and `sudo cipi app run blog wp redis enable` takes the place of the button, which is disabled there: [the steps](/docs/page-cache#object-cache-bedrock).

Check it from the server:

```bash
$ sudo cipi cache blog object

Object cache — blog
  on   Valkey of its own, 64mb at most  (cipi-valkey@blog.service, 127.0.0.1:6402, nothing saved to disk)
  Now: 812 key(s), 3.21M, 94.7% of the reads found
  wp-config.php: WP_REDIS_* written (/home/blog/htdocs/wp-config.php)
  WordPress: the Redis Object Cache drop-in is installed
```

*Reads found* is the share of WordPress's questions answered from memory since the instance started. It starts low and climbs as the site is used: on a site that has run for a while, most reads are found.

### How much memory {#object-cache-memory}

Start with the default and look again after a day of normal traffic. If *Memory used* is at the limit and keys are being evicted (`evicted` in `sudo cipi cache blog object --json`), give it more — the instance keeps what it holds:

```bash
$ sudo cipi cache blog object memory 256mb
✓ The object cache of 'blog' may take 256mb — what it holds stays
```

16 MB to 8 GB, counted with the page caches in memory in the same quarter of the server's RAM. A blog rarely needs more than the default; a shop with a large catalogue or many signed-in customers fills more.

### Why it is safe {#object-cache-safety}

| | |
| --- | --- |
| **`wp-config.php` stays the app's file** | Cipi reads and writes it as the app's user, never as root: the new text next to it under a hidden name Nginx won't serve, the same mode, checked with `php -l`, then put in place in one rename. A `wp-config.php` that is a link is refused |
| **No shared instance** | WordPress's *Flush Cache* empties this site's keys and nobody else's; no app can reach another's Valkey |
| **The password stays on the server** | In `wp-config.php` and the instance's configuration only — never in a command line, a log, a notification, or an answer of the API or the panel |
| **Your own settings win, so Cipi asks** | A `WP_REDIS_HOST` (or port, password, cluster, `WP_REDIS_CONFIG`, `WP_REDIS_DISABLED`…) that the file already defines is refused with its name, rather than written over |

When something needs a change first, Cipi refuses and changes nothing: no WordPress found, a constant of your own, no place to write in the file, not enough RAM. Each message says what to do — the table is in [when Cipi refuses](/docs/page-cache#object-cache-refused).

### Empty it, or turn it off {#object-cache-off}

WordPress keeps its object cache up to date by itself when content changes through it. Empty it after changing the database behind WordPress's back — an SQL import, a search-replace with a tool that doesn't flush:

```bash
$ sudo cipi cache blog object flush
✓ Object cache of 'blog' emptied — 812 key(s); WordPress fills it again as pages are asked for
```

To stop using it: `sudo cipi cache blog object off`. Cipi's lines leave `wp-config.php` — the file is as it was — and the instance and its memory go. While the plugin's drop-in is still in `wp-content`, the lines say `WP_REDIS_DISABLED` instead, so WordPress doesn't knock at a Valkey that is gone: disable the object cache in **Settings → Redis** (or deactivate the plugin), then run `off` once more.

## 6. Do it from the panel {#panel}

The app's **Cache** tab in the [web panel](/docs/gui-overview) has every step of this guide:

| Card | What it has |
| --- | --- |
| **Page cache** | On and off; how long a page is kept and how much room; **Keep the pages** *On disk* or *In memory*, with the RAM the tmpfs takes, the server's RAM and what the other caches take; the pages kept now; **Empty the cache now** and **Purge some pages**; the paths of your own that are never cached; how to install the Cipi Cache plugin |
| **Object cache · WordPress** | **Turn the object cache on** with the **Memory of its Valkey**; then *Keys*, *Memory used* and *Reads found*, **Empty it now**, **Turn off**. A badge says where it stands: *On — one step in WordPress* until the drop-in is there, then *On — WordPress uses it*. A constant of the site's own, another plugin's drop-in, a Valkey that stopped: each is said, with what to do |

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/app-object-cache-light.webp" width="752" height="468" alt="Object cache card of a WordPress app in the panel: On — WordPress uses it; its keys, the memory used of 128 MB and 92.9% of the reads found; the memory of its Valkey, Save, Empty it now and Turn off; no password goes through the panel" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/app-object-cache.webp" width="752" height="468" alt="Object cache card of a WordPress app in the panel: On — WordPress uses it; its keys, the memory used of 128 MB and 92.9% of the reads found; the memory of its Valkey, Save, Empty it now and Turn off; no password goes through the panel" class="shot-dark" loading="lazy" decoding="async">
</div>
</figure>

Turning a cache on or off takes *Edit* on the app; emptying either comes with *Deploy* too. The panel runs the same commands with the same checks — there is nothing it can skip.

## 7. WooCommerce {#woocommerce}

Everything above applies to a shop, and the object cache matters most there: the cart, the checkout, the account pages and the orders screen are never in the page cache, and each of them runs WooCommerce's queries.

| | |
| --- | --- |
| **Cart, checkout, account** | Never cached once a visitor has a cart (its cookies), and WooCommerce marks those pages private. To pin their addresses too: `sudo cipi cache shop exclude add '/cart*' '/checkout*' '/my-account*'` |
| **A currency or a language switcher** | One that keeps the choice in a cookie makes another page at the same address: name the cookie and whoever sends it reaches PHP — `sudo cipi cache shop cookies add wmc_current_currency` ([cookies of your own](/docs/page-cache#cookies)). A choice in the address needs nothing |
| **Prices and stock** | The Cipi Cache plugin purges a product's pages when it is saved. After a bulk import or a price update outside WordPress: `sudo cipi cache shop clear` and `sudo cipi cache shop object flush` |
| **Object cache memory** | Start at `128mb` or `256mb` for a large catalogue, then watch *Memory used* and evictions |
| **Background jobs** | Action Scheduler needs a real cron: see [WooCommerce on a VPS](/guides/woocommerce-vps#cron) |

## 8. Check that it all works {#check}

| Check | How | Expect |
| --- | --- | --- |
| A public page is cached | `curl -sI <page>` twice | `MISS`, then `HIT` |
| An editor is never served a cached page | The browser's developer tools on a page, signed in | `BYPASS` |
| An edit shows up | Update a post, open it in a private window | The new text: the plugin purged it |
| Campaign links share one copy | `curl -sI '<page>?fbclid=A'`, then `?fbclid=B` | `MISS`, then `HIT` |
| The object cache is used | `sudo cipi cache blog object` | `on`, the drop-in installed, reads found climbing |
| WordPress sees it | **Settings → Redis** | *Connected* |

## Automate it {#automate}

The same settings, from your own tools:

| From | Page cache | Object cache |
| --- | --- | --- |
| **cipi-cli** | `cipi-cli cache on blog --ttl 8h --storage memory` | `cipi-cli cache object on blog --memory 128mb` |
| **PHP SDK** | `$cipi->cache()->enable('blog', ttl: '8h', storage: 'memory')` | `$cipi->objectCache()->enable('blog', '128mb')` |
| **API** | `PUT /api/apps/blog/cache` — `{"enabled": true, "storage": "memory"}` | `PUT /api/apps/blog/cache/object` — `{"enabled": true, "memory": "128mb"}` |
| **A deploy recipe of your own** | `sudo /usr/local/bin/cipi-cache-clear blog` | — |

The API routes, their abilities and what they answer: [page cache](/docs/api#endpoints-cache) and [WordPress object cache](/docs/api#endpoints-object-cache). No answer ever carries the instance's password.

## Troubleshooting {#troubleshooting}

| Problem | Fix |
| --- | --- |
| Always `MISS` | The page sends a cookie or `Cache-Control: private` for everyone — often a plugin starting a PHP session. `curl -sI <page>` shows the headers |
| Always `BYPASS` in the browser | You are signed in, or have a cart or a comment cookie: try a private window |
| A visitor sees prices in another visitor's currency, or another language | A plugin keeps the choice in a cookie Cipi doesn't know: `sudo cipi cache shop cookies add <name>` |
| An edit doesn't show up | Install the [Cipi Cache plugin](#purge), or `sudo cipi cache blog purge <path>` |
| `storage memory` refused | The caches in memory would take more than a quarter of the RAM: a smaller `size`, less object cache memory, or stay on disk |
| Redis Object Cache says *Not connected* | `sudo cipi cache blog object`: the instance must be running and `wp-config.php` must have Cipi's lines. A `WP_REDIS_HOST` of your own elsewhere in the file wins over them. On Bedrock and Radicle the lines are in the `.env`, and the project must [read them](/docs/page-cache#object-cache-bedrock) |
| `… defines WP_REDIS_HOST itself` | Remove your own `WP_REDIS_*` lines, then `sudo cipi cache blog object on` |
| *Another drop-in* in the panel | `wp-content/object-cache.php` is another plugin's: turn that object cache off in WordPress, then enable Redis Object Cache's |
| Redis Object Cache complains after `object off` | Its drop-in is still in `wp-content`: disable the object cache in **Settings → Redis** (or deactivate the plugin), then `sudo cipi cache blog object off` once more takes Cipi's last line away. A drop-in in Git goes [from the repository first](/docs/page-cache#object-cache-off) |
