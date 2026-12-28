# Cipi Academy | Count visits from the access log

> Set up Cipi Analytics for one app, keep counts for a year, leave client addresses out of the daily list and read page views from Nginx logs.

URL: https://cipi.sh/guides/cipi-academy-analytics-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

We put a link to `/spring` on the home page and another in an email. Both links carry a query string. By the end of the tour there have been 30 requests. How many times did someone see the collection?

**Video: [Cipi Academy | Count visits from the access log](https://cipi.sh/video/cipi-academy-analytics.mp4)** (1:31, English captions: https://cipi.sh/video/cipi-academy-analytics.vtt, Italian captions: https://cipi.sh/video/cipi-academy-analytics.it.vtt)

A link in an email and one on the home page both lead to the spring collection. Count the visits on your server, then stop counting and read the figures again.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-analytics-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-analytics-tour#t=14) The spring collection
- [0:26](https://cipi.sh/guides/cipi-academy-analytics-tour#t=26) A year of counts, no address list
- [0:38](https://cipi.sh/guides/cipi-academy-analytics-tour#t=38) Start at zero
- [0:50](https://cipi.sh/guides/cipi-academy-analytics-tour#t=50) Thirty requests, eighteen page views
- [1:02](https://cipi.sh/guides/cipi-academy-analytics-tour#t=62) Two links to the same page
- [1:14](https://cipi.sh/guides/cipi-academy-analytics-tour#t=74) Stop counting, keep the figures
- [1:26](https://cipi.sh/guides/cipi-academy-analytics-tour#t=86) What to check

This is course 06 of the [Cipi Academy](https://cipi.sh/academy#analytics). The terminal replays output from Cipi 6.1.0 with sample data in a local lab. Try the commands in a test environment.

## 1. Start here

- [0:00](https://cipi.sh/guides/cipi-academy-analytics-tour#t=0) **Before you start.** Start with analytics off on two apps. Enable it for the shop and leave the blog alone.

## 2. One app and its settings

- [0:14](https://cipi.sh/guides/cipi-academy-analytics-tour#t=14) **Pick the app.** `sudo cipi analytics` lists the apps on this server. Analytics is off for both. We want figures for `shop`. The blog can stay as it is.
- [0:26](https://cipi.sh/guides/cipi-academy-analytics-tour#t=26) **Set the two periods.** `sudo cipi analytics shop on --retention=12 --ip-days=0` keeps counts for a year and leaves the daily list of client addresses empty. The original access log has its own [retention rules](https://cipi.sh/docs/log-retention).

## 3. From requests to visits

- [0:38](https://cipi.sh/guides/cipi-academy-analytics-tour#t=38) **Look at today.** The first report starts at zero. The collector takes its place at the end of the log when you turn analytics on. Once a minute it reads the new lines. Days here are UTC.
- [0:50](https://cipi.sh/guides/cipi-academy-analytics-tour#t=50) **Separate the counts.** Thirty requests came in. Six were from bots and six more fetched a stylesheet in this example. That leaves 18 page views. The visitor estimate is six. Several views can belong to one visitor.

## 4. Read the figures again

- [1:02](https://cipi.sh/guides/cipi-academy-analytics-tour#t=62) **Find the page.** `/spring?ref=mail` and `/spring?ref=home` share a row. The count against `/spring` is 18. You can see how often the path was requested. You cannot split that row by campaign.
- [1:14](https://cipi.sh/guides/cipi-academy-analytics-tour#t=74) **Stop collecting.** `sudo cipi analytics shop off` leaves the figures in place. Ask for the same period and the total is still 30. There is no need to change the page or remove a script.
- [1:26](https://cipi.sh/guides/cipi-academy-analytics-tour#t=86) **Check the result.** Count requests and keep the path in view.

## Try it on your own app

Use an app you have enabled for this test. Open one page twice with different query strings. Wait for the next collection, then read the report.

```bash
$ sudo cipi analytics shop --range=today --top=5
$ sudo cipi analytics shop --range=today --json | jq '.totals | {requests,pages,visitors,bots}'
```

Find the path in *Most asked*. Loading the page can also fetch a stylesheet, a font or an image. Use the [traffic report](https://cipi.sh/docs/traffic) to look at those requests. Review your privacy notice and the original log settings before collecting visits on a live app.

Next in the series · [Which release went live?](https://cipi.sh/guides/cipi-academy-audit-tour).

## Reference docs

- [Analytics](https://cipi.sh/docs/analytics)
- [Traffic](https://cipi.sh/docs/traffic)
- [Log retention](https://cipi.sh/docs/log-retention)

## Questions

### Does this need a cookie?

No. Cipi estimates visitors from a keyed hash of the address and user agent on the server. Devices and shared addresses can affect that estimate.

### Does ip-days=0 remove addresses from Nginx?

No. The option applies to the daily address list in Analytics. Nginx and any log forwarder have their own settings.

### Can I see visits from before I switched it on?

Analytics starts where the log ends at that point. Traffic can still read older requests while the log is available.

### Can I follow along without sound?

Yes. Choose English or Italian captions and use the chapter links to replay a step.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
