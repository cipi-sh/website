---
title: "Cipi Academy | Read a week of traffic"
seo_title: "Cipi Academy | Read a week of traffic"
description: Read seven days of Cipi Analytics in the panel and repeat the report with dates over SSH. Separate visitors, pages, bots and server errors.
seo_description: Read seven days of Cipi Analytics in the panel and repeat the report with dates over SSH. Separate visitors, pages, bots and server errors.
lead: A weekly report shows over a hundred and sixty thousand requests. Did that many people visit the shop? Let's check the figures.
category: academy
order: 57
published: 2026-12-27
updated: 2026-12-27
video: panelanalytics
keywords: Cipi Academy, Cipi GUI, Cipi CLI, Analytics, Analytics
related:
  - cipi-academy-traffic-tour
  - cipi-academy-diagnostics-practice
  - cipi-academy-gui-tour
docs:
  - analytics
  - traffic
  - gui-overview
---
**Did visitors see every request?** Open **Apps → shop → Analytics**. The video uses the panel’s demo data. For the shell check use your own test server and replace the example names.

<cipi-academy video="panelanalytics"></cipi-academy>

[0:00](#t=0) **The case.** On the demo, the request counter includes 35,241 requests from bots. The 39,076 page views measure something else again. A request can be for an asset, and a single visit can ask for many assets. Use the date range from your own report when repeating the check.

## Read the panel

- [0:14](#t=14) **Set the comparison window.** Open Analytics and choose seven days. Read the dates under the selector. The comparison covers the seven days just before them.
- [0:24](#t=24) **Compare visits and views.** Look at Visitors. The shop counted just over nine thousand. Pages seen is higher because one person can open several pages.
- [0:34](#t=34) **Read the bot count.** Requests also includes bots. In this example, they account for more than thirty-five thousand requests. Follow their line on the chart.

## Check from the command line

[0:44](#t=44) From the shell, ask for the same date range. Compare the totals first, then narrow the search to one day. The demo dates below are fixed so the comparison stays reproducible. Replace both with the dates on your panel.

```bash
$ sudo cipi analytics shop --from=2026-12-13 --to=2026-12-19
```

[Read the full command reference](/docs/analytics)

## Make the call

[0:54](#t=54) **Where should you start looking for outages?** Pause the video and decide which observation supports your answer.

[1:04](#t=64) **Find the 29 errors.** Start with the same seven days. Narrow the window and find the paths returning a 5xx response.

Try exercise 67 — [Did an incident start before the deploy?](/guides/cipi-academy-diagnostics-practice#note-67) — or go back to [the learning paths](/academy#path).
