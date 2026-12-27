# Cipi Academy | Two branches, two checkouts

> Review two checkout branches in Cipi GUI, match their hostnames and databases in the shell and work out which preview survives branch deletion.

URL: https://cipi.sh/guides/cipi-academy-panelpreview-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

**Which link should the reviewer open?** Open **Apps → shop → Previews**. The video uses the panel’s demo data. For the shell check use your own test server and replace the example names.

**Video: [Cipi Academy | Two branches, two checkouts](https://cipi.sh/video/cipi-academy-panelpreview.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-panelpreview.vtt, Italian captions: https://cipi.sh/video/cipi-academy-panelpreview.it.vtt)

Two people are testing checkout. One changed the cart. The other fixed tax. Let's make sure each person opens the right version.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-panelpreview-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-panelpreview-tour#t=14) Two checkouts
- [0:24](https://cipi.sh/guides/cipi-academy-panelpreview-tour#t=24) What remains?
- [0:34](https://cipi.sh/guides/cipi-academy-panelpreview-tour#t=34) Review data
- [0:44](https://cipi.sh/guides/cipi-academy-panelpreview-tour#t=44) Check from the CLI
- [0:54](https://cipi.sh/guides/cipi-academy-panelpreview-tour#t=54) Make the call
- [1:04](https://cipi.sh/guides/cipi-academy-panelpreview-tour#t=64) What to remember

[0:00](https://cipi.sh/guides/cipi-academy-panelpreview-tour#t=0) **The case.** The preview has its own database. Check the email, payment and storage services separately. Removing the preview after a review also needs a plan if you have marked it as kept.

## Read the panel

- [0:14](https://cipi.sh/guides/cipi-academy-panelpreview-tour#t=14) **Read one row across.** In the shop, open Previews. Find the branch for the new cart. Follow the row across to its address and database.
- [0:24](https://cipi.sh/guides/cipi-academy-panelpreview-tour#t=24) **Find the Kept badge.** Now look one row down. The tax fix has its own address. The Kept badge means this preview survives branch deletion.
- [0:34](https://cipi.sh/guides/cipi-academy-panelpreview-tour#t=34) **Start with an empty database.** For another review, use New preview. Start with an empty database and sample orders. Check your test mail and payment settings too.

## Check from the command line

[0:44](https://cipi.sh/guides/cipi-academy-panelpreview-tour#t=44) In the terminal, list previews for the shop. Match the branch with the address you saw in the panel. Match the hostname before opening the checkout.

```bash
$ sudo cipi preview list shop
```

[Read the full command reference](https://cipi.sh/docs/preview-environments)

## Make the call

[0:54](https://cipi.sh/guides/cipi-academy-panelpreview-tour#t=54) **Which preview survives branch deletion?** Pause the video and decide which observation supports your answer.

[1:04](https://cipi.sh/guides/cipi-academy-panelpreview-tour#t=64) **The tax fix is kept.** The cart has its own address. Send it only after checking the new cart opens there.

Try exercise 35 — [A private preview and a public check](https://cipi.sh/guides/cipi-academy-web-practice#note-35) — or go back to [the learning paths](https://cipi.sh/academy#path).

## Reference docs

- [Preview environments](https://cipi.sh/docs/preview-environments)
- [Auto-deploy on push](https://cipi.sh/docs/auto-deploy)
- [Panel overview](https://cipi.sh/docs/gui-overview)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
