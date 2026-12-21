# SBOM

> A software bill of materials of every app, read from what is deployed: Composer, Cargo, Go, npm and WordPress, as CycloneDX 1.6 or SPDX 2.3 documents.

URL: https://cipi.sh/docs/sbom · Last updated: 2026-12-21 · Section: Security

An **SBOM** (software bill of materials) is the list of everything an app runs: every package, its exact version and its licence. When a vulnerability is published you look it up in the list instead of searching servers, and a customer, an auditor or a regulation can ask for it — the EU Cyber Resilience Act does, and so does the CADA proposal for its higher levels. `sudo cipi app sbom` writes it for any app, from what is actually deployed.

```bash
$ sudo cipi app sbom shop                                  # a table, by ecosystem
$ sudo cipi app sbom shop --format=cyclonedx > shop.cdx.json
$ sudo cipi app sbom shop --format=spdx --output=/root/sbom/
$ sudo cipi app sbom shop --dev                            # development packages too
$ sudo cipi app sbom shop --release=20261201080000         # a release kept on the server
$ sudo cipi app sbom shop --json                           # a summary, for scripts
```

```text
SBOM — shop, release 20261209101500 (a1b2c3d4e5f6)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  composer
    laravel/framework                                v12.41.1             MIT
    league/dual                                      1.0.0+build.5        MIT OR Apache-2.0
    monolog/monolog                                  3.9.0                MIT

  npm
    lodash                                           4.17.21              MIT
    @vue/shared                                      3.5.13               MIT

  5 component(s) — composer 3, npm 2
  Read from: vendor/composer/installed.json, package-lock.json
```

## What it reads

Cipi reads the files the package managers left in the release. It never runs Composer, Cargo, Go or npm, and it never goes to the network, so the list is what is on the server, not what a registry says today.

| Ecosystem | Read from | Apps |
| --- | --- | --- |
| `composer` | `vendor/composer/installed.json` (what is installed), else `composer.lock` | Laravel, Symfony, WordPress with Bedrock or Radicle, a custom app with a `vendor/` |
| `cargo` | `Cargo.lock`: every crate with its SHA-256 checksum, a git crate with its commit | [Laravel Rust](https://cipi.sh/docs/laravel-rust) |
| `go` | `go version -m bin/app`: the modules inside the binary that is serving, and the Go it was built with; else `go.mod` | [Laravel Go](https://cipi.sh/docs/laravel-go) |
| `npm` | `package-lock.json`, lockfile 1, 2 and 3 | [Node apps](https://cipi.sh/docs/node-apps), and the frontend of any app |
| `wordpress` | WordPress itself (`wp-includes/version.php`), plugins, must-use plugins and themes from their headers | [WordPress apps](https://cipi.sh/docs/wordpress-apps): classic, Bedrock, Radicle |

- **Development packages** (PHPUnit, Vite…) are left out: a production release does not run them. `--dev` adds them, marked as such.
- **A plugin Composer installed** (wpackagist, Bedrock) is listed once, as the Composer package.
- **WordPress core** carries its CPE, which is what the NVD uses for its advisories; every other component carries a [purl](https://github.com/package-url/purl-spec) (`pkg:composer/laravel/framework@v12.41.1`, `pkg:npm/%40vue/shared@3.5.13`, `pkg:cargo/serde@1.0.219`, `pkg:golang/…`).
- **What can't be listed is said**: a `composer.json` without a lock file or `vendor/`, a `Cargo.toml` without `Cargo.lock`, a `go.mod` read because there was no binary, a `yarn.lock`, `pnpm-lock.yaml` or `bun.lock` (not read). Commit your lock files.

## Formats

| `--format` | What you get | Read by |
| --- | --- | --- |
| `table` (default) | The components by ecosystem, with versions and licences | You |
| `cyclonedx` | **CycloneDX 1.6** JSON. The app is the `metadata.component`, its version the short commit, with `cipi:release`, `cipi:commit` and `cipi:kind` properties; the repository URL without credentials | Dependency-Track, OSV-Scanner, Grype, Trivy |
| `spdx` | **SPDX 2.3** JSON (ISO/IEC 5962): `SPDXRef-App` depends on each package | Tools and customers that ask for SPDX |
| `--json` | Cipi's summary: release, commit, counts per ecosystem, one line per component | Scripts, the panel |

`--output=<file>` writes the document to a file; `--output=<folder>` names it `<app>-<release>.cdx.json` (or `.spdx.json`). Without it, the document goes to standard output.

## Check it for vulnerabilities

The SBOM is a list; matching it against advisories is the job of a scanner. Two common ways:

```bash
$ sudo cipi app sbom shop --format=cyclonedx > shop.cdx.json
$ osv-scanner scan --sbom=shop.cdx.json        # on your laptop or in CI
$ grype sbom:shop.cdx.json
```

Or upload the CycloneDX file to a [Dependency-Track](https://dependencytrack.org/) server after each deploy, which keeps watching it and alerts you when a new advisory matches. On the server, [Hackly](https://cipi.sh/guides/hackly-security-scanning) and `composer audit` cover the PHP side.

## From the panel, the API and the CLI

| Where | How |
| --- | --- |
| Panel | An app's **SBOM** section (in the Security group, beside the Security scanner): the components by ecosystem, development packages on request, and a download of the CycloneDX or SPDX document |
| REST API | `GET /api/apps/{name}/sbom?format=summary\|cyclonedx\|spdx&dev=1&release=…` — ability `apps-view` ([API](https://cipi.sh/docs/api#endpoints-sbom)) |
| MCP | `AppSbom`, read-only, a summary by default |
| `cipi-cli` | `cipi-cli apps sbom shop -o shop.cdx.json` ([CLI client](https://cipi.sh/docs/cli-client#sbom)) |
| PHP SDK | `$cipi->sbom()->cyclonedx('shop')` ([PHP SDK](https://cipi.sh/docs/php-sdk#sbom)) |

`--output` is refused when the command comes from the panel's API: the document always goes back over HTTPS, never into a file on the server.

## In the compliance report

[`sudo cipi compliance report`](https://cipi.sh/docs/compliance) puts the CycloneDX SBOM of every app with a live release into its evidence bundle (`evidence/sbom/`), and the `sbom` control says which apps could not be listed completely. It maps to NIS2 Article 21(2)(d) and (e), ISO 27001 A.5.9 and A.8.8, and the asset inventory of Implementing Regulation (EU) 2024/2690. How this fits the regulations is in [NIS2, CADA and GDPR on your own servers](https://cipi.sh/guides/nis2-cada-gdpr-hosting-compliance).

> [!NOTE]
> Files are read as the app's Linux user, so an app can't trick root into reading a file it couldn't read itself (a lock file that is a symlink to `/etc/shadow` is simply "permission denied"). Nothing is changed and nothing is installed.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
