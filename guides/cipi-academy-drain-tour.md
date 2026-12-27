# Cipi Academy | Take one backend out for a deploy

> Two servers answer for the shop. One needs a new release. Check capacity, drain one server and bring it back.

URL: https://cipi.sh/guides/cipi-academy-drain-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

Two servers answer requests for the shop. One needs a deploy. How can we finish the orders already in progress on that machine? This tour follows [the load balancing guide](https://cipi.sh/docs/balancer) through one example.

**Video: [Cipi Academy | Take one backend out for a deploy](https://cipi.sh/video/cipi-academy-drain.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-drain.vtt, Italian captions: https://cipi.sh/video/cipi-academy-drain.it.vtt)

Two servers answer for the shop. One needs a new release. Check both backends after the deploy.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-drain-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-drain-tour#t=14) Check both servers
- [0:24](https://cipi.sh/guides/cipi-academy-drain-tour#t=24) Stop new requests
- [0:34](https://cipi.sh/guides/cipi-academy-drain-tour#t=34) Watch the counters
- [0:44](https://cipi.sh/guides/cipi-academy-drain-tour#t=44) Deploy on the first
- [0:54](https://cipi.sh/guides/cipi-academy-drain-tour#t=54) Restore traffic
- [1:04](https://cipi.sh/guides/cipi-academy-drain-tour#t=64) What to check

This is course 22 of the [Cipi Academy](https://cipi.sh/academy#drain). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](https://cipi.sh/guides/cipi-academy-drain-tour#t=0) **Before you start.** Use a test balancer with two healthy backends, shared sessions and spare capacity. Keep test traffic running.

## 2. Check capacity

- [0:14](https://cipi.sh/guides/cipi-academy-drain-tour#t=14) **Check both servers.** Start with two healthy backends. Check that either can handle the traffic alone, and that both can reach the same sessions. `sudo cipi balancer show shop`  10.0.0.11 → `Healthy` · 10.0.0.12 → `Healthy` · Spare capacity → `Confirmed`.
- [0:24](https://cipi.sh/guides/cipi-academy-drain-tour#t=24) **Stop new requests.** Drain the first backend. It stops getting new requests. The ones already running can finish where they started. `sudo cipi balancer drain shop 10.0.0.11`  10.0.0.11 → `Draining` · In progress → `Finish normally` · New requests → `10.0.0.12`.

## 3. Drain one server

- [0:34](https://cipi.sh/guides/cipi-academy-drain-tour#t=34) **Watch the counters.** Watch the counters while the test traffic continues. Confirm that the second server is answering before you work on the first. `sudo cipi balancer stats shop`  Sample interval → `10 seconds` · 10.0.0.11 → `+0 requests` · 10.0.0.12 → `+24 requests`.
- [0:44](https://cipi.sh/guides/cipi-academy-drain-tour#t=44) **Deploy on the first.** Once the first backend is quiet, deploy there. Test its health directly and check that it serves the expected release. `sudo cipi deploy shop`  Run on → `10.0.0.11` · Direct health check → `HTTP 200` · Release → `Check commit`.

## 4. Bring it back

- [0:54](https://cipi.sh/guides/cipi-academy-drain-tour#t=54) **Restore traffic.** Bring it back into rotation. Send more requests and check the counters again. Both servers should now be answering. `sudo cipi balancer undrain shop 10.0.0.11` `sudo cipi balancer stats shop`  10.0.0.11 → `+12 requests` · 10.0.0.12 → `+12 requests` · Errors → `None in test`.
- [1:04](https://cipi.sh/guides/cipi-academy-drain-tour#t=64) **What to check.** Check both backends after the deploy. Confirm both backends answer new requests.

## Try it on your own app

Record a baseline from the balancer. During a controlled test, compare two samples of request counts with one host drained. Check outstanding requests on that host separately. After bringing it back, take two more samples and inspect the errors as well as the totals.

Next in the series · [Can the invoice run on Lambda?](https://cipi.sh/guides/cipi-academy-lambda-tour).

## Reference docs

- [Load balancer](https://cipi.sh/docs/balancer)
- [Health checks](https://cipi.sh/docs/health-checks)

## Questions

### What happens to requests already running?

They can finish on the drained backend. New requests go to a backend still in rotation.

### When should the server rejoin?

Test the drained host directly and confirm both its health response and the release it serves. Bring it back only when those checks pass.

### Can I follow along without sound?

Yes. Choose English or Italian captions and use the chapter links to replay a step.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
