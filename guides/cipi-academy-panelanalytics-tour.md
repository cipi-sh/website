# Cipi Academy | Read a week of traffic

> Read seven days of Cipi Analytics in the panel and repeat the report with dates over SSH. Separate visitors, pages, bots and server errors.

URL: https://cipi.sh/guides/cipi-academy-panelanalytics-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

**Did visitors see every request?** Open **Apps → shop → Analytics**. The video uses the panel’s demo data. For the shell check use your own test server and replace the example names.

**Video: [Cipi Academy | Read a week of traffic](https://cipi.sh/video/cipi-academy-panelanalytics.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-panelanalytics.vtt, Italian captions: https://cipi.sh/video/cipi-academy-panelanalytics.it.vtt)

A weekly report shows over a hundred and sixty thousand requests. Did that many people visit the shop? Let's check the figures.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-panelanalytics-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-panelanalytics-tour#t=14) One week
- [0:24](https://cipi.sh/guides/cipi-academy-panelanalytics-tour#t=24) People and pages
- [0:34](https://cipi.sh/guides/cipi-academy-panelanalytics-tour#t=34) Automated traffic
- [0:44](https://cipi.sh/guides/cipi-academy-panelanalytics-tour#t=44) Check from the CLI
- [0:54](https://cipi.sh/guides/cipi-academy-panelanalytics-tour#t=54) Make the call
- [1:04](https://cipi.sh/guides/cipi-academy-panelanalytics-tour#t=64) What to remember

[0:00](https://cipi.sh/guides/cipi-academy-panelanalytics-tour#t=0) **The case.** On the demo, the request counter includes 35,241 requests from bots. The 39,076 page views measure something else again. A request can be for an asset, and a single visit can ask for many assets. Use the date range from your own report when repeating the check.

## Read the panel

- [0:14](https://cipi.sh/guides/cipi-academy-panelanalytics-tour#t=14) **Set the comparison window.** Open Analytics and choose seven days. Read the dates under the selector. The comparison covers the seven days just before them.
- [0:24](https://cipi.sh/guides/cipi-academy-panelanalytics-tour#t=24) **Compare visits and views.** Look at Visitors. The shop counted just over nine thousand. Pages seen is higher because one person can open several pages.
- [0:34](https://cipi.sh/guides/cipi-academy-panelanalytics-tour#t=34) **Read the bot count.** Requests also includes bots. In this example, they account for more than thirty-five thousand requests. Follow their line on the chart.

## Check from the command line

[0:44](https://cipi.sh/guides/cipi-academy-panelanalytics-tour#t=44) From the shell, ask for the same date range. Compare the totals first, then narrow the search to one day. The demo dates below are fixed so the comparison stays reproducible. Replace both with the dates on your panel.

```bash
$ sudo cipi analytics shop --from=2026-12-13 --to=2026-12-19
```

[Read the full command reference](https://cipi.sh/docs/analytics)

## Make the call

[0:54](https://cipi.sh/guides/cipi-academy-panelanalytics-tour#t=54) **Where should you start looking for outages?** Pause the video and decide which observation supports your answer.

[1:04](https://cipi.sh/guides/cipi-academy-panelanalytics-tour#t=64) **Find the 29 errors.** Start with the same seven days. Narrow the window and find the paths returning a 5xx response.

Try exercise 67 — [Did an incident start before the deploy?](https://cipi.sh/guides/cipi-academy-diagnostics-practice#note-67) — or go back to [the learning paths](https://cipi.sh/academy#path).

## Reference docs

- [Analytics](https://cipi.sh/docs/analytics)
- [Traffic](https://cipi.sh/docs/traffic)
- [Panel overview](https://cipi.sh/docs/gui-overview)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
