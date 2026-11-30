# Cipi Agent & AI

> Cipi Agent (cipi/agent) is a Laravel package that adds push-to-deploy, a health endpoint, an MCP server for AI assistants, cipi.yml tooling and a DB anonymizer.

URL: https://cipi.sh/docs/agent

A Laravel package that adds auto-deploys, health checks and an MCP server to your app.

- [Install the agent](https://cipi.sh/docs/agent-install): Add cipi/agent to a Laravel app with Composer: push-to-deploy, a health endpoint, an MCP server for AI assistants, cipi.yml tooling and a database anonymizer.
- [Webhook & health check](https://cipi.sh/docs/agent-webhook): The /cipi/webhook deploy endpoint and /cipi/health check Cipi Agent adds to a Laravel app: how they verify requests, which branch deploys, what they return.
- [MCP server](https://cipi.sh/docs/mcp): Manage a Laravel app in production from Claude, Cursor or VS Code: the Cipi Agent MCP server exposes health, logs and deploys, with a token and guardrails.
- [cipi.yml tooling](https://cipi.sh/docs/agent-yml): Cipi Agent ships the server's own cipi.yml parser and validator: the same verdict on your laptop and in CI, plus a generator that writes a first file.
- [Database anonymizer](https://cipi.sh/docs/anonymizer): Copy production data without real people: Cipi Agent replaces names, e-mails, phones and addresses with Faker values, on MySQL, MariaDB and PostgreSQL.
- [Agent security & ENV](https://cipi.sh/docs/agent-config): Configure Cipi Agent: a token per feature, IP rules, routes you can switch off (they answer 404) and every environment variable the Laravel package reads.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
