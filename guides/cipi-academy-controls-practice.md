# Cipi Academy | Access and release checks

> A form disappears, a hostname gives a warning, or a release contains an unexpected change. Find the evidence in the panel and check it over SSH.

URL: https://cipi.sh/guides/cipi-academy-controls-practice · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

Exercises 62–65 of the [Cipi Academy](https://cipi.sh/academy#practice). Use a test app and a server you administer. Start in the [web panel](https://cipi.sh/docs/gui-overview), then connect over SSH to the same managed server. Replace the sample names and paths. Keep any private output on that server.

## 62. Why is there a command instead of a form?

A colleague can see backups but cannot find the form to add a destination. They think their account is broken.

**In the panel.** On the managed server open **API access** and read **What this panel may do to the server**. A server can reserve operations that grant access for its own shell. This control needs Cipi 6.1.0, API 1.65 and panel 5.4 or later.

**Over SSH**

```bash
$ sudo cipi api access-commands
```

**Check your result.** Compare the policy with the text beside the action. If access commands are off, changing the team role will not make the form appear. Ask the server operator to perform the authorised task at the shell. Leave the policy in place.

[Read the docs on REST API](https://cipi.sh/docs/api)

## 63. Which name is missing from the certificate?

The main domain works over HTTPS. A customer who opens the www address sees a warning before the redirect.

**In the panel.** Open **Domains & SSL** in the app. Write down the exact hostname the customer typed and check that it belongs to this app. Then look for it in the names covered by the certificate.

**Over SSH**

```bash
$ sudo cipi ssl status
```

**Check your result.** Find the app, check the expiry date and compare the uncovered names. A working redirect still requires TLS on the original HTTPS name. Test that address in a new browser session.

[Read the docs on SSL certificates](https://cipi.sh/docs/ssl)

## 64. Did the rollback change the live commit?

An incident report names the last successful deploy. A colleague remembers a rollback later that evening.

**In the panel.** Open **Deploy** for the test app. Read the audit rows in time order, including failed attempts. Record the release and commit on each side of the rollback.

**Over SSH**

```bash
$ sudo cipi deploy shop --audit --days=7 --json
```

**Check your result.** Find the latest event that changed the live release. Report the identifier and event type. A commit title helps you recognise the change, but its wording can be shared by two commits.

[Read the docs on Deploy audit ledger](https://cipi.sh/docs/deploy-audit)

## 65. Did a new package ship with the fix?

A developer added a dependency while fixing checkout. The reviewer wants to know whether customers received that version.

**In the panel.** Open **SBOM** for the app. Select the ecosystem, look for the package and note whether development dependencies are included. Keep the release identifier with the version.

**Over SSH**

```bash
$ sudo cipi app sbom shop --json
```

**Check your result.** Compare the commit and package version in the same scope. If the releases differ, refresh the panel before drawing conclusions. A package installed only for development deserves a separate entry in your report.

[Read the docs on SBOM](https://cipi.sh/docs/sbom)

## Reference docs

- [REST API](https://cipi.sh/docs/api)
- [SSL certificates](https://cipi.sh/docs/ssl)
- [Deploy audit ledger](https://cipi.sh/docs/deploy-audit)
- [SBOM](https://cipi.sh/docs/sbom)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
