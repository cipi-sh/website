# Cipi Academy | Find a slow page with cipi traffic

> Find a slow page in the Nginx access log with cipi traffic. Read the 5xx and 404 lists, time the next requests and find the heaviest file.

URL: https://cipi.sh/guides/cipi-academy-traffic-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

A customer says their order history keeps freezing. The blog on the same server feels fast. Three requests failed in the last hour. You have an access log for each, and a question you can answer before you change a thing. Which page was it?

**Video: [Cipi Academy | Find a slow page with cipi traffic](https://cipi.sh/video/cipi-academy-traffic.mp4)** (1:31, English captions: https://cipi.sh/video/cipi-academy-traffic.vtt, Italian captions: https://cipi.sh/video/cipi-academy-traffic.it.vtt)

Three requests failed. Find the app, the page and the time it took to answer. Then see how two downloads account for almost all the bytes.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-traffic-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-traffic-tour#t=14) Three errors in the last hour
- [0:26](https://cipi.sh/guides/cipi-academy-traffic-tour#t=26) The orders page and the old link
- [0:38](https://cipi.sh/guides/cipi-academy-traffic-tour#t=38) Turn timing on
- [0:50](https://cipi.sh/guides/cipi-academy-traffic-tour#t=50) Read the same report again
- [1:02](https://cipi.sh/guides/cipi-academy-traffic-tour#t=62) Thirteen hits, ten with times
- [1:14](https://cipi.sh/guides/cipi-academy-traffic-tour#t=74) Two downloads of the catalogue
- [1:26](https://cipi.sh/guides/cipi-academy-traffic-tour#t=86) What to check

This is course 04 of the [Cipi Academy](https://cipi.sh/academy#traffic). The terminal replays output from Cipi 6.1.0 with sample data in a local lab. Try the commands in a test environment.

## 1. Start here

- [0:00](https://cipi.sh/guides/cipi-academy-traffic-tour#t=0) **Before you start.** The access log records each request. Turn timing on before testing a slow page.

## 2. Which app, which page?

- [0:14](https://cipi.sh/guides/cipi-academy-traffic-tour#t=14) **Start with the server.** `sudo cipi traffic --range=1h` reads the [access logs](https://cipi.sh/docs/traffic) of every app. Here `shop` has 72 requests and three 5xx responses. The blog has 50 requests and none.
- [0:26](https://cipi.sh/guides/cipi-academy-traffic-tour#t=26) **Name the app.** `sudo cipi traffic shop --range=1h --top=2` puts all three under `/orders`. The four 404s belong to `/old`. Fixing that link would leave the three errors on the orders page.

## 3. Time the next requests

- [0:38](https://cipi.sh/guides/cipi-academy-traffic-tour#t=38) **Check first.** `sudo cipi traffic timing` says it is off. On our test server we run `sudo cipi traffic timing on`. Nginx adds the whole request time, `rt`, and the upstream response time, `urt`, to new lines for every app. [How timing works](https://cipi.sh/docs/traffic#timing)
- [0:50](https://cipi.sh/guides/cipi-academy-traffic-tour#t=50) **Ask again.** Open the page a few more times and repeat the report. The median here is 80 ms. The 95th percentile is 2,100 ms. Look at *Slowest on average* to put a path to the delay.

## 4. Time and bandwidth

- [1:02](https://cipi.sh/guides/cipi-academy-traffic-tour#t=62) **Count the timed requests.** There are 13 hits for `/orders`, ten with a time. The first three arrived before we turned timing on. The ten we can measure average 2.1 seconds. Page one and page two appear together because the query string is left out.
- [1:14](https://cipi.sh/guides/cipi-academy-traffic-tour#t=74) **Follow the bytes.** Two downloads of `/catalogue.pdf` account for 8,840,000 bytes. Compressing the catalogue would save bandwidth. To investigate the delay on `/orders`, take the same hour to the [slow query log](https://cipi.sh/guides/cipi-academy-slowlog-tour).
- [1:26](https://cipi.sh/guides/cipi-academy-traffic-tour#t=86) **Check the result.** Check how many requests were timed.

## Try it on your own app

Run these on a server with Cipi, replacing `shop` with your app. Both commands only read the log. The second uses `jq`.

```bash
$ sudo cipi traffic shop --range=1h --top=5
$ sudo cipi traffic shop --range=1h --json | jq '{requests, timed: .timing.timed, heaviest: .top_bytes[0]}'
```

Compare the two counts. If `timed` is null, check `sudo cipi traffic timing`. If you enabled timing just for this exercise, `sudo cipi traffic timing off` restores the usual format for all apps.

Next in the series · [Which query comes first?](https://cipi.sh/guides/cipi-academy-slowlog-tour).

## Reference docs

- [Traffic](https://cipi.sh/docs/traffic)
- [Metrics & uptime history](https://cipi.sh/docs/metrics)
- [Slow queries](https://cipi.sh/docs/slow-queries)

## Questions

### Can I time a request that has already finished?

Only if its log line already has the timing fields. Turning timing on affects new requests.

### Why is a PDF missing from the slow pages?

The list of slow paths leaves out static files. Look in `top_bytes` for the downloads.

### Does a slow page prove the database is slow?

No. Compare request and upstream times, then check the app and its queries over the same period.

### Can I follow along without sound?

Yes. Choose English or Italian captions and use the chapter links to replay a step.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
