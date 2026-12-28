---
title: "Cipi Academy | Health, metrics and page rules"
seo_title: "Cipi Academy | Health, metrics and page rules"
description: Read the panel and check the same app over SSH. Follow a missing report, a deploy marker, an unexpected title and a slow campaign link.
seo_description: Read the panel and check the same app over SSH. Follow a missing report, a deploy marker, an unexpected title and a slow campaign link.
lead: Start with the exact request or task that failed. The relevant evidence might be in a worker, a chart or a rule that changes the response.
category: academy
order: 66
published: 2026-12-27
updated: 2026-12-27
keywords: Cipi Academy, GUI, CLI, Health, metrics and page rules
related:
  - cipi-academy-panelanalytics-tour
  - cipi-academy-panelcache-tour
  - cipi-academy-continuity-practice
docs:
  - health-checks
  - metrics
  - optimizer
  - page-cache
---
Exercises 66–69 of the [Cipi Academy](/academy#practice). Use a test app and a server you administer. Start in the [web panel](/docs/gui-overview), then connect over SSH to the same managed server. Replace the sample names and paths. Keep any private output on that server.

## 66. The page is green. Where is the report? {#note-66}

The uptime check succeeds. A daily report stopped arriving after Tuesday. Work backwards from the last successful delivery.

**In the panel.** In the app open **Health**. Read the scheduler time and the state of any worker used by the report. Keep the separate HTTP check next to those observations.

**Over SSH**

```bash
$ sudo cipi app status shop
```

**Check your result.** Compare the last scheduler run with the expected run. If it ran on time, follow one report job through its queue and test inbox. An HTTP success covers the URL you requested.

[Read the docs on Health checks](/docs/health-checks)

## 67. Did an incident start before the deploy? {#note-67}

An alert and a deploy appear at the same time in chat. You need to decide which log to read first.

**In the panel.** On the server open **Metrics**. Pick a period that contains the first error. Find the deploy marker and the affected app. Note the time zone used by the panel.

**Over SSH**

```bash
$ sudo cipi metrics events --source=deploy
```

**Check your result.** Put the events and the first failing request in one time zone. If the first errors came earlier, include the previous release in the investigation. A close timestamp on its own cannot establish a cause.

[Read the docs on Metrics & uptime history](/docs/metrics)

## 68. Who changed the product title? {#note-68}

The application template says “Red shoes”. A customer sees a longer title. Find where the extra words entered the page.

**In the panel.** Open the app’s **Optimizer** and locate a page rule matching an existing public product on staging. Check the preview and the applied version. Keep drafts separate from live rules.

**Over SSH**

```bash
$ sudo cipi optimizer shop preview /products/red-shoes
$ sudo cipi optimizer shop versions
```

**Check your result.** Replace the sample path with a harmless test page. Compare the title the app produced with the one after the rules ran. Record the matching version and check an unrelated product too. No rules need to be applied.

[Read the docs on Optimizer](/docs/optimizer)

## 69. Why is a campaign link slow? {#note-69}

The catalogue loads quickly through its normal address. Following a newsletter link with a query parameter takes longer.

**In the panel.** In **Cache**, inspect the exclusions and the list of tracking parameters. Pick a public test page with no personalisation. Compare the plain URL with one carrying the campaign parameter.

**Over SSH**

```bash
$ sudo cipi cache shop params
$ sudo cipi cache shop exclude
```

**Check your result.** Check the response headers twice for each variant as a signed-out visitor. A parameter that changes price or content must keep its own behaviour. Do not ignore it simply to increase cache hits.

[Read the docs on Page cache](/docs/page-cache)
