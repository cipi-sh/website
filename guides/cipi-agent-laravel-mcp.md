# Cipi Agent: connect your Laravel app to its server

> Install cipi/agent to get a health endpoint, an MCP server for AI assistants, cipi.yml validation, GDPR-safe database dumps and a deploy webhook inside any Laravel app.

URL: https://cipi.sh/guides/cipi-agent-laravel-mcp · Last updated: 2026-12-03 · By Andrea Pollastri · 2 min read · Category: Cipi Agent & AI

`cipi/agent` is a Laravel package that lets your app talk to the server it runs on. One `composer require` and the app gains five features, each behind its own token and each off until you want it.

> [!NOTE]
> **Push-to-deploy doesn't need the agent any more.** Give the server [its own domain](https://cipi.sh/docs/server-domain) and Cipi answers every app's webhook itself ([push-to-deploy](https://cipi.sh/guides/cipi-agent-webhook-deploy)). The agent is for what happens *inside* the app: health, MCP, `cipi.yml` tooling, safe dumps — and, where you want it, the webhook too.

| Feature | Endpoint / command | Guide |
| --- | --- | --- |
| Health | `GET /cipi/health` | [Uptime monitoring](https://cipi.sh/guides/cipi-agent-health-monitoring) |
| MCP for AI assistants | `/cipi/mcp` | [Claude, Cursor and the Cipi MCP](https://cipi.sh/guides/cipi-mcp-ai-agents) |
| `cipi.yml` tooling | `php artisan cipi:yml` | [cipi.yml](https://cipi.sh/guides/manage-apps-with-cipi-yml) |
| Anonymized dumps | `php artisan cipi:anonymize`, `/cipi/db` | [Safe data for developers](https://cipi.sh/guides/anonymized-database-dumps) |
| Push-to-deploy (optional) | `POST /cipi/webhook` | [Webhook deploys](https://cipi.sh/guides/cipi-agent-webhook-deploy) |

## Key ideas, in plain words

| Term | Meaning |
| --- | --- |
| **Agent** | A Composer package inside your app that talks to the server it runs on |
| **Service** | One feature of the agent (health, MCP, anonymizer…), each off by default |
| **Token** | One secret per service, in the app's `.env` |

## 1. Install

```bash
$ composer require cipi/agent
$ git commit -am "Add Cipi Agent" && git push
```

On a Cipi server, `sudo cipi app create` already wrote the `.env` variables; the service provider auto-discovers. Laravel 12 or 13, PHP 8.3+.

## 2. Check it after the deploy

```bash
$ sudo cipi app artisan shop cipi:status
```

`cipi:status` shows configuration, environment, live release and commit, enabled features, `cipi.yml` validity and database connectivity.

## 3. Turn on what you need

```bash
$ php artisan cipi:service health --enable && php artisan cipi:generate-token health
$ php artisan cipi:service mcp --enable && php artisan cipi:generate-token mcp
$ php artisan cipi:service anonymize --enable && php artisan cipi:generate-token anonymize
```

Run them as the app user (`ssh shop@server`) or through `sudo cipi app artisan shop …`. Each feature has its own token; a disabled feature answers **404**, so it's invisible.

## 4. Use it in CI

```yaml
- run: php artisan cipi:yml validate --json --app=shop
```

The agent ships the same `cipi.yml` validator as the server, so a broken file fails the pipeline instead of the deploy.

## Agent or API?

The agent works **inside one app**, on its domain. The [Cipi API](https://cipi.sh/docs/api) runs on its own domain and manages the **whole server**. Install the [PHP SDK](https://cipi.sh/docs/php-sdk) next to the agent and the app's MCP gains server-side tools: rollback, database backup, job status.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `cipi:status` says not configured | The `.env` lacks the `CIPI_*` keys Cipi writes at creation: compare with a fresh app and add the missing ones |
| An endpoint answers 404 | The service is disabled: `cipi:service <name> --enable` |
| 403 with a valid-looking token | Token from another service: each has its own |
| Package refuses to install | Laravel 12 or 13 and PHP 8.3+ are required |

## Reference docs

- [Install the agent](https://cipi.sh/docs/agent-install)
- [Agent security & ENV](https://cipi.sh/docs/agent-config)
- [MCP server](https://cipi.sh/docs/mcp)
- [cipi.yml tooling](https://cipi.sh/docs/agent-yml)
- [Database anonymizer](https://cipi.sh/docs/anonymizer)

## Questions

### Does the agent slow my app down?

No. It adds routes under `/cipi/*` that are off until enabled, and does work only when called.

### Do I need it to deploy on push?

No longer. On a server with [its own domain](https://cipi.sh/docs/server-domain), Cipi answers every app's Git webhook itself. Install the agent for what only it does — health, MCP inside the app, anonymized dumps. Where it is installed, its webhook comes first, and Cipi moves the provider's hook to it at the next deploy.

### Can I change the `/cipi` prefix?

Yes, with `CIPI_ROUTE_PREFIX` in `.env`. Update webhooks and monitors that use the old path.

### Does it work outside Cipi servers?

The `cipi.yml` validator and the anonymizer work anywhere; deploy, health and MCP features expect a Cipi server.

### How do I remove it?

`composer remove cipi/agent`, deploy. Routes and tokens go with it.

### What if a step fails?

Read the troubleshooting table above first. Then check the matching [docs](https://cipi.sh/docs/) page, open a GitHub issue, or ask in the community. Most commands print the fix when they refuse something.

### Do I need the web panel for this?

No. Every step works from the CLI. The optional [web panel](https://cipi.sh/features/web-panel) shows the same things in a browser.

### Can I run these commands from my laptop?

Many of them, through [cipi-cli](https://cipi.sh/docs/cli-client) and the [API](https://cipi.sh/features/api), with a scoped token. Otherwise `ssh cipi@your-server` and use `sudo cipi …`.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
