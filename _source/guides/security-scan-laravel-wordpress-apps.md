---
title: "Scan your own Laravel, WordPress and PHP apps for security problems, on a schedule"
seo_title: "Security scanning for Laravel, WordPress and PHP apps on your server | Cipi"
description: "How to test every app on your server the way an attacker would and the way only its host can: turn on scheduled security scans per app, read the report and the grade, work through the register of issues (fix, acknowledge, false positive), fix the findings every project has — debug mode, exposed files, missing headers, outdated dependencies, secrets in the repository — hand a PDF to a client, and run a deeper scan before a launch."
seo_description: "Schedule security scans for Laravel, WordPress and PHP apps on your VPS: reports, a grade, an issue register, and how to fix the usual findings."
lead: "Most breaches aren't clever. They're APP_DEBUG left on, a .env.bak in the web root, a plugin two versions behind. A scan finds those in minutes — if someone runs it. So make the server run it, every week, and tell you only when something is new."
category: security
order: 9
published: 2026-12-18
updated: 2026-12-18
howto: yes
keywords: laravel security scan, wordpress vulnerability scan server, php security scanner self hosted, trivy composer vulnerabilities, nuclei scan own site, gitleaks secrets laravel, owasp zap laravel, security report pdf client, app_debug production check
docs:
  - security-scanner
  - shield
  - malware-scan
  - notifications
  - compliance
related:
  - laravel-security-checklist
  - waf-rate-limiting-laravel-wordpress
  - hackly-security-scanning
  - checkpoint-laravel-sast-ci
faq:
  - Is it safe to scan a production site? | The quick, standard and deep profiles are made for it: Cipi's own checks only read, and the engines run without the tests marked intrusive, denial of service or brute force. The pentest profile is different — it submits forms on the live app — and is only ever run by hand.
  - Can it be used to scan someone else's site? | No, by construction. Every request goes to 127.0.0.1 with one of the server's own domains. There is no option that names another target.
  - How is this different from Hackly? | Hackly is a product of its own that scans any site from outside, across servers. The Security Scanner is built into the server and adds what only the host can see — the app's settings, its PHP, its files, its dependencies. They use the same engines.
  - What does the grade mean? | A score out of 100, minus points for every open issue by severity (50 critical, 25 high, 8 medium, 2 low), shown as A to F. It's a way to see the direction over time, not a certificate.
  - Does a clean scan mean the app is secure? | It means the common mistakes and the known vulnerabilities weren't found. It can't find a flaw in your business logic. Every report says so, and you should say so to a client too.
  - How long are reports kept? | On the server, in /var/lib/cipi/secscan, until you purge them. The register of issues keeps its history — when each was found, acknowledged, fixed, reopened.
---
Ask a developer when their app was last scanned for security problems and the honest answer is usually "before launch" or "never". Not because it's hard — because nobody owns it. This guide gives the job to the server.

## 1. Turn it on for an app {#on}

```bash
$ sudo cipi secscan shop on
```

That installs the scan engines, scans every week at night, and notifies you when something is **new**. It's per app: turn it on for the ones that matter, in the order they matter.

```bash
$ sudo cipi secscan shop on --schedule=daily --at=03:30 --notify=issues --min-severity=medium
$ sudo cipi secscan                 # every app: on or off, last grade, open issues, next scan
```

## 2. Run the first scan {#scan}

```bash
$ sudo cipi secscan shop scan
```

A few minutes later:

```
Security scan of shop (Laravel, shop.example.com) — 2026-12-18T14:20:31Z
  Grade D (59/100) · profile standard · 84.2s · report 20261218-141907
  Open: 0 critical, 1 high, 2 medium, 0 low — this scan: 3 new, 0 reopened, 0 fixed; 38 checks passed

  HIGH     SHOP-1    Laravel Telescope is public: requests, queries, jobs and mail of the app (new)
  MEDIUM   SHOP-2    guzzlehttp/psr7 2.4.0: 1 known vulnerability, the worst medium (new)
  MEDIUM   SHOP-3    Cookies without Secure (new)
```

The first scan of a real project always finds something. That's the point.

## 3. Work the register {#register}

Every finding is an issue with a code that it keeps forever.

```bash
$ sudo cipi secscan shop issues
$ sudo cipi secscan shop issue SHOP-1          # what, where, the evidence, how to fix it
```

For each one, one of three things is true:

