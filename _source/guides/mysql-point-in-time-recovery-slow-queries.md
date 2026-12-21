---
title: "Undo a bad migration and find the slow queries: two switches for a MySQL or MariaDB database"
seo_title: "MySQL point-in-time recovery and slow query digest for Laravel | Cipi"
description: "Two things every production database should have and most don't: the ability to go back to the minute before a mistake — a migration that dropped the wrong column, a DELETE without a WHERE — and a readable answer to 'why is this page slow'. How to turn on point-in-time recovery, recover a database into a new one beside the live one and take back only the rows you need, and how to turn on the slow query log and read a digest that points at the missing index."
seo_description: "Recover a MySQL or MariaDB database to the minute before a mistake, and find slow queries with a digest that points at the missing index."
lead: "A nightly backup means you can lose a day. A wrong UPDATE at four in the afternoon and the choice is between a day of orders and the mistake. There is a third option, and it's one command to turn on."
category: laravel
order: 29
published: 2026-12-18
updated: 2026-12-18
howto: yes
keywords: mysql point in time recovery, mariadb binlog recovery, undo delete without where mysql, recover dropped table mysql, laravel bad migration rollback data, mysql slow query log digest, find slow queries laravel, missing index mysql rows examined
docs:
  - point-in-time-recovery
  - slow-queries
  - databases
  - backups
  - safe-deploy
related:
  - laravel-zero-downtime-migrations
  - backup-vps-s3
  - laravel-mysql-instead-of-mariadb
faq:
  - Doesn't a nightly backup cover this? | It brings you back to last night. Everything since — orders, signups, payments — is gone with the mistake. Point-in-time recovery brings back the minute before the mistake, and it recovers into a new database, so what happened after the mistake is still in the live one.
  - Why into a new database and not in place? | Because you may be wrong about the minute, and because the live database has data from after the mistake that you want to keep. Beside it, you can look, compare, and copy back exactly what was lost.
  - How much disk does it take? | The binary log — about what you write in the kept days plus two — and one dump per database per night. `sudo cipi db pitr` shows both. Start with a few days on a small server.
  - Does it slow the database down? | Every write is also written to the binary log: a small cost on write-heavy work, none on reads. MySQL writes it by default already.
  - Is the slow query log safe to leave on? | With a threshold of a second, yes: it only grows when something is slow. Its digest shows the shape of each query, never the values — a slow log holds whatever your app sent.
  - What about PostgreSQL? | PostgreSQL has its own mechanisms (WAL archiving, log_min_duration_statement). Cipi doesn't manage them.
---
Two different problems, the same database, each one switch.

## Part 1 — Back to the minute before {#pitr}

### Turn it on, today {#pitr-on}

```bash
$ sudo cipi db pitr on --days=7
```

