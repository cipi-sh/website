# Webhook & health check

> The /cipi/webhook deploy endpoint and /cipi/health check Cipi Agent adds to a Laravel app: how they verify requests, which branch deploys, what they return.

URL: https://cipi.sh/docs/agent-webhook · Last updated: 2026-12-02 · Section: Cipi Agent & AI

## Push-to-deploy webhook

`POST /cipi/webhook` verifies the push, checks the branch and drops a trigger file; within a minute the server deploys as the app user. The HTTP answer is instant, and the deploy never runs inside a web request. Full flow: [Auto-deploy on push](https://cipi.sh/docs/auto-deploy).

> **You don't need the agent just to deploy on push.** A server with [its own domain](https://cipi.sh/docs/server-domain) answers every app's webhook itself. Where the agent is installed, its endpoint is the one Cipi registers on your Git provider — so adding or removing the package needs no change on the repository.

| Provider | Authentication | Event |
| --- | --- | --- |
| GitHub | `X-Hub-Signature-256` (HMAC-SHA256, secret = `CIPI_WEBHOOK_TOKEN`) | `push` (`ping` answers `pong`) |
| GitLab | `X-Gitlab-Token` | Push Hook |
| Bitbucket Cloud | `X-Hub-Signature` (HMAC) | `repo:push` |
| Gitea / Forgejo | `X-Gitea-Signature` (HMAC) | `push` |
| Azure DevOps | `X-Gitlab-Token` (set by Cipi's service hook) | `git.push` |

Only pushes to `CIPI_DEPLOY_BRANCH` deploy (others answer `skipped`); other events answer `202 ignored`. Get URL and secret with `sudo cipi app webhook show myapp`.

Two more pushes are answered `202` and are not a deploy:

| Push | Answer |
| --- | --- |
| While automatic deploys are off for the app (`sudo cipi app webhook auto myapp off`) | `skipped`: *automatic deploys are off for this app* |
| One that **deletes** the branch the app deploys | `skipped`: *branch deleted*. For the [preview of a branch](https://cipi.sh/docs/preview-environments) Cipi then removes the preview |

Each trigger records what the push claimed (provider, pusher, commit, delivery ID, IP) for the [deploy audit](https://cipi.sh/docs/deploy-audit):

```json
{"source":"github","actor":"octocat","ip":"140.82.115.3","ref":"main@abcdef123456","request_id":"8d2f…"}
```

## Health endpoint

`GET /cipi/health` returns the state of app, database, cache, queue, storage and the deploy. Plug it into UptimeRobot, Better Stack, Grafana or a simple cron.

```bash
$ php artisan cipi:generate-token health
$ curl -H "Authorization: Bearer $CIPI_HEALTH_TOKEN" https://myapp.com/cipi/health
```

```json
{
  "status": "healthy",
  "environment": "production",
  "checks": {
    "app": { "ok": true, "debug": false, "maintenance": false },
    "database": { "ok": true, "driver": "mysql" },
    "cache": { "ok": true, "driver": "database" },
    "queue": { "ok": true, "pending_jobs": 0, "failed_jobs": 0 },
    "storage": { "ok": true, "disk_free_gb": 31.2, "disk_used_percent": 41 },
    "deploy": { "ok": true, "short_commit": "0123456", "in_progress": false,
                "last_deploy": { "status": "ok", "trigger": "webhook", "duration_seconds": 42 } }
  }
}
```

| Field | Use |
| --- | --- |
| `status` | `degraded` (HTTP 503) if database, cache, queue or storage fails |
| `checks.queue.failed_jobs` / `pending_jobs` | Alert on stuck jobs or backlog |
| `checks.storage.disk_used_percent` | Disk pressure |
| `checks.deploy` | Live release and commit; a failed last deploy is informational (the previous release is still serving) |

Token order: `CIPI_HEALTH_TOKEN`, then `CIPI_WEBHOOK_TOKEN`. Disable with `php artisan cipi:service health --disable`.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
