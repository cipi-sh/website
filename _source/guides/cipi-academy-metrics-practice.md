---
title: "Cipi Academy | Metrics and logs"
seo_title: "Cipi Academy | Metrics and logs in five exercises"
description: Match a deploy notification to the right channel, read a monitor alert, compare CPU usage across apps and trace a log from retention to forwarding.
seo_description: Match a deploy notification to the right channel, read a monitor alert, compare CPU usage across apps and trace a log from retention to forwarding.
lead: By the time you open the dashboard, the site looks fine. Use the timestamps of an alert, a request and a deploy to reconstruct what happened and find out which records you can still read.
category: academy
order: 39
published: 2026-12-27
updated: 2026-12-27
keywords: Cipi Academy, Notifications, Server monitor, Metrics & uptime history, Log retention, Log forwarding
related:
  - cipi-academy-analytics-tour
  - cipi-academy-audit-tour
  - cipi-academy-operations-practice
docs:
  - notifications
  - monitor
  - metrics
  - log-retention
  - log-forwarding
---
Exercises 39–43 of the [Cipi Academy](/academy#practice). Choose one known event on a test server. Record its time and time zone. Keep log excerpts, destinations and personal data private. Replace the example names with your own.

## 39. Who gets a failed deploy? {#note-39}

The team sees successful deploys in chat. The person on call expects to hear about failures. Check both subscriptions before changing any channel.

```bash
$ sudo cipi notification events
```

Map the channel names to the events each one accepts. Look for an urgent filter and compare it with a deploy-only channel. Keep webhook addresses private.

**Check your result.** Write down who should see one successful deploy and one failed deploy. Compare that prediction with two existing test events.

A channel test can contact real people. Use an isolated destination for a planned delivery test. [Read the docs on Notifications](/docs/notifications)

## 40. A warning after the site recovered {#note-40}

A warning arrived after the shop looked healthy again. Read the timeline before changing a threshold.

```bash
$ sudo cipi monitor list
```

Look at the check name, current state, threshold and last alert. The monitor normally checks every five minutes. Place the timestamp beside a known test event and the recovery time.

**Check your result.** Explain the order of the failing observation, the notification and a later successful request.

A later success does not erase the earlier failure. Preserve the relevant samples before changing the rule. [Read the docs on Server monitor](/docs/monitor)

## 41. Did the spike affect one app? {#note-41}

A CPU spike lasted ten minutes. The shop and the blog share the machine. Compare the same interval for both apps.

```bash
$ sudo cipi metrics status
$ sudo cipi metrics show --app=shop --range=7d
```

Check that the collector covers the incident. Repeat the second command for the blog. Compare request counts, CPU use and errors over matching intervals, allowing for the aggregation shown.

**Check your result.** Identify which series rose first. Verify the candidate cause against the access log or deploy history before assigning blame.

A missing sample is different from a zero. Note gaps in the collector's history. [Read the docs on Metrics & uptime history](/docs/metrics)

## 42. Can we still review last month? {#note-42}

A support request refers to a date several weeks ago. The team needs an HTTP access record and an admin event. They may have different retention periods.

```bash
$ sudo cipi compliance retention --json
```

Identify the two log classes and compare their configured windows with the date in question. Check the oldest available file for each class on a test server.

**Check your result.** Record which questions the remaining evidence can answer. Where permitted, check an existing off-site archive for the missing interval.

Changing retention today cannot bring back files that have already expired. [Read the docs on Log retention](/docs/log-retention)

## 43. Did the log reach the collector? {#note-43}

The local deploy record exists. The central dashboard has no matching event. Start with the forwarding configuration before inspecting the destination.

```bash
$ sudo cipi logs forward
```

Read which apps and log classes are included. Compare the destination and transport with the authorised test collector. Search both ends for one known, non-sensitive event reference.

**Check your result.** Compare the source time with the ingestion time. A late match suggests a different problem from an excluded log source.

Keep log payloads private. Use a separate test destination if you need to generate a new event. [Read the docs on Log forwarding](/docs/log-forwarding)
