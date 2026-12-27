# Cipi Academy | A safe checkout preview

> A branch needs a test checkout. Which services will it actually call? Pause the deploy, isolate services and place a test order.

URL: https://cipi.sh/guides/cipi-academy-preview-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

The new cart needs a test order. A separate database helps, but the branch could still call a real payment provider. This tour follows [the preview environments guide](https://cipi.sh/docs/preview-environments) through one example.

**Video: [Cipi Academy | A safe checkout preview](https://cipi.sh/video/cipi-academy-preview.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-preview.vtt, Italian captions: https://cipi.sh/video/cipi-academy-preview.it.vtt)

A branch needs a test checkout. Which services will it actually call? Confirm the transaction in the sandbox.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-preview-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-preview-tour#t=14) Hold the first deploy
- [0:24](https://cipi.sh/guides/cipi-academy-preview-tour#t=24) Identify the preview
- [0:34](https://cipi.sh/guides/cipi-academy-preview-tour#t=34) Check integrations
- [0:44](https://cipi.sh/guides/cipi-academy-preview-tour#t=44) Try the checkout
- [0:54](https://cipi.sh/guides/cipi-academy-preview-tour#t=54) Verify both sides
- [1:04](https://cipi.sh/guides/cipi-academy-preview-tour#t=64) What to check

This is course 14 of the [Cipi Academy](https://cipi.sh/academy#preview). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](https://cipi.sh/guides/cipi-academy-preview-tour#t=0) **Before you start.** Use a test repository and a server with wildcard DNS. Pause pushes while configuring the preview.

## 2. Pause the deploy

- [0:14](https://cipi.sh/guides/cipi-academy-preview-tour#t=14) **Hold the first deploy.** On our test server, a wildcard domain is ready. Create the preview for this branch and hold back the first deploy. `sudo cipi preview create shop feature/new-cart --no-deploy`  Branch → `feature/new-cart` · Database → `Empty by default` · First deploy → `On hold`.
- [0:24](https://cipi.sh/guides/cipi-academy-preview-tour#t=24) **Identify the preview.** List the previews for the shop. Match the branch to the new app name before you change any settings. `sudo cipi preview list shop`  Parent → `shop` · Branch → `feature/new-cart` · Target → `New preview app`.

## 3. Isolate services

- [0:34](https://cipi.sh/guides/cipi-academy-preview-tour#t=34) **Check integrations.** In the preview alone, use payment test keys, send mail to the log and choose separate storage. Check the webhook destination too.  Payments → `Sandbox` · Mail → `Log` · Storage → `Separate bucket`.
- [0:44](https://cipi.sh/guides/cipi-academy-preview-tour#t=44) **Try the checkout.** With those settings in place, deploy the preview. Fill the empty database with test products and place a single order.  Products → `Test catalogue` · Order → `TEST-001` · Database → `Preview only`.

## 4. Place a test order

- [0:54](https://cipi.sh/guides/cipi-academy-preview-tour#t=54) **Verify both sides.** Find the order in the preview and the transaction in the provider's test dashboard. Check the live shop stayed untouched before sharing the link.  Sandbox → `One transaction` · Preview → `One order` · Live shop → `No change`.
- [1:04](https://cipi.sh/guides/cipi-academy-preview-tour#t=64) **What to check.** Confirm the transaction in the sandbox. Confirm the result in both the app and the provider dashboard.

## Try it on your own app

Use a test repository with no production credentials. Replace any external integrations before deploying. Seed a product with a unique reference, complete one sandbox payment and match its reference to the order in the preview. Check where the confirmation email went.

Next in the series · [The column we missed](https://cipi.sh/guides/cipi-academy-privacy-tour).

## Reference docs

- [Preview environments](https://cipi.sh/docs/preview-environments)
- [Server domain](https://cipi.sh/docs/server-domain)

## Questions

### Does a new database isolate payments?

The payment provider uses its own credentials. Test credentials and sandbox webhooks still need separate configuration.

### Why hold back the first deploy?

It gives you time to check the environment before build hooks and workers can contact external services. Avoid pushes while you prepare it.

### Can I follow along without sound?

Yes. Choose English or Italian captions and use the chapter links to replay a step.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
