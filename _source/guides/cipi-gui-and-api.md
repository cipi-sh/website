---
title: The Cipi web panel and REST API
description: Add an optional, self-hosted web panel for your team and clients, a REST API for automation, a CLI client for your laptop, and roles, 2FA and SSO, without giving up the terminal.
category: ops
order: 4
published: 2026-04-28
updated: 2026-12-03
howto: yes
keywords: laravel server panel self-hosted, forge alternative with gui, server management api laravel, cipi panel
related:
  - what-cipi-can-do
  - cipi-mcp-ai-agents
  - preview-branches
docs:
  - gui-overview
  - gui-install
  - api
  - cli-client
  - mcp
faq:
  - Do I need the panel? | No. Everything works from the CLI. The panel helps teams and people who prefer a browser.
  - Is the panel safe to expose? | It's on its own subdomain with HTTPS, users with roles and optional SSO. Put it behind Zero Trust for an extra layer.
  - Can the API delete servers or drop databases? | Destructive host operations stay CLI-only by design.
  - What if a step fails? | Read the troubleshooting table above first. Then check the matching [docs](/docs/) page, open a GitHub issue, or ask in the community. Most commands print the fix when they refuse something.
  - Can I run these commands from my laptop? | Many of them, through [cipi-cli](/docs/cli-client) and the [API](/features/api), with a scoped token. Otherwise `ssh cipi@your-server` and use `sudo cipi …`.
  - Will this affect other apps on the server? | No, unless the step says it's server-wide (installing a PHP version, firewall, Cloudflare tunnel). Each app has its own user, PHP pool, database and Valkey.
  - Why do commands start with `sudo cipi`? | You log in as the `cipi` admin user, which may run `cipi` with `sudo` without a password. Root login is disabled for safety.
---
Cipi is CLI-first, but not CLI-only. Two optional pieces, each on its own subdomain, open it up: the **API** (for automation, the panel, the CLI client and AI assistants) and the **web panel** (for people).

<cipi-clips></cipi-clips>

```stack
Browser, cipi-cli, SDK, MCP | clients
Cipi API | api.example.com, token per client
cipi CLI | same code path as SSH
```

## 1. Install the API

```bash
$ sudo cipi api api.example.com
$ sudo cipi api token create --name=panel --full-access
```

The API checks DNS, issues its certificate and runs as `www-data`, calling an allowlist of `cipi` commands. Dropping data, and installing anything outside the [closed package catalog](/docs/packages), stays on the CLI.

## 2. Install the panel

```bash
$ sudo cipi gui panel.example.com
```

Log in with the admin account it asks for, then **Connections → add server** with the API URL and token. Add more servers the same way: the panel shows them as one fleet. (A server with [its own domain](/docs/server-domain) needs no name invented for the API: `sudo cipi api` alone suggests `api.example.com`.)

What you get, for every server and every app on it: apps of every type in one list — Laravel, WordPress, Symfony, Node, Laravel Rust, custom — with the [previews of a branch](/guides/preview-branches) under the app they come from; deploys followed live; each app's commands (Artisan, WP-CLI, Symfony's console) and its own logs; environment, domains and SSL, cache, Git webhook; and per server the domain, databases, backups, firewall, Zero Trust, metrics and updates. **Connections** also leads to the integrations: Cloudflare, DigitalOcean, AWS, Sentry, Oh Dear and more ([connectors](/docs/gui-connectors)).

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/apps-light.webp" width="1440" height="1476" alt="The Apps list of the panel across three servers: Laravel, Symfony, WordPress, Node and custom apps, with the previews of a branch under the apps shop and shopapi" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/apps.webp" width="1440" height="1476" alt="The Apps list of the panel across three servers: Laravel, Symfony, WordPress, Node and custom apps, with the previews of a branch under the apps shop and shopapi" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Apps: three servers, every type of app, previews under their app.</figcaption>
</figure>

## 3. Invite the team

| Role | Sees |
| --- | --- |
| Admin | Everything |
| User | Only granted servers (View or Manage) or apps (View, Deploy, Edit, Environment, Logs, Commands, Delete) |

Invites are copyable links that work once and expire after seven days. Turn on TOTP 2FA per user, [require it for every account](/docs/gui-install#two-factor-required) (Team → Two-factor authentication), or use [single sign-on](/docs/gui-sso) with Entra ID, Google Workspace, Okta or any OIDC provider.

## 4. Automate with the API

```bash
$ cipi-cli api token add prod      # on your laptop
$ cipi-cli prod apps list
$ cipi-cli prod deploy shop
```

Or from PHP with the [SDK](/docs/php-sdk), from WHMCS with the [module](/docs/whmcs), or from an assistant with the [MCP server](/guides/cipi-mcp-ai-agents).

## 5. Lock it down

| Step | How |
| --- | --- |
| IP allowlist for the API | `sudo cipi api ip-whitelist set --ips=203.0.113.0/24` |
| Panel behind Cloudflare Access | `sudo cipi zt access enable --gui` ([guide](/guides/cloudflare-zero-trust-laravel)) |
| Small tokens | One per client, only the abilities it needs, with an expiry |
| Keep it current | `sudo cipi gui update`, `sudo cipi api update` (the API also updates nightly) |

See [Web panel](/features/web-panel), [API](/features/api) and [MCP](/features/mcp) for the full picture.

## Troubleshooting {#troubleshooting}

| Problem | Fix |
| --- | --- |
| API install fails on DNS | The API's hostname must point at the server first |
| 403 from the API | Token lacks the ability: create one with the right `--abilities` |
| Panel can't reach the API | Check `sudo cipi api status`; tokens and URL in the panel settings |
