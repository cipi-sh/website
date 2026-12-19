# Load balancer

> Balance one app across several servers with Nginx: health checks, sticky sessions, weights, canary releases, rolling deploys without downtime, and TCP balancing.

URL: https://cipi.sh/docs/balancer · Last updated: 2026-12-19 · Section: Domains & SSL

A balancer is **one name with several servers behind it**. Visitors reach `shop.example.com`; the balancer hands each request to one of the servers that run the shop, leaves out the ones that don't answer, and lets you take one out for a deploy without anyone noticing. It balances HTTP — and plain TCP, for a database's replicas or a broker.

A balancer:

```console
$ sudo cipi balancer create shop --domain=shop.example.com --backends=10.0.0.11,10.0.0.12 --health=/up
✓ Balancer 'shop' is up: http://shop.example.com → 10.0.0.11:80, 10.0.0.12:80
$ sudo cipi balancer ssl shop
✓ https://shop.example.com is served by the balancer 'shop'
$ sudo cipi balancer drain shop 10.0.0.11
✓ Backend 10.0.0.11 gets no new request — the ones under way end on their own. Back with: cipi balancer undrain shop 10.0.0.11
  deploy on 10.0.0.11, then:
$ sudo cipi balancer undrain shop 10.0.0.11
✓ Backend 10.0.0.11 takes traffic again
```

```bash
$ sudo cipi balancer create shop --domain=shop.example.com --backends=10.0.0.11,10.0.0.12 --health=/up
$ sudo cipi balancer ssl shop                       # its certificate
$ sudo cipi balancer show shop                      # the backends, and how each one is doing   (--json)
$ sudo cipi balancer backend shop add 10.0.0.13 --weight=2
$ sudo cipi balancer method shop least-conn
$ sudo cipi balancer drain shop 10.0.0.11           # out for a deploy
$ sudo cipi balancer undrain shop 10.0.0.11
$ sudo cipi balancer stats shop                     # who answered what
$ sudo cipi balancer                                # every balancer
```

## What a balancer is

A balancer is **not an app**: no Linux user, no code, no PHP. It is Nginx in front of other servers, with a vhost and a certificate of its own. The servers behind it — the **backends** — are Cipi servers with the same app on each, or anything else that answers HTTP or TCP.

1. **A visitor asks for shop.example.com** — DNS points to the balancer
   One address for everyone. TLS ends here, with the balancer's certificate.
2. **The balancer picks a backend** — by method, weight and health
   Round robin, least connections, by the visitor's address, sticky by cookie. A backend that failed its checks isn't picked.
3. **The backend answers** — a Cipi server with the app
   The same app as on every other backend, with the same database behind it.
4. **The answer goes back** — through the balancer
   If the backend fails mid-request, the next one is tried.

The balancer can live on a small server of its own (the usual choice: it does no PHP) or on a Cipi server that also runs apps.

## The same app on every backend

A balancer spreads requests; it doesn't make two servers agree. Before you put two backends behind one name, the app has to be **the same on both and share its state**:

