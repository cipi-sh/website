# Compliance evidence

> Read-only evidence for ISO 27001, SOC 2 and NIS2 with one command: 23 controls, an SBOM per app, sealed logs and an incident timeline with its deadlines.

URL: https://cipi.sh/docs/compliance · Last updated: 2026-12-10 · Section: Security

Under an ISO 27001 or SOC 2 audit, or as an entity under NIS2, you need **evidence** that your hosting meets the controls. `sudo cipi compliance` collects it from the server, read-only, in a form an auditor accepts, and maps every control to ISO 27001:2022, SOC 2, NIS2 Article 21(2) and the Annex of Implementing Regulation (EU) 2024/2690.

```bash
$ sudo cipi compliance                # 23 controls: pass / warn / fail / info
$ sudo cipi compliance tls --days=30  # one control
$ sudo cipi compliance --json         # exit 1 on any fail: gate CI or cron
$ sudo cipi compliance report [--days=365] # evidence bundle
$ sudo cipi compliance controls       # mapping to ISO 27001:2022 Annex A and SOC 2
$ sudo cipi compliance controls --framework=nis2   # mapping to NIS2 and IR 2024/2690
```

Who changed what on the server, whatever the channel, is in [`sudo cipi audit`](https://cipi.sh/docs/compliance#audit). What Cipi can't know (who runs the server, where it is, whether you are under NIS2) you declare once with [`compliance profile`](https://cipi.sh/docs/compliance#profile). Logs have their own commands: how long each class is kept ([`retention`](https://cipi.sh/docs/compliance#retention)), whether rotated logs were changed ([`seal`](https://cipi.sh/docs/compliance#seal)) and one chronology for an incident ([`timeline`](https://cipi.sh/docs/compliance#timeline)). The regulations behind all this, and where Cipi stops, are in [NIS2, CADA and GDPR on your own servers](https://cipi.sh/guides/nis2-cada-gdpr-hosting-compliance).

## Controls

| Control | Checks |
| --- | --- |
| `ssh`, `ssh_keys`, `accounts` | Effective sshd config; key types and sizes; UID 0, empty passwords, sudoers |
| `firewall`, `intrusion`, `kernel` | UFW default deny; Fail2ban/CrowdSec; network sysctls |
| `patching`, `time` | Security updates, reboots pending; NTP |
| `tls` | Protocols, HSTS, certificate expiry and key type |
| `api_tokens`, `gui_2fa` | Token expiry, scope, IP allowlists; two-factor on panel accounts: [required](https://cipi.sh/docs/gui-install#two-factor-required) with everyone enrolled passes, required with accounts still to enrol warns and names them |
| `admin_audit` | The [ledger of who changed what](https://cipi.sh/docs/compliance#audit) through cipi — over SSH, in the panel, by cron — and its hash chain; the panel API's [audit trail](https://cipi.sh/docs/api#audit-trail) and root's copy of it in `/var/log/cipi/audit.log`, matched record by record. A record changed or missing from either **fails** |
| `secrets` | Encrypted, root-only configuration |
| `deploys` | [Deploy audit](https://cipi.sh/docs/deploy-audit) chain intact, hooks present, no unaudited releases |
| `sbom` | The [SBOM](https://cipi.sh/docs/sbom) of every app with a live release, in CycloneDX, put in the bundle; apps that can't be listed completely |
| `backups` | Freshness, off-site copy, encryption |
| `logging`, `monitoring` | Log forwarding, history, auditd; monitor and alert delivery |
| `retention` | How long each class of logs is kept; security or admin logs kept less than six months **fail** |
| `log_integrity` | The [log seal](https://cipi.sh/docs/compliance#seal): a sealed log changed, or removed before its retention, **fails** |
| `malware` | [Malware scan](https://cipi.sh/docs/malware-scan) enabled |
| `incident` | A security contact, the authority to notify for an essential or important entity, alerts that reach someone |
| `residency` | Where the server and its backups are, as declared in the profile: the EU, the EEA, or outside |

## Who changed what

Every change made through cipi is a record of `/var/log/cipi/actions.jsonl`, whatever the channel: `sudo cipi …` in an SSH session, the [web panel](https://cipi.sh/docs/gui-overview) and the [API](https://cipi.sh/docs/api), cron, systemd timers, a console. Reading `cipi.log` tells you *what*; the ledger also tells you *who* and *from where*.

```bash
$ sudo cipi audit                          # the last 7 days, newest first
$ sudo cipi audit --days=90 --app=shop
$ sudo cipi audit --origin=ssh             # only what was done over SSH
$ sudo cipi audit --operator=jane@laptop   # one person's key
$ sudo cipi audit --json                   # for tooling, and for the panel
$ sudo cipi audit verify                   # the hash chain, record by record
```

```text
Who changed what — last 7 day(s) · /var/log/cipi/actions.jsonl
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  WHEN (server time)   ORIGIN   WHO                       FROM             WHAT
  2026-12-10 00:35:00  ssh      cipi (jane@laptop)        203.0.113.9      APP DELETED: shop
  2026-12-10 00:32:16  api      www-data                  -                APP DELETED: provaaaaa
  2026-12-09 03:00:12  cron     root                      -                AUTOUPDATE: php8.5-fpm
```

| Field | Where it comes from |
| --- | --- |
| `origin` | The process chain above `cipi`, read by root: `ssh` (an SSH session), `api` (the panel's API: its own [audit trail](https://cipi.sh/docs/api#audit-trail) says which token and who was signed in), `cron`, `systemd` (a timer), `console`, `local` |
| `operator` | The user PAM logged in (the audit login uid): who is behind `sudo`, even after `sudo -i` |
| `key` | The SSH key that opened the session, by its comment in `authorized_keys`, and its fingerprint. Several people usually share the admin user, each with a key of their own: give every key a comment that says whose it is — the last word of the key line, `ssh-ed25519 AAAA… jane@laptop` — before `sudo cipi ssh add` |
| `ip` | The address of the SSH session |
| `command` | The command, without its secrets: a value after `=` is shown only for flags that never carry one (`--php=`, `--days=`), anything else — a token, a password, `KEY=VALUE` — is `…` |
| `action` | What Cipi did, as `cipi.log` says it |

Each record carries the SHA-256 of the one before it, and is sent to syslog as `cipi-cli`, so a copy reaches `/var/log/cipi/audit.log` and your log forwarding. `sudo cipi audit verify` exits 1 when a record was changed or removed; the [compliance check](https://cipi.sh/docs/compliance#controls) `admin_audit` fails then. Nothing a user can set changes who a record names: it is read from `/proc` by root.

> [!NOTE]
> The ledger starts with the update that brought it; what happened before is in `cipi.log` (what) and `auth.log` (`sudo` and SSH logins: who and from where). The panel's [Audit trail](https://cipi.sh/docs/gui-overview#features) shows these records next to its own.

## NIS2 and the Implementing Regulation

Each control carries the letters of **NIS2 Article 21(2)** it gives evidence for, and the sections of the **Annex of Implementing Regulation (EU) 2024/2690** — the one written for cloud, data centre and managed service providers, and the most detailed technical reading of Article 21 there is.

```bash
$ sudo cipi compliance controls --framework=nis2
$ sudo cipi compliance controls --framework=nis2 --json   # nis2 and ir2690 for each control
```

`report.md` has a section **NIS2 — Article 21(2) measures**: each letter from (a) to (j), the controls on this server that bear on it, and the worst of their results. Letters (a) risk analysis and policies and (g) cyber hygiene and training are organisational and are said to be so; (f), assessing the effectiveness of the measures, is this report run periodically.

It also has a section on the **CADA** (Cloud and AI Development Act): a *proposal* of the European Commission, not law, whose assurance levels would apply mostly to cloud services bought by public bodies. The section says where the server stands against its first levels (data in the EU, an SBOM) and what is the provider's to show (certification, audits, ownership).

## Profile

The facts only you know, kept in the [vault](https://cipi.sh/docs/vault) (`compliance.json`) and printed at the top of every report.

```bash
$ sudo cipi compliance profile
$ sudo cipi compliance profile set --organisation="Acme S.r.l." --provider=Hetzner \
    --country=DE --backup-country=DE,FI --nis2=important \
    --contact=security@acme.example --authority="CSIRT Italia (ACN portal)"
$ sudo cipi compliance profile unset authority
```

| Flag | Meaning |
| --- | --- |
| `--organisation`, `--provider` | Who runs the server; who hosts it |
| `--country`, `--backup-country` | Where the server and its backups are: ISO 3166 two-letter codes (`--backup-country` takes a list) |
| `--nis2` | `essential`, `important`, `none` or `unknown` |
| `--contact` | Whom to call about a security incident |
| `--authority` | Whom an incident is notified to (in Italy, CSIRT Italia through the ACN portal) |

> [!NOTE]
> Cipi can't tell from inside a virtual machine which country it is in. Data location is **declared, not measured**, and the report says so.

## Log retention

Four classes of logs, each kept for a number of days you choose. Defaults and limits:

| Class | Logs | Default | Allowed |
| --- | --- | --- | --- |
| `security` | `auth.log` (SSH, sudo), Fail2ban, UFW | 365 | 180–3650 |
| `admin` | `/var/log/cipi`: what Cipi did, its events, the audit trail | 365 | 180–3650 |
| `http` | Nginx access and error logs (IP addresses) | 90 | 7–3650 |
| `apps` | Workers, deploys, each app's own logs (Laravel, PHP-FPM) | 365 | 7–3650 |

```bash
$ sudo cipi compliance retention
$ sudo cipi compliance retention set --http=30 --apps=180
$ sudo cipi compliance retention set --security=90 --force   # below 180 days: think twice
```

`set` rewrites the `rotate` lines of Cipi's logrotate rules and of every app's own rule, and keeps the policy in the vault so that new apps get it too. A shorter period deletes the older files at the next nightly rotation; the command says so. Security and admin logs need 180 days or more (30 with `--force`): six months is what Italy's data protection authority asks for the access logs of system administrators, and incident investigations routinely look further back. Details per log are in [Log retention](https://cipi.sh/docs/log-retention).

## Log seal

Every night at 02:17, after logrotate, `cipi-log-seal` hashes each rotated log — `auth.log`, `/var/log/cipi`, Fail2ban, UFW and each app's `deploy.log` — and writes a record into `/var/log/cipi/log-seal.jsonl`: file, SHA-256, size, time and the hash of the previous record. The head of the chain goes to syslog too, so a forwarded copy pins it down.

```bash
$ sudo cipi compliance seal           # seal what is new, then verify
$ sudo cipi compliance seal verify    # hash everything again; exit 1 if broken
```

| Result | Means |
| --- | --- |
| **Unchanged** | The file hashes as it did when sealed |
| **Expired** | The file is gone after its retention: as it should be |
| **Missing** | A sealed file is gone *before* its retention: the seal is broken |
| **Chain broken** | A record of the ledger itself was changed |

Files are matched by content, so logrotate renaming `auth.log.2.gz` to `auth.log.3.gz` every day doesn't matter.

## Incident timeline

When something happens, the first hours go into finding out what the server saw. `timeline` puts it in one chronology, in UTC:

```bash
$ sudo cipi compliance timeline --from="2026-12-08 22:00" --to="2026-12-09 09:00"
$ sudo cipi compliance timeline --from=2026-12-08 --aware="2026-12-09 07:40" --app=shop
$ sudo cipi compliance timeline --from=2026-12-08 --aware="2026-12-09 07:40" --out=/root/incident-42
```

| Source | Events |
| --- | --- |
| `auth.log` and its rotations | SSH logins and failures, `sudo`, `su` |
| The [ledger of actions](https://cipi.sh/docs/compliance#audit) | Every change made through cipi, with who (and which SSH key) and from where |
| `/var/log/cipi` | Cipi's events, the panel API's audit trail, `cipi.log` from before the ledger |
| Fail2ban | Bans and unbans |
| Deploy ledger | Deploys, rollbacks, failures, with origin and operator |

Times without a zone are read in the server's time zone (UTC on most VPS); add one, as in `2026-12-09T07:40+01:00`, when in doubt. `--aware` is when you became aware of the incident. The timeline then adds the deadlines: under NIS2 Article 23 an **early warning within 24 hours**, a **notification within 72 hours** and a **final report within one month**; under GDPR Article 33, **72 hours** to notify a personal data breach. `--out` writes `timeline.md`, `timeline.json` and `SHA256SUMS` into a root-only folder, ready to attach to a ticket. At most 90 days at once; `--json` for tooling.

> [!WARNING]
> The timeline is what the server recorded, nothing more. Logs that were already deleted (see [retention](https://cipi.sh/docs/compliance#retention)) or never written can't appear, and an attacker with root could have changed the logs that weren't sealed yet: forward syslog off the server.

## The evidence bundle

```text
/var/log/cipi/compliance/<host>-<time>/
├── report.md          # for the auditor: ISO 27001, SOC 2, NIS2, CADA
├── report.json        # for tooling
├── evidence/<control>/…   # raw output behind each finding
├── evidence/sbom/<app>.cdx.json   # the SBOM of each app
└── SHA256SUMS         # + a .tar.gz and its checksum
```

Root-only. Record the printed archive checksum **outside the server** to prove later that the bundle is unaltered. No secrets are included: token and password hashes, 2FA secrets and backup credentials are never selected; SSH keys appear as fingerprints. The audit trail names tokens and IP addresses: share the bundle with the auditor only.

For the wider picture (SSO, roles, scoped tokens, the audit trail and what to add around Cipi in a larger organisation), see [Cipi in the enterprise](https://cipi.sh/guides/cipi-enterprise).

> [!NOTE]
> The report is candid about limits (for example, encryption without a MAC, restore tests not recorded) so the auditor hears it from you first. Cipi's deliberate choices, like patching Nginx and databases on its own schedule, appear as notes, not failures. It is evidence for your audit, not a certification: Cipi is software you run, and the organisational measures (policies, risk analysis, training, suppliers) are yours.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
