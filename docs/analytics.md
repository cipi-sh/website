# Analytics

> Cipi Analytics counts visits per app on your own server for up to 24 months: visitors new and returning, countries, pages and referrers, with no cookie or script.

URL: https://cipi.sh/docs/analytics · Last updated: 2026-12-19 · Section: Backups & monitoring

Cipi Analytics counts each app's visits **on your own server**: requests, visitors — new and returning — bandwidth, answers by status, countries, pages, referrers, browsers and devices, for any period up to two years. No script in your pages, no cookie, no third party: it reads what Nginx already logs.

Analytics:

```console
$ sudo cipi analytics shop on --retention=12 --ip-days=0
✓ Analytics is on for 'shop': counted from now, kept 12 months — cipi analytics shop
$ sudo cipi analytics shop --range=30d --top=3
Analytics of shop — 2026-11-19 to 2026-12-18
  Requests    1204318 (+12%)  — 402117 pages seen by people, 251004 requests from bots
  Visitors    38902 (+8%)  — 27115 new, 11787 returning
  Bandwidth   41.6 GB
  Answers     2xx 1098338 · 3xx 61420 · 4xx 40947 · 5xx 3613

  Countries
     734634  IT
     108389  DE
      84302  FR

  Most asked
     201877  /
      96410  /products
      41208  /products/red-shoes
```

```bash
$ sudo cipi analytics shop on                    # count from now, keep 24 months
$ sudo cipi analytics shop                       # the last 30 days   (--json)
$ sudo cipi analytics shop --range=7d --top=20
$ sudo cipi analytics shop --from=2026-11-01 --to=2026-11-30
$ sudo cipi analytics shop set retention=12 ip_days=7 anonymize=on
$ sudo cipi analytics shop off                   # stop counting (what was counted stays)
$ sudo cipi analytics                            # every app: on or off, since when, how big
```

On or off **for each app on its own**. An app you never turned it on for is never counted.

## What you see

| | |
| --- | --- |
| **Requests and bandwidth** | Over time, by hour or by day, with the period before for comparison |
| **Visitors** | All, **new** and **returning** |
| **Answers** | 2xx, 3xx, 4xx, 5xx — a rise in 5xx is a deploy that went wrong, a rise in 4xx is a broken link or a scanner |
| **Countries** | Where the visitors' addresses are |
| **Pages** | The most asked addresses, without their query strings |
| **Referrers** | Where visitors came from |
| **Browsers, systems, devices** | From the user agent; bots are counted apart |
| **Client addresses** | The busiest ones, for the days you choose to keep them |

Periods: `today`, `yesterday`, `24h`, `7d`, `30d`, `90d`, `12m`, `24m`, or any two dates with `--from` and `--to`.

## How it counts — and why it can't slow a site

**No request writes to a database.** Nginx writes its access log exactly as it always did. Once a minute a collector reads the *new* lines and adds them to counts, in one transaction, in a small file of the app's own.

1. **A visitor asks for a page** — Nginx answers
   Nothing else happens on the request: no script, no pixel, no database write.
2. **Nginx writes its access log** — as it always did
   One line per request: time, address, path, status, size, referrer, user agent.
3. **Once a minute, the collector** — reads the new lines
   It turns them into counts — per hour, per day, per page, per country — and writes them in one go.
4. **You ask for a period** — cipi analytics shop --range=30d
   The answer is read from the counts: instant, whatever the traffic was.

One writer, a few rows a minute **whatever the traffic** — a hundred requests a minute or a hundred thousand cost the collector the same kind of work, and visitors none. The counts live in `/var/lib/cipi-analytics/<app>.sqlite`: a file per app, **nothing shared with the databases your apps use**, nothing to install, tune or back up separately.

## Privacy: what is kept about people

This is analytics made of server logs, kept by you. The facts:

