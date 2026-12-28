# Cipi Academy | One minute before the import

> An import changed every price at 11:42. Can you see the old prices without stopping orders? Check coverage, recover a copy and compare one price.

URL: https://cipi.sh/guides/cipi-academy-pitr-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

At eleven forty-two, an import changed every price in our test shop. We need the prices from one minute earlier. This tour follows [the point-in-time recovery guide](https://cipi.sh/docs/point-in-time-recovery) through one example.

**Video: [Cipi Academy | One minute before the import](https://cipi.sh/video/cipi-academy-pitr.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-pitr.vtt, Italian captions: https://cipi.sh/video/cipi-academy-pitr.it.vtt)

An import changed every price at 11:42. Can you see the old prices without stopping orders? Recover beside the live database.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-pitr-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-pitr-tour#t=14) The recovery window
- [0:24](https://cipi.sh/guides/cipi-academy-pitr-tour#t=24) Choose the base
- [0:34](https://cipi.sh/guides/cipi-academy-pitr-tour#t=34) Create a copy
- [0:44](https://cipi.sh/guides/cipi-academy-pitr-tour#t=44) Compare one item
- [0:54](https://cipi.sh/guides/cipi-academy-pitr-tour#t=54) Plan a correction
- [1:04](https://cipi.sh/guides/cipi-academy-pitr-tour#t=64) What to check

This is course 11 of the [Cipi Academy](https://cipi.sh/academy#pitr). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](https://cipi.sh/guides/cipi-academy-pitr-tour#t=0) **Before you start.** Use a MariaDB test server with recovery already enabled. Pick a timestamp covered by its base and logs.

## 2. Check coverage

- [0:14](https://cipi.sh/guides/cipi-academy-pitr-tour#t=14) **The recovery window.** Point in time recovery was already on. We have a database copy from last night, and a log of every change since then. `sudo cipi db pitr`  Binary log → `Enabled` · Base → `Before import` · Target → `11:41`.
- [0:24](https://cipi.sh/guides/cipi-academy-pitr-tour#t=24) **Choose the base.** List the recovery points for the shop. Find a base before the import and make sure the log covers the time we need. `sudo cipi db pitr points shop`  Example date → `2026-12-18` · Base → `02:00` · Import → `11:42`.

## 3. Recover a copy

- [0:34](https://cipi.sh/guides/cipi-academy-pitr-tour#t=34) **Create a copy.** Choose eleven forty-one and a fresh database name. The server loads the base and replays the log up to that moment. `sudo cipi db pitr recover shop --to='2026-12-18 11:41:00' --as=shop_before_import`  Source → `shop` · Copy → `shop_before_import` · Replay until → `11:41:00`.
- [0:44](https://cipi.sh/guides/cipi-academy-pitr-tour#t=44) **Compare one item.** Keep the new credentials private. In a separate session, read one product from the recovered copy and compare the price.  Product → `SKU-202` · shop → `2.50` · shop_before_import → `25.00`.

## 4. Compare one price

- [0:54](https://cipi.sh/guides/cipi-academy-pitr-tour#t=54) **Plan a correction.** There's the old price. The live shop still has today's orders. Use the copy to plan a correction for just the affected rows.  Old price → `Recovered` · Recent orders → `Still live` · Next step → `Review changed rows`.
- [1:04](https://cipi.sh/guides/cipi-academy-pitr-tour#t=64) **What to check.** Recover beside the live database. Keep later orders when correcting the affected prices.

## Try it on your own app

Use a timestamp covered by your test server and an unused database name. Put a recognisable value in one row and change it later. Recover between those writes. Read both copies with separate connections and check the newer value remains in the live test database.

Next in the series · [Can we get one file back?](https://cipi.sh/guides/cipi-academy-backup-tour).

## Reference docs

- [Point-in-time recovery](https://cipi.sh/docs/point-in-time-recovery)
- [Safe deploy & DB snapshots](https://cipi.sh/docs/safe-deploy)

## Questions

### Can I turn recovery on after an incident?

Recovery needs a base before the incident and the log covering the interval. Turning it on now cannot recreate earlier changes.

### Does the shop switch databases?

Recovery creates a separate database with its own credentials. Leave the live connection alone while you compare the rows.

### Can I follow along without sound?

Yes. Choose English or Italian captions and use the chapter links to replay a step.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
