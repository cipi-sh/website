# Health checks

> HTTP health checks per app, including right after every deploy: with automatic rollback, a bad Laravel release can undo itself within seconds.

URL: https://cipi.sh/docs/health-checks · Last updated: 2026-11-28 · Section: Backups & monitoring

Two different questions, two checks: *is the site up?* and *did the release I just shipped break it?* Combined with automatic rollback, a bad deploy can undo itself within seconds.

Health checks:

```console
$ sudo cipi health set shop
✓ Healthcheck set for 'shop': https://shop.example.com/up (expect 200)
→ Checked every 5 minutes, and right after every deploy.
$ sudo cipi health check shop
✓ OK 200 ← https://shop.example.com/up
```

| Check | Runs | Alerts |
| --- | --- | --- |
| Periodic probe | Every 5 minutes | After 3 consecutive failures (`health_fail`) |
| Post-deploy check | Right after every release, CLI and webhook alike | Immediately (`deploy_health_fail`) |

```bash
$ sudo cipi health set myapp --url=https://myapp.com/up --expect=200
$ sudo cipi health check myapp
$ sudo cipi health list [--json]
$ sudo cipi health unset myapp
```

Laravel 11+ serves `/up` when `health: '/up'` is set in `bootstrap/app.php`. The URL must belong to the app's own domains.

## After every deploy

1. **Release live** — symlink swapped
   The deploy swapped `current` to the new release: it's serving traffic now.
2. **Grace period** — 3 s, 8 s for Octane
   Cipi waits a moment (3 seconds, 8 for Octane, configurable with `--grace`) so caches and workers can warm up.
3. **Probe up to 5×** — tolerant of warm-up
   It calls your health URL up to five times, so one slow first request doesn't count as a failure.
4. **Verdict** — in the deploy notice
   The result goes into the deploy notification. A success message is only sent after a healthy verdict.
5. **Optional rollback** — if unhealthy
   With `--rollback-on-unhealthy` (or `rollback_on_unhealthy: true` in `cipi.yml`), an unhealthy release is replaced by the previous one within seconds.

```bash
$ sudo cipi health set myapp --grace=15       # longer warm-up (max 120 s)
$ sudo cipi health set myapp --no-postdeploy  # keep the 5-minute probe only
$ sudo cipi health postdeploy myapp           # run the verification now
```

The success notification is sent **after** the verdict, so it never announces a release that returns errors. A failed verdict tells you where the check is configured and how to change it.

## Automatic rollback

```bash
$ sudo cipi health set myapp --rollback-on-unhealthy  # always, for this app
$ sudo cipi deploy myapp --rollback-on-unhealthy  # this deploy only
```

| Outcome reported | Meaning |
| --- | --- |
| Recovered | The previous release answers healthy again |
| Rolled back, still unhealthy | The cause probably isn't the code (database, external service) |
| Rollback failed | The bad release is still live: act now |
| Nothing to roll back to | First release |

> [!WARNING]
> Off by default on purpose: **migrations are not undone**. Enable it for apps whose migrations are backwards-compatible, or pair it with [pre-deploy snapshots](https://cipi.sh/docs/safe-deploy).

Also in [cipi.yml](https://cipi.sh/docs/yml) (`health:`), the REST API and the panel. To watch the server rather than the app, see [Server monitor](https://cipi.sh/docs/monitor).

## Uptime history

The URL is also probed **every minute** by the [metrics](https://cipi.sh/docs/metrics) collector, which keeps the status and response time: uptime over 24 hours, 7 and 30 days, minutes down, incidents and uptime per day.

```bash
$ sudo cipi metrics uptime myapp --range=30d
```

The alerts above don't change: the history only records. `sudo cipi metrics probe off` stops the per-minute probe.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
