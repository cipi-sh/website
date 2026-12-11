# Monitor a Laravel app's health with the Cipi Agent and any uptime service

> Expose a token-protected health endpoint covering database, cache, queue, storage and the last deploy, and plug it into UptimeRobot, Better Stack, Grafana or a cron.

URL: https://cipi.sh/guides/cipi-agent-health-monitoring · Last updated: 2026-11-23 · By Andrea Pollastri · 2 min read · Category: Cipi Agent & AI

Laravel's `/up` route says the app boots. The agent's `/cipi/health` says whether the app actually works: database, cache, queue, storage and the deploy.

## Key ideas, in plain words

| Term | Meaning |
| --- | --- |
| **Health check** | A URL that answers "OK" only when the app really works |
| **Uptime monitor** | An outside service that calls it every minute and alerts you |
| **Degraded** | Up, but one dependency (queue, cache) has a problem |

## 1. Enable the endpoint

```bash
$ php artisan cipi:service health --enable
$ php artisan cipi:generate-token health
$ curl -H "Authorization: Bearer $CIPI_HEALTH_TOKEN" https://shop.example.com/cipi/health
```

```json
{
  "status": "healthy",
  "checks": {
    "database": { "ok": true, "driver": "mysql" },
    "cache": { "ok": true, "driver": "database" },
    "queue": { "ok": true, "pending_jobs": 0, "failed_jobs": 0 },
    "storage": { "ok": true, "disk_free_gb": 31.2, "disk_used_percent": 41 },
    "deploy": { "ok": true, "short_commit": "0123456", "in_progress": false }
  }
}
```

If the database, cache, queue or storage fails, `status` becomes `degraded` with **HTTP 503**, which is what uptime services watch.

## 2. Connect an uptime service

| Service | Set up |
| --- | --- |
| Better Stack, UptimeRobot, Pingdom | HTTP monitor on `/cipi/health`, header `Authorization: Bearer <token>`, alert on non-200 |
| Grafana / Prometheus | Blackbox exporter with the header; parse `checks.*.ok` with a JSON exporter |
| Plain cron | `curl -fsS -H "Authorization: Bearer …" https://…/cipi/health >/dev/null || notify` |

## 3. Combine with the server checks

| Layer | Watches | Alerts via |
| --- | --- | --- |
| `sudo cipi monitor` | CPU, memory, disk, services, certificates | Your [Cipi channels](https://cipi.sh/guides/server-monitoring-alerts) |
| `sudo cipi health` | One URL per app, every 5 minutes and after deploys; can roll back | Your Cipi channels |
| `/cipi/health` | Inside the app: DB, cache, queue, storage, deploy | Your uptime service, from outside |

The outside view catches what the server can't see about itself: DNS, network, a down server.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Always 401 | Missing `Authorization: Bearer` header in the monitor |
| `queue` not ok | Failed or pending jobs above threshold: check workers and `queue:failed` |
| `storage` not ok | Disk full or permissions: `sudo cipi app fix-permissions shop`, check disk |
| Monitor flaps | Increase its timeout; the check queries the database each time |

## Reference docs

- [Health checks](https://cipi.sh/docs/health-checks)
- [Agent security & ENV](https://cipi.sh/docs/agent-config)
- [Server monitor](https://cipi.sh/docs/monitor)
- [Notifications](https://cipi.sh/docs/notifications)

## Questions

### `/up` or `/cipi/health`?

`/up` is public and only says Laravel boots. `/cipi/health` needs a token and checks database, cache, queue, storage and the live release. Use `/up` for public status pages and `/cipi/health` for alerting.

### Which uptime services work?

Any that can send a custom header and check the status code or a keyword: UptimeRobot, Better Stack, Pingdom, Uptime Kuma, Boogle.

### Will a failing check roll back a deploy?

With a Cipi health check set and `--rollback-on-unhealthy` (or `rollback_on_unhealthy: true` in `cipi.yml`), yes.

### What if a step fails?

Read the troubleshooting table above first. Then check the matching [docs](https://cipi.sh/docs/) page, open a GitHub issue, or ask in the community. Most commands print the fix when they refuse something.

### Do I need the web panel for this?

No. Every step works from the CLI. The optional [web panel](https://cipi.sh/features/web-panel) shows the same things in a browser.

### Can I run these commands from my laptop?

Many of them, through [cipi-cli](https://cipi.sh/docs/cli-client) and the [API](https://cipi.sh/features/api), with a scoped token. Otherwise `ssh cipi@your-server` and use `sudo cipi …`.

### Will this affect other apps on the server?

No, unless the step says it's server-wide (installing a PHP version, firewall, Cloudflare tunnel). Each app has its own user, PHP pool, database and Valkey.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
