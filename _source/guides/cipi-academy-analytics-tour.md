---
title: "Cipi Academy | Count visits from the access log"
seo_title: "Cipi Academy | Count visits from the access log (video)"
description: Set up Cipi Analytics for one app, keep counts for a year, leave client addresses out of the daily list and read page views from Nginx logs.
seo_description: Set up Cipi Analytics for one app, keep counts for a year, leave client addresses out of the daily list and read page views from Nginx logs.
lead: A link in an email and one on the home page both lead to the spring collection. Count the visits on your server, then stop counting and read the figures again.
category: academy
order: 6
published: 2026-12-27
updated: 2026-12-27
video: analytics
keywords: Cipi Analytics, self-hosted web analytics, Nginx access log, page views, cookieless analytics, Cipi Academy
related:
  - cookieless-analytics-nginx-logs
  - cipi-academy-traffic-tour
  - indiestats-privacy-analytics
docs:
  - analytics
  - traffic
  - log-retention
faq:
  - Does this need a cookie? | No. Cipi estimates visitors from a keyed hash of the address and user agent on the server. Devices and shared addresses can affect that estimate.
  - Does ip-days=0 remove addresses from Nginx? | No. The option applies to the daily address list in Analytics. Nginx and any log forwarder have their own settings.
  - Can I see visits from before I switched it on? | Analytics starts where the log ends at that point. Traffic can still read older requests while the log is available.
  - Can I follow along without sound? | Yes. Choose English or Italian captions and use the chapter links to replay a step.
---
We put a link to `/spring` on the home page and another in an email. Both links carry a query string. By the end of the tour there have been 30 requests. How many times did someone see the collection?

<cipi-academy video="analytics"></cipi-academy>

This is course 06 of the [Cipi Academy](/academy#analytics). The terminal replays output from Cipi 6.1.0 with sample data in a local lab. Try the commands in a test environment.

## 1. Start here

- [0:00](#t=0) **Before you start.** Start with analytics off on two apps. Enable it for the shop and leave the blog alone.

## 2. One app and its settings

- [0:14](#t=14) **Pick the app.** `sudo cipi analytics` lists the apps on this server. Analytics is off for both. We want figures for `shop`. The blog can stay as it is.
- [0:26](#t=26) **Set the two periods.** `sudo cipi analytics shop on --retention=12 --ip-days=0` keeps counts for a year and leaves the daily list of client addresses empty. The original access log has its own [retention rules](/docs/log-retention).

## 3. From requests to visits

- [0:38](#t=38) **Look at today.** The first report starts at zero. The collector takes its place at the end of the log when you turn analytics on. Once a minute it reads the new lines. Days here are UTC.
- [0:50](#t=50) **Separate the counts.** Thirty requests came in. Six were from bots and six more fetched a stylesheet in this example. That leaves 18 page views. The visitor estimate is six. Several views can belong to one visitor.

## 4. Read the figures again

- [1:02](#t=62) **Find the page.** `/spring?ref=mail` and `/spring?ref=home` share a row. The count against `/spring` is 18. You can see how often the path was requested. You cannot split that row by campaign.
- [1:14](#t=74) **Stop collecting.** `sudo cipi analytics shop off` leaves the figures in place. Ask for the same period and the total is still 30. There is no need to change the page or remove a script.
- [1:26](#t=86) **Check the result.** Count requests and keep the path in view.

## Try it on your own app

Use an app you have enabled for this test. Open one page twice with different query strings. Wait for the next collection, then read the report.

```bash
$ sudo cipi analytics shop --range=today --top=5
$ sudo cipi analytics shop --range=today --json | jq '.totals | {requests,pages,visitors,bots}'
```

Find the path in *Most asked*. Loading the page can also fetch a stylesheet, a font or an image. Use the [traffic report](/docs/traffic) to look at those requests. Review your privacy notice and the original log settings before collecting visits on a live app.

Next in the series · [Which release went live?](/guides/cipi-academy-audit-tour).
