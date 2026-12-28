---
title: "Cipi Academy | When the first check fails"
seo_title: "Cipi Academy | When the first check fails (video)"
description: A new release is live. How long should you wait for a healthy response? Check the endpoint, watch the retries and review rollback.
seo_description: A new release is live. How long should you wait for a healthy response? Check the endpoint, watch the retries and review rollback.
lead: A new release is live. How long should you wait for a healthy response? Measure the warm-up before setting a delay.
category: academy
order: 9
published: 2026-12-27
updated: 2026-12-27
video: health
keywords: Cipi Academy, Health checks, Cipi 6.1, Check the endpoint, Watch the retries, Review rollback
related:
  - cipi-academy-sbom-tour
  - cipi-academy-snapshot-tour
  - cipi-academy-shell-tour
docs:
  - health-checks
  - safe-deploy
faq:
  - How is the regular check different? | With health checks enabled, the regular probe runs every five minutes and alerts after three consecutive failures. The post-deploy verdict belongs to this release.
  - Does a good response prove checkout works? | It proves that the configured URL returned the expected status. Add a test order to cover the database, payment sandbox and queue.
  - Can I follow along without sound? | Yes. Choose English or Italian captions and use the chapter links to replay a step.
---
Start with the health check on our test shop. The app expects the health page to answer with a code of two hundred. This tour follows [the health checks guide](/docs/health-checks) through one example.

<cipi-academy video="health"></cipi-academy>

This is course 09 of the [Cipi Academy](/academy#health). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](#t=0) **Before you start.** On a Laravel staging app, enable /up, configure the health URL and leave automatic rollback off.

## 2. Check the endpoint

- [0:14](#t=14) **A single request.** That first request only tells us how the shop is doing right now. A new release may still be warming up. `sudo cipi health check shop`  GET /up → `HTTP 200` · Expected → `200` · Scope → `One check`.
- [0:24](#t=24) **A new release.** Run the check that follows a deploy. It waits a few seconds, then tries the page up to five times. `sudo cipi health postdeploy shop`  Standard grace → `3 seconds` · Octane grace → `8 seconds` · Attempts → `Up to 5`.

## 3. Watch the retries

- [0:34](#t=34) **A second attempt.** Here the second request succeeds. If all five fail, the deploy notification reports the problem.  First request → `503` · Second request → `200` · Verdict → `Healthy`.
- [0:44](#t=44) **A longer warm-up.** A longer wait makes sense when workers need time to start. Measure that delay before changing it. `sudo cipi health set shop --grace=15`  Example wait → `15 seconds` · First check → `After the wait` · Next deploy → `Measure again`.

## 4. Review rollback

- [0:54](#t=54) **Before rollback.** Automatic rollback is optional. Before you enable it, check that the old code can still use the new database schema.  Old code → `Previous release` · Database → `New schema` · Rollback → `Optional`.
- [1:04](#t=64) **What to check.** Measure the warm-up before setting a delay. A code rollback leaves database migrations in place.

## Try it on your own app

Record the first healthy response after a staging deploy. Compare that time with the default three-second grace period, or eight seconds for Octane. If your app needs longer, test one adjustment and measure again.

Next in the series · [Before the migration](/guides/cipi-academy-snapshot-tour).
