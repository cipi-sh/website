# Page cache

> Serve public pages from Nginx without running PHP: per-app page cache on disk or in memory, TTL, excluded paths, purging and the WordPress object cache.

URL: https://cipi.sh/docs/page-cache · Last updated: 2027-01-01 · Section: Apps

The page cache is Nginx's: it keeps the page PHP made and answers the next visitors with it, **without running PHP at all**. One command turns it on for an app. It's built for WordPress and for any site whose pages are the same for everyone who isn't signed in.

Page cache:

```console
$ sudo cipi cache blog on --ttl=10m
✓ Page cache on for 'blog' — pages kept 10m, up to 256m on disk
$ curl -sI https://blog.example.com/ | grep -i x-cache
X-Cache-Status: MISS
$ curl -sI https://blog.example.com/ | grep -i x-cache
X-Cache-Status: HIT   PHP did not run
$ sudo cipi deploy blog
[INFO] Page cache: emptied (128 page(s))
```

```bash
$ sudo cipi cache blog on            # pages kept 10 minutes, up to 256 MB on disk
$ sudo cipi cache blog on --ttl=1h --size=1g
$ sudo cipi cache blog ttl 30m       # how long a page is kept
$ sudo cipi cache blog clear         # delete the cached pages now
$ sudo cipi cache blog purge /hello-world/ '/category/news/*'  # only those pages
$ sudo cipi cache blog exclude add '/feed'  # a path of your own that is never cached
$ sudo cipi cache shop cookies add wmc_current_currency  # a cookie of your own that skips the cache
$ sudo cipi cache shop params add aff_id  # a tracking parameter of your own: links with it share the page's copy
$ sudo cipi cache blog warm on        # after the cache is emptied, ask for its pages again
$ sudo cipi cache blog storage memory  # the pages in a tmpfs of its own instead of on disk
$ sudo cipi cache blog object on     # WordPress: an object cache on a Valkey of its own
$ sudo cipi cache blog off           # every request runs PHP again
$ sudo cipi cache blog               # on or off, pages and bytes now   (--json)
$ sudo cipi cache                    # every app
```

> [!NOTE]
> What a Laravel app keeps with `Cache::remember()` is another cache, the app's own. `sudo cipi cache shop store redis` moves it to Redis, a file or the database: [Valkey](https://cipi.sh/docs/valkey#cache-store).

## OPcache is already on. This is the other cache

Every PHP on a Cipi server runs with **OPcache** on, and there is nothing to enable: OPcache keeps PHP's *compiled code* in memory, so PHP doesn't read and parse its files at every request.

But with OPcache **PHP still runs**. For every visitor the framework boots, WordPress loads its plugins and theme, the database answers its queries and the same page is built again. That work is what takes the time.

The page cache keeps **the page itself**. Nginx answers from its disk and PHP never starts. The two add up: OPcache makes building a page quicker, the page cache makes every visit after the first one free.