| It is | Do | Then |
| --- | --- | --- |
| **Real, and you can fix it now** | Fix it, deploy, scan again | The next scan closes it by itself |
| **Real, and it has to wait** | `issue SHOP-2 ack --note='composer update planned 8 Jan'` | It stays in the grade, stops being "new" |
| **Not a problem here** | `issue SHOP-7 false-positive --note='a fixture, not a real key'` | Never reported again |

You don't mark things fixed by hand: a scan that looks and doesn't find it does that. And if it comes back three months later — a deploy that reverted a setting — it reopens and you're told.

## 4. Fix what every project has {#fixes}

The findings repeat from project to project. The usual ones, and the fix:

**Debug mode in production** (critical). `APP_DEBUG=true` shows your `.env` to anyone who causes an error.

```bash
$ sudo cipi app env shop          # APP_ENV=production, APP_DEBUG=false
$ sudo cipi deploy shop
```

**Telescope, Horizon, Debugbar answering to anyone** (high). Gate them:

```php
// app/Providers/TelescopeServiceProvider.php
Gate::define('viewTelescope', fn ($user) => in_array($user->email, ['you@example.com']));
```

Or close the path to your address: `sudo cipi shield shop ip allow '/telescope*' 203.0.113.7`. Debugbar belongs in `require-dev`.

**Files that shouldn't answer** (high). A `.env.bak`, a `dump.sql`, a `.git` folder in the web root. Delete them — and stop them coming back: `sudo cipi shield shop block add '/*.sql' '/*.bak'`.

**Dependencies with known vulnerabilities** (by severity). The issue lists the package and the fixed version:

```bash
$ composer update vendor/package --with-dependencies
$ npm audit fix
```

**A secret committed to the repository** (high). Gitleaks found a key in the history. Removing the line isn't enough — the key is in every clone. **Rotate it**, then remove it.

**Security headers and cookie flags** (medium, low). In Laravel, `SESSION_SECURE_COOKIE=true` and a small middleware for the headers:

```php
$response->headers->set('X-Content-Type-Options', 'nosniff');
$response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
$response->headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
```

**WordPress: updates waiting, `xmlrpc.php`, users listed** — [update with a snapshot](/guides/wordpress-updates-rollback-agencies), `sudo cipi shield blog block add /xmlrpc.php`, and a WPScan token (`sudo cipi secscan wpscan-token`) so plugin vulnerabilities are named by CVE.

**No rate limit on the login, no WAF** (low) — one command: [`sudo cipi shield shop harden`](/guides/waf-rate-limiting-laravel-wordpress).

Scan again. Watch the grade move.

## 5. A report for someone else {#report}

```bash
$ sudo cipi secscan shop report --format=html > shop-security-2026-12.html
```

Open it, *Print → Save as PDF*. One page per section: the grade, what was tested, every finding with its evidence and remedy, what passed, and the scope of the test. It's what you send to a client who asks "is it secure?", or attach to an audit.

The same report is JSON (`--format=json`) for your own dashboard, and Markdown for a ticket.

## 6. Before a launch: go deeper {#deep}

```bash
$ sudo cipi secscan staging scan --profile=deep
```

`deep` adds Nikto, Semgrep — which reads your code for dangerous patterns — and Nuclei's templates for known vulnerabilities. It takes longer; run it before a release, on staging.

And once, on staging, before something goes public:

```bash
$ sudo cipi secscan staging scan --profile=pentest --yes
```

`pentest` adds OWASP ZAP's active scan: it crawls the app and **submits every form with attack payloads**. On staging that's exactly what you want. On production it creates junk records and sends the emails your forms send — which is why it asks for `--yes` and can't be scheduled.

## 7. The same register catches errors {#errors}

With the scanner on, Cipi also reads the app's own logs every five minutes and keeps **one issue per error**, however often it happens:

```bash
$ sudo cipi secscan shop errors
```

A new exception in production reaches you as one notification, not a thousand. It's not a replacement for an error tracker with stack traces and users — but it's on from the first minute, with nothing installed in the app.

## A routine that sticks {#routine}

```flow
Weekly scan | standard profile, at night
> You hear about it only when something is new or back.
New issue | a notification with its code
> Fix, acknowledge with a date, or mark as a false positive.
Monthly | the report as a PDF
> For the client, the audit, or just the record.
Before a release | deep, on staging
> And pentest, once, before a launch.
```

Automated scans find the mistakes everyone makes. For what only a person finds — whether customer A can open customer B's invoice — you still need a review of the code or a penetration test. The scan makes sure that when you pay for one, they don't spend the first day finding `APP_DEBUG=true`.
