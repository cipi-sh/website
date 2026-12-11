# The Laravel ecosystem in 2026, mapped to production

> Octane, Horizon, Reverb, Scout, Pulse, Livewire, Filament, Inertia, Pest and the rest, grouped by the job they do, with what each one needs from your server.

URL: https://cipi.sh/guides/laravel-ecosystem-2026 · Last updated: 2026-11-23 · By Andrea Pollastri · 2 min read · Category: Laravel

Laravel is a framework plus a family of first-party and community tools. Choosing them is easy; running them in production is where projects stall. This map groups them by job and says what each needs from the server.

## Runtime

| Tool | Job | Needs on the server | On Cipi |
| --- | --- | --- | --- |
| PHP-FPM | Classic request handling | A pool per app | Default |
| [Octane](https://cipi.sh/guides/laravel-octane-frankenphp) (FrankenPHP) | App kept in memory, much faster responses | A long-running process, a proxy | `--octane` |
| [Horizon](https://cipi.sh/guides/laravel-horizon-queues) | Queues with a dashboard | Redis, a supervised process | `sudo cipi worker horizon enable` |
| Queue workers | Background jobs | Supervisor | One per app by default |
| Scheduler | Cron-like tasks | One cron line | Built in |
| [Reverb](https://cipi.sh/guides/laravel-reverb-websockets) | WebSockets | A process, a WebSocket proxy, open-file limits | `sudo cipi app reverb enable` |

## Data and search

| Tool | Job | On Cipi |
| --- | --- | --- |
| MariaDB / MySQL | Default relational store | Default |
| [PostgreSQL](https://cipi.sh/guides/laravel-postgresql) | JSONB, extensions, analytics | `sudo cipi db install pgsql` |
| Valkey (Redis) | Cache, sessions, queues for Horizon | Included |
| [Scout + Meilisearch](https://cipi.sh/guides/laravel-scout-meilisearch) | Full-text search | `sudo cipi search install` |

## UI

| Tool | Good for |
| --- | --- |
| Blade + Livewire | Full-stack reactive apps in PHP |
| Filament | Admin panels and back offices |
| Inertia (Vue, React, Svelte) | SPA feel with Laravel routing |
| Vite | Asset builds, run on deploy with `node_build` |

## Quality and observability

| Tool | Job |
| --- | --- |
| Pest / PHPUnit | Tests; run them in [CI before deploying](https://cipi.sh/guides/laravel-ci-cd-git-workflow) |
| Larastan, Pint, Rector | Static analysis, style, upgrades |
| Pulse | Performance overview inside the app |
| Telescope | Local and staging debugging (off in production) |
| Health checks | `/up` and the [agent's `/cipi/health`](https://cipi.sh/guides/cipi-agent-health-monitoring) |

## Hosting choices

You can rent all of this as a managed platform, rent a dashboard to manage your own VPS, or run it yourself for free. That trade-off is the subject of [our comparisons](https://cipi.sh/alternatives); the [developer stack guide](https://cipi.sh/guides/laravel-developer-stack-2026) does the cost math.

## Where to go next

| Need | Guide |
| --- | --- |
| Cache, sessions, queues on Valkey | [Valkey guide](https://cipi.sh/guides/laravel-valkey-cache-sessions) |
| Scheduled tasks | [Scheduler and cron](https://cipi.sh/guides/laravel-scheduler-cron) |
| Many customers on subdomains | [Multi-tenant SaaS](https://cipi.sh/guides/laravel-multi-tenant-wildcard) |
| Secrets and `.env` | [.env and secrets](https://cipi.sh/guides/laravel-env-secrets) |

## Reference docs

- [How Cipi works](https://cipi.sh/docs/how-cipi-works)
- [Services](https://cipi.sh/docs/services)

## Questions

### Do I need all of these?

No. Most apps run fine with PHP-FPM, MariaDB, the database queue and the scheduler. Add pieces when a real need shows up.

### Which of these does Cipi set up?

Octane, Horizon, Reverb, Meilisearch, Valkey, PostgreSQL, the scheduler and workers are one command each. UI and testing tools live in your code.

### What if a step fails?

Check the matching [docs](https://cipi.sh/docs/) page, open a GitHub issue, or ask in the community. Most commands print the fix when they refuse something.

### Do I need the web panel for this?

No. Every step works from the CLI. The optional [web panel](https://cipi.sh/features/web-panel) shows the same things in a browser.

### Can I run these commands from my laptop?

Many of them, through [cipi-cli](https://cipi.sh/docs/cli-client) and the [API](https://cipi.sh/features/api), with a scoped token. Otherwise `ssh cipi@your-server` and use `sudo cipi …`.

### Will this affect other apps on the server?

No, unless the step says it's server-wide (installing a PHP version, firewall, Cloudflare tunnel). Each app has its own user, PHP pool, database and Valkey.

### Why do commands start with `sudo cipi`?

You log in as the `cipi` admin user, which may run `cipi` with `sudo` without a password. Root login is disabled for safety.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
