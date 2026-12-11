# Spec-driven development with AI agents in Laravel

> Write the spec first, let an agent implement it against tests, and close the loop on production through MCP, with guardrails that keep data and deploys safe.

URL: https://cipi.sh/guides/spec-driven-development-ai-laravel · Last updated: 2026-11-23 · By Andrea Pollastri · 2 min read · Category: Cipi Agent & AI

AI coding agents are good at implementing a clear, testable specification and bad at guessing what you meant. The teams getting value write the spec first, keep the agent inside guardrails, and give it eyes on production through MCP.

1. **Spec** — what and why, acceptance criteria
2. **Tests** — written from the spec
3. **Agent** — implements until tests pass
4. **Review** — a human, on a preview URL
5. **Production** — deploy, then observe through MCP

## 1. Write the spec, not the prompt
| A good spec has | Example |
| --- | --- |
| The user and the problem | "Accountants can't find unpaid invoices quickly" |
| Acceptance criteria | "Filter by status and due date; overdue rows highlighted" |
| Constraints | "No new tables; reuse `invoices.paid_at`" |
| Out of scope | "No export in this iteration" |

Tools like [Larapilot](https://larapilot.web.ap.it/) structure this with personas and review steps on top of Laravel Boost.

## 2. Tests before code
Ask the agent to write Pest tests from the acceptance criteria first, review them, then let it implement until they pass. The tests are the contract.

## 3. Review on a real URL
Push the branch and get a [preview environment](https://cipi.sh/guides/laravel-preview-environments). Reviewers click instead of pulling code; seed it with an [anonymized dump](https://cipi.sh/guides/anonymized-database-dumps) so edge cases from real data show up.

## 4. Close the loop on production
After the deploy, the same assistant can check the result through the [Cipi MCP](https://cipi.sh/guides/cipi-mcp-ai-agents):

```text
You:    Did the invoices release go out cleanly? Any new errors since?
Claude: [deploy_status] Release 134 live, 58 s, from the pipeline.
        [logs level=error since=deploy] None.
```

## Guardrails that matter

| Risk | Guardrail |
| --- | --- |
| Agent runs destructive SQL | MCP SQL guard blocks DDL and multi-statements; `CIPI_MCP_DB_WRITE=false` |
| Agent sees personal data | Redaction in outputs; anonymized dumps for experiments |
| Agent deploys untested code | Deploy only through CI with tests; the MCP `deploy` tool records who asked |
| Server config drifts | `cipi.yml` changes go through pull requests like code |

## Reference docs

- [MCP server](https://cipi.sh/docs/mcp)
- [Preview environments](https://cipi.sh/docs/preview-environments)
- [Database anonymizer](https://cipi.sh/docs/anonymizer)

## Questions

### Do I need a special tool?

No. A spec is a Markdown file in the repository. Tools such as Larapilot help structure it, but the method works with any agent.

### How detailed should a spec be?

Enough that a reviewer can say yes or no to the result: the problem, acceptance criteria, constraints and what's out of scope.

### What data should the agent use?

Seeders or an anonymized dump. Never give an agent production credentials.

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
