# Traffic

> See what is hitting each app from Nginx access logs: requests, bandwidth, top and heaviest URLs, 404s and 5xx, bots, client addresses and slow requests.

URL: https://cipi.sh/docs/traffic · Last updated: 2026-12-18 · Section: Backups & monitoring

`cipi traffic` answers "what is hitting this app right now?" from the access log Nginx already writes: requests, bandwidth, visitors, statuses, bots, the most asked and the heaviest addresses, the 404s and the 5xx, the slowest requests. Nothing to install, nothing to turn on.

Traffic:

```console
$ sudo cipi traffic timing on
✓ Every app's access log now says how long each request took — cipi traffic <app> shows the slow ones from here on
$ sudo cipi traffic shop --range=1h --top=3
Traffic of shop — the last 1h
  Requests     18442  (1208 addresses, 21.4% from bots and scripts)
  Bandwidth    612 MB
  Answers      2xx 16901 · 3xx 804 · 4xx 702 · 5xx 35
  Time         half under 84 ms · 95% under 910 ms · 99% under 4200 ms · the slowest 9814 ms

  Slowest on average
   4812 ms     31×  /reports/export
   1904 ms    412×  /search

  Not found (404)
       311  /wp-login.php
       208  /.env
```

```bash
$ sudo cipi traffic   # every app in the last 24 hours: requests, bandwidth, errors   (--json)
$ sudo cipi traffic shop                   # one app
$ sudo cipi traffic shop --range=1h --top=20
$ sudo cipi traffic timing on              # also write down how long each request took
```

## What it shows

| | |
| --- | --- |
| **Requests and bandwidth** | With a timeline, for `1h`, `6h`, `24h`, `7d` or `30d` — as far back as the log's rotation keeps |
| **Statuses** | 2xx, 3xx, 4xx, 5xx |
| **Visitors and clients** | Distinct addresses, and the busiest ones |
| **Bots and user agents** | The share of the traffic that is crawlers, and the busiest user agents |
| **Addresses of the site** | The most asked, and the **heaviest** — the ones that cost the most bytes |
| **404s and 5xx** | Which addresses, how often: broken links, and what to fix first |
| **Referrers** | Where requests come from |
| **Slow requests** | With [timing](https://cipi.sh/docs/traffic#timing) on: how long requests took, and the slowest |

Addresses are counted without their query strings, so `/search?q=a` and `/search?q=b` are one line.

## How long each request took

```bash
$ sudo cipi traffic timing on
$ sudo cipi traffic timing             # on or off
$ sudo cipi traffic timing off
```

Nginx's usual log line doesn't say how long a request took. `timing on` adds two fields **at the end** of every app's line: `rt=` the whole request, `urt=` the app's share (PHP, Node…). The rest of the line stays as it was, so whatever already reads those logs — fail2ban, [CrowdSec](https://cipi.sh/docs/crowdsec), a log shipper — still finds what it looked for.

With it on, `cipi traffic shop` adds the average, the median and the slow tail (p95, p99), the app's own share, the slowest addresses and the slowest single requests: the difference between "the site is slow" and "`/reports/export` is slow".

| You see | Look at |
| --- | --- |
| One address slow, the rest fine | That page's queries: [the slow query log](https://cipi.sh/docs/slow-queries) |
| Everything slow at the same hours | The server: [metrics](https://cipi.sh/docs/metrics), PHP workers, memory |
| `rt` high, `urt` low | Not the app: large answers to slow clients, or uploads |

## What it's for

- **Something is hammering the site.** `cipi traffic shop --range=1h`: the busiest addresses and what they ask. Then a [rate limit or an IP rule](https://cipi.sh/docs/shield), or [a ban](https://cipi.sh/docs/firewall).
- **The bandwidth bill.** The heaviest addresses: an uncompressed image, a download someone hot-links, a feed a bot reads every minute.
- **After a deploy.** A rise in 5xx or 404 in the last hour, and on which addresses.
- **Before turning the page cache on.** The most asked addresses are the ones [the cache](https://cipi.sh/docs/page-cache) will pay back.

For history — months, new and returning visitors, countries — turn on [Analytics](https://cipi.sh/docs/analytics): traffic keeps nothing beyond what the log's rotation keeps.

## From the API, the SDK and cipi-cli

| | |
| --- | --- |
| **[REST API](https://cipi.sh/docs/api)** | `GET /api/traffic?range=`; `GET /api/apps/{name}/traffic?range=&top=`; `GET|PUT /api/traffic/timing`. Abilities `metrics-view`, `metrics-manage` |
| **[PHP SDK](https://cipi.sh/docs/php-sdk)** | `$cipi->traffic()->app('shop', '1h', 20)`, `->all('24h')`, `->setTiming(true)` |
| **[cipi-cli](https://cipi.sh/docs/cli-client)** | `cipi-cli traffic show shop --range 1h`, `traffic list`, `traffic timing` |
| **[MCP](https://cipi.sh/docs/mcp)** | An agent can list every app's traffic and read one app's |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