| What | Where it has to live |
| --- | --- |
| **The code** | On every backend, at the same release — [deploy them together](https://cipi.sh/docs/balancer#deploy) |
| **The database** | **One**, reached by all the backends: a server of its own, a managed database. Two backends with a database each are two different sites |
| **Sessions and cache** | In the shared database or in a Valkey/Redis all backends reach — never in files. Or use [`sticky`](https://cipi.sh/docs/balancer#methods) and accept that a visitor loses the session when their backend goes away |
| **Uploads** | In object storage — [Cipi Storage](https://cipi.sh/docs/storage) on one server with its endpoint open to the others, or any S3 — not on one backend's disk |
| **Queues and the scheduler** | Workers on every backend are fine. The scheduler must run **once**: on one backend, or with Laravel's `onOneServer()` and a shared cache |
| **`.env`** | The same `APP_KEY` everywhere, or cookies made by one backend aren't read by the other |

To make the second server from the first, [`cipi sync`](https://cipi.sh/docs/sync) copies an app — code, `.env`, settings, certificates — to another Cipi server. Then point both at the shared database.

## Methods

```bash
$ sudo cipi balancer method shop sticky
```

| Method | Picks |
| --- | --- |
| `round-robin` (default) | Each backend in turn, by weight |
| `least-conn` | The one with the fewest requests under way: best when requests differ a lot in length |
| `ip-hash` | Always the same backend for the same visitor address |
| `uri-hash` | Always the same backend for the same URL: for backends with a cache each |
| `random` | Two at random, then the less busy of the two |
| `sticky` | A cookie keeps a visitor on one backend; if it goes away, the visitor moves to another |

A backend can carry more (`--weight=2`), be kept in reserve until the others are down (`--backup`), be capped (`--max-conns=200`), and have a name of its own (`--label=web1`) to use in place of its address in every command.

## Health checks

```bash
$ sudo cipi balancer health shop /up --interval=10 --fall=3 --rise=2 --expect=200-399
$ sudo cipi balancer check shop          # run them now
```

Every few seconds the balancer asks each backend for a path. After `--fall` failures the backend is taken out; after `--rise` good answers it is back. `/up` is Laravel's own health route; any path that says "the app works" will do — one that also touches the database tells you more.

**If the checks would take out every backend, none is taken out**: a check that is itself wrong (a path that moved, a firewall rule) must not empty the balancer. And without health checks Nginx still protects you from a dead server: a backend that fails requests is left alone for a while (`max_fails`, `fail_timeout`) and the next one is tried.

## Deploys without a gap

Taking a backend out for a deploy is `drain`: it gets no new request, the ones under way finish, and `undrain` puts it back.

```bash
$ sudo cipi balancer drain shop 10.0.0.11
# deploy on 10.0.0.11, check it
$ sudo cipi balancer undrain shop 10.0.0.11
```

From your own machine, [cipi-cli](https://cipi.sh/docs/cli-client) does the whole round — every backend, one at a time:

```bash
$ cipi-cli balancer deploy shoplb shop --dry-run     # who would deploy where
$ cipi-cli balancer deploy shoplb shop   # the balancer 'shoplb', the app 'shop' on each backend
$ cipi-cli balancer deploy shoplb shop --server 10.0.0.11=web1 --server 10.0.0.12=web2
$ cipi-cli balancer deploy shoplb shop --only=web1   # one backend first, as a canary
```

The balancer is on the server of the profile in use; each backend is a Cipi server with a cipi-cli profile of its own. Which is which is found by itself — a profile named like the backend's label, or whose address is the backend's — or said with `--server backend=profile`.

For each backend: take it out, wait for its requests to end, deploy, wait until the health check says it's back, put it in — then the next. **A deploy that fails stops the round**: that backend goes back in on the release it had (a failed Cipi deploy never switches), the ones before it run the new release, the ones after it the old, and the command says which are which.

A database migration runs with the first backend's deploy, while the others still run the old code: write migrations the old code can live with (add a column now, drop the old one in the next release).

## A canary

```bash
$ sudo cipi balancer canary shop 10.0.0.13 10      # 10% of the visitors to that backend
$ sudo cipi balancer canary shop off
```

A share of the visitors goes to one backend — **the same visitors every time**, so nobody flips between two versions from one click to the next. Deploy the new release there, watch `balancer stats` and the errors, then deploy everywhere. To see it yourself, send the header `X-Cipi-Canary: always` (or `never`).

## Paths to some of the backends

```bash
$ sudo cipi balancer route shop add '/wp-admin/*' 10.0.0.11
$ sudo cipi balancer route shop add '/api/*' 10.0.0.12,10.0.0.13
$ sudo cipi balancer route shop remove '/api/*'
```

A path can go to one backend or to a few: WordPress' admin to the server that holds the uploads, the API to the bigger machines.

## The visitor's address

A backend sees **the balancer's address**, not the visitor's. On every backend:

```bash
$ sudo cipi nginx real-ip proxy 10.0.0.5   # the balancer's address — `cipi balancer show` says which
```

and its logs, rate limits and bans are about real visitors again: [the visitor's real address](https://cipi.sh/docs/real-ip).

Close the backends to the world, too: their ports 80 and 443 only need to answer the balancer. A private network between the servers, or [a firewall rule](https://cipi.sh/docs/firewall) per backend.

## TCP

```bash
$ sudo cipi balancer create pg --tcp --port=5433 --backends=10.0.0.21:5432,10.0.0.22:5432 --allow=10.0.0.0/24 --health
$ sudo cipi balancer create mqtt --tcp --port=8883 --backends=10.0.0.31:8883,10.0.0.32:8883 --proxy-protocol
```

A TCP balancer forwards connections as they are: read replicas of a database, a message broker, anything that isn't HTTP. `--allow` says which addresses may connect (the port is closed to the rest), `--health` checks that each backend accepts connections, and `--proxy-protocol` hands the visitor's address to backends that [read it](https://cipi.sh/docs/real-ip#proxy-protocol).

It doesn't know what a query is: it can't send writes to a primary and reads to the replicas. Give the app two addresses — the primary, and the balancer of the replicas.

## Settings

```bash
$ sudo cipi balancer set shop timeout=120 body=64m websocket=on retries=2
$ sudo cipi balancer maintenance shop on       # a 503 page for everyone, no request to the backends
```

| Key | What it is |
| --- | --- |
| `timeout`, `connect_timeout` | How long a backend may take to answer, and to accept the connection |
| `body` | The largest upload let through |
| `buffering` | `off` to stream answers as they come (server-sent events, long downloads) |
| `websocket` | `on` to let WebSocket connections through |
| `retries` | How many other backends are tried when one fails |
| `keepalive` | Connections kept open to each backend |
| `verify` | For a balancer created with `--scheme=https` (TLS to the backends too): `on` also checks their certificate |
| `host` | The `Host` sent to the backends, when it isn't the balancer's domain |
| `expose` | `on` adds a header saying which backend answered — handy while setting up |
| `max_fails`, `fail_timeout` | When Nginx itself leaves a failing backend alone, and for how long |
| `sticky_cookie`, `sticky_ttl` | The name and the life of the sticky cookie |

## All of it at once

```bash
$ sudo cipi balancer show shop --json > shop.json
$ sudo cipi balancer apply shop '{"method":"least-conn","health":{"path":"/up","interval":5},"backends":[{"address":"10.0.0.11","weight":2,"label":"web1"},{"address":"10.0.0.12","label":"web2"}]}'
```

`apply` takes any part of a balancer as JSON and leaves the rest as it is; `nginx -t` runs before the reload, and a configuration Nginx refuses changes nothing.

![Server Balancers in the panel: two balancers, one HTTP and one TCP, five of six backends serving, one down; shoplb for https://www.shop-example.com with least-conn, checked, three of four backends serving, degraded; dblb on TCP port 3307 with least-conn, two of two serving](https://cipi.sh/img/gui/server-balancers-light.webp)

***Server → Balancers**: each balancer, its method, how many backends serve and which fail their check.*

## From the API, the SDK and cipi-cli

| | |
| --- | --- |
| **[REST API](https://cipi.sh/docs/api)** | `GET|POST /api/balancers`; `GET|PUT|DELETE /api/balancers/{balancer}`; `POST …/backends/{backend}/drain` and `/undrain`; `PUT …/maintenance`, `PUT …/domain`, `POST …/ssl`, `GET …/stats`, `POST …/check`. Abilities `balancer-view`, `balancer-manage` |
| **[PHP SDK](https://cipi.sh/docs/php-sdk)** | `$cipi->balancers()->create('shop', ['10.0.0.11', '10.0.0.12'], domain: 'shop.example.com', health: '/up')`, `->drain('shop', '10.0.0.11')`, `->apply('shop', ['method' => 'sticky'])`, `->stats('shop')` |
| **[cipi-cli](https://cipi.sh/docs/cli-client)** | `cipi-cli balancer list`, `balancer show shop`, `balancer drain shop 10.0.0.11`, `balancer apply shop shop.json`, `balancer deploy shoplb shop` |
| **[MCP](https://cipi.sh/docs/mcp)** | An agent can list and read balancers and their stats, drain and undrain a backend, and apply a change |

## What it is not

- **Not two balancers.** One balancer is one server: if it stops, the name stops. For a name that survives the loss of a machine you need a second balancer and something above them — a floating address from your provider, or DNS with health checks.
- **Not a replicated database.** It spreads requests. Making several servers hold the same data is the database's work, or a managed database's.
- **Not autoscaling.** Backends are added and removed by you, or by your scripts through the API.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
