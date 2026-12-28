---
title: "Cipi Academy | Queues and events"
seo_title: "Cipi Academy | Queues and events in five exercises"
description: Trace a missing invoice through Laravel workers, check the scheduler, watch Reverb, look up a product in Meilisearch and identify the right Valkey instance.
seo_description: Trace a missing invoice through Laravel workers, check the scheduler, watch Reverb, look up a product in Meilisearch and identify the right Valkey instance.
lead: The shop has accepted an order. The invoice, the live counter and the search index can each update at a different time. Find out which part of the app has fallen behind.
category: academy
order: 24
published: 2026-12-27
updated: 2026-12-27
keywords: Cipi Academy, Queues & Horizon, Scheduler & cron, Reverb WebSockets, Search (Meilisearch), Valkey
related:
  - cipi-academy-lambda-tour
  - cipi-academy-cache-tour
  - cipi-academy-php-practice
docs:
  - workers
  - scheduler
  - reverb
  - search
  - valkey
---
Exercises 24–28 of the [Cipi Academy](/academy#practice). Use a Laravel staging app with a test inbox. Pick an exercise that matches the services you already have running. Replace the example names with your own.

## 24. Who picks up the invoice? {#note-24}

The order exists. The invoice email is still waiting. Before you add a worker, find the queue the job was sent to.

```bash
$ sudo cipi worker list shop
```

In a test shop, look up the queue name in the job definition. Compare it with the names served by the workers. A process on the default queue can be healthy while the invoices queue has nobody listening.

**Check your result.** Send one test job with a unique reference through the normal checkout. Confirm it runs once and the mail reaches your test inbox.

If Horizon owns the queues, inspect its supervisors too. Two consumers may be competing for the same work. [Read the docs on Queues & Horizon](/docs/workers)

## 25. The report that missed midnight {#note-25}

The shop sends a report at midnight. The report never arrived, but a manual run worked. Check both clocks involved.

```bash
$ sudo cipi schedule status shop
$ sudo cipi app artisan shop schedule:list
```

The first command checks the server entry that starts Laravel every minute. The second asks Laravel which tasks it knows about. Look for the report and its next due time. Compare that with the timezone in the application.

**Check your result.** Set a harmless staging task to write a timestamp. Check a single entry appears when due, under the app user.

A scheduled job may only enqueue work. Verify the queue separately if the timestamp appears and no report follows. [Read the docs on Scheduler & cron](/docs/scheduler)

## 26. A live order counter stands still {#note-26}

New orders appear after a refresh, but the live counter does not move. The page request and the socket take different paths.

```bash
$ sudo cipi app reverb status shop
```

Use two browser windows on staging. Confirm Reverb is running and check the socket connection on the public app domain. The certificate and web address belong to the app. Keep the internal listening port private.

**Check your result.** Place a test order in the first window. Find the event and the new counter value in the second without refreshing.

A connected socket alone says little about a subscription. Check that the event is broadcast to the channel the listener joined. [Read the docs on Reverb WebSockets](/docs/reverb)

## 27. The product missing from search {#note-27}

A new product is visible at its own URL. Searching for the title returns nothing. First find out whether the search service can answer.

```bash
$ sudo cipi search status --check
```

On a test shop configured for Meilisearch and Scout, compare one existing product with one new product. Check the index name used by this app and whether queued indexing work has finished.

**Check your result.** Look up both products by a distinctive word. If the older one appears and the new one does not, trace the indexing job for that record.

Keep the master key and app keys private. A healthy service can still hold an out-of-date index. [Read the docs on Search (Meilisearch)](/docs/search)

## 28. Which app owns the cache? {#note-28}

The shop and the blog run on one machine. A stale price appears only in the shop. Establish which cache each app actually uses.

```bash
$ sudo cipi valkey list
```

Match the app names to their instances. In the shop configuration, confirm the active cache store. A Redis-compatible client can use Valkey even when the variable names still say REDIS.

**Check your result.** Write a disposable cache value through the shop on staging. Read it through the same app, then check the blog cannot see the value through its own cache.

Sessions and queues can also use Valkey. Avoid flushing an instance to remove one stale price. [Read the docs on Valkey](/docs/valkey)
