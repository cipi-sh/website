# Laravel production security checklist

> A practical checklist for a Laravel app on your own server, covering the app, the PHP and nginx stack, access, data and monitoring, with the command that covers each item.

URL: https://cipi.sh/guides/laravel-security-checklist · Last updated: 2026-11-30 · By Andrea Pollastri · 2 min read · Category: Security

Security on your own server is a list of boring things done every time. Here's the list, split between what's yours (the app) and what the server should do for you.

## The app

| Check | How |
| --- | --- |
| `APP_DEBUG=false`, `APP_ENV=production` | `sudo cipi app env shop --get=APP_DEBUG` |
| Dependencies without known CVEs | `composer audit` in CI; [Checkpoint](https://checkpoint.web.ap.it/) for a broader Laravel audit |
| Secrets only in `.env`, never committed | `cipi.yml` lists required names (`env.required`), never values |
| Rate limiting on login, API and forms | `RateLimiter::for(...)` and the `throttle` middleware |
| Authorization on every route | Policies and gates; test them |
| Mass-assignment guarded | `$fillable` on models |
| Uploads validated and stored outside `public/` | `mimes:` rules, `Storage::disk('local')` |
| Admin tools (Horizon, Telescope, Pulse) gated | `viewHorizon` gate; Telescope off in production |
| Security headers | CSP, HSTS (after HTTPS works everywhere), `X-Frame-Options` |

## The server

| Check | Cipi does it with |
| --- | --- |
| Each app isolated from the others | Own Linux user, PHP pool with `open_basedir`, database user |
| SSH by key only, no root login | Installer default; `sudo cipi ssh list` |
| Firewall with only 22, 80, 443 | UFW by default; `sudo cipi firewall status`, or the panel's [Firewall tab](https://cipi.sh/docs/firewall#panel) |
| Brute-force bans | fail2ban; `sudo cipi firewall attempts 3`; optional [CrowdSec](https://cipi.sh/docs/crowdsec) |
| PHP patched the day fixes ship | Nightly at 03:30; `sudo cipi php upgrade` ([case study](https://cipi.sh/guides/php-nginx-cve-patching)) |
| nginx patched | `sudo cipi nginx security`, `sudo cipi autoupdate on nginx` |
| Credentials encrypted at rest | The vault (AES-256) for configs, tokens and keys |
| HTTPS everywhere | `sudo cipi ssl install shop` and `sudo cipi ssl force shop` |
| Malware and integrity checks | `sudo cipi scan`, nightly integrity checks |
| Compliance report | `sudo cipi compliance` |

## Access

| Check | How |
| --- | --- |
| Per-person SSH keys, removed when people leave | `sudo cipi ssh add`, `sudo cipi ssh remove` |
| Port 22 closed to the internet, an alert on every login | [SSH security guide](https://cipi.sh/guides/ssh-security-best-practices) |
| Panel with 2FA or SSO, least-privilege roles | [Web panel](https://cipi.sh/docs/gui-sso) |
| API tokens scoped and expiring | `sudo cipi api token create --abilities=… --expires=…` |
| Staging and admin behind a login | [Cloudflare Access](https://cipi.sh/guides/cloudflare-zero-trust-laravel) or basic auth |

## Data

| Check | How |
| --- | --- |
| Encrypted off-site backups, restored at least once | [Backups to S3](https://cipi.sh/guides/backup-vps-s3) with `encrypt: true` and `sudo cipi backup verify` |
| No production data on laptops | [Anonymized dumps](https://cipi.sh/guides/anonymized-database-dumps) |
| Logs that expire | [Log retention](https://cipi.sh/docs/log-retention) |

## Monitoring

| Check | How |
| --- | --- |
| Alerts where you look | Telegram, Slack, e-mail or webhooks ([guide](https://cipi.sh/guides/server-monitoring-alerts)) |
| Health check with automatic rollback | `health.rollback_on_unhealthy: true` in `cipi.yml` |
| Who deployed what | The [deploy audit](https://cipi.sh/docs/deploy-audit) |

## Quick self-check

```bash
$ sudo cipi app env shop --get=APP_DEBUG       # false
$ composer audit                               # no known CVEs
$ sudo cipi php list                           # every version patched
$ curl -sI https://shop.example.com | grep -i strict-transport
$ sudo cipi status                             # firewall, fail2ban, updates
```

Related: [.env and secrets](https://cipi.sh/guides/laravel-env-secrets), [anonymized data](https://cipi.sh/guides/anonymized-database-dumps), [Zero Trust](https://cipi.sh/guides/cloudflare-zero-trust-laravel).

## Reference docs

- [Security model](https://cipi.sh/docs/security-model)
- [Compliance evidence](https://cipi.sh/docs/compliance)
- [Firewall & bans](https://cipi.sh/docs/firewall)
- [CrowdSec](https://cipi.sh/docs/crowdsec)
- [Malware scan](https://cipi.sh/docs/malware-scan)

## Questions

### Is this list enough for a security audit?

It covers the common ground. For ISO 27001, SOC 2 or NIS2 evidence, `sudo cipi compliance` collects the server side; your app's controls stay yours.

### How often should I review it?

At every major release and after adding a feature that handles money, uploads or personal data.

### What's the single most common mistake?

`APP_DEBUG=true` in production, which shows secrets in error pages.

### What if a step fails?

Check the matching [docs](https://cipi.sh/docs/) page, open a GitHub issue, or ask in the community. Most commands print the fix when they refuse something.

### Do I need the web panel for this?

No. Every step works from the CLI. The optional [web panel](https://cipi.sh/features/web-panel) shows the same things in a browser.

### Can I run these commands from my laptop?

Many of them, through [cipi-cli](https://cipi.sh/docs/cli-client) and the [API](https://cipi.sh/features/api), with a scoped token. Otherwise `ssh cipi@your-server` and use `sudo cipi …`.

### Will this affect other apps on the server?

No, unless the step says it's server-wide (installing a PHP version, firewall, Cloudflare tunnel). Each app has its own user, PHP pool, database and Valkey.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
