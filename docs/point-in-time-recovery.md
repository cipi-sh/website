# Point-in-time recovery

> Recover a MariaDB or MySQL database to the minute before a bad migration or a DELETE without WHERE: nightly bases and the binary log, always into a new database.

URL: https://cipi.sh/docs/point-in-time-recovery · Last updated: 2026-12-19 · Section: Server & runtime

A backup brings a database back to the night it was made. Point-in-time recovery brings it back to **a minute**: the one before the migration that went wrong, the `DELETE` without its `WHERE`, the `DROP TABLE` at 11:42. For MariaDB and MySQL, on the server, with one switch.

Point-in-time recovery:

```console
$ sudo cipi db pitr on --days=7 --yes
→ Restarting MariaDB to start its binary log...
→ Taking the first base of every database...
✓ Point-in-time recovery is on: 7 days
$ sudo cipi db pitr recover shop --to='2026-12-18 11:41:00'
→ Recovering 'shop' as it was at 2026-12-18 11:41:00 into 'shop_at_20261218_114100' (base of 2026-12-18 02:10:04)...
→ Replaying the binary log (3 file(s))...
✓ 'shop_at_20261218_114100' is 'shop' as it was at 2026-12-18 11:41:00 (42 tables, 18s)
  'shop' is as it was: nothing of it changed. Take from 'shop_at_20261218_114100' what you need.
```

```bash
$ sudo cipi db pitr on --days=7                          # keep a week of history
$ sudo cipi db pitr   # on or off, the room it takes, how far back   (--json)
$ sudo cipi db pitr points shop                          # from when 'shop' can be brought back
$ sudo cipi db pitr recover shop --ago=15m               # as it was 15 minutes ago, into a new database
$ sudo cipi db pitr recover shop --to='2026-12-18 11:41:00' --as=shop_before_drop
$ sudo cipi db pitr base shop                            # take a base now (before a risky migration)
$ sudo cipi db pitr off
```

## How it works

Two things together:

- **The binary log.** The database server writes every change to it, in order, as it happens.
- **A base every night.** A dump of each database that knows *where in that log* it was taken.

To recover, Cipi loads the newest base before the moment you asked for and **replays the log on it up to that moment** — and stops there.

1. **Every night** — a base of each database
   A dump, with the position in the binary log at which it was taken.
2. **Every write** — lands in the binary log
   INSERT, UPDATE, DELETE, ALTER, DROP: each one, in order, with its time.
3. **Something goes wrong at 11:42** — a DROP, a bad migration
   Nothing to do yet. The log has everything up to that statement — and the statement itself.
4. **cipi db pitr recover shop --to='… 11:41:00'** — base + log up to 11:41
   Last night's base is loaded into a new database and the log is replayed on it, stopping a minute before the mistake.

## Always into a new database

`recover` **never touches the database in use**. The copy is made beside it — `shop_at_20261218_114100`, the database and the moment, unless you name it with `--as=` — with a user and a password of its own, shown once.

```bash
$ sudo cipi db pitr recover shop --to='2026-12-18 11:41:00'
  ✓ 'shop_at_20261218_114100' is 'shop' as it was at 2026-12-18 11:41:00 (42 tables, 18s)
  Database: shop_at_20261218_114100  User: shop_at_20261218_114100  Password: ••••••••  App: shop
  'shop' is as it was: nothing of it changed.
```

Then it's your call, and each choice is safe:

| You want | Do |
| --- | --- |
| **A few rows back** | Copy them from the recovered database into the live one: `INSERT INTO shop.orders SELECT * FROM shop_at_20261218_114100.orders WHERE …` |
| **A whole table back** | Dump it from the copy, load it in the live database |
| **Everything as it was** | Point the app's `.env` at the recovered database, or rename — after checking it |
| **Just to look** | Open it, compare, then `sudo cipi db delete shop_at_20261218_114100` |

A database that was **dropped** is recovered the same way: the base and the log are still there.

Why not in place? Because the moment you're recovering *from* is one you got wrong once already. Recovering beside it lets you check before anything is overwritten, and keeps what happened *after* the mistake — the orders that came in between 11:42 and now — where you can still reach it.

