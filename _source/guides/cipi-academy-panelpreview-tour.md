---
title: "Cipi Academy | Two branches, two checkouts"
seo_title: "Cipi Academy | Two branches, two checkouts"
description: Review two checkout branches in Cipi GUI, match their hostnames and databases in the shell and work out which preview survives branch deletion.
seo_description: Review two checkout branches in Cipi GUI, match their hostnames and databases in the shell and work out which preview survives branch deletion.
lead: Two people are testing checkout. One changed the cart. The other fixed tax. Let's make sure each person opens the right version.
category: academy
order: 55
published: 2026-12-27
updated: 2026-12-27
video: panelpreview
keywords: Cipi Academy, Cipi GUI, Cipi CLI, Preview environments, Preview
related:
  - cipi-academy-preview-tour
  - cipi-academy-web-practice
  - cipi-academy-gui-tour
docs:
  - preview-environments
  - auto-deploy
  - gui-overview
---
**Which link should the reviewer open?** Open **Apps → shop → Previews**. The video uses the panel’s demo data. For the shell check use your own test server and replace the example names.

<cipi-academy video="panelpreview"></cipi-academy>

[0:00](#t=0) **The case.** The preview has its own database. Check the email, payment and storage services separately. Removing the preview after a review also needs a plan if you have marked it as kept.

## Read the panel

- [0:14](#t=14) **Read one row across.** In the shop, open Previews. Find the branch for the new cart. Follow the row across to its address and database.
- [0:24](#t=24) **Find the Kept badge.** Now look one row down. The tax fix has its own address. The Kept badge means this preview survives branch deletion.
- [0:34](#t=34) **Start with an empty database.** For another review, use New preview. Start with an empty database and sample orders. Check your test mail and payment settings too.

## Check from the command line

[0:44](#t=44) In the terminal, list previews for the shop. Match the branch with the address you saw in the panel. Match the hostname before opening the checkout.

```bash
$ sudo cipi preview list shop
```

[Read the full command reference](/docs/preview-environments)

## Make the call

[0:54](#t=54) **Which preview survives branch deletion?** Pause the video and decide which observation supports your answer.

[1:04](#t=64) **The tax fix is kept.** The cart has its own address. Send it only after checking the new cart opens there.

Try exercise 35 — [A private preview and a public check](/guides/cipi-academy-web-practice#note-35) — or go back to [the learning paths](/academy#path).
