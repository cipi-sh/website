# Security Scanner

> Cipi's Security Scanner tests each app over HTTP and from the inside, with Trivy, Nuclei, Gitleaks, WPScan, Semgrep and ZAP: scheduled scans, reports and an issue register.

URL: https://cipi.sh/docs/security-scanner · Last updated: 2026-12-19 · Section: Security

The Security Scanner tests each app **the way an attacker would** — over HTTP, from the outside — and **the way only its host can**: its settings, its PHP, its files, its dependencies. Findings land in one register per app, with a code, a severity and a state that outlives the scans. You turn it on app by app, run it by hand or on a schedule, and get told when something new turns up.

Security Scanner:

```console
$ sudo cipi secscan shop on --schedule=weekly
✓ The Security Scanner is on for 'shop' (Laravel): profile standard, weekly, Monday 03:17; its logs are read for errors every 5 minutes
$ sudo cipi secscan shop scan

Security scan of shop (Laravel, shop.example.com) — 2026-12-18T14:20:31Z
  Grade C (73/100) · profile standard · 84.2s · report 20261218-141907
  Open: 0 critical, 1 high, 0 medium, 1 low — this scan: 2 new, 0 reopened, 0 fixed; 41 checks passed

  HIGH     SHOP-1    Laravel Telescope is public: requests, queries, jobs and mail of the app (new)
  LOW      SHOP-2    No rate limit on any path: a login form can be tried without end (new)
$ sudo cipi secscan shop issue SHOP-2 ack --note='shield harden, this week'
✓ SHOP-2: ack
```

```bash
$ sudo cipi secscan shop on                     # turn it on, install the engines, scan every week
$ sudo cipi secscan shop scan                   # scan now
$ sudo cipi secscan shop                        # grade, open issues, the next scan   (--json)
$ sudo cipi secscan shop issues                 # the register
$ sudo cipi secscan shop issue SHOP-12 ack --note='fixed in the next release'
$ sudo cipi secscan shop report --format=html > report.html
$ sudo cipi secscan                             # every app
```

Nothing is installed in the app and nothing leaves the server: the reports are files on it.

## What it tests

Cipi's own checks come first, in seconds. They follow **the type of the app**.

