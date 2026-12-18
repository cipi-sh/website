---
title: "One Laravel app on two servers behind a load balancer, with deploys nobody notices"
seo_title: "Load balance Laravel across two servers with Nginx | Cipi"
description: "A complete walkthrough: put a Laravel app on two Cipi servers behind a third that balances them. What has to be shared (the database, sessions, cache, uploads, the app key, the scheduler), how to copy the app to the second server, health checks, sticky sessions, the visitor's real address, a canary release, and a rolling deploy that takes one server out at a time."
seo_description: "Run Laravel on two servers behind an Nginx load balancer: shared database, sessions and uploads, health checks, and rolling deploys with no downtime."
lead: "Two servers behind one name survive what one server can't: a reboot, a bad deploy, a busy Saturday. The balancer is the easy part. What takes thought is making two copies of an app behave as one — here is the whole list, in order."
category: laravel
order: 27
published: 2026-12-18
updated: 2026-12-18
howto: yes
keywords: laravel load balancer, laravel multiple servers, nginx load balancing php, laravel sessions multiple servers, laravel horizontal scaling, rolling deploy laravel, sticky sessions nginx, laravel high availability vps
docs:
  - balancer
  - real-ip
  - sync
  - storage
  - health-checks
related:
  - real-visitor-ip-behind-cdn-load-balancer
  - self-hosted-s3-storage-laravel
  - laravel-zero-downtime-migrations
  - migrate-server-cipi-sync
faq:
  - Do I need a third server for the balancer? | It's the clean setup: the balancer does no PHP, so the smallest server is enough. You can also run the balancer on one of the two app servers, but then that machine is a single point of failure for both.
  - Is the balancer itself a single point of failure? | Yes: one balancer is one server. It's simple and rarely busy, so it fails far less often than an app server — but for a name that must survive the loss of any machine you need two balancers and a floating address from your provider, or DNS with health checks.
  - Can each server keep its own database? | No. Two databases are two different sites that happen to share a domain. One database, reached by both: a server of its own, or a managed database.
  - What about file sessions? | They break behind a balancer: a visitor logs in on one server and is unknown on the other. Use the database or Valkey/Redis shared by both — or sticky sessions, knowing that a visitor loses the session when their server goes away.
  - Where does the scheduler run? | Once. Either on one server only, or on both with `->onOneServer()` on each task, which needs a cache both servers share.
  - How do migrations work with two servers? | They run once, with the first server's deploy, while the second still runs the old code. Write them so the old code survives the new schema — add columns now, remove the old ones a release later.
---
A balancer spreads requests. It does not make two servers agree about anything. So the work is in this order: **make the app shareable first, copy it second, balance it last**.

```flow
shop.example.com | DNS points at the balancer
> One address, one certificate.
The balancer | Nginx, health checks, no PHP
> Picks a server that passed its last health check.
web1 and web2 | the same release of the same app
> Each a normal Cipi server.
One database, one cache, one storage | shared by both
> What makes two copies one site.
```

## 1. Make the app shareable {#shareable}

Do this on the single server you have now. Nothing here needs the second one yet.

| What | Why | In `.env` |
| --- | --- | --- |
| **Database** on a host both will reach | Two databases are two sites | `DB_HOST=10.0.0.20` |
| **Sessions** out of files | A login on web1 is unknown to web2 | `SESSION_DRIVER=database` (or `redis`) |
| **Cache** shared | Rate limits, locks and `onOneServer()` live there | `CACHE_STORE=redis`, `REDIS_HOST=10.0.0.20` |
| **Queues** shared | A job dispatched on web1 can run on web2 | `QUEUE_CONNECTION=redis` (or `database`) |
| **Uploads** in object storage | A file uploaded on web1 isn't on web2's disk | `FILESYSTEM_DISK=s3` — [Cipi Storage](/guides/self-hosted-s3-storage-laravel) or any S3 |
| **`APP_KEY`** identical | Cookies encrypted by one must be read by the other | Copied with the app, below |

The database server can be a small Cipi server used only for that, or a managed database. Open its port to the two app servers only:

```bash
# on the database server
$ sudo cipi firewall allow 3306 --from=10.0.0.11
$ sudo cipi firewall allow 3306 --from=10.0.0.12
```

Deploy and check the app still works with the shared database, sessions and storage **while it's still one server**. If something breaks, it breaks now, where it's easy to see.

## 2. Copy the app to the second server {#copy}

On web2, [install Cipi](/docs/installation). Then, from web1:

```bash
# on web1: its sync key
$ sudo cipi sync pubkey
# on web2: let that key push here
$ sudo cipi sync trust --key="ssh-ed25519 AAAA…"
# on web1: check, then copy and import
$ sudo cipi sync check --host=10.0.0.12
$ sudo cipi sync push shop --host=10.0.0.12 --import
```

