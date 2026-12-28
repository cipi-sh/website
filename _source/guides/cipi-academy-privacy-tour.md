---
title: "Cipi Academy | The column we missed"
seo_title: "Cipi Academy | The column we missed (video)"
description: A delivery table just gained an address field. Is the next test copy safe to share? Audit the schema, review the rules and inspect a test export.
seo_description: A delivery table just gained an address field. Is the next test copy safe to share? Audit the schema, review the rules and inspect a test export.
lead: A delivery table just gained an address field. Is the next test copy safe to share? Check the data inside the copy.
category: academy
order: 15
published: 2026-12-27
updated: 2026-12-27
video: privacy
keywords: Cipi Academy, Database anonymisation, Cipi 6.1, Audit the schema, Review the rules, Inspect a test export
related:
  - cipi-academy-preview-tour
  - cipi-academy-validate-tour
  - cipi-academy-shell-tour
docs:
  - anonymizer
  - workers
faq:
  - Does the audit catch every address? | An audit can suggest columns from the schema. Free text and nested data still require a human review.
  - Does the check create a dump? | The `--check` option validates and audits. The export is a different step and needs a working queue if queued.
  - Can I follow along without sound? | Yes. Choose English or Italian captions and use the chapter links to replay a step.
---
Our team needs a copy of the shop for testing. Yesterday a migration added a delivery address. Will that field still contain real data? This tour follows [the database anonymisation guide](/docs/anonymizer) through one example.

<cipi-academy video="privacy"></cipi-academy>

This is course 15 of the [Cipi Academy](/academy#privacy). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](#t=0) **Before you start.** Use Laravel with Cipi Agent, the anonymizer enabled and invented addresses in a disposable database.

## 2. Audit the schema

- [0:14](#t=14) **Compare the schema.** In this Laravel project we use the agent to compare the database with our rules. Start with a table of invented customer details. `php artisan cipi:anonymize-audit`  Table → `deliveries` · New field → `address` · Rule → `Missing`.
- [0:24](#t=24) **Look beyond names.** The audit flags columns that look personal. A new field may still need a rule, even when its name looks harmless.  Address → `Direct identifier` · Delivery notes → `Free text` · Metadata → `Nested values`.

## 3. Review the rules

- [0:34](#t=34) **Review the rules.** Review the configuration outside the repository. Add the missing rule and check the free text fields where customers leave instructions.  Section → `transformations` · Table → `deliveries` · address → `fakeParagraph`.
- [0:44](#t=44) **Validate the rules.** Run the check again. It validates the configuration without exporting the database. Next, prepare a sample with recognisable test values. `php artisan cipi:anonymize --check`  Configuration → `Validate` · Schema → `Audit` · Dump created → `No`.

## 4. Inspect a test export

- [0:54](#t=54) **Inspect a sample.** Inspect the exported copy in isolation. Search for the original address, including inside notes and nested data, before you share anything. `php artisan cipi:anonymize`  Source → `Synthetic data` · Export → `Isolated copy` · Search → `Original test address`.
- [1:04](#t=64) **What to check.** Check the data inside the copy. Review notes and nested values before sharing the export.

## Try it on your own app

Give a synthetic delivery a unique street name. Put the same name in a note and a JSON value. After configuring the transformations in `~/.db/anonymization.json`, inspect a private test export for all three occurrences. Keep the export private if even one remains.

Next in the series · [Catch a bad config before a push](/guides/cipi-academy-validate-tour).
