---
title: "Cipi Academy | Access and release checks"
seo_title: "Cipi Academy | Access and release checks"
description: A form disappears, a hostname gives a warning, or a release contains an unexpected change. Find the evidence in the panel and check it over SSH.
seo_description: A form disappears, a hostname gives a warning, or a release contains an unexpected change. Find the evidence in the panel and check it over SSH.
lead: A server can answer correctly while a user sees the wrong form, certificate or release. Check what the user actually reached.
category: academy
order: 62
published: 2026-12-27
updated: 2026-12-27
keywords: Cipi Academy, GUI, CLI, Access and release checks
related:
  - cipi-academy-paneldeploy-tour
  - cipi-academy-panelrouting-tour
  - cipi-academy-diagnostics-practice
docs:
  - api
  - ssl
  - deploy-audit
  - sbom
---
Exercises 62–65 of the [Cipi Academy](/academy#practice). Use a test app and a server you administer. Start in the [web panel](/docs/gui-overview), then connect over SSH to the same managed server. Replace the sample names and paths. Keep any private output on that server.

## 62. Why is there a command instead of a form? {#note-62}

A colleague can see backups but cannot find the form to add a destination. They think their account is broken.

**In the panel.** On the managed server open **API access** and read **What this panel may do to the server**. A server can reserve operations that grant access for its own shell. This control needs Cipi 6.1.0, API 1.65 and panel 5.4 or later.

**Over SSH**

```bash
$ sudo cipi api access-commands
```

**Check your result.** Compare the policy with the text beside the action. If access commands are off, changing the team role will not make the form appear. Ask the server operator to perform the authorised task at the shell. Leave the policy in place.

[Read the docs on REST API](/docs/api)

## 63. Which name is missing from the certificate? {#note-63}

The main domain works over HTTPS. A customer who opens the www address sees a warning before the redirect.

**In the panel.** Open **Domains & SSL** in the app. Write down the exact hostname the customer typed and check that it belongs to this app. Then look for it in the names covered by the certificate.

**Over SSH**

```bash
$ sudo cipi ssl status
```

**Check your result.** Find the app, check the expiry date and compare the uncovered names. A working redirect still requires TLS on the original HTTPS name. Test that address in a new browser session.

[Read the docs on SSL certificates](/docs/ssl)

## 64. Did the rollback change the live commit? {#note-64}

An incident report names the last successful deploy. A colleague remembers a rollback later that evening.

**In the panel.** Open **Deploy** for the test app. Read the audit rows in time order, including failed attempts. Record the release and commit on each side of the rollback.

**Over SSH**

```bash
$ sudo cipi deploy shop --audit --days=7 --json
```

**Check your result.** Find the latest event that changed the live release. Report the identifier and event type. A commit title helps you recognise the change, but its wording can be shared by two commits.

[Read the docs on Deploy audit ledger](/docs/deploy-audit)

## 65. Did a new package ship with the fix? {#note-65}

A developer added a dependency while fixing checkout. The reviewer wants to know whether customers received that version.

**In the panel.** Open **SBOM** for the app. Select the ecosystem, look for the package and note whether development dependencies are included. Keep the release identifier with the version.

**Over SSH**

```bash
$ sudo cipi app sbom shop --json
```

**Check your result.** Compare the commit and package version in the same scope. If the releases differ, refresh the panel before drawing conclusions. A package installed only for development deserves a separate entry in your report.

[Read the docs on SBOM](/docs/sbom)
