# The Cipi web panel and REST API

> Add an optional, self-hosted web panel for your team and clients, a REST API for automation, a CLI client for your laptop, and roles, 2FA and SSO, without giving up the terminal.

URL: https://cipi.sh/guides/cipi-gui-and-api · Last updated: 2026-12-03 · By Andrea Pollastri · 3 min read · Category: Operations

Cipi is CLI-first, but not CLI-only. Two optional pieces, each on its own subdomain, open it up: the **API** (for automation, the panel, the CLI client and AI assistants) and the **web panel** (for people).

- **Browser, cipi-cli, SDK, MCP** — clients
- **Cipi API** — api.example.com, token per client
- **cipi CLI** — same code path as SSH

## 1. Install the API

```bash
$ sudo cipi api api.example.com
$ sudo cipi api token create --name=panel --full-access
```

The API checks DNS, issues its certificate and runs as `www-data`, calling an allowlist of `cipi` commands. Dropping data, and installing anything outside the [closed package catalog](https://cipi.sh/docs/packages), stays on the CLI.

## 2. Install the panel

```bash
$ sudo cipi gui panel.example.com
```

Log in with the admin account it asks for, then **Connections → add server** with the API URL and token. Add more servers the same way: the panel shows them as one fleet. (A server with [its own domain](https://cipi.sh/docs/server-domain) needs no name invented for the API: `sudo cipi api` alone suggests `api.example.com`.)

What you get, for every server and every app on it: apps of every type in one list — Laravel, WordPress, Symfony, Node, Laravel Rust, custom — with the [previews of a branch](https://cipi.sh/guides/preview-branches) under the app they come from; deploys followed live; each app's commands (Artisan, WP-CLI, Symfony's console) and its own logs; environment, domains and SSL, cache, Git webhook; and per server the domain, databases, backups, firewall, Zero Trust, metrics and updates. **Connections** also leads to the integrations: Cloudflare, DigitalOcean, AWS, Sentry, Oh Dear and more ([connectors](https://cipi.sh/docs/gui-connectors)).

![The Apps list of the panel across three servers: Laravel, Symfony, WordPress, Node and custom apps, with the previews of a branch under the apps shop and shopapi](https://cipi.sh/img/gui/apps-light.webp)

*Apps: three servers, every type of app, previews under their app.*

## 3. Invite the team

| Role | Sees |
| --- | --- |
| Admin | Everything |
| User | Only granted servers (View or Manage) or apps (View, Deploy, Edit, Environment, Logs, Commands, Delete) |

Invites are copyable links that work once and expire after seven days. Turn on TOTP 2FA per user, [require it for every account](https://cipi.sh/docs/gui-install#two-factor-required) (Team → Two-factor authentication), or use [single sign-on](https://cipi.sh/docs/gui-sso) with Entra ID, Google Workspace, Okta or any OIDC provider.

## 4. Automate with the API

```bash
$ cipi-cli api token add prod      # on your laptop
$ cipi-cli prod apps list
$ cipi-cli prod deploy shop
```

Or from PHP with the [SDK](https://cipi.sh/docs/php-sdk), from WHMCS with the [module](https://cipi.sh/docs/whmcs), or from an assistant with the [MCP server](https://cipi.sh/guides/cipi-mcp-ai-agents).

## 5. Lock it down

| Step | How |
| --- | --- |
| IP allowlist for the API | `sudo cipi api ip-whitelist set --ips=203.0.113.0/24` |
| Panel behind Cloudflare Access | `sudo cipi zt access enable --gui` ([guide](https://cipi.sh/guides/cloudflare-zero-trust-laravel)) |
| Small tokens | One per client, only the abilities it needs, with an expiry |
| Keep it current | `sudo cipi gui update`, `sudo cipi api update` (the API also updates nightly) |

See [Web panel](https://cipi.sh/features/web-panel), [API](https://cipi.sh/features/api) and [MCP](https://cipi.sh/features/mcp) for the full picture.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| API install fails on DNS | The API's hostname must point at the server first |
| 403 from the API | Token lacks the ability: create one with the right `--abilities` |
| Panel can't reach the API | Check `sudo cipi api status`; tokens and URL in the panel settings |

## Reference docs

- [Panel overview](https://cipi.sh/docs/gui-overview)
- [Install the panel](https://cipi.sh/docs/gui-install)
- [REST API](https://cipi.sh/docs/api)
- [CLI client (cipi-cli)](https://cipi.sh/docs/cli-client)
- [MCP server](https://cipi.sh/docs/mcp)

## Questions

### Do I need the panel?

No. Everything works from the CLI. The panel helps teams and people who prefer a browser.

### Is the panel safe to expose?

It's on its own subdomain with HTTPS, users with roles and optional SSO. Put it behind Zero Trust for an extra layer.

### Can the API delete servers or drop databases?

Destructive host operations stay CLI-only by design.

### What if a step fails?

Read the troubleshooting table above first. Then check the matching [docs](https://cipi.sh/docs/) page, open a GitHub issue, or ask in the community. Most commands print the fix when they refuse something.

### Can I run these commands from my laptop?

Many of them, through [cipi-cli](https://cipi.sh/docs/cli-client) and the [API](https://cipi.sh/features/api), with a scoped token. Otherwise `ssh cipi@your-server` and use `sudo cipi …`.

### Will this affect other apps on the server?

No, unless the step says it's server-wide (installing a PHP version, firewall, Cloudflare tunnel). Each app has its own user, PHP pool, database and Valkey.

### Why do commands start with `sudo cipi`?

You log in as the `cipi` admin user, which may run `cipi` with `sudo` without a password. Root login is disabled for safety.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
