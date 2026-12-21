# Website analytics without cookies, scripts or a third party — from the logs you already have

> How to get visits, visitors (new and returning), countries, pages and referrers for every site on your server from the access log Nginx already writes: no JavaScript in your pages, no cookie, no data leaving the server, and nothing a busy site can slow down. What the numbers mean and where they differ from a script-based tool, how to set retention and address handling for a privacy notice, and how to put the figures on your own dashboard.

URL: https://cipi.sh/guides/cookieless-analytics-nginx-logs · Last updated: 2026-12-18 · By Andrea Pollastri · 3 min read · Category: Operations

Open any access log on your server:

```bash
203.0.113.7 - - [18/Dec/2026:14:02:11 +0000] "GET /products/red-shoes HTTP/2.0" 200 18422 "https://www.google.com/" "Mozilla/5.0 (iPhone; …"
```

An address, a time, a page, a status, a size, where they came from, what they browse with. That's analytics. It's been there the whole time.

## 1. Turn it on

```bash
$ sudo cipi analytics shop on
```

Counting starts now — it doesn't read old logs — and each app is turned on by itself. Wait a few minutes:

```bash
$ sudo cipi analytics shop --range=today
```

Behind a CDN or a load balancer? Set up [the visitor's real address](https://cipi.sh/guides/real-visitor-ip-behind-cdn-load-balancer) first, or your one visitor will be Cloudflare, from the United States.

## 2. Read it

```bash
$ sudo cipi analytics shop                               # the last 30 days
$ sudo cipi analytics shop --range=7d --top=20
$ sudo cipi analytics shop --from=2026-11-01 --to=2026-11-30
```

```bash
Analytics of shop — 2026-11-19 to 2026-12-18
  Requests    1204318 (+12%)  — 402117 pages seen by people, 251004 requests from bots
  Visitors    38902 (+8%)  — 27115 new, 11787 returning
  Bandwidth   41.6 GB
  Answers     2xx 1098338 · 3xx 61420 · 4xx 40947 · 5xx 3613

  Countries
     734634  IT
     108389  DE

  Most asked
     201877  /
      96410  /products
```

| Line | Read it as |
| --- | --- |
| **Requests** | Everything Nginx served: pages, images, API calls, bots. The percentage is against the period before |
| **Pages seen by people** | Requests for pages (not files) from clients that aren't recognised bots: the closest thing to "page views" |
| **Visitors: new, returning** | Distinct address-and-browser pairs; returning means seen before within the window |
| **Answers** | A rising `5xx` is a bug; a rising `4xx` is a broken link or someone probing |
| **From** | The sites that sent visitors |

## 3. Decide what is kept about people

Three settings, and the defaults are the permissive end:

```bash
$ sudo cipi analytics shop set retention=12 ip_days=0 anonymize=on
```

| Setting | Default | The strict choice |
| --- | --- | --- |
| `retention` — months the counts are kept | 24 | What you'd actually look back at: 12 or 13 covers year-on-year |
| `ip_days` — how long addresses stay in the "busiest addresses" list | 30 | `0`: no address is ever stored |
| `anonymize` — cut addresses to their network | off | `on` |
| `returning_days` — the window for "returning" | 90 | Shorter makes more visitors "new" |

With `ip_days=0`, what's stored is **counts**: so many requests for this page on this day from this country. The visitor hash can't be turned back into an address, and its key is the app's own.

What you can truthfully write in a privacy notice, with those settings:

> We measure visits to this site from our web server's logs, on our own server. No cookies or scripts are used and no data is shared with third parties. Visitor IP addresses are used to count visits and derive the country, and are not stored in the statistics. Statistics are kept for 12 months.

Adjust it to the settings you chose — and to your lawyer.

To delete: `sudo cipi analytics shop purge --before=2026-01-01`, or `off --purge` for everything.

## 4. Countries

```bash
$ sudo cipi analytics geo update
```

The country comes from a list of address ranges ([DB-IP](https://db-ip.com)'s free country database, CC BY 4.0) downloaded to your server and refreshed monthly. The lookup happens locally: no address is sent to a geolocation service.

## 5. On your own dashboard

Everything is JSON:

```bash
$ sudo cipi analytics shop --range=30d --json | jq '.totals, .countries[:5]'
```

From your code, with [the SDK](https://cipi.sh/docs/php-sdk):

```php
$a = $cipi->analytics()->get('shop', '30d')['data'];

$a['totals']['visitors'];            // 38902
$a['previous']['visitors'];          // the 30 days before, for a trend
collect($a['timeline'])->pluck('visitors', 't');       // a chart: one point a day (an hour, for a day's range)
collect($a['paths'])->take(10);      // top pages: key, requests
```

A Laravel admin panel with a "this month" card, a weekly email to a client with their numbers, a status page: the API is `GET /api/apps/{name}/analytics?range=30d`, with a token that has `analytics-view`.

## 6. "What's hitting the site right now?"

That's a different question, and it needs nothing turned on:

```bash
$ sudo cipi traffic shop --range=1h
```

The busiest addresses, the 404s, the 5xx, the heaviest files, and — with `sudo cipi traffic timing on` — the slowest pages. Analytics is the history; traffic is the last hour.

## What it won't tell you

- **What people did on a page.** No clicks, no scroll depth, no events: nothing runs in the browser.
- **Exact people.** A family behind one router with the same phone model is one visitor; one person on phone and laptop is two.
- **Bots, exactly.** Recognised crawlers are counted apart. A bot that pretends to be Chrome is a visitor, here and in every tool.
- **Pages served by a CDN's cache.** Requests the CDN answers itself never reach your server's log.

For a shop that needs funnels and campaign attribution, pair it with a tool built for that — [IndieStats](https://cipi.sh/guides/indiestats-privacy-analytics) is the cookie-free one in this family. For "how many people came, from where, to which pages, and is it going up" — on every site you host, with nothing added to any of them — the log was always enough.

## Reference docs

- [Analytics](https://cipi.sh/docs/analytics)
- [Traffic](https://cipi.sh/docs/traffic)
- [The visitor's real IP](https://cipi.sh/docs/real-ip)
- [Log retention](https://cipi.sh/docs/log-retention)

## Questions

### Do I need a cookie banner for this?

It sets no cookie and stores nothing in the visitor's browser, which is what cookie rules are about. It does process IP addresses to count visitors, as every web server does. What your notice must say depends on your law and your settings — this guide gives you the facts to hand to whoever writes it.

### Why are the numbers different from my script-based analytics?

A script only counts browsers that ran it: not people with blockers, not bots. Logs count every request that reached the server. Expect more requests and more "visitors" from logs; Cipi separates bots it recognises, but no method is exact.

### How can it count returning visitors without a cookie?

A visitor is a hash of address and user agent, made with a key that never leaves the server. The same hash seen again within the window you set is a returning visitor. A person who changes network or browser is a new one — it's an estimate, and an honest one.

### Will it slow down a busy site?

No request writes anything extra. A collector reads the new log lines once a minute and adds them to counts — the same amount of work whether you had a hundred visits or a million.

### Can I track events, conversions or campaigns?

Not with this. It knows what Nginx knows: requests. For events and funnels use a tool built for them, such as IndieStats.

### Where is the data?

In one file per app in /var/lib/cipi-analytics, on your server. Copy it, query it, delete it.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