MariaDB restarts once, for a few seconds (it asks first; MySQL doesn't need to). From now on the server keeps every change in its binary log and takes a base of each database every night. You can go back to any minute of the last seven days.

Like a backup, it only helps if it was on **before** the mistake. Do it now.

### The day it happens {#pitr-day}

16:42. A migration ran in production with a column dropped that the app still writes to. Or someone ran `DELETE FROM customers` in the wrong terminal.

**First: find the minute.** The deploy log, the audit trail, the shell history:

```bash
$ sudo cipi deploy shop --history       # when did the deploy run?
$ sudo cipi audit --days=1 --app=shop   # who changed what through cipi, and when
```

**Then recover to just before it:**

```bash
$ sudo cipi db pitr recover shop --to='2026-12-18 16:41:00'
  ✓ 'shop_at_20261218_164100' is 'shop' as it was at 2026-12-18 16:41:00 (42 tables, 18s)
  Database: shop_at_20261218_164100  User: shop_at_20261218_164100  Password: …
  'shop' is as it was: nothing of it changed.
```

Not sure of the minute? Recover twice, to two moments, and compare. It costs seconds and touches nothing.

### Take back what was lost {#pitr-back}

The live database still has everything that happened since 16:42. The recovered one has what was there at 16:41. Now it's ordinary SQL:

**Rows that were deleted:**

```sql
INSERT INTO shop.customers
SELECT * FROM shop_at_20261218_164100.customers
WHERE id NOT IN (SELECT id FROM shop.customers);
```

**A column that was overwritten:**

```sql
UPDATE shop.products p
JOIN shop_at_20261218_164100.products old ON old.id = p.id
SET p.price = old.price
WHERE p.updated_at >= '2026-12-18 16:42:00';
```

**A table that was dropped:** dump it from the copy, load it into the live database.

```bash
$ mysqldump shop_at_20261218_164100 invoices | mysql shop
```

**Everything, as it was:** point the app's `.env` at the recovered database (`DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`) — and accept losing what came after 16:41.

When you're done: `sudo cipi db delete shop_at_20261218_164100`.

### Before a risky migration {#pitr-base}

```bash
$ sudo cipi db pitr base shop && php artisan migrate --force
```

A fresh base right before the migration makes a recovery faster and gives you a named point. As a [deploy hook](/docs/deploy-script), it happens before every release without anyone remembering.

It still isn't a backup: it lives on the same server as the database. [Backups off the server](/guides/backup-vps-s3) for the disaster, this for the mistake.

## Part 2 — Why is this page slow? {#slow}

### Turn the log on {#slow-on}

```bash
$ sudo cipi db slowlog on --seconds=1
```

No restart. Every query that takes more than a second is now written down. Let it run through a normal day.

### Read the digest {#slow-digest}

```bash
$ sudo cipi db slowlog digest shop --range=24h

Slow queries of shop — 24h
  1284 slow queries, 2472s in all, 3 different one(s)

      2282s   1108×  avg 2.06s, worst 9.8s, ~412000 rows read  [shop]
      select * from orders where customer_email = ? order by created_at desc limit ?
      reads 20600 rows for each one it returns: an index is probably missing
       171s    164×  avg 1.04s, worst 3.2s, ~88000 rows read  [shop]
      select * from products where category_id in (?)
```

A raw slow log would be 1,284 entries. The digest folds queries that differ only in their values into one, and sorts by **total time** — which is what your visitors feel.

Read the first one: 1,108 times, two seconds each, 412,000 rows read to return 20. It's the "my orders" page. There's no index on `customer_email`.

### Fix it {#slow-fix}

```php
Schema::table('orders', function (Blueprint $table) {
    $table->index(['customer_email', 'created_at']);
});
```

Deploy, wait an hour:

```bash
$ sudo cipi db slowlog digest shop --range=1h
```

The query is gone from the list. Thirty-eight minutes a day of your visitors' waiting, for one line of migration.

### The usual suspects {#slow-suspects}

| The digest shows | It usually is | Fix |
| --- | --- | --- |
| Many rows read for few returned | A `WHERE` or `ORDER BY` without an index | An index on those columns |
| The same small query, thousands of times | A relation loaded in a loop (N+1) | `->with('relation')` |
| `like ?` reading the whole table | `LIKE '%term%'` can't use an index | Full-text search, or [Meilisearch](/guides/laravel-scout-meilisearch) |
| `select *` slow on a wide table | Large text or JSON columns fetched and thrown away | `->select([...])` |
| A heavy `group by` at every page view | A report computed on demand | Compute it on a schedule, cache the result |
| An `update` that waits | A lock held by a long transaction | Shorter transactions; move the slow part out |

### Find the ones that will be slow {#slow-noindex}

```bash
$ sudo cipi db slowlog on --seconds=1 --no-index
```

`--no-index` also logs queries that read a table **without using any index**, however fast they are today. Fast on a thousand rows, a disaster on a million: these are next year's incidents. Turn it on for a day on staging or after a big feature, read the digest, turn it back to the plain threshold.

## Both, together {#together}

```flow
cipi db pitr on | every change kept for a week
> A mistake in the data is a query away from fixed.
cipi db slowlog on | queries over a second written down
> A slow page is a digest away from explained.
A weekly look | cipi db slowlog digest --range=7d
> Fix the first line. Next week the second one is first.
Before a risky migration | cipi db pitr base
> A named point to come back to.
```
