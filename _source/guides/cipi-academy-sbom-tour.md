---
title: "Cipi Academy | List the packages in a release"
seo_title: "Cipi Academy | List the packages in a release (video)"
description: Generate an SBOM from a Cipi release. Check Composer and npm packages, compare a previous release and export CycloneDX 1.6 or SPDX 2.3.
seo_description: Generate an SBOM from a Cipi release. Check Composer and npm packages, compare a previous release and export CycloneDX 1.6 or SPDX 2.3.
lead: Read the software bill of materials of shop. Compare Monolog across two releases, include build tools and save the list as CycloneDX or SPDX.
category: academy
order: 8
published: 2026-12-27
updated: 2026-12-27
video: sbom
keywords: cipi app sbom, software bill of materials, CycloneDX, SPDX, Composer, npm, Cipi Academy
related:
  - cipi-academy-audit-tour
  - open-source-licences
  - laravel-security-checklist
docs:
  - sbom
  - deploy-audit
  - deploying
faq:
  - Does Cipi download anything to make the list? | No. It reads package metadata from the release on the server.
  - Can I list a release after cleanup? | The release needs to be on disk. Save its SBOM before cleanup if you need a record.
  - Is --json the CycloneDX file? | No. It is the summary for scripts and the panel. Use --format=cyclonedx for a CycloneDX document.
  - Can I follow along without sound? | Yes. Choose English or Italian captions and use the chapter links to replay a step.
---
A customer asks which version of Monolog is on the site. You have the code on your laptop. The server has the answer for [release 42](/guides/cipi-academy-audit-tour), and for 41 while it is still on disk.

<cipi-academy video="sbom"></cipi-academy>

This is course 08 of the [Cipi Academy](/academy#sbom). The terminal replays output from Cipi 6.1.0 with sample data in a local lab. Try the commands in a test environment.

## 1. Start here

- [0:00](#t=0) **Before you start.** A software bill of materials lists the components in a build. Keep two releases on disk to compare them.

## 2. Read the live release

- [0:14](#t=14) **Start with the heading.** `sudo cipi app sbom shop` reads the live release. Check its number and short commit before looking for Monolog. Our small example has two Composer packages and one npm package in the default report.
- [0:26](#t=26) **Check the sources.** `sudo cipi app sbom shop --json | jq '.sources'` shows the files behind the list. Cipi prefers `vendor/composer/installed.json` and falls back to `composer.lock`. Here the frontend has a `package-lock.json`.

## 3. Compare two lists

- [0:38](#t=38) **Include the build tools.** `sudo cipi app sbom shop --dev` brings the count to four. Vite is marked `dev` in the npm lock file. Its entry tells you how it was declared. Check your build separately to see what the browser downloads.
- [0:50](#t=50) **Read an older release.** `sudo cipi app sbom shop --release=41` finds Monolog 3.8.1. The live release has 3.9.0. You can compare the two without switching the site back.

## 4. Hand over the inventory

- [1:02](#t=62) **Write CycloneDX.** `--format=cyclonedx` sends the document to standard output. Save it and check `bomFormat` and `specVersion`. Here they are CycloneDX and 1.6.
- [1:14](#t=74) **Write SPDX.** With `--format=spdx` the name is `shop-42` and the version is SPDX-2.3. You now have a package inventory. Checking it against known advisories is a separate step.
- [1:26](#t=86) **Check the result.** Keep an inventory for each release.

## Try it on your own app

Work in a private directory with fresh filenames. Replace `42` with a release you still have on the server. Pin both exports to it so a deploy between commands cannot change the comparison.

```bash
$ umask 077
$ sudo cipi app sbom shop --release=42 --format=cyclonedx > shop-42.cdx.json
$ sudo cipi app sbom shop --release=42 --format=spdx > shop-42.spdx.json
$ jq '{bomFormat,specVersion,app:.metadata.component.name}' shop-42.cdx.json
$ jq '{spdxVersion,name}' shop-42.spdx.json
```

Check the source files and any warnings in the table before sending a document to a customer. Archive the export alongside the release record if you will need it after cleanup.

Next in the series · [When the first check fails](/guides/cipi-academy-health-tour).