| | |
| --- | --- |
| **Cookies** | None. Nothing is stored in the visitor's browser |
| **Scripts** | None. Nothing is added to your pages |
| **Third parties** | None. Nothing leaves the server — not to Cipi, not to anyone |
| **A visitor** | A keyed hash of address and user agent. The key is the app's own and never leaves the server; the hash can't be turned back into an address |
| **"Returning"** | That hash seen again within `returning_days` (90 by default) |
| **Addresses** | Kept only in the daily "busiest addresses" lists, for `ip_days` (30 by default; **`0`: never**) — whole, or cut to their network with `anonymize` |
| **How long** | `retention` months, 24 at most; older counts are deleted by themselves |

```bash
$ sudo cipi analytics shop on --retention=12 --ip-days=0 --anonymize   # the strictest: no address is ever kept
$ sudo cipi analytics shop purge --before=2026-01-01   # delete what is older than a day
$ sudo cipi analytics shop off --purge                                  # stop and delete everything
```

The data is yours, on your disk, in a file you can copy or delete. What your privacy notice has to say about it depends on your law and your settings — the table above is what to tell whoever writes it.

Behind a CDN or a proxy, set up [the visitor's real address](https://cipi.sh/docs/real-ip) first: otherwise every visitor is the proxy, and so is every country.

## Countries

```bash
$ sudo cipi analytics geo               # the country list: when it was read, how many networks
$ sudo cipi analytics geo update        # read it again now
```

The country of an address comes from [DB-IP](https://db-ip.com)'s free country list (CC BY 4.0), downloaded to the server and read again every month. The lookup happens on the server: no address is sent anywhere to be located. On a server with no way out, `geo update --file=<csv>` loads a copy you bring.

## Analytics or traffic?

Cipi has two views of the same log.

| | [`cipi traffic`](https://cipi.sh/docs/traffic) | `cipi analytics` |
| --- | --- | --- |
| **To turn on** | Nothing | Per app |
| **Goes back** | As far as the log's rotation: days | Up to 24 months |
| **Good for** | "What is hitting this app right now?" — the slowest addresses, the 404s, the 5xx, the bots | "How did November go?" — visitors, new and returning, countries, trends |
| **Kept** | Nothing more than the log | Counts, in a file per app |

It isn't a marketing suite: no funnels, no events, no campaigns. For those, with the same no-cookie approach, there's [IndieStats](https://cipi.sh/guides/indiestats-privacy-analytics).

![The Analytics tab of an app in the panel over seven days: 9,292 visitors, 5,761 new and 3,531 returning, 39,076 pages seen by people, 160,208 requests of which 35,241 from bots, 5 GB sent, 29 failed, pages answered in 128 ms on average, each compared with the week before; charts of visitors day by day, new and returning, and of requests with bots, 4xx and 5xx](https://cipi.sh/img/gui/app-analytics-light.webp)

*An app's **Analytics** tab: visitors, pages and requests from nginx's own log, compared with the period before — from today to 24 months, or dates of your own.*

## From the API, the SDK and cipi-cli

| | |
| --- | --- |
| **[REST API](https://cipi.sh/docs/api)** | `GET /api/analytics`; `GET /api/apps/{name}/analytics?range=&from=&to=&top=`; `POST /api/apps/{name}/analytics` (on), `PUT` (settings), `DELETE` (off); `POST …/analytics/purge` `{before}`; `GET /api/analytics/geo`, `POST /api/analytics/geo/update`. Abilities `analytics-view`, `analytics-manage` |
| **[PHP SDK](https://cipi.sh/docs/php-sdk)** | `$cipi->analytics()->get('shop', range: '30d')`, `->enable('shop', retention: 12, ipDays: 0)`, `->set('shop', ['anonymize' => 'on'])`, `->purge('shop', '2026-01-01')` |
| **[cipi-cli](https://cipi.sh/docs/cli-client)** | `cipi-cli analytics show shop --range 30d`, `analytics on shop`, `analytics set shop retention=12 ip_days=0`, `analytics list` |
| **[MCP](https://cipi.sh/docs/mcp)** | An agent can list the apps and read an app's analytics for a period |

The JSON has everything the tables have — `totals`, `previous` (the period before), `timeline`, `statuses`, `countries`, `paths`, `referrers`, `browsers`, `systems`, `devices` — to put on a dashboard of your own.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
