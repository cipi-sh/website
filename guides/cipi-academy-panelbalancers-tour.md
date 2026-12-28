# Cipi Academy | One backend is down

> Find out which pool lost a backend in Cipi. Compare HTTP and TCP counts in the panel, then check the shop balancer from the shell.

URL: https://cipi.sh/guides/cipi-academy-panelbalancers-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

**Is the entire shop offline?** Open **Server → Balancers**. The video uses the panel’s demo data. For the shell check use your own test server and replace the example names.

**Video: [Cipi Academy | One backend is down](https://cipi.sh/video/cipi-academy-panelbalancers.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-panelbalancers.vtt, Italian captions: https://cipi.sh/video/cipi-academy-panelbalancers.it.vtt)

A dashboard says one backend is down. Before declaring an outage, find the affected pool and work out how much capacity remains.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-panelbalancers-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-panelbalancers-tour#t=14) Which pool?
- [0:24](https://cipi.sh/guides/cipi-academy-panelbalancers-tour#t=24) A fleet total
- [0:34](https://cipi.sh/guides/cipi-academy-panelbalancers-tour#t=34) Look one row lower
- [0:44](https://cipi.sh/guides/cipi-academy-panelbalancers-tour#t=44) Check from the CLI
- [0:54](https://cipi.sh/guides/cipi-academy-panelbalancers-tour#t=54) Make the call
- [1:04](https://cipi.sh/guides/cipi-academy-panelbalancers-tour#t=64) What to remember

[0:00](https://cipi.sh/guides/cipi-academy-panelbalancers-tour#t=0) **The case.** The demo has one web pool and one TCP pool. Summing three available web backends and two database backends gives five. It does not tell you how much load the three web backends can take. Inspect response times and errors before any further maintenance.

## Read the panel

- [0:14](https://cipi.sh/guides/cipi-academy-panelbalancers-tour#t=14) **Identify both protocols.** Open Balancers on the production server. The first card counts two balancers. One handles web traffic. The other handles a database connection.
- [0:24](https://cipi.sh/guides/cipi-academy-panelbalancers-tour#t=24) **Read the combined count.** Five of six backends are serving. That total combines both rows. Look at each row to find the missing one.
- [0:34](https://cipi.sh/guides/cipi-academy-panelbalancers-tour#t=34) **Compare web and database.** The shop has three of four serving. The database has both. The shop is degraded, but it can still answer requests.

## Check from the command line

[0:44](https://cipi.sh/guides/cipi-academy-panelbalancers-tour#t=44) On the server, inspect the shop balancer by name. Identify the backend that failed its check before moving any more traffic. On a busy system, leave the remaining capacity available during diagnosis.

```bash
$ sudo cipi balancer show shoplb
```

[Read the full command reference](https://cipi.sh/docs/balancer)

## Make the call

[0:54](https://cipi.sh/guides/cipi-academy-panelbalancers-tour#t=54) **Should the incident report say the database is down?** Pause the video and decide which observation supports your answer.

[1:04](https://cipi.sh/guides/cipi-academy-panelbalancers-tour#t=64) **No. Check the shop.** The database has both backends. Test a shop page and confirm the fourth web backend returns.

Try exercise 45 — [How wide is the outage?](https://cipi.sh/guides/cipi-academy-operations-practice#note-45) — or go back to [the learning paths](https://cipi.sh/academy#path).

## Reference docs

- [Load balancer](https://cipi.sh/docs/balancer)
- [Health checks](https://cipi.sh/docs/health-checks)
- [Panel overview](https://cipi.sh/docs/gui-overview)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
