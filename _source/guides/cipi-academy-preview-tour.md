---
title: "Cipi Academy | A safe checkout preview"
seo_title: "Cipi Academy | A safe checkout preview (video)"
description: A branch needs a test checkout. Which services will it actually call? Pause the deploy, isolate services and place a test order.
seo_description: A branch needs a test checkout. Which services will it actually call? Pause the deploy, isolate services and place a test order.
lead: A branch needs a test checkout. Which services will it actually call? Confirm the transaction in the sandbox.
category: academy
order: 14
published: 2026-12-27
updated: 2026-12-27
video: preview
keywords: Cipi Academy, Preview environments, Cipi 6.1, Pause the deploy, Isolate services, Place a test order
related:
  - cipi-academy-uploads-tour
  - cipi-academy-privacy-tour
  - cipi-academy-shell-tour
docs:
  - preview-environments
  - server-domain
faq:
  - Does a new database isolate payments? | The payment provider uses its own credentials. Test credentials and sandbox webhooks still need separate configuration.
  - Why hold back the first deploy? | It gives you time to check the environment before build hooks and workers can contact external services. Avoid pushes while you prepare it.
  - Can I follow along without sound? | Yes. Choose English or Italian captions and use the chapter links to replay a step.
---
The new cart needs a test order. A separate database helps, but the branch could still call a real payment provider. This tour follows [the preview environments guide](/docs/preview-environments) through one example.

<cipi-academy video="preview"></cipi-academy>

This is course 14 of the [Cipi Academy](/academy#preview). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](#t=0) **Before you start.** Use a test repository and a server with wildcard DNS. Pause pushes while configuring the preview.

## 2. Pause the deploy

- [0:14](#t=14) **Hold the first deploy.** On our test server, a wildcard domain is ready. Create the preview for this branch and hold back the first deploy. `sudo cipi preview create shop feature/new-cart --no-deploy`  Branch → `feature/new-cart` · Database → `Empty by default` · First deploy → `On hold`.
- [0:24](#t=24) **Identify the preview.** List the previews for the shop. Match the branch to the new app name before you change any settings. `sudo cipi preview list shop`  Parent → `shop` · Branch → `feature/new-cart` · Target → `New preview app`.

## 3. Isolate services

- [0:34](#t=34) **Check integrations.** In the preview alone, use payment test keys, send mail to the log and choose separate storage. Check the webhook destination too.  Payments → `Sandbox` · Mail → `Log` · Storage → `Separate bucket`.
- [0:44](#t=44) **Try the checkout.** With those settings in place, deploy the preview. Fill the empty database with test products and place a single order.  Products → `Test catalogue` · Order → `TEST-001` · Database → `Preview only`.

## 4. Place a test order

- [0:54](#t=54) **Verify both sides.** Find the order in the preview and the transaction in the provider's test dashboard. Check the live shop stayed untouched before sharing the link.  Sandbox → `One transaction` · Preview → `One order` · Live shop → `No change`.
- [1:04](#t=64) **What to check.** Confirm the transaction in the sandbox. Confirm the result in both the app and the provider dashboard.

## Try it on your own app

Use a test repository with no production credentials. Replace any external integrations before deploying. Seed a product with a unique reference, complete one sandbox payment and match its reference to the order in the preview. Check where the confirmation email went.

Next in the series · [The column we missed](/guides/cipi-academy-privacy-tour).
