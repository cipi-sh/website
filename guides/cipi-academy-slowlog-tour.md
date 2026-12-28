# Cipi Academy | Read the slow query log

> Read the MariaDB or MySQL slow query log with Cipi. Group queries by shape, compare their total time and check a possible missing index.

URL: https://cipi.sh/guides/cipi-academy-slowlog-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

The [orders page](https://cipi.sh/guides/cipi-academy-traffic-tour) took just over two seconds to answer. Open the slow query log for the same hour. The longest query is about refunds. The first one in the list is about orders.

**Video: [Cipi Academy | Read the slow query log](https://cipi.sh/video/cipi-academy-slowlog.mp4)** (1:31, English captions: https://cipi.sh/video/cipi-academy-slowlog.vtt, Italian captions: https://cipi.sh/video/cipi-academy-slowlog.it.vtt)

One query took nine seconds. Another took two, ten times. Read the digest for shop, find the rows it examined and decide what to test in staging.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-slowlog-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-slowlog-tour#t=14) Is the slow log on?
- [0:26](https://cipi.sh/guides/cipi-academy-slowlog-tour#t=26) One second for the server
- [0:38](https://cipi.sh/guides/cipi-academy-slowlog-tour#t=38) Eleven queries, two shapes
- [0:50](https://cipi.sh/guides/cipi-academy-slowlog-tour#t=50) Two seconds, ten times
- [1:02](https://cipi.sh/guides/cipi-academy-slowlog-tour#t=62) What the question marks mean
- [1:14](https://cipi.sh/guides/cipi-academy-slowlog-tour#t=74) Forty thousand rows for one order
- [1:26](https://cipi.sh/guides/cipi-academy-slowlog-tour#t=86) What to check

This is course 05 of the [Cipi Academy](https://cipi.sh/academy#slowlog). The terminal replays output from Cipi 6.1.0 with sample data in a local lab. Try the commands in a test environment.

## 1. Start here

- [0:00](https://cipi.sh/guides/cipi-academy-slowlog-tour#t=0) **Before you start.** For this lab use MariaDB or MySQL. The slow log setting applies to the whole server.

## 2. Start the log

- [0:14](https://cipi.sh/guides/cipi-academy-slowlog-tour#t=14) **Check the setting.** `sudo cipi db slowlog` tells you which engine you have and whether the log is on. Cipi reads the [slow log](https://cipi.sh/docs/slow-queries) of MariaDB and MySQL. PostgreSQL has its own log.
- [0:26](https://cipi.sh/guides/cipi-academy-slowlog-tour#t=26) **Choose a threshold.** On this test server the log was off. We run `sudo cipi db slowlog on --seconds=1`. That sets a limit for the server. New connections pick it up at once. A worker with an open connection can keep its old limit until it reconnects.

## 3. Read the digest

- [0:38](https://cipi.sh/guides/cipi-academy-slowlog-tour#t=38) **Narrow the report.** `sudo cipi db slowlog digest shop --range=1h --top=2` groups 11 statements into two shapes. The report covers the app’s database and the databases linked to it.
- [0:50](https://cipi.sh/guides/cipi-academy-slowlog-tour#t=50) **Add up the seconds.** One query on refunds took nine seconds. Ten on orders took two seconds each. The orders query costs 20 of the 29 seconds in the digest. Start there if you want to cut the total time.

## 4. Check the plan

- [1:02](https://cipi.sh/guides/cipi-academy-slowlog-tour#t=62) **Read the shape.** Each customer has a different number. The digest shows a `?` in its place and another for the limit. Keep the original file private. The database can write values into it.
- [1:14](https://cipi.sh/guides/cipi-academy-slowlog-tour#t=74) **Check the hint.** MariaDB examined 40,000 rows on average to send back one. The query filters on `customer_id` and sorts on `created_at`. An index on those two columns is worth a test. Read the plan before you add one.
- [1:26](https://cipi.sh/guides/cipi-academy-slowlog-tour#t=86) **Check the result.** Compare total time, then repeat the test.

## Try it on your own app

On a staging copy with the same schema and representative data, use your database client to try a customer who has orders.

```sql
EXPLAIN SELECT id FROM orders
WHERE customer_id = 17
ORDER BY created_at DESC LIMIT 1;
```

Check the chosen key and the estimated rows. Repeat after testing the index in staging. Send the same requests, let the old sample fall outside the hour and compare the [digest](https://cipi.sh/docs/slow-queries#digest) and page times.

```bash
$ sudo cipi db slowlog digest shop --range=1h
$ sudo cipi traffic shop --range=1h
```

If you turned logging on just for this test, `sudo cipi db slowlog off` stops it. The file stays on disk.

Next in the series · [Count visits to one app](https://cipi.sh/guides/cipi-academy-analytics-tour).

## Reference docs

- [Slow queries](https://cipi.sh/docs/slow-queries)
- [Traffic](https://cipi.sh/docs/traffic)
- [Databases](https://cipi.sh/docs/databases)

## Questions

### Why does the longest query come second?

The digest orders queries by the time all their runs cost together.

### Does a missing entry mean I fixed it?

Check that the query ran, the log was on and the threshold was the same. A query below the threshold is absent too.

### Can I trace one request from these two reports?

The reports group requests and queries separately. To tie one statement to one request, use a trace from your app.

### Can I follow along without sound?

Yes. Choose English or Italian captions and use the chapter links to replay a step.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