| | OPcache | Page cache |
| --- | --- | --- |
| **Keeps** | PHP's compiled code, in memory | The finished HTML page, on disk — or [in memory](https://cipi.sh/docs/page-cache#memory) |
| **PHP runs** | At every request | Only when a page isn't kept (or has expired) |
| **The database is asked** | At every request | Only then, too |
| **On a Cipi server** | Always on | Off until `sudo cipi cache <app> on` |
| **Who it helps** | Every PHP app | Pages that are the same for every visitor |
| **Needs emptying** | No: a deploy reloads it | Yes, when the content changes — [Cipi does it after a deploy](https://cipi.sh/docs/page-cache#clear) |

## What you get

| | |
| --- | --- |
| **WordPress, WooCommerce, blogs, catalogues, landing pages** | A page comes back in about a millisecond instead of a few hundred |
| **Traffic peaks** | A newsletter, an ad campaign, a post that goes around: a small server holds what would have filled its PHP workers, because most visitors never reach PHP |
| **A safety net** | While PHP or the database is slow or down, Nginx keeps answering with the page it has (stale pages are served on errors and timeouts) |
| **Nothing to install in the app** | No cache plugin, no change to the code; turning it off is one command |

It does nothing for pages that differ per visitor — a dashboard, an account page — and it isn't asked to: those are [never cached](https://cipi.sh/docs/page-cache#never).

## What is never cached

Every rule fails towards *not cached* — a page that is slower, never a private page shown to someone else.

| Never cached | Why |
| --- | --- |
| Anything but `GET` and `HEAD` | A form, a checkout, an API write must reach PHP |
| A visitor with a session or login cookie | WordPress and WooCommerce (`wordpress_logged_in_`, the cart, a password-protected post), PHP's `PHPSESSID`, Laravel's `<app>_session` or `<app>-session` (Laravel 11+, Acorn in Sage and Radicle) and `remember_web_`. WooCommerce's analytics cookie `sbjs_session` is not a session: those visitors get cached pages |
| A request with an `Authorization` header | API tokens, basic auth |
| `/wp-admin`, `wp-login.php`, `wp-cron.php`, `xmlrpc.php`, `wp-comments-post.php`, `/wp-json` | Back offices and what must run every time — at the root and in `/wp/`, where Bedrock and Radicle keep WordPress (`/wp/wp-admin/`, `/wp/wp-login.php`). A page under `/wp/` is a page like any other |
| A URL with a query string | Searches, filters, previews. Tracking parameters alone (`utm_*`, `fbclid`, `gclid`…) don't count: the links of a campaign are cached, [as one page](https://cipi.sh/docs/page-cache#tracking) |
| A response that sets a cookie, or says `Cache-Control: private`, `no-cache` or `no-store` | The app's own headers are respected: what it marks private stays private |
| The paths the app adds itself | What none of the rules above can see — [paths of your own](https://cipi.sh/docs/page-cache#exclude) |
| A visitor with a cookie the app names | A currency or a language chosen through a cookie Cipi can't know — [cookies of your own](https://cipi.sh/docs/page-cache#cookies) |

The time you set is for pages that say nothing themselves: a response with its own `Cache-Control: max-age` is kept that long instead. A page that isn't there (404) is kept for a minute at most.

### Links of a campaign

An ad, a newsletter or a social post adds parameters to the link: `?utm_source=newsletter`, `?gclid=…`, `?fbclid=…`. They change nothing in the page — the analytics read them in the browser — but `fbclid` and `gclid` are **different at every click**. A link that carries only such parameters is cached **as one page for all of them**: `/?fbclid=AAA` and `/?fbclid=BBB` are the same copy, and from the second click on, the traffic of a campaign gets its pages from the cache.

| The link | Kept as |
| --- | --- |
| `/` | `/` |
| `/?fbclid=AAA`, `/?fbclid=BBB`, `/?utm_source=nl&utm_medium=email` | One copy: `/` and a mark of its own, `?cipi-tracking` |
| `/blog/post/?gclid=1&utm_campaign=bf` | One copy: `/blog/post/?cipi-tracking` |
| `/shop/?color=red`, `/?fbclid=A&page=2` | Not cached: a parameter that is not for tracking |
| `/?utm_source=<b>x`, `/?utm_campaign=a%22b`, `/?utm_source=a=b` | Not cached: a value that is more than plain text |

The copy for tracking links is **kept apart from the page without parameters**, on purpose: a visitor who came without a campaign never gets a page that PHP made for one. The first click on each page is a `MISS`, the following ones `HIT`s.

The parameters, in one list: `utm_*`, `fbclid`, `gclid`, `gbraid`, `wbraid`, `dclid`, `msclkid`, `yclid`, `twclid`, `ttclid`, `li_fat_id`, `srsltid` (Google Merchant Center), `epik`, `igshid`, `igsh`, `_kx` (Klaviyo), `mc_cid`, `mc_eid`, `_ga`, `_gl`, `mtm_*` and `pk_*` (Matomo), `_hsenc`, `_hsmi`, `hsa_*` (HubSpot), `cn-reloaded` (Cookie Notice), `usqp` (AMP), `fb_action_ids`, `fb_action_types`, `fb_source`. Not in it, because a page reads them to change itself: `ref` and `aff` (affiliate plugins read them on the server and set a cookie), `ao_noptimize`, `age-verified`, a search's `s`.

**Plain values only.** The first click on a link writes the copy every later click gets, and PHP made it with that click's values in front of it. So a link shares the copy only when its values say nothing to a browser: letters, digits, `. _ ~ * , : @ ! / + | -`, a space or one of those written as `%XX`, accented letters, and the `=` that ends an encoded id (`igshid=…==`). A value with `< > " ' & ( ) ;`, a `%XX` of anything else or an `=` inside is a query string like any other — PHP answers it, and nothing is kept. A campaign's links are made of the first kind; the second is what someone writes by hand to leave something in the page for the next visitors.

> [!WARNING]
> Google Analytics, the Meta pixel and WooCommerce's order attribution read the parameters in the browser: they see them as before. The copy is still one for every click: a page that writes a parameter's value in its HTML **on the server** — a lead form that puts the `gclid` in a hidden field, a banner that greets `utm_source` — shows the first click's value to the next ones. Keep such a landing page out with a [path of your own](https://cipi.sh/docs/page-cache#exclude) (`sudo cipi cache blog exclude add '/landing*'`), or have the page read the value in the browser.

> [!NOTE]
> **Laravel chooses its pages.** Laravel marks every response `no-cache, private`, and a route of the `web` group starts a session — so nothing is cached until a route says so. Give the pages that are the same for everyone a route without session and cookies, and mark it public: `->middleware('cache.headers:public;max_age=600')`. WordPress needs nothing: its public pages carry no such header.

### Tracking parameters of your own

An affiliate network, a newsletter tool or an ad platform of your own adds a parameter that isn't on the list: `?aff_id=…`, `?ref=…`. Every link with it is a URL with a query string — never cached. Tell the app it's a tracking parameter and those links share the page's copy like the others:

```bash
$ sudo cipi cache shop params add aff_id ref
$ sudo cipi cache shop params                  # the app's own list
$ sudo cipi cache shop params remove ref
$ sudo cipi cache shop params set aff_id,partner
$ sudo cipi cache shop params remove --all
```

Up to 20 names per app, next to the server's own list. Add only what **changes nothing in the page PHP makes**: a parameter the app reads on the server — a coupon, a language, a page number — would give every visitor the page of the first one. The same rule on values applies: plain text only.

### Paths of your own

The rules above read cookies and headers. A page they can't tell from a public one is a path you add: a page that differs per visitor with no cookie or header saying so (a wishlist kept in the browser, a price by country), a feed that must always be fresh, a page with a counter.

```bash
$ sudo cipi cache shop exclude add '/wishlist*' '/feed'
$ sudo cipi cache shop exclude                  # the list: Cipi's own rules and the app's   (--json)
$ sudo cipi cache shop exclude remove '/feed'   # --all for none of its own
$ sudo cipi cache shop exclude set '/wishlist*,/feed,/sitemap*.xml'  # exactly these
$ sudo cipi cache shop on --exclude='/wishlist*,/feed'  # with the rest, when turning it on
```

| Path | What it keeps out |
| --- | --- |
| `/cart*` | Everything that starts so — `/cart`, `/cart/`, `/cart/items`. `*` stands for anything, slashes included |
| `/feed` | The path itself, with or without its last slash and whatever its query string — not `/feed/atom` |
| `/shop/*/reviews` | A `*` in the middle |
| `/sitemap*.xml` | `/sitemap.xml`, `/sitemap_index.xml` |

Upper and lower case are the same. A path is made of letters, digits, `. _ ~ % - /` and `*` — a path with other characters is written as the browser sends it (`/caff%C3%A8`) — and an app has 50 at most. `/*` is refused: every page is `sudo cipi cache <app> off`. Quote a path with a `*`, or the shell expands it. With the cache off the list is kept, and applies when it is turned on. An excluded page answers `X-Cache-Status: BYPASS`.

> [!TIP]
> WooCommerce's cart, checkout and account stay out already, whatever their address: by their cookies and by the `no-cache` headers WooCommerce sends on those pages. Adding their paths as well costs nothing, and no longer depends on a plugin or a theme leaving those headers alone — with your shop's own addresses if they are translated: `sudo cipi cache shop exclude add '/cart*' '/checkout*' '/my-account*'`.

### Cookies of your own

Cipi knows the cookies of a login and of a session. It can't know every plugin's: a currency switcher or a language chosen through a cookie makes **another page at the same address**, and without a rule the page made for one visitor's currency is kept and given to the others. Name the cookie, and whoever sends it reaches PHP:

```bash
$ sudo cipi cache shop cookies add wmc_current_currency 'pll_*'
$ sudo cipi cache shop cookies                    # the list   (--json)
$ sudo cipi cache shop cookies remove 'pll_*'     # --all for none of its own
$ sudo cipi cache shop cookies set wmc_current_currency  # exactly these
```

| Name | What it keeps out |
| --- | --- |
| `wmc_current_currency` | A visitor who sends that cookie, whatever its value |
| `pll_*` | Every cookie whose name starts so (`pll_language`). The `*` goes at the end only |

A visitor who sends one of them reaches PHP, and what PHP answers isn't kept; everyone else keeps the cached page. Upper and lower case are the same. A name is letters, digits, `_` and `-`, 64 characters at most, and an app has 20; `*` alone — every cookie — is refused. The list only **adds** reasons to skip: Cipi's own rules always stay. With the cache off the list is kept, and applies when it is turned on. `nginx -t` runs before the reload: if Nginx refuses, everything goes back to what it was.

> [!WARNING]
> Name the cookie that **changes the page**, not one every visitor has. A consent or analytics cookie that all browsers send after the first click would send everyone to PHP: the cache would be on and answer nobody.

### Check a page

Every response says what happened in the `X-Cache-Status` header:

```bash
$ curl -sI https://blog.example.com/ | grep -i x-cache-status
X-Cache-Status: HIT
```

| Value | Meaning |
| --- | --- |
| `MISS` | Not kept yet: PHP made it, and it is kept now |
| `HIT` | Answered from the cache; PHP didn't run |
| `BYPASS` | One of the rules above: a cookie, a query string, an admin path, a [path](https://cipi.sh/docs/page-cache#exclude) or a [cookie of your own](https://cipi.sh/docs/page-cache#cookies) |
| `EXPIRED` | Its time was up: PHP made it again |
| `STALE`, `UPDATING` | The old page was served while a new one is made, or because PHP didn't answer |

### Why a page skips the cache

Next to a `BYPASS`, a second header names the rule: `X-Cache-Skip` (Cipi 6.0.5+).

```bash
$ curl -sI 'https://shop.example.com/shoes/?color=red' | grep -i x-cache
X-Cache-Status: BYPASS
X-Cache-Skip: args
```

| `X-Cache-Skip` | The request skipped the cache because of |
| --- | --- |
| `auth` | An `Authorization` header: an API token, basic auth |
| `cookie` | A login, a session, a cart — or a [cookie you named](https://cipi.sh/docs/page-cache#cookies) |
| `uri` | An admin page or another address Cipi never caches |
| `exclude` | A [path you excluded](https://cipi.sh/docs/page-cache#exclude) |
| `args` | A query string that isn't made of [tracking parameters](https://cipi.sh/docs/page-cache#params) only |

When several apply, it names the first, in this order. It says the rule, not which cookie or path matched: the header reaches every visitor.

## When the content changes

A cached page is the old page until it expires or the cache is emptied.

| Situation | What to do |
| --- | --- |
| **A deploy run by Cipi** — `sudo cipi deploy`, the Git webhook, the panel's Deploy button, a rollback | **Nothing.** Cipi empties the cache after every successful deploy and rollback, and the notification says how many pages went |
| **By hand** | `sudo cipi cache blog clear`, or **Empty the cache now** in the [panel](https://cipi.sh/docs/page-cache#panel) |
| **One post, one product, one page changed** | [Purge only those pages](https://cipi.sh/docs/page-cache#purge): `sudo cipi cache blog purge /hello-world/ '/category/news/*'` — the rest of the cache stays warm |
| **WordPress** | The [Cipi Cache plugin](https://cipi.sh/docs/page-cache#wordpress) purges the pages each change touches, by itself |
| **Laravel or any PHP app** | The [`cipi/cache` package](https://cipi.sh/docs/page-cache#php): purge by path, by prefix or by route from the code that changes the content |
| **A deploy recipe of your own, a CI job, a cron** | One command, as the app's own user — [below](https://cipi.sh/docs/page-cache#recipe) |
| **Nothing at all** | With pages kept 10 minutes, an edit shows up by itself within 10 minutes |

Emptying is **immediate**, however many pages there are. The app's folder is moved aside in one rename and an empty one takes its place, so the next visitors get new pages at once. The old pages are deleted afterwards, as Nginx's user, at the lowest CPU and disk priority: on a small or shared disk, a clear after a deploy doesn't compete with the database for the disk. The number of pages is still counted and said. In [memory](https://cipi.sh/docs/page-cache#memory), the pages are deleted where they are, which costs nothing.

### Warm it again

After the cache is emptied, the first visitor of each page waits for PHP. With warming on, **Cipi is that first visitor**:

```bash
$ sudo cipi cache blog warm on                 # after a deploy, a clear or a purge: up to 30 pages
$ sudo cipi cache blog warm on --max=100       # up to 200
$ sudo cipi cache blog warm now                # warm it now
$ sudo cipi cache blog warm                    # on or off
$ sudo cipi cache blog warm off
```

It asks for the home page and for the pages the sitemap names (`/sitemap.xml`, WordPress' `/wp-sitemap.xml`, a sitemap index) — or, after a purge, for the pages purged: of a section (`/category/news/*`), the page it starts at. One page at a time, slowly, in the background, and **from this server to this server**: it never follows a link to another site, and a deploy doesn't wait for it.

A purge made by the site counts too: the [WordPress plugin](https://cipi.sh/docs/page-cache#wordpress), the [`cipi/cache` package](https://cipi.sh/docs/page-cache#php), a script that runs `cipi-cache-clear`. Each app has one queue, no longer than its `--max`: a page purged again while it waits is asked for once, however many posts are saved in a row. Before Cipi 6.1.0 only a deploy and the `cipi cache` commands above warmed.

It's worth turning on for a site whose deploys or edits empty the cache at busy hours. On a site with thousands of pages it warms the ones that matter — the first of the sitemap — and visitors warm the rest.

### Purge some pages, not all

Emptying the cache makes every page slow once more: the next visit to each runs PHP again. When one post changed, purge the pages that show it and keep the others.

```bash
$ sudo cipi cache blog purge /hello-world/
$ sudo cipi cache blog purge /hello-world/ '/category/news/*' /  # several at once
$ sudo cipi cache blog purge https://blog.example.com/hello-world/  # that host only
$ sudo cipi cache blog purge /hello-world/ --json
{"app":"blog","enabled":true,"purged":4,"targets":["/hello-world/"]}
```

| A page | What goes |
| --- | --- |
| `/hello-world/` | That page on **every domain and alias of the app**, over http and https, `GET` and `HEAD`, and the copy that answers its [links of a campaign](https://cipi.sh/docs/page-cache#tracking) (`?fbclid=…`, `?utm_source=…`) |
| `/category/news/*` | Every page whose path starts so: `/category/news/`, `/category/news/page/2/`, `/category/news/feed/`. A `*` only at the end |
| `https://www.example.com/x/` | That page on that host only. The host must be a domain or an alias of the app — another site's pages are refused |

`purged` counts the cached files that went: a page kept for two domains and with the copy of its tracking links is three files. Up to 500 pages per call, every one checked before anything is deleted: if one isn't a page of the app — no leading `/`, a domain of another app — nothing is purged and the reason is given. With the cache off there is nothing to purge and it says so. A page that wasn't cached is not an error: it simply counts 0.

How it works: Nginx names each cached file after the request it answers — scheme, method, host and address — and writes that name at the top of the file. Cipi finds the files whose name matches and deletes them as Nginx's own user, under the app's cache folder only. There is no `ngx_cache_purge` module to install and nothing to change in the vhost.

> [!NOTE]
> `/hello-world/` and `/hello-world` are two addresses: write the one your site uses (WordPress ends its addresses with a slash). The home page is `/`, and `/*` is every page — the same as `sudo cipi cache blog clear`.

### In a deploy recipe or a script

The cached files belong to Nginx, so the app's user can't delete them. It may ask root for exactly one thing — no password, and only for its own app: emptying its cache, all of it or the pages it names.

```bash
$ sudo /usr/local/bin/cipi-cache-clear blog
Page cache of 'blog' emptied — 128 page(s)
$ sudo /usr/local/bin/cipi-cache-clear blog /hello-world/ '/category/news/*'
```

The pages are written as for [`sudo cipi cache <app> purge`](https://cipi.sh/docs/page-cache#purge). The rule is in `/etc/sudoers.d/cipi-<app>`, added when the app is created and, for older apps, by `sudo cipi self-update`; the helper takes the app's name and pages, nothing else, and refuses another app's user.

In a Deployer recipe of your own ([customize the pipeline](https://cipi.sh/docs/deploy-script)), after the new release is live:

```php
// deploy.php
after('deploy:symlink', function () {
    run('sudo /usr/local/bin/cipi-cache-clear blog');
});
```

From a CI job or a script over SSH:

```bash
$ ssh blog@your-server 'sudo /usr/local/bin/cipi-cache-clear blog'
```

In the app's own code, for the pages it just changed — or use the [plugin](https://cipi.sh/docs/page-cache#wordpress) and the [package](https://cipi.sh/docs/page-cache#php) below, which do it for you:

```php
exec('sudo -n /usr/local/bin/cipi-cache-clear blog '.escapeshellarg('/hello-world/'));
```

> [!TIP]
> You don't need this with Cipi's own deploys: adding it to a recipe Cipi runs only empties the cache twice. To keep the cache across deploys instead — a site whose deploys never change its pages — `sudo cipi cache blog on --no-deploy-clear`.

### What the app can read

The same command tells the app's user how its cache is set up — for a plugin to show, for a script to check before it purges:

```bash
$ sudo /usr/local/bin/cipi-cache-clear blog --status
{"app":"blog","enabled":true,"active":true,"ttl":"10m","size":"256m","storage":"disk","in_memory":false,"exclude":["/cart*"],"files":412,…}
$ sudo /usr/local/bin/cipi-cache-clear blog --status | jq -r .enabled
true
```

It only reads: nothing is deleted, changed or logged, and it answers with the cache off too. One line of JSON, the app's own part of `sudo cipi cache blog --json`:

| Field | |
| --- | --- |
| `enabled`, `active` | The cache is on for the app; and Nginx is caching — not while the app is suspended (`suspended`) |
| `ttl`, `ttl_seconds`, `size` | How long a page is kept, and how much room the cache may take |
| `storage`, `in_memory` | `disk` or `memory`; and whether the [memory](https://cipi.sh/docs/page-cache#memory) is mounted |
| `clear_on_deploy` | Whether a deploy empties it |
| `exclude`, `exclude_max` | The app's [own paths](https://cipi.sh/docs/page-cache#exclude) never cached, and how many it may have |
| `cookies`, `cookies_max` | The app's [own cookies](https://cipi.sh/docs/page-cache#cookies) that skip the cache, and how many it may have |
| `files`, `bytes` | The pages it holds now |
| `supported`, `kind` | Whether the app can have a page cache, and `fastcgi` (PHP-FPM) or `proxy` (Octane) |
| `cipi` | The version of Cipi |

Nothing about the server or the other apps is in it: no RAM, no folder. `--status` goes alone — next to a page it is refused, and nothing is purged. It needs no rule of its own: the one that lets the app purge its pages allows it.

## On disk or in memory

```bash
$ sudo cipi cache blog storage memory      # a tmpfs of its own on the same folder
$ sudo cipi cache blog storage             # where the pages are now
$ sudo cipi cache blog storage disk        # back on disk, the default
$ sudo cipi cache blog on --storage=memory # with the rest, when turning it on
```

A page read often is in RAM already: the kernel keeps the files it reads in memory. On a fast disk, memory adds little. It helps on a **slow or shared disk** — a small VPS, network storage — where every `MISS` is a write that waits next to MariaDB's, and where emptying a large cache costs thousands of deletions.

| | |
| --- | --- |
| **What it is** | A **tmpfs of the app's own**, mounted on the same folder, `/var/cache/nginx/cipi/<app>`. The path doesn't change, so the purge, `cipi-cache-clear` and the WordPress plugin work as they did |
| **How much RAM** | The cache's size and a quarter more, 32 MB at least — `256m` is a tmpfs of 320 MB. The extra is room for what Nginx writes before its cache manager deletes the oldest pages; the zone gets `min_free` too, so the manager makes room before the tmpfs is full. A tmpfs uses only the RAM of what it holds |
| **One per app** | What one app fills doesn't stop the others from caching, and an app takes the RAM it was given, no more |
| **The server's RAM** | Every cache Cipi keeps in memory — page caches and [WordPress object caches](https://cipi.sh/docs/page-cache#object-cache) together — may take **a quarter** of the server's RAM. A size over it is refused, with the numbers; a server under 2 GB, or one without swap, is said |
| **After a reboot** | Mounted again before Nginx starts, and empty: the pages are cached again as they are asked for |
| **Mounted by** | systemd: `var-cache-nginx-cipi-<app>.mount`, `noexec`, `nosuid`, `nodev`, `0700` and Nginx's user, like the folder on disk. Never in `/run`, the system's own tmpfs |

```bash
$ sudo cipi cache blog storage memory
⚠ This server has 1963 MB of RAM: what a cache keeps in memory is taken from PHP-FPM and MariaDB
✓ The page cache of 'blog' is in memory — a tmpfs of 320 MB, empty now and after a reboot

$ sudo cipi cache blog size 2g
✗ In memory, the caches of this server would take 2560 MB of its 1963 MB of RAM — more than the 25% (490 MB) Cipi lets them have. Give it less (2560 MB asked, 0 MB taken by the others) or keep it on disk
```

Turning memory on moves what was cached on disk aside first: under the mount it would stay hidden, taking space. `storage disk`, `off` and the removal of the app unmount it and remove the unit; a new `size` remounts it with the pages kept. In `sudo cipi cache blog --json` it is `storage`, `in_memory` and `memory` (the tmpfs, the RAM, the share and what the other caches in memory take).

![Page cache settings in the panel with Keep the pages set to In memory: a tmpfs of its own of 320 MB at most on a server with 4,096 MB, every cache in memory may take 1,024 MB together and the other caches take 128 MB; empty after a reboot](https://cipi.sh/img/gui/app-page-cache-memory-light.webp)

*The app's **Cache** tab, *Keep the pages → In memory*: the RAM the tmpfs takes, the server's, and what the other caches in memory take — before saving.*

> [!TIP]
> Most servers don't need it: keep the default and look at `X-Cache-Status` first. Memory is for the disk that makes `MISS` slow — and with WooCommerce, an [object cache](https://cipi.sh/docs/page-cache#object-cache) usually helps more than a page cache in memory.

## WordPress: the Cipi Cache plugin

[**Cipi Cache**](https://github.com/cipi-sh/cache-wp) is a WordPress plugin that purges the pages a change touches — and only those — through the command above. Nothing to configure: it finds the app by the user PHP runs as.

| Change in WordPress | Pages purged |
| --- | --- |
| A post published, updated or unpublished | The post (its comment pages, its feed, its AMP page), its categories, tags and other public terms with their parents, its author, its year, the archive of its type, the home page and its pagination, the blog page, the feeds, the sitemaps |
| Its slug or its parent changed | The old address too |
| A post trashed or deleted | The same, as it was before it went |
| A comment approved, edited, removed | The post and the comments feed |
| A category, tag or other term edited or deleted | The term, its parents, the listings |
| WooCommerce: the stock of a product or a variation | The product, its categories, the shop |
| A page that defines `DONOTCACHEPAGE` | Never cached at all — [see below](https://cipi.sh/docs/page-cache#wordpress-private) |
| A menu, widgets, the theme, the Customizer, block templates or global styles, the site's title, permalinks or reading settings, an update of WordPress, a plugin or a theme, a plugin activated or deactivated | Every page: they are on every page |
| A draft, a revision, an autosave, a type that isn't public | Nothing |

Everything a request changes is gathered and sent to Cipi **once, at its end**: saving a post with ten categories is one call.

After a purge the first visitor of each page waits for PHP. To have the pages ready before that, `sudo cipi cache blog warm on` ([Warm it again](https://cipi.sh/docs/page-cache#warm)): Cipi asks for them in the background, with nothing to set in WordPress.

### Install it

The page cache is on first (`sudo cipi cache blog on`, or the app's **Cache** tab). Then, as the app's user — `ssh blog@your-server`:

```bash
$ cd ~/htdocs
$ wp plugin install https://github.com/cipi-sh/cache-wp/releases/latest/download/cipi-cache.zip --activate
$ wp cipi-cache status
```

Without WP-CLI: download [`cipi-cache.zip`](https://github.com/cipi-sh/cache-wp/releases/latest/download/cipi-cache.zip), upload it under **Plugins → Add New → Upload Plugin** and activate it. With Composer (Bedrock, Radicle): `composer require cipi/cache-wp`. The plugin has its own menu in wp-admin, **Cipi Cache**: **Check the connection**, at the top of its page, says whether the site reaches Cipi. The panel's **Cache** tab shows the same commands with the app's name in them. It needs WordPress 6.6 or later and PHP 8.1 or later.

| In WordPress | |
| --- | --- |
| **Cipi Cache → Settings** | At the top, *Check the connection* and *Purge every page*. **The page cache**: how Cipi caches the site — on or off, how long a page is kept, the size, on disk or in memory, the pages it holds, the paths never cached — each with the `sudo cipi cache` command that changes it. **What Cipi never caches**: the rules Cipi applies to every site, whatever its settings. **Purge a path**: one page, a section or a URL, [by hand](https://cipi.sh/docs/page-cache#wordpress-purge). **Settings**: purge on changes (on by default); the pages a change touches, or every page on any change; pages to purge every time (a landing page with the latest posts: `/`, `/events/*`) |
| **Cipi Cache → Log** | The last 20 purges: when, why (*Updated: Post “hello-world”*, *Plugin activated: akismet/akismet.php*, *Purged by hand: /hello-world/*), what, and what Cipi answered |
| **Toolbar** | **Cipi Cache**, on every page of the admin and of the site: *Settings*, *Log*, *Purge this page*, *Purge every page* |
| **Posts and pages** | *Purge from cache* on each row |
| **WP-CLI** | `wp cipi-cache purge /hello-world/ '/category/news/*'`, `--post=123`, `--all` (on a multisite, the site; `--network` for every site); `wp cipi-cache status` — the app, whether Cipi answers, how the cache is set up, the last purges |
| **In a theme or a plugin** | `cipi_cache_purge(['/landing/', '/events/*'])`, `cipi_cache_purge(true)` for every page; the `cipi_cache_post_pages` and `cipi_cache_term_pages` filters add pages for a post or a term |

What **The page cache** shows is the server's, not a setting of WordPress: the plugin [reads it](https://cipi.sh/docs/page-cache#app-status) and changes nothing — the time, the size and the rest are set with `sudo cipi cache`, or in the panel. What needs a look is in bold: the cache off, memory asked for and not mounted, the app suspended. If it says that Cipi on the server is too old to tell the site, run `sudo cipi self-update`; purging works all the same.

**What Cipi never caches**, below it, answers *why is this page never a `HIT`?* without leaving WordPress: signed-in visitors and carts, wp-admin and the login page, forms and API calls (anything but `GET` and `HEAD`), query strings — links from ads apart, [cached as one page](https://cipi.sh/docs/page-cache#tracking) — and a response that sets a cookie or says `private`, `no-cache` or `no-store`, `DONOTCACHEPAGE` included. Those rules are Cipi's, in Nginx, and always on; the site's own paths are added on the server: `sudo cipi cache blog exclude add '/pricing*'` ([paths never cached](https://cipi.sh/docs/page-cache#exclude)).

On a **multisite** the sites are one app with one cache. Each site's pages are sent as whole URLs, so a change on one site leaves the others' cache alone — and what is on every page of one site (a menu, its theme, *Purge every page*) purges every page **of that site**: the administrator of one site can't empty the others'. *Purge a path* is the same: a path is this site's (`/hello-world/` is `https://this-site/hello-world/`, `/*` every page of this site), a URL of another site of the network is refused, and in a network in sub-folders a site's paths are under its folder (`/shop/…`). What changes them all purges them all: an update, a plugin activated for the network, `wp cipi-cache purge --network`. Every site's domain must be a domain or an alias of the app.

If the app runs as another user than its name, define `CIPI_CACHE_APP` in `wp-config.php`. On WordPress before 7.0 the plugin also tells Site Health that the page cache is there. The plugin is in English, whatever the language of the site.

### Purge by hand

The plugin purges what a change touches by itself. For what it can't know — a page that shows content from elsewhere, a listing after an import, a whole section — purge from WordPress, without a shell, and only what's needed: the rest of the cache stays warm.

| Where | What it purges |
| --- | --- |
| **Cipi Cache → Settings → Purge a path** | One path: a page (`/hello-world/`), every page under one (`/blog/*`), or a URL of the site pasted from the browser. Enter purges it, and the field empties when Cipi has |
| **Toolbar → Purge this page** | The page you are on |
| **Posts and pages → Purge from cache** | Every page that post is on, as an edit would |
| **Purge every page** (toolbar, or the top of the plugin's page) | The whole cache — on a multisite, of this site |
| **`POST /wp-json/cipi-cache/v1/purge`** | Every page, or one with `{"path": "/hello-world/"}`: the same as the page, for a script |

A path is written as for [`sudo cipi cache <app> purge`](https://cipi.sh/docs/page-cache#purge): `/hello-world/` and `/hello-world` are two different paths (WordPress ends its own with a slash), and `/blog/*` is `/blog/` with everything under it. A query string goes — the path purges its tracking variants too — and spaces and accents are encoded as the browser does. What isn't a path (`hello world`, `blog`) is refused with the reason, and nothing is purged or logged. Every purge goes in **Cipi Cache → Log** with what it purged: *Purged by hand: /hello-world/*.

The REST route is for users who may manage the site's options, with WordPress's own authentication — from a script, an [application password](https://developer.wordpress.org/rest-api/using-the-rest-api/authentication/#basic-authentication-with-application-passwords):

```bash
$ curl -X POST https://example.com/wp-json/cipi-cache/v1/purge \
    -u admin:'abcd efgh ijkl mnop qrst uvwx' \
    -H 'Content-Type: application/json' -d '{"path": "/blog/*"}'
```

It answers `ok` (whether Cipi purged), `text` (*1 page purged from the cache.*) and `log`, the last purges; a path that isn't one — or, on a multisite, isn't this site's — is a `400` with the reason in `message`. Without `path`, every page.

### Pages that must not be cached

Nginx keeps a page out when the visitor is signed in, has a cart, or the address has a query string. What it can't know is that a page differs from visitor to visitor **without a cookie it has heard of** — a price by country, a language by browser, an A/B test, a form with a one-time token: cached, one visitor's version goes to the others.

| Way | |
| --- | --- |
| **`DONOTCACHEPAGE`** | The constant WooCommerce and many plugins define on such a page. Nginx can't read PHP: the plugin does, and sends the page with WordPress's no-cache headers — Cipi never keeps such a response. `add_filter('cipi_cache_donotcachepage', '__return_false')` turns it off |
| **A header of your own** | `nocache_headers()`, or `Cache-Control: private` — in any PHP app, not only WordPress |
| **A path kept out on the server** | `sudo cipi cache blog exclude add '/pricing*'` ([paths of your own](https://cipi.sh/docs/page-cache#exclude)) |

A page the plugin kept out says so: `curl -sI https://example.com/page/ | grep -i x-cipi-cache` answers `X-Cipi-Cache: not cached (DONOTCACHEPAGE)`. If **every** page says it, a plugin defines the constant everywhere and the cache is off without anything having turned it off — that header is where it shows.

> [!TIP]
> With the plugin, pages can be kept much longer — `sudo cipi cache blog ttl 8h` — since an edit no longer waits for them to expire.

## WordPress: the object cache

The page cache answers the visitors who aren't signed in, without PHP. What it never answers — `/wp-admin`, a signed-in customer, the cart and the checkout, the first visit to each page — still runs WordPress, and WordPress asks MariaDB the same things at every request: options, posts, terms, metadata, transients. An **object cache** keeps those answers in memory between requests: fewer queries, a faster admin, and a database that stops being the bottleneck of a busy shop.

```bash
$ sudo cipi cache blog object on                  # a Valkey of its own, 64 MB
$ sudo cipi cache blog object on --memory=256mb   # with a memory of its own
$ sudo cipi cache blog object memory 128mb        # a new memory, while it runs: what it holds stays
$ sudo cipi cache blog object                     # on or off, keys, memory, reads found   (--json)
$ sudo cipi cache blog object flush               # empty it
$ sudo cipi cache blog object off
```

Then **one step in WordPress**: *Plugins → Add New*, search **Redis Object Cache**, *Install* and *Activate*; then *Settings → Redis → Enable Object Cache*. The plugin reads the lines Cipi wrote — there is nothing to fill in — and installs its drop-in, `wp-content/object-cache.php`. `sudo cipi cache blog object` says which step is left; once the drop-in is there, *Settings → Redis* says *Connected*.

In a [WordPress app](https://cipi.sh/docs/wordpress-apps) deployed from Git, wp-admin installs no plugin and *Enable Object Cache* is disabled (`DISALLOW_FILE_MODS`). For Bedrock and Radicle, follow [their steps](https://cipi.sh/docs/page-cache#object-cache-bedrock). In a classic repository, commit the plugin to `wp-content/plugins`, copy its `includes/object-cache.php` to `wp-content/object-cache.php`, commit that too, deploy and activate the plugin. On a computer with no Redis, define `WP_REDIS_DISABLED` as `true` in its own `wp-config.php`.

| | |
| --- | --- |
| **For** | A custom app that runs WordPress: a `wp-config.php` that loads `wp-settings.php`, in the folder the app is served from or the one above it; a [WordPress app](https://cipi.sh/docs/wordpress-apps) deployed from Git, [Bedrock and Radicle](https://cipi.sh/docs/page-cache#object-cache-bedrock) included. A Laravel app has [its own Valkey](https://cipi.sh/docs/valkey) through its `.env` already |
| **Its Valkey** | `cipi-valkey@<app>`, the instance a Laravel app gets: `127.0.0.1`, a port and a 40-character password of its own, the same systemd sandbox |
| **The cache profile** | A memory limit (`--memory`, 16mb to 8gb, 64mb by default); at the limit the keys used least recently go first; **nothing saved to disk** — an object cache is rebuilt, never restored |
| **wp-config.php** | The `WP_REDIS_*` constants of Redis Object Cache, between two lines Cipi writes and removes: above *That's all, stop editing!*, or right above the line that loads `wp-settings.php`. Bedrock and Radicle have theirs [in the `.env`](https://cipi.sh/docs/page-cache#object-cache-bedrock) |
| **The RAM** | With the page caches kept [in memory](https://cipi.sh/docs/page-cache#memory), a quarter of the server's at most |

What Cipi writes in `wp-config.php`:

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

```bash
$ sudo cipi cache blog object

Object cache — blog
  on   Valkey of its own, 64mb at most  (cipi-valkey@blog.service, 127.0.0.1:6402, nothing saved to disk)
  Now: 812 key(s), 3.21M, 94.7% of the reads found
  wp-config.php: WP_REDIS_* written (/home/blog/htdocs/wp-config.php)
  WordPress: the Redis Object Cache drop-in is installed
```

![Object cache card of a WordPress app in the panel: On — WordPress uses it; its keys, the memory used of 128 MB and 92.9% of the reads found; the memory of its Valkey, Save, Empty it now and Turn off; no password goes through the panel](https://cipi.sh/img/gui/app-object-cache-light.webp)

*The same in the panel: the object cache of a WordPress app, on its **Cache** tab.*

### Bedrock and Radicle

Their configuration is in Git, so Cipi writes nothing there. The same `sudo cipi cache blog object on` writes the instance's address in the **`.env`** the project reads — `~/shared/.env` of a [WordPress app](https://cipi.sh/docs/wordpress-apps), the `.env` at the repository's root in `htdocs` of a [custom app](https://cipi.sh/docs/custom-apps):

```ini
# BEGIN Cipi object cache — managed by `sudo cipi cache blog object`, do not edit
WP_REDIS_HOST='127.0.0.1'
WP_REDIS_PORT=6402
WP_REDIS_PASSWORD='…'
# END Cipi object cache
```

Then two changes in the repository, once. **The project reads those values**: in `config/application.php` (Bedrock) or `bedrock/application.php` (Radicle), with the other `Config::define` lines:

```php
Config::define('WP_REDIS_HOST', env('WP_REDIS_HOST'));
Config::define('WP_REDIS_PORT', env('WP_REDIS_PORT'));
Config::define('WP_REDIS_PASSWORD', env('WP_REDIS_PASSWORD'));
Config::define('WP_REDIS_DISABLED', env('WP_REDIS_DISABLED') ?? false);
```

**The plugin comes with Composer**: `composer require wp-plugin/redis-cache`, or `wpackagist-plugin/redis-cache` in a project whose `composer.json` still uses WPackagist. A WordPress app runs Composer at every deploy; a custom app only when `composer install` is in the `deploy.post` of its [cipi.yml](https://cipi.sh/docs/yml#cli-yml-deploy-post).

Commit, deploy and activate the plugin. Then install its drop-in, with [WP-CLI](https://cipi.sh/docs/packages) on the server (`sudo cipi package install wp-cli`):

```bash
$ sudo cipi app run blog wp redis enable
```

The button in *Settings → Redis* does not do it: Bedrock and Radicle set `DISALLOW_FILE_MODS`, except in `development`, and the plugin then shows *Enable Object Cache* disabled.

**In a WordPress app, keep the drop-in in the repository**: each deploy is a new release, without the file the command made. On your computer, after `composer install`, on Bedrock:

```bash
$ cp web/app/plugins/redis-cache/includes/object-cache.php web/app/object-cache.php
```

On Radicle:

```bash
$ cp public/content/plugins/redis-cache/includes/object-cache.php public/content/object-cache.php
```

Commit it and push; copy it again when you update the plugin. On a computer with no Redis, put `WP_REDIS_DISABLED=true` in the project's own `.env` there: with the drop-in and no server to reach, WordPress shows an error page. In a custom app the file stays through a deploy, which is a `git reset --hard` in place.

`sudo cipi cache blog object` says what is left.

### How it stays safe

| | |
| --- | --- |
| **wp-config.php is the app's file** | Cipi reads and writes it **as the app's user, never as root**. The new text is written next to it under a hidden name — Nginx serves no dotfile, and the name doesn't end in `.php` — keeps the file's mode, is checked with `php -l` and replaces the old one in a single rename: a request never reads half a file. A `wp-config.php` that is a link is refused |
| **Its own instance** | WordPress's *Flush Cache* empties this app's keys and nobody else's. No app reaches another's Valkey: each has its port and its password |
| **The password** | In `wp-config.php` (the `.env` on Bedrock and Radicle) and in the instance's configuration (`root:<app>`, `0640`) only: never on a command line, in a log, a notification, or an answer of the API or the panel |
| **What WordPress already says** | A `WP_REDIS_HOST` (or a port, a password, a cluster, `WP_REDIS_DISABLED`…) that `wp-config.php` defines itself is refused with its name: it would win over Cipi's lines. A commented line doesn't count |
| **From the panel** | The same command, the same checks: there is no `--force` to skip one |

### Turning it off

`sudo cipi cache blog object off` removes Cipi's lines from `wp-config.php` — the file is byte for byte as it was before *on* — then the instance and its memory.

While the drop-in of Redis Object Cache is still in `wp-content`, the lines say `define( 'WP_REDIS_DISABLED', true );` instead: it is the plugin's own switch, and without it WordPress would knock at the server's shared Valkey at every request. Then, in WordPress, *Settings → Redis → Disable Object Cache* (or deactivate the plugin), and `sudo cipi cache blog object off` once more takes the line away.

On Bedrock and Radicle the same happens in the `.env`: Cipi's lines go, or say `WP_REDIS_DISABLED=true` while the drop-in is there. *Disable Object Cache* is not in *Settings → Redis* either, and a drop-in deleted on the server alone comes back with the next deploy when it is in Git. So take it out where it is, then run `sudo cipi cache blog object off` once more:

| The drop-in | |
| --- | --- |
| In the repository | Delete it there, commit and deploy |
| Only on the server | `sudo cipi app run blog wp redis disable` |

Keep that order: without Cipi's line, a drop-in that comes back knocks at the server's shared Valkey. A classic WordPress app deployed from Git is the same, with its line in `wp-config.php`.

### When Cipi refuses

Nothing is changed when it refuses, and it says why.

| It says | What to do |
| --- | --- |
| `No WordPress in 'blog'` | Cipi looks for a `wp-config.php` that loads `wp-settings.php` in the app's folder or the one above it |
| `… defines WP_REDIS_HOST itself` | Remove the `WP_REDIS_*` lines of your own, then turn it on. On Bedrock and Radicle it is the `.env` that `sets WP_REDIS_HOST itself` |
| `.env: that file is not there` | Bedrock and Radicle: create the `.env` the message names, as the app's user, then turn it on |
| `is not a plain file (a link?)` | Make `wp-config.php`, or the `.env` on Bedrock and Radicle, a file of the app |
| `php -l refused wp-config.php` | The file had a syntax error already: fix it first |
| `Cipi does not know where to write` | The file has neither *That's all, stop editing!* nor the line that loads `wp-settings.php`: add one |
| `In memory, the caches of this server would take …` | Give it less memory, or keep a page cache on disk |
| `is a Laravel app` | A Laravel app's Valkey: `sudo cipi valkey isolate <app>` ([Valkey](https://cipi.sh/docs/valkey)) |
| `has a Valkey instance that is not an object cache` | The app has an instance of another kind: Cipi leaves it as it is |
| `valkey-server is not installed` | Valkey comes with every Cipi server: `sudo cipi service list` shows it |

Moved to another server with [`sudo cipi sync`](https://cipi.sh/docs/sync), the app gets an instance there with the port and the password its `wp-config.php` or `.env` names, so the file stays as it is — on another port when that one is taken, and the lines follow. Where no instance can be started, the lines say `WP_REDIS_DISABLED` and the object cache is off.

## Laravel and any PHP app: cipi/cache

[**cipi/cache**](https://github.com/cipi-sh/cache-php) is a Composer package — plain PHP, with a Laravel integration — for the same purge from the code that changes the content, and for saying which responses Nginx may keep.

```bash
$ composer require cipi/cache
```

```php
use Cipi\Cache\PageCache;

$cache = PageCache::forThisApp();
$cache->purge('/blog/hello-world/', '/blog/*', '/');
$cache->clear();                                   // every page

PageCache::cacheFor(600);                          // this response may be kept 10 minutes
PageCache::neverCache();                           // this one never
PageCache::warm(['https://example.com/']);         // ask for it again: cached before a visitor comes
```

In Laravel the facade and the middleware are there once installed:

```php
use Cipi\Cache\Laravel\Facades\CipiCache;

CipiCache::purgeRoute('posts.show', $post);        // the page of a named route
CipiCache::purgeRouteUnder('posts.index');         // that page and everything under it

Route::get('/blog/{post:slug}', ShowPost::class)
    ->name('posts.show')
    ->middleware('cipi.cache:3600');               // cacheable for visitors without cookies, an hour
Route::get('/account', Account::class)->middleware('cipi.nocache');
```

| | |
| --- | --- |
| **A model that purges its own pages** | The `PurgesPageCache` trait and a `cachedPages()` method: saved or deleted, its pages go — the old ones too after a change of slug |
| **Artisan** | `php artisan cipi:cache:purge /blog/hello/ '/blog/*'`, `--route=posts.index`, `--all`; `php artisan cipi:cache:check` |
| **One call per request** | Purges are gathered and sent once, when the request, the job or the command ends |
| **Off the server** | The `api` driver purges through the [API](https://cipi.sh/docs/api#endpoints-cache) — `POST /api/apps/{name}/cache/purge` with an `nginx-manage` token — from a worker on another machine or a CI job |
| **Local and tests** | Off outside `production` by default; `FakeRunner` records what would be purged |

> [!WARNING]
> `cipi.cache` makes a page the same for every visitor without cookies. Use it on public pages only, and not on a page with a form: a cached CSRF token is someone else's.

## How it's set up

| | |
| --- | --- |
| **PHP-FPM apps** (Laravel, WordPress, any PHP app) | `fastcgi_cache` in the app's vhost |
| **Octane apps** | `proxy_cache`, in front of Octane |
| **Node apps** | Not available: their pages come from their own server |
| **Where the pages are** | `/var/cache/nginx/cipi/<app>`, one zone per app — no app reads another's. On disk, or a tmpfs of its own on the same folder ([in memory](https://cipi.sh/docs/page-cache#memory)) |
| **The key** | Scheme, method, host and the address as it was asked for — for a link with [tracking parameters only](https://cipi.sh/docs/page-cache#tracking), the path and `?cipi-tracking` |
| **Size** | `--size` (16m to 100g, default 256m): past it Nginx drops the pages asked for least. The room for the pages' keys grows with it — 10 MB up to 1g (about 80,000 pages), then 1 MB for every 100 MB — so a large cache fills its disk, not its keys |
| **Time** | `--ttl` or `sudo cipi cache <app> ttl` — `30s`, `10m`, `1h`, `7d`, thirty days at most |
| **Paths of its own** | A `map` per app next to its zone, named in both `*_cache_bypass` and `*_no_cache`: an excluded page is neither read from the cache nor written to it |
| **Cookies of its own** | A second `map` per app, on the `Cookie` header, named in the same two lists next to Cipi's own |
| **Concurrency** | One request builds a missing page; the others wait for it instead of all hitting PHP |
| **Emptying** | The folder moved aside in one rename, the old pages deleted afterwards at the lowest priority ([when the content changes](https://cipi.sh/docs/page-cache#clear)) |

`nginx -t` runs before the reload: if Nginx refuses, the vhost goes back to what it was and you get its reason. The setting lives with the app, so it follows [`sudo cipi sync`](https://cipi.sh/docs/sync); a suspended app keeps it and gets it back when unsuspended. Turning the cache on or off notifies `app_cache`.

## From the panel, the API, the SDK and cipi-cli

The app's **Cache** tab in the [web panel](https://cipi.sh/docs/gui-overview) turns it on and off, sets the time, the size and **where the pages are kept** — on disk or in memory, with the RAM it takes and what the server has left for caches — shows the pages kept now and has **Empty the cache now**. **Purge some pages** takes the pages to purge, one per line, and says why when Cipi refuses one — nothing is purged then. **When the content changes** has the commands for a recipe of your own, and the install of the [WordPress plugin](https://cipi.sh/docs/page-cache#wordpress) and the [PHP package](https://cipi.sh/docs/page-cache#php), with the app's name in them. **Paths that are never cached** takes the [paths of your own](https://cipi.sh/docs/page-cache#exclude), one per line, checked before they are saved; **Cookies that skip the cache** does the same for the [cookies of your own](https://cipi.sh/docs/page-cache#cookies). It also says what this page says — what OPcache already does, what the page cache adds, what is never cached — and shows the command for a recipe of your own with the app's name in it, ready to copy. Turning it on or off takes *Edit* on the app; emptying it comes with *Deploy* too.

Next to the page cache, the tab has the cache that fits the app:

| App | Card | |
| --- | --- | --- |
| **WordPress** (custom app) | **Object cache · WordPress** | On with its memory, *Empty it now*, *Turn off*; the keys, the memory used and the share of reads found; *One step in WordPress* until the drop-in of Redis Object Cache is there, then *On — WordPress uses it*. A `WP_REDIS_` constant of the site's own, another plugin's drop-in, a Valkey that is not running are each said, with what to do. *Edit* on the app; emptying it, *Deploy* or *Edit* |
| **Laravel** | **Valkey** | Its own instance or the server's shared one; **Give it a Valkey of its own**, *Restart*, *Share again* — for whoever manages the server, as on its *Services* tab ([Valkey](https://cipi.sh/docs/valkey#panel)) |

![Cache tab of a site with WordPress inside: the page cache on — pages kept 10 minutes up to 256 MB, on disk, emptied after every deploy — and its object cache on a Valkey of its own, with keys, memory used and reads found](https://cipi.sh/img/gui/app-page-cache-light.webp)

| | |
| --- | --- |
| **API** | `GET` and `PUT /api/apps/{name}/cache` (with `storage`), `PUT /api/apps/{name}/cache/exclude`, `PUT /api/apps/{name}/cache/cookies` (`{"cookies": ["wmc_current_currency", "pll_*"]}`), `POST /api/apps/{name}/cache/clear`, `POST /api/apps/{name}/cache/purge` (`{"paths": ["/hello-world/", "/blog/*"]}`), `PUT /api/apps/{name}/cache/params` (`{"params": ["aff_id"]}`), `PUT /api/apps/{name}/cache/warm` (`{"enabled": true, "max": 100}`) and `POST` to the same address to warm now, `GET /api/cache` — abilities `nginx-view`, `nginx-manage` ([endpoints](https://cipi.sh/docs/api#endpoints-cache)). The object cache: `GET` and `PUT /api/apps/{name}/cache/object`, `POST /api/apps/{name}/cache/object/flush` — `services-view`, `services-manage` ([endpoints](https://cipi.sh/docs/api#endpoints-object-cache)) |
| **PHP SDK** | `$cipi->cache()->enable('blog', ttl: '1h', storage: 'memory')`, `->exclude('blog', ['/feed'])`, `->cookies('shop', ['wmc_current_currency'])`, `->purge('blog', ['/hello-world/'])`, `->params('shop', ['aff_id'])`, `->warm('blog', true, 100)`, `->warmNow('blog')`, `->clear('blog')`, `->disable('blog')`; `$cipi->objectCache()->enable('blog', '128mb')`, `->show('blog')`, `->flush('blog')`, `->disable('blog')` |
| **cipi-cli** | `cipi-cli cache on blog --ttl 1h`, `cipi-cli cache storage blog memory`, `cipi-cli cache exclude blog add '/feed'`, `cipi-cli cache cookies shop add wmc_current_currency`, `cipi-cli cache purge blog /hello-world/ '/blog/*'`, `cipi-cli cache params shop aff_id ref`, `cipi-cli cache warm blog on --max 100`, `cipi-cli cache warm-now blog`, `cipi-cli cache clear blog`, `cipi-cli cache object on blog --memory 128mb` |
| **MCP** | `PageCacheShow`, `PageCacheUpdate` (with `storage`), `PageCacheCookies`, `PageCachePurge`, `PageCacheClear`; `ObjectCacheShow` (read-only) |

## Questions

| Question | Answer |
| --- | --- |
| Is it the cache of RunCloud Hub, RunCache or a WordPress cache plugin? | The same engine — Nginx's FastCGI cache — and the same three pieces: the page cache (on disk or [in memory](https://cipi.sh/docs/page-cache#memory)), a plugin that purges what a change touches ([Cipi Cache](https://cipi.sh/docs/page-cache#wordpress)) and an [object cache](https://cipi.sh/docs/page-cache#object-cache) on Valkey. Cipi keeps a page 10 minutes by default and needs nothing inside WordPress: an edit shows up by itself. With the plugin, give pages a long time (`sudo cipi cache blog ttl 8h`): it purges the pages each change touches, not the whole cache. The settings live on the server, not in WordPress: a compromised site can purge its own pages, never change the rules. |
| Do I need the `ngx_cache_purge` module? | No. [Purging a page](https://cipi.sh/docs/page-cache#purge) finds its files by the request name Nginx writes in them; the Nginx Ubuntu ships is enough. |
| Do I still need a WordPress cache plugin? | Not for page caching: Nginx does it before PHP starts, which a plugin can't. An object cache is a different thing and helps the pages that do reach PHP: `sudo cipi cache <app> object on` and the plugin Redis Object Cache ([object cache](https://cipi.sh/docs/page-cache#object-cache)). |
| Disk or memory? | Disk, unless the disk is what makes a `MISS` slow (a small or shared VPS, network storage): the kernel keeps the pages read most in RAM already. [In memory](https://cipi.sh/docs/page-cache#memory) takes RAM from PHP and the database — at most a quarter of the server's for every cache together. |
| Redis Object Cache says *Not connected* | `sudo cipi cache <app> object`: the instance must be `running` and `wp-config.php` must have Cipi's lines. A `WP_REDIS_HOST` of your own elsewhere in the file wins over them — remove it. |
| Can a WordPress flush another app's object cache? | No: each has a Valkey of its own, with its own port and password. *Flush Cache* in WordPress empties its own keys only. |
| A visitor signs in: does he see a cached page? | No. A session or login cookie bypasses the cache, in both directions: nothing is read from it and nothing is stored. |
| Is it safe with WooCommerce? | The cart, the checkout and the account are never cached (cookies and `POST`). Catalogue pages are, for visitors with an empty cart. |
| A visitor changes currency or language and sees the page of another | The plugin keeps the choice in a cookie Cipi doesn't know: `sudo cipi cache <app> cookies add <name>` ([cookies of your own](https://cipi.sh/docs/page-cache#cookies)). A choice in the address (`/en/`, `?currency=EUR`) needs nothing. |
| I changed a page and still see the old one | Wait for its time, or `sudo cipi cache <app> clear`. Check with `X-Cache-Status`. |
| Does it work behind Cloudflare? | Yes: they are two caches in a row, and Cloudflare's is emptied on its side — `sudo cipi zt purge <app> --on-deploy=on` does it after every deploy ([Cloudflare's cache](https://cipi.sh/docs/zero-trust#purge)). |
| Does it replace Octane? | No. Octane makes PHP answer faster for every request; the page cache skips PHP for the pages that can be kept. An Octane app can have both. |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
