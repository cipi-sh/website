---
title: "NIS2, CADA and GDPR on your own servers: what Cipi covers and what stays yours"
seo_title: "NIS2, CADA and GDPR for self-hosted Laravel and PHP | Cipi"
description: "How the rules that reach hosting in Europe (NIS2 and its Implementing Regulation, GDPR, the Cyber Resilience Act and the proposed CADA) map to a Laravel or PHP server run with Cipi: logs and how long to keep them, audit trails, incident deadlines, SBOMs, data location, and the evidence an auditor asks for."
seo_description: "NIS2, GDPR, CRA and the CADA proposal mapped to a self-hosted Laravel and PHP server: log retention, audit trails, incident deadlines, SBOMs and audit evidence."
lead: "European rules now ask hosting for things you can prove: who did what on a server, how long logs are kept and that nobody edited them, what software runs, where the data is, and how fast you can report an incident. Here is what each rule asks, how Cipi answers it, and what no tool can do for you."
category: security
order: 7
published: 2026-12-09
updated: 2026-12-10
keywords: nis2 hosting, nis2 laravel server, implementing regulation 2024/2690, nis2 article 21, nis2 incident 24 hours 72 hours, cada cloud and ai development act, gdpr log retention, gdpr ip address logs, sbom laravel, cyclonedx php composer, cyber resilience act sbom, garante amministratori di sistema log, d.lgs. 138/2024 acn, self-hosted eu data sovereignty
docs:
  - compliance
  - log-retention
  - sbom
  - deploy-audit
  - api
  - security-model
related:
  - cipi-enterprise
  - laravel-security-checklist
  - anonymized-database-dumps
faq:
  - Does Cipi make us NIS2 compliant? | No tool can. NIS2 asks for organisational measures too: risk analysis, policies, training, supplier management, management accountability. Cipi covers the technical measures on the servers it runs and gives you evidence for them, mapped to Article 21(2) and to Implementing Regulation (EU) 2024/2690.
  - We are a small agency hosting our clients' sites. Does NIS2 apply to us? | Managed service providers fall under NIS2 from medium size up (roughly 50 employees or more than €10 million turnover), so most small agencies are not in scope directly. Many of your clients may be, and they must manage the security of their suppliers (Article 21(2)(d)): expect their questionnaires and contract clauses. Your national authority or counsel can confirm your case.
  - Is the CADA already law? | No. The Cloud and AI Development Act is a proposal the European Commission presented on 3 June 2026, still being negotiated by the Council and the Parliament. Cipi's report shows where a server stands against its first levels as proposed: read it as orientation, not compliance.
  - How long does GDPR say to keep logs? | GDPR sets no number. Personal data, and IP addresses are personal data, must be kept no longer than needed for the purpose, and you must be able to justify the period. Cipi keeps web logs 90 days and security and admin logs a year by default, and `sudo cipi compliance retention set` changes each class.
  - Why can't I keep admin logs for less than six months? | In Italy the data protection authority's 2008 measure on system administrators requires their access logs to be kept at least six months, complete and unalterable. Elsewhere, incident investigations need that history too. `--force` allows down to 30 days if your own policy says so.
  - Can root tamper with the logs? | Root can do anything on a server. Hash chains and the nightly seal make any change detectable, and their latest hashes go to syslog. Forwarding syslog off the server is what makes them tamper-evident against root as well.
  - Does Cipi send data anywhere? | No telemetry, no account, no control plane. Alerts, backups and forwarded logs go only to destinations you configure.
  - Does the SBOM include the operating system? | No: it covers what your apps bring (Composer, Cargo, Go modules, npm, WordPress core, plugins and themes). Ubuntu's packages are covered by its security updates, which `sudo cipi compliance` checks under `patching`.
  - Is this legal advice? | No. It explains how these rules map to what Cipi does on a server. Check what applies to your organisation with your DPO, counsel or national authority.
