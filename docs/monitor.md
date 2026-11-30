# Server monitor

> The server checks itself every 5 minutes (disk, certificates, services, workers, 5xx errors) and alerts you on your notification channels. No agent, no SaaS.

URL: https://cipi.sh/docs/monitor · Last updated: 2026-11-29 · Section: Backups & monitoring

The server watches itself every 5 minutes and tells you when something actually breaks. No agent, no third-party service: a cron job, a few state files and your [notification channels](https://cipi.sh/docs/notifications). For the history behind the alerts — CPU, memory, requests, 5xx and uptime over days — see [Metrics](https://cipi.sh/docs/metrics): every change of state of a check below is recorded there as an event.

Server monitor:

```console
$ sudo cipi monitor
ok  cpu          12% (5 min avg)
ok  memory       61%
warndisk /       84% (threshold 80%)
ok  services     11/11 running
ok  certificates all valid > 21 days
ok  app_disk     shop 3.0 GB of 10 GB
```

```bash
$ sudo cipi monitor               # run every check now (exit 1 on warn/crit)
$ sudo cipi monitor list          # checks, thresholds, state, last alert
$ sudo cipi monitor set disk --warn=85 --crit=95
$ sudo cipi monitor disable load
$ sudo cipi monitor test          # sample alert to every channel
```

## The checks, on by default

| Check | Watches | Alerts when |
| --- | --- | --- |
| `disk` | Every local filesystem | ≥80% warn, ≥90% critical |
| `app_disk` | Apps with a [soft disk limit](https://cipi.sh/docs/limits#disk) | ≥90% of the limit, then over it |
| `ssl` | Let's Encrypt certificates | ≤14 days to expiry, or expired |
| `services` | Nginx, databases, PHP-FPM, Valkey, Supervisor, Fail2ban… | Any unit not active |
| `workers` | Queue workers and Horizon | A process not running |
| `http_5xx` | New lines in each app's access log | ≥20 errors **and** ≥5% of requests |
| `fs` | `/etc/cipi`, `/var/log/cipi` | No longer writable (read-only remount) |
| `load` | 1-minute load | Above 4× the cores for 2 runs in a row |
| `opcache` | The [OPcache](https://cipi.sh/docs/php#opcache) of each PHP-FPM | Full (warn): what doesn't fit is compiled at every request, for every app on that PHP. The alert carries the command that gives it more room |
| `tunnel` | The [Cloudflare Tunnel](https://cipi.sh/docs/zero-trust#monitor), when Zero Trust is on | Degraded (warn); cloudflared stopped, or Cloudflare sees the tunnel down or inactive (critical) |
| `mesh` | The [mesh network](https://cipi.sh/docs/mesh-network#monitor) — Tailscale or NetBird — while the server is on one | The node key expires within 14 days, or the coordination server can't be reached (warn); the client stopped, the server off the network, the node key expired (critical) |

Tune any threshold: `--ssl --days=21`, `http_5xx --count=50 --ratio=10`, `load --factor=6 --runs=3`, `app_disk --minutes=30`.

## Alerts without noise

| State change | Message |
| --- | --- |
| ok → warn/critical | One alert |
| warn ↔ critical | One escalation |
| Still failing | A reminder every 4 hours (`set reminder --minutes=N`, min 15) |
| failing → ok | One recovery, with how long it lasted |

The 5xx check reads only what was written since the last run and starts with a baseline, so it never alerts on old errors. A check that can't run reports critical instead of crashing. Each check has its own trigger and can be muted (`sudo cipi notifications disable monitor_load`).

## In the web panel

The fleet dashboard and each server's health. The [web panel](https://cipi.sh/docs/gui) is optional; everything here also works from the CLI.

## Common problems

| Problem | Fix |
| --- | --- |
| No alerts | Configure a channel: [notifications](https://cipi.sh/docs/notifications) |
| Too many disk alerts | Free space: `sudo cipi disk` shows who uses it |

## Questions

| Question | Answer |
| --- | --- |
| What is checked? | Load, memory, disk, services, backups, certificates, security updates, health checks, every 5 minutes. |
| Can I see how it went over time? | Yes: [Metrics](https://cipi.sh/docs/metrics) keeps every minute for 7 days and 15-minute summaries for 30, with charts in the panel. |
| Errors inside my code? | Use an exception tracker such as [Boogle](https://cipi.sh/guides/boogle-laravel-monitoring). |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
