# Slow queries

> Turn on the slow query log without a restart and read a digest of the queries that cost the most time, by database and app, with missing-index hints.

URL: https://cipi.sh/docs/slow-queries · Last updated: 2026-12-18 · Section: Server & runtime

When a page is slow, it is usually one query. The slow query log writes down every query that takes too long; Cipi turns it on without a restart and **reads it for you**: which queries cost the time, how often, in which database — and so in which app.

Slow queries:

```console
$ sudo cipi db slowlog on --seconds=1
✓ The slow query log is on: a query that takes more than 1s is written down — cipi db slowlog digest
$ sudo cipi db slowlog digest shop --range=24h
Slow queries of shop — 24h
  1284 slow queries, 2472s in all, 3 different one(s)

      2282s   1108×  avg 2.06s, worst 9.8s, ~412000 rows read  [shop]
      select * from orders where customer_email = ? order by created_at desc limit ?
      reads 20600 rows for each one it returns: an index is probably missing
```

```bash
$ sudo cipi db slowlog on                      # write down queries slower than 1 second
$ sudo cipi db slowlog on --seconds=0.5 --no-index
$ sudo cipi db slowlog digest                  # which queries cost the time, by database
$ sudo cipi db slowlog digest shop --range=24h --top=20
$ sudo cipi db slowlog   # on or off, the threshold, the size of the log   (--json)
$ sudo cipi db slowlog clear
$ sudo cipi db slowlog off
```

For MariaDB and MySQL. One log for the server — that is how the database keeps it — turned on **without a restart** and kept on across restarts.

## What gets written down

| Option | Means |
| --- | --- |
| `--seconds=1` | A query that takes longer than this is logged. `0.5` or `0.2` for a site that should be fast; `1` to start |
| `--no-index` | Also the queries that read a table **without using an index**, however quick they were today. These are the ones that are fine with a thousand rows and take the site down with a million |

Start with `--seconds=1`, read the digest, fix the worst, then lower the threshold.

## The digest

A raw slow log is thousands of lines that differ only by a number. The digest folds them: **queries that differ only by their values are one**.

```bash
$ sudo cipi db slowlog digest shop --range=24h

Slow queries of shop — 24h
  1284 slow queries, 2472s in all, 3 different one(s)

      2282s   1108×  avg 2.06s, worst 9.8s, ~412000 rows read  [shop]
      select * from orders where customer_email = ? order by created_at desc limit ?
      reads 20600 rows for each one it returns: an index is probably missing
       171s    164×  avg 1.04s, worst 3.2s, ~88000 rows read  [shop]
      select * from products where category_id in (?)
        19s     12×  avg 1.58s, worst 2.4s, ~51000 rows read  [shop]
      update sessions set last_activity = ? where user_id = ?

  The shape of each query, without its values.
```

How to read it:

| Column | Tells you |
| --- | --- |
| **Time in all, and how many times** | What to fix first — the list is in that order. A query that takes 2 seconds a thousand times a day costs more than one that takes 30 seconds once |
| **Rows read** | How many rows the database went through, on average, each time. When that is thousands of times what the query returns, the digest says so: *an index is probably missing* — on the column in the `WHERE` |
| **The shape** | Values are replaced by `?` — the digest shows the query's shape, **never its values**. A slow log holds whatever the app sent: emails, tokens, addresses |

`digest shop` is the app's database; `--db=` names any database; `--range=1h|6h|24h|7d|30d|all` the period; `--top` how many.

## From a slow query to a fix

The first query above, in Laravel:

```php
// What the app does
Order::where('customer_email', $email)->latest()->limit(20)->get();
```

```php
// The fix: an index on what the WHERE and the ORDER BY use
Schema::table('orders', function (Blueprint $table) {
    $table->index(['customer_email', 'created_at']);
});
```

To see how the database runs a query, `EXPLAIN` it — from `sudo cipi app tinker shop` or the database's own client. Then deploy, wait, and ask again: `sudo cipi db slowlog digest shop --range=1h`. A query that is no longer in the digest is fixed.

Other usual suspects: a relation loaded in a loop (the same `SELECT … WHERE id = ?` thousands of times — eager-load it), `SELECT *` on a table with large text columns, a `LIKE '%…%'` that can't use an index, a report that should run on a schedule rather than at every page view.

## Leave it on?

With a threshold of a second, yes: the log only grows when something is slow, and that's when you want it. With `--no-index` or a very low threshold it grows quickly on a busy server — turn those on to investigate, then go back. `sudo cipi db slowlog` shows the size; `clear` empties it; it is rotated every week and four weeks are kept.

PostgreSQL keeps slow statements in its own log (`log_min_duration_statement`); Cipi doesn't read it.

## From the API, the SDK and cipi-cli

| | |
| --- | --- |
| **[REST API](https://cipi.sh/docs/api)** | `GET /api/dbs/slowlog`; `PUT /api/dbs/slowlog` `{seconds, no_index}`; `DELETE /api/dbs/slowlog`; `GET /api/dbs/slowlog/digest?app=&db=&range=&top=`; `POST /api/dbs/slowlog/clear`. Abilities `dbs-view`, `dbs-manage` |
| **[PHP SDK](https://cipi.sh/docs/php-sdk)** | `$cipi->slowQueries()->enable('0.5', noIndex: true)`, `->digest(app: 'shop', range: '24h')`, `->disable()` |
| **[cipi-cli](https://cipi.sh/docs/cli-client)** | `cipi-cli db slowlog on --seconds 0.5`, `db slowlog digest --app shop --range 24h`, `db slowlog off` |
| **[MCP](https://cipi.sh/docs/mcp)** | An agent can read the digest — the shapes of the queries, not their values — and suggest the index |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