---
Five years ago a Laravel server needed a firewall, backups and HTTPS. Today a customer under NIS2 sends a security questionnaire, an auditor asks for six months of admin logs that nobody could have edited, a public tender asks where the data lives and who controls the provider, and a vulnerability report starts a 24-hour clock. None of this needs a bigger platform. It needs a server that **records the right things, keeps them for the right time, and can prove it**. That is what this guide is about.

> [!note] This is how the rules map to a server run with Cipi, written by its maintainers. It is not legal advice, and Cipi is software you run, not a certified service. Use it to prepare your evidence; check what applies to your organisation with your DPO, counsel or national authority.

## In 30 seconds {#summary}

| Rule | What it asks of hosting | What Cipi gives you |
| --- | --- | --- |
| **NIS2** (Directive (EU) 2022/2555) and **Implementing Regulation (EU) 2024/2690** | Security measures in ten areas (Article 21), incidents reported in 24 h / 72 h / one month (Article 23); for cloud, data centre and managed service providers, a detailed technical annex | 23 controls checked read-only and mapped to every letter of Article 21(2) and to the Annex; an [incident timeline](/docs/compliance#timeline) with the deadlines |
| **GDPR** | Security of processing, personal data kept no longer than needed, breaches notified in 72 h, care with where data goes | Log [retention per class](/docs/log-retention), web logs 90 days by default; encryption at rest; data where you put it, no telemetry; [anonymised dumps](/guides/anonymized-database-dumps) for developers |
| **Italy**: Garante 2008 on system administrators, D.Lgs. 138/2024 | Admin access logs kept at least six months, complete, unalterable; NIS2 as transposed, with ACN as authority | Security and admin logs a year by default, never under six months without `--force`; nightly [log seal](/docs/compliance#seal); root's copy of the [API's audit trail](/docs/api#audit-trail) |
| **Cyber Resilience Act** (Regulation (EU) 2024/2847) | For software products sold in the EU: an SBOM, vulnerability handling, reporting | [`sudo cipi app sbom`](/docs/sbom): CycloneDX 1.6 or SPDX 2.3 of every app |
| **CADA** (proposal, COM(2026) 502) | For cloud services bought by public bodies: sovereignty assurance levels | A report section that says where the server stands against the first levels, and what is the provider's to prove |

```flow
Scope | who is in | #scope
NIS2 | Article 21 | #nis2
Incidents | 24 h, 72 h | #incidents
Logs | kept, sealed | #logs
SBOM | what runs | #sbom
GDPR | your data | #gdpr
CADA | a proposal | #cada
Set up | 15 minutes | #setup
```

## Who is in scope {#scope}

| You are | NIS2 | What reaches you anyway |
| --- | --- | --- |
| A company in a NIS2 sector (energy, transport, health, digital infrastructure, ICT service management, manufacturing, food, digital providers…), medium-sized or larger | **In scope**, as an *essential* or *important* entity: Article 21 measures, Article 23 reporting, registration with your national authority | GDPR for any personal data |
| A cloud, data centre or managed service provider of that size | In scope, **and** Implementing Regulation 2024/2690 tells you in detail what the measures are | GDPR as a processor for your customers' data |
| A small agency or freelancer running servers for clients | Usually **not directly** in scope (size) | Your clients' supply-chain duties (Article 21(2)(d)): questionnaires, contract clauses, audits — and GDPR as their processor |
| A company that sells software (a plugin, a product with digital elements) in the EU | — | The **CRA**: an SBOM and vulnerability handling, reporting from 11 September 2026 and the full obligations from 11 December 2027 |
| A provider bidding for public cloud contracts | — | The **CADA**, if and when it becomes law |

Whatever the box, the technical work on the server is the same: control access, record what happens, keep records for a justified time, prove they weren't changed, know what software runs, report fast. The rest of this guide goes through it.

## NIS2 Article 21, letter by letter {#nis2}

Article 21(2) lists ten areas of measures, (a) to (j). Implementing Regulation (EU) 2024/2690 spells them out for digital infrastructure and ICT service providers (cloud, data centres, managed services, DNS, marketplaces and others) and is, for anyone else, the most precise reading of what "appropriate measures" means for a server. Cipi maps each of its controls to both:

```bash
$ sudo cipi compliance controls --framework=nis2
```

| Article 21(2) | What it asks | On a Cipi server | Yours |
| --- | --- | --- | --- |
| **(a)** Risk analysis and security policies | A documented approach to risk | The report is an input to it | The analysis and the policies |
| **(b)** Incident handling | Detect, log, respond | Log forwarding check, monitoring and alerts, [retention](/docs/log-retention), [seal](/docs/compliance#seal), audit trails, [timeline](/docs/compliance#timeline), incident contacts | The response plan and who's on call |
| **(c)** Business continuity, backups, crisis management | Backups that work, recovery | [Encrypted backups](/docs/backups) to a bucket or SFTP server you choose, freshness checks; a standby with [`sudo cipi sync`](/docs/sync) | Restore tests, the continuity plan |
| **(d)** Supply chain security | Know and assess suppliers | An [SBOM](/docs/sbom) of every app; declared hosting provider and data location; no Cipi service in the path | Contracts and assessments of your providers |
| **(e)** Secure acquisition, development, maintenance; vulnerability handling | Patching, change control, hardening | Daily OS security updates and nightly stack patches; a hash-chained [deploy ledger](/docs/deploy-audit); firewall, Fail2ban, kernel hardening; [malware scan](/docs/malware-scan) | Secure development of your apps |
| **(f)** Assessing effectiveness | Check that measures work | `sudo cipi compliance` daily, a report monthly | Reviewing the results |
| **(g)** Cyber hygiene and training | People | — | Training |
| **(h)** Cryptography | Encryption where it matters | TLS checked (protocols, HSTS, expiry), configuration and secrets encrypted at rest (AES-256), backups encrypted before they leave | Key custody |
| **(i)** HR security, access control, asset management | Least privilege, inventory | Key-only SSH, one Linux user per app, scoped API tokens with expiry, panel roles; audit trails; SBOM as inventory | Joiners and leavers |
| **(j)** MFA, secured communications | Strong authentication | SSH keys; panel two-factor (TOTP, passkeys) that can be [required for everyone](/docs/gui-install#two-factor-required); everything over TLS or SSH | Enforcing it for every account |

The [compliance report](/docs/compliance#nis2) prints this table for your server with live results, so the gaps show up before an auditor finds them.

## Incidents: 24 hours, 72 hours, one month {#incidents}

Article 23 gives a significant incident three deadlines, counted from when you **became aware** of it:

| When | NIS2 | GDPR (if personal data is involved) |
| --- | --- | --- |
| **24 hours** | Early warning to the CSIRT or authority: is it suspected malicious, could it cross borders? | — |
| **72 hours** | Incident notification: first assessment, severity, impact, indicators of compromise | Notification of the breach to the supervisory authority (Article 33) |
| **One month** | Final report: root cause, mitigation, cross-border impact | — |

The first hours go into one question: *what did the server see?* Logins, `sudo`, deploys, panel actions, bans — normally scattered across five logs in three formats, some of them compressed. `timeline` puts them in one chronology, in UTC, and works out the deadlines:

```bash
$ sudo cipi compliance timeline --from="2026-12-08 22:00" --aware="2026-12-09 07:40"
$ sudo cipi compliance timeline --from=2026-12-08 --aware="2026-12-09 07:40" --app=shop \
    --out=/root/incident-2026-12-09     # timeline.md, timeline.json, SHA256SUMS
```

```flow
Aware | 07:40, an alert
> A login alert at an odd hour, or a customer report: write down the time. Every deadline counts from it.
Timeline | the first 30 minutes
> `sudo cipi compliance timeline --from=<a day before> --aware=<that time>`: SSH logins and failures, `sudo`, Cipi's actions, the panel API's records with token and address, deploys, Fail2ban bans — in order.
> `--out` writes a root-only folder with the Markdown, the JSON and their checksums, ready for the ticket.
Contain | before anything else
> Revoke what was used — an API token (`sudo cipi api token list`, then `revoke`), an SSH key (`sudo cipi ssh list`, then `sudo cipi ssh remove <n>`) — block the address (`sudo cipi firewall block <ip>`), roll back a deploy (`sudo cipi deploy shop --rollback`). Every one of these is recorded too.
Early warning | within 24 h
> To your CSIRT or authority, as your country requires (in Italy, CSIRT Italia through the ACN portal). Write who and how in the profile: `sudo cipi compliance profile set --authority=… --contact=…`.
Notification | within 72 h
> NIS2 notification and, for personal data, the GDPR notification to the supervisory authority. The timeline's JSON is the factual part.
Final report | within one month
> Root cause and what changed. `sudo cipi compliance report` after the fixes shows the server's state; the seal shows the logs you relied on were not edited.
```

> [!warning] The timeline can only show what was recorded and kept. If web logs are kept 7 days and you find out on day 10, they're gone. That's why the next section matters.

## Logs: how long, and untouched {#logs}

Three rules pull in different directions. **GDPR** says personal data — IP addresses in web logs included — should be kept no longer than needed. **NIS2** and its Implementing Regulation (Annex, 3.2) say logs must exist, cover what matters, be kept for a defined period and be protected from changes. **Italy's Garante** says system administrators' access logs must be kept at least six months, complete and unalterable. Cipi resolves this by **class**:

| Class | What's in it | Personal data | Default | Floor |
| --- | --- | --- | --- | --- |
| Security | `auth.log` (SSH, `sudo`), Fail2ban, UFW | Admin names, IP addresses | 365 days | 180 days |
| Admin | `/var/log/cipi`: what Cipi did, its events, the audit trail | Admin names, IP addresses | 365 days | 180 days |
| HTTP | Nginx access and error logs | Every visitor's IP address | 90 days | 7 days |
| Apps | Laravel, PHP-FPM, workers, deploys | Whatever your app logs | 365 days | 7 days |

```bash
$ sudo cipi compliance retention                  # what is kept, per class
$ sudo cipi compliance retention set --http=30    # a shorter, justified period for visitors' IPs
```

The policy lives in Cipi's logrotate rules and in the vault; the [compliance report](/docs/compliance) checks the real periods and fails when security or admin logs are kept less than six months. Write the chosen periods into your records of processing: that's where the justification belongs.

**Untouched** is the other half. Every night, after rotation, `cipi-log-seal` hashes each rotated log into a chained ledger; `sudo cipi compliance seal verify` hashes them again. A log edited, or deleted before its time, breaks the seal; one deleted by the retention is reported as expired — evidence that retention works, not a hole.

```bash
$ sudo cipi compliance seal verify
```

> [!tip] Forward syslog to a service outside the server (a SIEM, Graylog, Better Stack, Elastic…). Hash chains prove that *nothing older* was changed, and the latest hash of each chain goes to syslog: with a copy elsewhere, even root can't rewrite history without it showing.

## Audit trail: who did what {#audit-trail}

Auditors ask "who changed this, when, from where?". On a Cipi server the answer is in four places, each written by something the actor can't control:

| Action | Recorded by | Where |
| --- | --- | --- |
| SSH logins, `sudo`, `su` | The system (PAM, sshd) | `auth.log`, security class |
| Every change made through cipi — `sudo cipi …` over SSH, the panel, cron — with who, the SSH key of the session and its address | Root, reading `/proc` (PAM's login uid, the session's key and address) | [Ledger of actions](/docs/compliance#audit), hash-chained: `sudo cipi audit` |
| Deploys, rollbacks, failures | A root helper that verifies origin, operator, IP and commit itself | [Deploy ledger](/docs/deploy-audit), hash-chained |
| Changes, secret reads and refusals through the panel, the API, `cipi-cli`, the SDK and MCP | The API: token, IP, app, job, and who the client says it acts for | [API audit trail](/docs/api#audit-trail), hash-chained, and root's copy in `/var/log/cipi/audit.log` |

The panel sends the e-mail of who is signed in and the address of their browser with every call, `cipi-cli` sends your user name, and the SDK what you configure: the trail says *"token panel, acting for jane@acme.example from 198.51.100.4, via the panel at 127.0.0.1, changed the .env of shop"*. The person and their address are a **claim** — the token and the address the API saw are what the server knows — and the trail keeps the two apart. Over SSH there is no claim at all: the ledger reads the login user and the SSH key of the session itself, so give each person their own key with a comment that names them.

```bash
$ sudo cipi audit --days=30              # every change made through cipi: SSH, panel, cron
$ sudo cipi audit verify
$ sudo cipi compliance admin_audit       # the ledger's chain, the panel's records against root's copy
$ cipi-cli audit-log --days=30 --status=4xx
$ cipi-cli audit-log --verify
```

The web server user can delete rows from the API's database. It can't touch root's copy. The `admin_audit` control compares the two by sequence number, so a deleted record is a **fail**, with its number, and it checks the chain of the ledger of actions too. In the panel: **Server → Audit trail**, where the changes made over SSH show next to the panel's.

## SBOM: what runs on the server {#sbom}

An SBOM lists every component of an app with its exact version, licence and identifier (purl). It answers *"are we affected?"* in seconds when an advisory is published, and it's what the CRA asks manufacturers for, what NIS2 supply-chain duties lean on, and what the CADA proposal mentions for its higher levels.

```bash
$ sudo cipi app sbom shop                                   # a table
$ sudo cipi app sbom shop --format=cyclonedx > shop.cdx.json
$ sudo cipi app sbom shop --format=spdx --output=/root/sbom/
$ osv-scanner scan --sbom=shop.cdx.json                     # match it against advisories
```

Cipi reads what's actually deployed — Composer's `installed.json` or `composer.lock`, `Cargo.lock`, the modules inside a Go binary, `package-lock.json`, WordPress core with its plugins and themes — without running a package manager or going to the network, and says plainly what it couldn't list (a missing lock file, a `yarn.lock`). The same document is a download in the panel, an API call, a [`cipi-cli`](/docs/cli-client#sbom) command and a [PHP SDK](/docs/php-sdk#sbom) method, and the compliance report puts every app's SBOM in its evidence bundle. Details in the [SBOM docs](/docs/sbom).

> [!tip] Upload the CycloneDX file to [Dependency-Track](https://dependencytrack.org/) after each deploy (from CI, with `cipi-cli apps sbom shop -o shop.cdx.json`). It keeps watching and tells you when a new advisory matches something you run.

## GDPR on your own server {#gdpr}

| GDPR asks | On a Cipi server |
| --- | --- |
| **Security of processing** (Article 32) | Isolation per app, key-only SSH, firewall, patching, encryption at rest and in transit, encrypted backups, audit trails — the same controls as NIS2 |
| **Storage limitation** (Article 5(1)(e)) | Logs expire by class; web logs with IP addresses 90 days by default, shorter if you choose |
| **Data minimisation** (Article 5(1)(c)) | No telemetry; [anonymised database dumps](/guides/anonymized-database-dumps) so developers, staging and AI assistants never see real personal data |
| **Processors** (Article 28) | Cipi is not a processor: it's software running on your server, with no service behind it. Your processors are the providers you choose — the VPS host, the backup storage, the e-mail service — and each needs a DPA |
| **Transfers outside the EU** (Chapter V) | Data stays in the region you pick; backups go only to the bucket you configure. No Cipi service in another country sees anything |
| **Breach notification** (Article 33) | The incident [timeline](#incidents) with the 72-hour deadline |

> [!note] Your app is where most personal data lives. What Laravel writes into `storage/logs/laravel.log`, what's in the database and how long you keep it are your app's design. Cipi rotates and expires the log; it can't know what a log line contains.

## CADA: the proposal {#cada}

The [Cloud and AI Development Act](https://digital-strategy.ec.europa.eu/en/library/proposal-cloud-and-ai-development-act-cada) was presented by the European Commission on 3 June 2026 and is being negotiated by the Council and the Parliament. **It is not law**, and its text can still change. As proposed, it sets four **Union assurance levels** for cloud services, mostly for what public bodies buy: level 1 by self-assessment, levels 2 to 4 with independent audits, rising from data processed in the Union, through requirements on the provider's software and its audit, to EU control of the provider itself.

| As proposed | What a Cipi server can show | What only the provider can show |
| --- | --- | --- |
| Data processed and stored in the EU | The declared location of the server and of its backups (`sudo cipi compliance profile set --country=… --backup-country=…`); no telemetry, no control plane elsewhere | That the provider's region really is where it says |
| Knowing the software stack | An SBOM of every app; open source code for everything Cipi runs | Certifications, code audits |
| Independence from non-EU control | Nothing in the path of your server is run by the Cipi project | Who owns and controls the provider |

The compliance report has a CADA section that puts this on paper. Use it to prepare a bid or a conversation, not as a claim of conformity.

> [!tip] Location and control aren't the same thing. An EU region of a provider headquartered outside the EU keeps data in the EU, but not under EU-only control — exactly the distinction CADA's higher levels are about. If that matters to your customers, choose an EU-owned provider ([Hetzner](/guides/cipi-hetzner), [OVHcloud and others](/guides/cipi-vultr-linode-ovhcloud)); Cipi runs the same on all of them.

## Italy: Garante and ACN {#italy}

| Rule | What it asks | Cipi |
| --- | --- | --- |
| [Garante, 27 November 2008](https://www.garanteprivacy.it/web/guest/home/docweb/-/docweb-display/docweb/1577499), *amministratori di sistema* | Access logs of system administrators kept **at least six months**, complete, unalterable, with their integrity verifiable; a list of administrators | `auth.log` and `/var/log/cipi` kept 365 days, never under 180 without `--force`; nightly seal and `seal verify`; SSH keys (as fingerprints), sudoers and API tokens listed in the report |
| [D.Lgs. 138/2024](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2024-09-04;138) (NIS2 in Italy) and [ACN](https://www.acn.gov.it/portale/nis)'s determinations | Registration, a contact point, the basic security measures; incidents notified to CSIRT Italia: pre-notification in 24 h, notification in 72 h, final report in a month. ACN's determinations give entities nine months from their first listing to start notifying and eighteen to put the basic measures in place | The NIS2 mapping, the timeline with the deadlines, `--authority="CSIRT Italia"` in the profile |

## Set it up in 15 minutes {#setup}

```flow
Update | the server first
> `sudo cipi self-update` brings the commands in this guide, the seal and its nightly run, the separate rule for admin logs and root's copy of the audit trail. Nothing is deployed, no app restarts, no log is shortened. If you use the panel or the API, `sudo cipi api update` too.
Profile | what only you know
> `sudo cipi compliance profile set --organisation="Acme S.r.l." --provider=Hetzner --country=DE --backup-country=DE --nis2=important --contact=security@acme.example --authority="CSIRT Italia"`. Use `--nis2=none` if you're not in scope: the report then says so instead of asking.
Retention | the periods you can justify
> `sudo cipi compliance retention` shows them; `sudo cipi compliance retention set --http=30` if 90 days of visitors' IPs is more than you need. Write the periods into your records of processing.
Seal | the logs on disk now
> `sudo cipi compliance seal` seals what is already rotated; from tonight, it runs on its own.
Check | everything, once
> `sudo cipi compliance`: 23 controls. Fix the fails, read the warnings. `sudo cipi compliance controls --framework=nis2` shows the mapping.
Forward | logs off the server
> Point syslog at your log service or SIEM. The `logging` control turns green.
Report | for the auditor
> `sudo cipi compliance report --days=365`. Keep the printed checksum outside the server (a ticket, your GRC tool). Repeat monthly.
SBOM | in your pipeline
> After each deploy: `cipi-cli apps sbom shop -o shop.cdx.json`, then Dependency-Track or `osv-scanner`.
```

To keep it running without thinking about it, a cron file of your own:

```bash
# /etc/cron.d/compliance-local (yours, not Cipi's)
15 6 * * *  root  /usr/local/bin/cipi compliance --json >/dev/null 2>&1 || logger -p authpriv.warning -t compliance "a compliance control fails"
20 6 1 * *  root  /usr/local/bin/cipi compliance report --days=31 >/dev/null 2>&1
```

The first line writes a warning to `auth.log` when any control fails, which your SIEM picks up; the second keeps a monthly bundle in `/var/log/cipi/compliance/`.

## Why Cipi is a good fit {#why}

| Reason | Why it matters for these rules |
| --- | --- |
| **Your server, your provider, your country** | Data location is a choice you make once, not a vendor's roadmap. Any Ubuntu VPS, in the EU or wherever your customers need it |
| **No supplier in the path** | No account, no telemetry, no control plane: the Cipi project never sees your servers or your data. One fewer supplier to assess under NIS2 (d), one fewer processor under GDPR |
| **Open source, all of it** | MIT-licensed, readable on the server. An auditor or a customer can check what runs as root instead of trusting a vendor's word |
| **Evidence, not screenshots** | One command produces a bundle with raw evidence, SBOMs and checksums, mapped to ISO 27001, SOC 2, NIS2 and the Implementing Regulation |
| **Records that can't be quietly edited** | Hash-chained deploy ledger and API audit trail, root's copy of it, sealed rotated logs, all checked by the report |
| **Privacy by default** | Logs expire by class, IP-bearing logs first; anonymised dumps for developers; secrets encrypted at rest |
| **Least privilege for automation** | API tokens with only the abilities they need and an expiry date, an IP allowlist, per-app and per-server roles in the panel |
| **Honest about limits** | The report says what it can't prove (location is declared, organisational measures are yours) so the auditor hears it from you first |
| **Cost** | €0 for Cipi, the panel, the API, the CLI and the SDK. You pay for servers |

## What Cipi does not do {#limits}

| Gap | What to do |
| --- | --- |
| Organisational measures: risk analysis, policies, training, governance, supplier contracts | Yours, with your security or compliance lead. The report is evidence for them, not a substitute |
| Certification | Certifications apply to organisations and services. Use a certified infrastructure provider where you need one, and the report for what runs on top |
| Proof of location | Declared in the profile, not measured: keep your provider's contract and DPA with the evidence |
| A SIEM, 24/7 monitoring | Forward syslog to one; Cipi alerts on what it monitors, by e-mail, Slack, Telegram, webhooks and more |
| Your app's own logs and data | What Laravel logs and stores is your app's design: avoid personal data in log lines, set your own retention in the database |
| Protection against a compromised root | Nothing on the server can fully protect against its own root. Forward logs and keep report checksums elsewhere |

## Sources {#sources}

- [NIS2: Directive (EU) 2022/2555](https://eur-lex.europa.eu/eli/dir/2022/2555/oj) — Articles 21 and 23
- [Implementing Regulation (EU) 2024/2690](https://eur-lex.europa.eu/eli/reg_impl/2024/2690/oj) — technical and methodological requirements, Annex
- [GDPR: Regulation (EU) 2016/679](https://eur-lex.europa.eu/eli/reg/2016/679/oj) — Articles 5, 28, 32, 33
- [Cyber Resilience Act: Regulation (EU) 2024/2847](https://eur-lex.europa.eu/eli/reg/2024/2847/oj)
- [CADA proposal, COM(2026) 502](https://digital-strategy.ec.europa.eu/en/library/proposal-cloud-and-ai-development-act-cada) — European Commission
- [Garante: amministratori di sistema, 27 November 2008](https://www.garanteprivacy.it/web/guest/home/docweb/-/docweb-display/docweb/1577499)
- [ACN: NIS](https://www.acn.gov.it/portale/nis) and [D.Lgs. 138/2024](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2024-09-04;138)