[`cipi sync`](/docs/sync) copies the app — its code, `.env` (with the same `APP_KEY`), settings, workers and certificates — to another Cipi server. Then on web2 make sure the scheduler runs once:

```php
// routes/console.php — on both servers, each task says so
Schedule::command('reports:nightly')->daily()->onOneServer();
```

## 3. Create the balancer {#create}

On the third server (Cipi installed, no apps needed):

```bash
$ sudo cipi balancer create shop --domain=shop.example.com \
    --backends=10.0.0.11,10.0.0.12 --health=/up
$ sudo cipi balancer backend shop set 10.0.0.11 --label=web1
$ sudo cipi balancer backend shop set 10.0.0.12 --label=web2
```

Point `shop.example.com` at the balancer's address in your DNS, then:

```bash
$ sudo cipi balancer ssl shop        # a certificate for the balancer
$ sudo cipi balancer show shop       # each backend, and how its health check is going
```

`/up` is Laravel's own health route. A backend that fails it three times in a row gets no requests until it passes twice again; if a check would take out *every* backend, none is taken out.

By default the balancer talks plain HTTP to the backends — fine on a private network between your servers. Over the public internet, create it with `--scheme=https`.

## 4. Give the backends the visitor's address {#real-ip}

Each backend now sees the balancer's address on every request. On **web1 and web2**:

```bash
$ sudo cipi nginx real-ip proxy 10.0.0.5        # the balancer's address
```

And tell Laravel that the scheme comes from the balancer, so it builds `https://` links:

```php
// bootstrap/app.php
$middleware->trustProxies(at: ['10.0.0.5'], headers: Request::HEADER_X_FORWARDED_PROTO | Request::HEADER_X_FORWARDED_HOST);
```

Then close the backends to everyone else: their 80 and 443 only need to answer the balancer. A private network between the three servers does it; so does [a firewall rule](/docs/firewall) on each backend.

## 5. Pick how requests are spread {#method}

```bash
$ sudo cipi balancer method shop least-conn
```

| If | Use |
| --- | --- |
| Requests are all about the same | `round-robin` (the default) |
| Some are long — exports, uploads, reports | `least-conn` |
| You couldn't move sessions out of files yet | `sticky` — a cookie keeps a visitor on one backend |
| One server is bigger | `--weight=2` on it |

With sessions in the database or Valkey you don't need `sticky`, and any backend can go away without logging anyone out. That's the setup to aim for.

## 6. Deploy without a gap {#deploy}

A deploy on a backend is safe when no visitor is on it: take it out, deploy, put it back.

```bash
$ sudo cipi balancer drain shop web1        # no new request; the ones under way finish
# deploy on web1, check it
$ sudo cipi balancer undrain shop web1
```

From your laptop, [cipi-cli](/docs/cli-client) does the whole round. Add a profile for each of the three servers (`cipi-cli configure`), name the app servers' profiles like the backends' labels — `web1`, `web2` — and:

```bash
$ cipi-cli balancer deploy shop shop --dry-run     # who would deploy where
$ cipi-cli balancer deploy shop shop
```

For each backend: out of the balancer, deploy, wait for the health check, back in — then the next. If a deploy fails, the round stops: that backend goes back in on the release it had, and the site never stopped answering.

**Migrations** run with web1's deploy, while web2 still serves the old code. That works only if the old code can live with the new schema:

| Change | Do it in |
| --- | --- |
| Add a nullable column, a table, an index | One release |
| Rename or drop a column | Two: release 1 stops using it, release 2 drops it |
| Change a column's type | Add the new one, write to both, switch, drop the old |

More in [zero-downtime migrations](/guides/laravel-zero-downtime-migrations).

## 7. Try a release on a few visitors first {#canary}

```bash
$ cipi-cli balancer deploy shop shop --only=web2      # the new release on web2 only
$ sudo cipi balancer canary shop web2 10              # 10% of the visitors go there
$ sudo cipi balancer stats shop                       # statuses and times, per backend
$ sudo cipi balancer canary shop off
```

The same visitors land on the canary every time, so nobody flips between two versions mid-checkout. Watch `stats` and the logs; if 5xx rise on web2 only, you found the problem with a tenth of your visitors instead of all of them.

## Checklist {#checklist}

- One database, reachable only by the app servers
- Sessions, cache and queues in the database or a shared Valkey/Redis
- Uploads in object storage
- The same `APP_KEY` on every server
- Scheduler tasks with `->onOneServer()`
- `real-ip proxy` and `trustProxies` on every backend
- Backends closed to everyone but the balancer
- A health check that really exercises the app
- Migrations the previous release can live with
