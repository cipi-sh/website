---
title: "Cipi Academy | One backend is down"
seo_title: "Cipi Academy | One backend is down"
description: Find out which pool lost a backend in Cipi. Compare HTTP and TCP counts in the panel, then check the shop balancer from the shell.
seo_description: Find out which pool lost a backend in Cipi. Compare HTTP and TCP counts in the panel, then check the shop balancer from the shell.
lead: A dashboard says one backend is down. Before declaring an outage, find the affected pool and work out how much capacity remains.
category: academy
order: 60
published: 2026-12-27
updated: 2026-12-27
video: panelbalancers
keywords: Cipi Academy, Cipi GUI, Cipi CLI, Load balancer, Balancers
related:
  - cipi-academy-drain-tour
  - cipi-academy-operations-practice
  - cipi-academy-gui-tour
docs:
  - balancer
  - health-checks
  - gui-overview
---
**Is the entire shop offline?** Open **Server → Balancers**. The video uses the panel’s demo data. For the shell check use your own test server and replace the example names.

<cipi-academy video="panelbalancers"></cipi-academy>

[0:00](#t=0) **The case.** The demo has one web pool and one TCP pool. Summing three available web backends and two database backends gives five. It does not tell you how much load the three web backends can take. Inspect response times and errors before any further maintenance.

## Read the panel

- [0:14](#t=14) **Identify both protocols.** Open Balancers on the production server. The first card counts two balancers. One handles web traffic. The other handles a database connection.
- [0:24](#t=24) **Read the combined count.** Five of six backends are serving. That total combines both rows. Look at each row to find the missing one.
- [0:34](#t=34) **Compare web and database.** The shop has three of four serving. The database has both. The shop is degraded, but it can still answer requests.

## Check from the command line

[0:44](#t=44) On the server, inspect the shop balancer by name. Identify the backend that failed its check before moving any more traffic. On a busy system, leave the remaining capacity available during diagnosis.

```bash
$ sudo cipi balancer show shoplb
```

[Read the full command reference](/docs/balancer)

## Make the call

[0:54](#t=54) **Should the incident report say the database is down?** Pause the video and decide which observation supports your answer.

[1:04](#t=64) **No. Check the shop.** The database has both backends. Test a shop page and confirm the fourth web backend returns.

Try exercise 45 — [How wide is the outage?](/guides/cipi-academy-operations-practice#note-45) — or go back to [the learning paths](/academy#path).
