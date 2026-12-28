---
title: "Cipi Academy | Find a slow page with cipi traffic"
seo_title: "Cipi Academy | Find a slow page with cipi traffic (video)"
description: Find a slow page in the Nginx access log with cipi traffic. Read the 5xx and 404 lists, time the next requests and find the heaviest file.
seo_description: Find a slow page in the Nginx access log with cipi traffic. Read the 5xx and 404 lists, time the next requests and find the heaviest file.
lead: Three requests failed. Find the app, the page and the time it took to answer. Then see how two downloads account for almost all the bytes.
category: academy
order: 4
published: 2026-12-27
updated: 2026-12-27
video: traffic
keywords: cipi traffic, Nginx request time, slow Laravel page, HTTP 5xx, bandwidth, Cipi Academy
related:
  - cipi-academy-slowlog-tour
  - cipi-metrics-server-app-uptime
  - server-monitoring-alerts
docs:
  - traffic
  - metrics
  - slow-queries
faq:
  - Can I time a request that has already finished? | Only if its log line already has the timing fields. Turning timing on affects new requests.
  - Why is a PDF missing from the slow pages? | The list of slow paths leaves out static files. Look in `top_bytes` for the downloads.
  - Does a slow page prove the database is slow? | No. Compare request and upstream times, then check the app and its queries over the same period.
  - Can I follow along without sound? | Yes. Choose English or Italian captions and use the chapter links to replay a step.
---
A customer says their order history keeps freezing. The blog on the same server feels fast. Three requests failed in the last hour. You have an access log for each, and a question you can answer before you change a thing. Which page was it?

<cipi-academy video="traffic"></cipi-academy>

This is course 04 of the [Cipi Academy](/academy#traffic). The terminal replays output from Cipi 6.1.0 with sample data in a local lab. Try the commands in a test environment.

## 1. Start here

- [0:00](#t=0) **Before you start.** The access log records each request. Turn timing on before testing a slow page.

## 2. Which app, which page?

- [0:14](#t=14) **Start with the server.** `sudo cipi traffic --range=1h` reads the [access logs](/docs/traffic) of every app. Here `shop` has 72 requests and three 5xx responses. The blog has 50 requests and none.
- [0:26](#t=26) **Name the app.** `sudo cipi traffic shop --range=1h --top=2` puts all three under `/orders`. The four 404s belong to `/old`. Fixing that link would leave the three errors on the orders page.

## 3. Time the next requests

- [0:38](#t=38) **Check first.** `sudo cipi traffic timing` says it is off. On our test server we run `sudo cipi traffic timing on`. Nginx adds the whole request time, `rt`, and the upstream response time, `urt`, to new lines for every app. [How timing works](/docs/traffic#timing)
- [0:50](#t=50) **Ask again.** Open the page a few more times and repeat the report. The median here is 80 ms. The 95th percentile is 2,100 ms. Look at *Slowest on average* to put a path to the delay.

## 4. Time and bandwidth

- [1:02](#t=62) **Count the timed requests.** There are 13 hits for `/orders`, ten with a time. The first three arrived before we turned timing on. The ten we can measure average 2.1 seconds. Page one and page two appear together because the query string is left out.
- [1:14](#t=74) **Follow the bytes.** Two downloads of `/catalogue.pdf` account for 8,840,000 bytes. Compressing the catalogue would save bandwidth. To investigate the delay on `/orders`, take the same hour to the [slow query log](/guides/cipi-academy-slowlog-tour).
- [1:26](#t=86) **Check the result.** Check how many requests were timed.

## Try it on your own app

Run these on a server with Cipi, replacing `shop` with your app. Both commands only read the log. The second uses `jq`.

```bash
$ sudo cipi traffic shop --range=1h --top=5
$ sudo cipi traffic shop --range=1h --json | jq '{requests, timed: .timing.timed, heaviest: .top_bytes[0]}'
```

Compare the two counts. If `timed` is null, check `sudo cipi traffic timing`. If you enabled timing just for this exercise, `sudo cipi traffic timing off` restores the usual format for all apps.

Next in the series · [Which query comes first?](/guides/cipi-academy-slowlog-tour).