## Turning it on

```bash
$ sudo cipi db pitr on --days=7
```

`on` turns the binary log on, takes a first base of every database and schedules the nightly ones. **MariaDB restarts once** — a few seconds, and the command asks first. MySQL writes its binary log already: nothing restarts.

`--days` is how far back you can go: 7 by default. Bases are kept that long, the log two days longer.

## What it costs

| | |
| --- | --- |
| **Disk** | The binary log — about as large as what you write in `--days + 2` days — and one base per database per night. `sudo cipi db pitr` shows both |
| **Writes** | Every write is also written to the log: a small cost on a write-heavy database, none on reads |
| **A restart** | Once, for MariaDB, when you turn it on |

On a server with little disk and a database that changes a lot, start with `--days=2` and look at what it takes.

## Before a risky change

```bash
$ sudo cipi db pitr base shop        # a base now
$ php artisan migrate                # the risky part
```

A fresh base makes a recovery quicker — less log to replay — and gives you a known point: "as it was right before the migration". The same command in [a deploy script](https://cipi.sh/docs/deploy-script) does it before every release.

## When a statement is refused

The replay runs as a database user made for it, who can write **the new database and nothing else**. Almost every statement in the log just says `orders`. But one that names a database outright — `ALTER TABLE shop.orders …`, written that way by some tools — would be run on the live `shop`. That user isn't allowed to, so the recovery **stops there** and says which statement.

```bash
$ sudo cipi db pitr recover shop --ago=1h --skip-refused
```

`--skip-refused` goes past such statements and lists them at the end, so you can run by hand, on the copy, the ones that matter. Scheduled events are disabled in the copy: they would otherwise run in both databases.

One more limit: a change made by a session that had **no database selected** — rare, mostly hand-typed DDL like `CREATE TABLE shop.x (…)` from a bare client — is not in what the replay reads for `shop`. Take a base after that kind of work.

## It is not a backup

Point-in-time recovery lives **on the same server** as the database. It answers "I broke the data"; it does not answer "I lost the server". Keep [backups](https://cipi.sh/docs/backups) off the server too — the two work together: the backup for the disaster, this for the mistake.

PostgreSQL has its own mechanism for this (WAL archiving); Cipi doesn't manage it.

![Point-in-time recovery and the slow query log in the panel: recovery on for seven days since last month, binary log in ROW format, 41 files and 1.8 GB, bases 1.2 GB; Take a base now and Turn off; the databases shop, blog and analytics each recoverable from 13 December with seven bases; the slow query log over one second, 3.4 MB logged, with the slowest of the last 24 hours](https://cipi.sh/img/gui/server-pitr-light.webp)

***Server → Databases**: point-in-time recovery — how far back each database goes, *Recover…* into a new one — and the slow query log beside it.*

## From the API, the SDK and cipi-cli

| | |
| --- | --- |
| **[REST API](https://cipi.sh/docs/api)** | `GET /api/dbs/pitr`; `POST /api/dbs/pitr` `{days}`; `DELETE /api/dbs/pitr`; `POST /api/dbs/pitr/base` `{database}`; `GET /api/dbs/{name}/pitr` (the points); `POST /api/dbs/{name}/pitr/recover` `{to | ago, as, skip_refused}`. Abilities `dbs-view`, `dbs-manage` |
| **[PHP SDK](https://cipi.sh/docs/php-sdk)** | `$cipi->pitr()->enable(7)`, `->points('shop')`, `->recover('shop', ago: '15m')`, `->base('shop')` |
| **[cipi-cli](https://cipi.sh/docs/cli-client)** | `cipi-cli db pitr status`, `db pitr points shop`, `db pitr recover shop --ago 15m`, `db pitr recover shop --to '2026-12-18 11:41:00'`, `db pitr base shop` |
| **[MCP](https://cipi.sh/docs/mcp)** | An agent can read the status and recover a database into a new one |

Turning it off **and deleting the history** (`sudo cipi db pitr off --purge`) is the server's shell only.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
