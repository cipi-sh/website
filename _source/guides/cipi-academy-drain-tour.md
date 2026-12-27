---
title: "Cipi Academy | Take one backend out for a deploy"
seo_title: "Cipi Academy | Take one backend out for a deploy (video)"
description: Two servers answer for the shop. One needs a new release. Check capacity, drain one server and bring it back.
seo_description: Two servers answer for the shop. One needs a new release. Check capacity, drain one server and bring it back.
lead: Two servers answer for the shop. One needs a new release. Check both backends after the deploy.
category: academy
order: 22
published: 2026-12-27
updated: 2026-12-27
video: drain
keywords: Cipi Academy, Load balancing, Cipi 6.1, Check capacity, Drain one server, Bring it back
related:
  - cipi-academy-storage-tour
  - cipi-academy-lambda-tour
  - cipi-academy-shell-tour
docs:
  - balancer
  - health-checks
faq:
  - What happens to requests already running? | They can finish on the drained backend. New requests go to a backend still in rotation.
  - When should the server rejoin? | Test the drained host directly and confirm both its health response and the release it serves. Bring it back only when those checks pass.
  - Can I follow along without sound? | Yes. Choose English or Italian captions and use the chapter links to replay a step.
---
Two servers answer requests for the shop. One needs a deploy. How can we finish the orders already in progress on that machine? This tour follows [the load balancing guide](/docs/balancer) through one example.

<cipi-academy video="drain"></cipi-academy>

This is course 22 of the [Cipi Academy](/academy#drain). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](#t=0) **Before you start.** Use a test balancer with two healthy backends, shared sessions and spare capacity. Keep test traffic running.

## 2. Check capacity

- [0:14](#t=14) **Check both servers.** Start with two healthy backends. Check that either can handle the traffic alone, and that both can reach the same sessions. `sudo cipi balancer show shop`  10.0.0.11 → `Healthy` · 10.0.0.12 → `Healthy` · Spare capacity → `Confirmed`.
- [0:24](#t=24) **Stop new requests.** Drain the first backend. It stops getting new requests. The ones already running can finish where they started. `sudo cipi balancer drain shop 10.0.0.11`  10.0.0.11 → `Draining` · In progress → `Finish normally` · New requests → `10.0.0.12`.

## 3. Drain one server

- [0:34](#t=34) **Watch the counters.** Watch the counters while the test traffic continues. Confirm that the second server is answering before you work on the first. `sudo cipi balancer stats shop`  Sample interval → `10 seconds` · 10.0.0.11 → `+0 requests` · 10.0.0.12 → `+24 requests`.
- [0:44](#t=44) **Deploy on the first.** Once the first backend is quiet, deploy there. Test its health directly and check that it serves the expected release. `sudo cipi deploy shop`  Run on → `10.0.0.11` · Direct health check → `HTTP 200` · Release → `Check commit`.

## 4. Bring it back

- [0:54](#t=54) **Restore traffic.** Bring it back into rotation. Send more requests and check the counters again. Both servers should now be answering. `sudo cipi balancer undrain shop 10.0.0.11` `sudo cipi balancer stats shop`  10.0.0.11 → `+12 requests` · 10.0.0.12 → `+12 requests` · Errors → `None in test`.
- [1:04](#t=64) **What to check.** Check both backends after the deploy. Confirm both backends answer new requests.

## Try it on your own app

Record a baseline from the balancer. During a controlled test, compare two samples of request counts with one host drained. Check outstanding requests on that host separately. After bringing it back, take two more samples and inspect the errors as well as the totals.

Next in the series · [Can the invoice run on Lambda?](/guides/cipi-academy-lambda-tour).