| | Every app |
| --- | --- |
| **Transport** | The certificate and when it expires, the redirect to HTTPS, HSTS, old TLS versions |
| **Headers and cookies** | Security headers, cookies without `Secure` / `HttpOnly` / `SameSite`, CORS that reflects any origin, `TRACE`, versions announced by the server |
| **Exposure** | Files that shouldn't answer (`.env`, `.git`, dumps, backups), directory listings, source maps — with a fingerprint of the app's own "not found" page, so a friendly 404 isn't a finding |
| **Input** | A value reflected in the page unescaped, a database error in the answer, an open redirect, a forwarded host that the app believes, errors that show a stack trace |
| **Files** | An `.env` anyone on the server can read, code in the web root that shouldn't be there, files the web server can write and run |
| **Posture** | What the server itself knows: is there a backup, a rate limit on the login, [the WAF](https://cipi.sh/docs/shield), [the malware scan](https://cipi.sh/docs/malware-scan) |

| | And for its type |
| --- | --- |
| **Laravel** | `APP_DEBUG` on in production, the environment, a missing or default `APP_KEY`, Telescope, Horizon, Debugbar and Ignition answering to anyone, a Laravel past its security support |
| **Symfony** | `APP_ENV=dev` in production, the profiler answering, a default `APP_SECRET` |
| **WordPress** | Core, plugin and theme updates waiting, `xmlrpc.php`, user names that can be listed, `debug.log` readable, the file editor on, default salts, code in the uploads, inactive plugins left there |
| **PHP** | A PHP past its security support, `display_errors` on |
| **Node, Rust, Go** | Development servers and debug endpoints answering in production, source maps, and the dependencies through the engines below |

Then the engines, chosen by **profile**:

| Profile | Adds | Takes |
| --- | --- | --- |
| `quick` | Cipi's own checks only | Seconds |
| `standard` (the default) | **Trivy** (known vulnerabilities in Composer, npm, Cargo and Go dependencies), **Gitleaks** (secrets committed to the code), **Nuclei** (misconfigurations and exposures), **WPScan** on WordPress | Minutes |
| `deep` | **Nikto**, **Semgrep** (the code read for dangerous patterns), and Nuclei's templates for known vulnerabilities and default logins | Longer |
| `pentest` | **OWASP ZAP**: it follows the app's links and **submits its forms** | By hand only — see [below](https://cipi.sh/docs/security-scanner#pentest) |

`sudo cipi secscan shop on` installs the engines of the profile ([as packages](https://cipi.sh/docs/packages)); `sudo cipi secscan tools` shows which are there and `tools update` refreshes them and their rules.

## A scan only reaches this server

A security scanner that can be pointed anywhere is an attack tool. This one can't be.

- Cipi's own requests go to `127.0.0.1`, with the app's domain as the `Host` and in TLS. **There is no option that names a target.**
- The engines run as an unprivileged user of their own, in a namespace where the app's domains resolve to `127.0.0.1`.
- Cipi's own checks only read: `GET`, `HEAD`, `OPTIONS`, `TRACE`. The engines send what their rules say, without the ones marked intrusive, denial of service or brute force, and without any third party's callback server.

## The register

Every finding becomes an **issue**: `SHOP-12`, a severity (`critical`, `high`, `medium`, `low`), what was found, the evidence, and how to fix it.

```bash
$ sudo cipi secscan shop issues --severity=high
$ sudo cipi secscan shop issue SHOP-12                    # the whole issue, with its history
$ sudo cipi secscan shop issue SHOP-12 ack --note='known, planned for January'
$ sudo cipi secscan shop issue SHOP-7 false-positive --note='test fixture, not a key'
$ sudo cipi secscan shop issue SHOP-7 reopen
```

| State | Means |
| --- | --- |
| `open` | Found, and nobody has looked at it |
| `ack` | You know. It still counts in the grade, and it stops being "new" in notifications |
| `fixed` | A later scan looked for it and didn't find it — or you marked it |
| `false_positive` | Not a problem here. It is never reported again |

The state **outlives the scans**: what is no longer found becomes `fixed` by itself, and what was fixed and comes back is `open` again — and you're told. An issue is only closed by a scan that actually looked for it: a `quick` scan doesn't close what only `deep` finds.

Each scan gives the app a **grade**, A to F, from a score out of 100: every open issue takes points by its severity — 50 for a critical one, 25 for a high, 8 for a medium, 2 for a low. One critical issue alone takes an app from A to D; two, to F.

## Reports

```bash
$ sudo cipi secscan shop reports                          # every report kept
$ sudo cipi secscan shop report                           # the last one, as text
$ sudo cipi secscan shop report 20261218-031502 --format=json
$ sudo cipi secscan shop report --format=md > report.md
$ sudo cipi secscan shop report --format=html > report.html
```

A report is **JSON** — every check that ran, passed, failed or was skipped and why, every finding with its evidence — kept in `/var/lib/cipi/secscan/<app>/reports`. The same report comes as text, Markdown, or one page of HTML made to be printed: *Print → Save as PDF* in any browser gives the PDF for a client or an audit.

## On a schedule, with notifications

```bash
$ sudo cipi secscan shop on --schedule=daily --at=03:30 --profile=standard
$ sudo cipi secscan shop set schedule=weekly day=mon notify=always min_severity=high
$ sudo cipi secscan shop set schedule=off          # only by hand
```

| Setting | Values | Default |
| --- | --- | --- |
| `profile` | `quick`, `standard`, `deep` | `standard` |
| `schedule` | `daily`, `weekly`, `monthly`, `off` (with `at=HH:MM`, `day=mon…sun` or `1…28`) | `weekly` |
| `notify` | `issues` (only when something is new or back), `always` (every scan), `off` | `issues` |
| `min_severity` | The lowest severity worth a notification | `low` |
| `errors` | `on`, `off` — [the app's own errors](https://cipi.sh/docs/security-scanner#errors) | `on` |

Notifications go where [Cipi's notifications](https://cipi.sh/docs/notifications) go — email, Slack, Telegram, a webhook — with two triggers of their own: `secscan_issue` (something new or back) and `secscan_report` (a scan ended).

## The app's own errors

The same register holds what the app itself reports. Every five minutes Cipi reads what the app's logs have said since last time — Laravel's and Symfony's logs, WordPress' `debug.log`, Nginx's error log with PHP's fatal errors and the 502s, the process log of a Node, Rust or Go app — and keeps **one issue per error**, however many times it happens.

```bash
$ sudo cipi secscan shop errors
  CODE       SEVERITY  STATE           TIMES ISSUE
  SHOP-31    high      open            214   Illuminate\Database\QueryException: SQLSTATE[HY000] [2002] Connection refused
```

You get a notification when an error is **new**, or back after a week without it — not one per occurrence. Nothing is installed in the app, and errors are not part of the security grade. For errors with their stack, context and users, across servers, there's still [Boogle](https://cipi.sh/guides/boogle-laravel-monitoring).

## The pentest profile

```bash
$ sudo cipi secscan shop scan --profile=pentest --yes
```

`pentest` adds OWASP ZAP's spider and active scan. It follows links and **submits forms with attack payloads, on the live app**: it can create records, send the emails a form sends, fill a table with junk.

So it is asked for **by hand, with `--yes`**, and it can't be put on a schedule. Run it on staging, or on production in a quiet hour with a backup taken. An AI agent connected through [MCP](https://cipi.sh/docs/mcp) can start a scan, but is never given this profile.

## What it is not

An automated scan finds the common mistakes and the known vulnerabilities. It doesn't find a flaw in your business logic — a discount applied twice, another customer's invoice behind a guessable number — and it doesn't replace a review of the code or a penetration test by a person. Every report says so.

It's also not [`cipi scan`](https://cipi.sh/docs/malware-scan): that one is the nightly malware scan of the uploads and the integrity check of the release's files.

![The Security scanner tab of an app in the panel: grade D, 53 of 100 at the last scan two days ago, one high issue open, two medium and three low, one kind of error from the app's logs; a deep scan every week on Monday at 03:30, a notification when something new is found, the app's own errors read too; Scan now with the engines nuclei, testssl and trivy; the register of issues starting with SHOP-1, high](https://cipi.sh/img/gui/app-scanner-light.webp)

*An app's **Security scanner** tab: the grade, the schedule and what is notified, a scan now, and the register of issues — each with its code, kept until a scan no longer finds it.*

## From the API, the SDK and cipi-cli

| | |
| --- | --- |
| **[REST API](https://cipi.sh/docs/api)** | `GET /api/secscan`; `GET|POST|PUT|DELETE /api/apps/{name}/secscan`; `POST …/secscan/scan` `{profile}`; `GET …/secscan/issues`, `PUT …/secscan/issues/{code}` `{status, note}`; `GET …/secscan/reports`, `…/reports/{id}`, `…/report` (the last), `…/reports/{id}/page?format=html|md|text`; `GET …/secscan/errors`; `GET /api/secscan/tools`. Abilities `secscan-view`, `secscan-manage` |
| **[PHP SDK](https://cipi.sh/docs/php-sdk)** | `$cipi->securityScanner()->scan('shop', 'deep')`, `->issues('shop', severity: 'high')`, `->markIssue('shop', 'SHOP-12', 'ack', 'planned')`, `->latestReport('shop')`, `->reportPage('shop', $id, 'html')` |
| **[cipi-cli](https://cipi.sh/docs/cli-client)** | `cipi-cli secscan scan shop`, `secscan issues shop`, `secscan issue shop SHOP-12 ack`, `secscan report shop`, `secscan page shop <id> --format html` |
| **[MCP](https://cipi.sh/docs/mcp)** | An agent can list the apps, start a `quick`, `standard` or `deep` scan, read the issues, the errors and a report, and mark an issue |

A scan from the API is a job: the answer is the job's id, and the job ends with the report's summary — grade, new, reopened and fixed issues.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
