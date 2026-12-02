# Install the agent

> Add cipi/agent to a Laravel app with Composer: push-to-deploy, a health endpoint, an MCP server for AI assistants, cipi.yml tooling and a database anonymizer.

URL: https://cipi.sh/docs/agent-install · Last updated: 2026-12-02 · Section: Cipi Agent & AI

**Cipi Agent** (`cipi/agent`) is a Laravel package that connects your app to the server it runs on. Install it once and the app gains push-to-deploy, a health endpoint, an MCP server for AI assistants, `cipi.yml` tooling and a GDPR-friendly database anonymizer.

```bash
$ composer require cipi/agent
$ git commit -am "Add Cipi Agent" && git push
$ php artisan cipi:status        # after the next deploy
```

On a Cipi server, `sudo cipi app create` already wrote the `.env` variables the agent needs; the service provider auto-discovers. Health, MCP, `cipi.yml` validation and the anonymizer also work on any Laravel host.

> **The agent is optional.** Deploys, rollbacks, `cipi.yml` and everything else in these docs work without it. Push-to-deploy works without it too, once the server has [its own domain](https://cipi.sh/docs/server-domain). Install the agent for the features in the table below.

## What you get

| Feature | Endpoint / command | Read |
| --- | --- | --- |
| Push-to-deploy | `POST /cipi/webhook` | [Webhook & health](https://cipi.sh/docs/agent-webhook) |
| Health check | `GET /cipi/health` (Bearer token) | [Webhook & health](https://cipi.sh/docs/agent-webhook#agent-health) |
| MCP server | `/cipi/mcp` | [MCP server](https://cipi.sh/docs/mcp) |
| `cipi.yml` tooling | `php artisan cipi:yml` | [cipi.yml tooling](https://cipi.sh/docs/agent-yml) |
| Anonymized dumps | `php artisan cipi:anonymize`, `/cipi/db` | [Database anonymizer](https://cipi.sh/docs/anonymizer) |
| Panel tools | MCP `panel_*` via `cipi/sdk` | [MCP server](https://cipi.sh/docs/mcp#agent-mcp-panel) |

| Requirement | |
| --- | --- |
| PHP | 8.3+ |
| Laravel | 12 or 13 |
| Anonymizer | MySQL/MariaDB or PostgreSQL, with `mysqldump`/`pg_dump` on the server |
| Optional | `cipi/sdk` for panel tools; `ext-zlib` for gzip dumps |

## Artisan commands

| Command | Does |
| --- | --- |
| `cipi:status` | Configuration, environment, live release and commit, features, `cipi.yml` validity, DB connectivity |
| `cipi:mcp [--json]` | MCP endpoint, tools and ready-to-paste setup for Cursor, VS Code, Claude Code, Claude Desktop |
| `cipi:generate-token mcp\|health\|anonymize` | Create a secure token in `.env` |
| `cipi:service mcp\|health\|anonymize --enable\|--disable` | Toggle a feature |
| `cipi:deploy-key` | Print the app's deploy key |
| `cipi:yml validate\|show\|generate\|example\|schema` | [cipi.yml tooling](https://cipi.sh/docs/agent-yml) |
| `cipi:init-anonymize [--scan]`, `cipi:anonymize-audit`, `cipi:anonymize` | [Anonymizer](https://cipi.sh/docs/anonymizer) |

```bash
$ php artisan vendor:publish --tag=cipi-agent-config    # only for custom defaults
```

> [!NOTE]
> The agent runs **inside one app** (`/cipi/*` on its domain). The [REST API](https://cipi.sh/docs/api) runs on its own domain and manages the **whole server**. Comparison: [Agent vs API](https://cipi.sh/docs/mcp#agent-vs-api).

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
