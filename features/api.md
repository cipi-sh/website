# The Cipi REST API: every server, scriptable

> A self-hosted REST API on each Cipi server: create apps, deploy, manage domains, SSL, databases, backups and cipi.yml from CI, scripts, the PHP SDK, cipi-cli, WHMCS or AI assistants. Scoped tokens, IP allowlist, async jobs.

URL: https://cipi.sh/features/api · Last updated: 2026-12-11

REST API · on every server

## Every server, scriptable.

One command adds a REST API to a Cipi server. Create apps, deploy, issue certificates, back up databases and apply `cipi.yml` from CI, scripts, your own dashboard or an AI assistant. Scoped tokens, an IP allowlist and nothing hosted by anyone else.

`sudo cipi api api.example.com`

[Read the API reference](https://cipi.sh/docs/api) [Pick a client](https://cipi.sh/features/api#clients)

- Sanctum tokens with abilities
- OpenAPI + Swagger UI
- MCP server included

deploy from anywhere

```
$ curl -X POST https://api.example.com/api/apps/shop/deploy \
    -H "Authorization: Bearer $CIPI_TOKEN"
{"job_id":"9f1c2a…","status":"pending"}

$ curl https://api.example.com/api/jobs/9f1c2a… \
    -H "Authorization: Bearer $CIPI_TOKEN"
{"status":"completed","type":"app-deploy",
 "result":{"release":134,"duration":"58s"}}

# or from PHP
$cipi->wait($cipi->deploys()->start('shop'));
```

- **100+** Endpoints for apps, deploys, domains, data and server
- **40+** Token abilities, or full access
- **1** API per server, on its own subdomain
- **$0** Free, MIT, self-hosted

Endpoints

### What you can automate

Reads answer immediately. Writes become jobs you poll, with the CLI's output and a structured result.

**Apps** `GET /api/apps` `POST /api/apps` `PUT /api/apps/{name}/env` `POST /api/apps/{name}/artisan`

**Deploys** `POST /api/apps/{name}/deploy` `POST …/deploy/rollback` `GET …/deploy/status` `GET …/deploy/audit`

**cipi.yml** `GET /api/apps/{name}/yml` `POST …/yml/apply` `POST …/yml/auto/enable`

**Domains & SSL** `POST …/aliases/{alias}` `POST /api/apps/{name}/ssl` `POST …/redirects` `POST …/proxies`

**Databases** `POST /api/dbs` `POST /api/dbs/{name}/backup` `POST /api/dbs/{name}/restore` `POST /api/dbs/uploads`

**Backups** `GET /api/backups` `POST /api/backups/run` `POST /api/backups/verify`

**Server** `GET /api/status` `GET /api/disk` `POST /api/php/install` `POST /api/services/{name}/restart` `POST /api/packages/{id}`

**Jobs** `GET /api/jobs/{id}` status, output and parsed result: credentials, release, backup path

[Full endpoint reference](https://cipi.sh/docs/api#endpoints)

Clients

### Use it from wherever you work

Official clients for the places people automate servers.

#### cipi-cli, on your laptop

A single Go binary for Linux and macOS. One profile per server, so a fleet is one command away, with no SSH.

- `cipi-cli prod deploy shop`
- Anonymized database dumps straight into your local DB
- `--json` everywhere for scripts

[Read: CLI client](https://cipi.sh/docs/cli-client)

```
$ cipi-cli api token add prod
$ cipi-cli status
$ cipi-cli staging deploy myapp
```

#### The PHP SDK, in your apps

`composer require cipi/sdk`, then call the API from Laravel, Symfony or a script. It waits on jobs, throws typed exceptions and never leaks the token.

- Laravel facade and config, auto-discovered
- Chunked uploads for big database dumps
- HTTPS only, no redirects followed, reads retried, writes never

[Read: PHP SDK](https://cipi.sh/docs/php-sdk)

app/Console/Commands/Release.php

```
use Cipi\Sdk\Laravel\Facades\Cipi;

// a staging copy of every pull request
Cipi::wait(Cipi::apps()->create([
    'user'       => "pr{$number}",
    'domain'     => "pr{$number}.preview.acme.app",
    'repository' => 'git@github.com:acme/shop.git',
    'branch'     => $branch,
    'env'        => 'preview',
]));
Cipi::wait(Cipi::deploys()->start("pr{$number}"));
```

#### CI pipelines

A token with only `deploy-manage` deploys from GitHub Actions or GitLab CI over HTTPS, no SSH key on the runner.

[Guide: CI/CD](https://cipi.sh/guides/laravel-ci-cd-git-workflow)

#### WHMCS

Sell Laravel and PHP hosting: orders create apps, suspensions show a 503 page, terminations remove them.

[Docs: WHMCS module](https://cipi.sh/docs/whmcs)

#### AI assistants

The same API exposes an MCP server at `/mcp` for Claude, Cursor and VS Code.

[MCP for AI](https://cipi.sh/features/mcp)

Security

### Powerful, on a short leash

The API runs as `www-data` and can only call an explicit allowlist of `cipi` commands through sudo. Credentials stay in Cipi's vault, never in PHP.

1 **Client** CI, SDK, cipi-cli, panel, MCP

2 **Token + IP check** abilities, expiry, allowlist

3 **cipi/api** sync reads, queued jobs

4 **sudo allowlist** exact command shapes

5 **cipi CLI** the same validation as SSH

| Scoped tokens | `sudo cipi api token create --name=ci --abilities=deploy-manage --expires=2027-06-30` |
| --- | --- |
| IP allowlist | `sudo cipi api ip-whitelist set --ips=203.0.113.0/24`; your own IP is kept when you tighten it. |
| Jobs are private | A job is readable only with the ability it was created under, so one token can't read another's credentials. |
| Off-limits by design | Installing software outside the [closed package catalog](https://cipi.sh/docs/packages), dropping databases, removing PHP, Zero Trust changes, S3 secret keys. |
| Kept current | The API package updates itself nightly; `sudo cipi api upgrade` rebuilds with automatic rollback. |

Docs & guides

### Go deeper in the docs

[Reference **REST API** Install, domains, tokens, every endpoint, examples.](https://cipi.sh/docs/api) [Security **Tokens and abilities** The ability for each endpoint, and full access.](https://cipi.sh/docs/api#tokens) [Internals **Host integration** The sudo allowlist and troubleshooting.](https://cipi.sh/docs/api#cipi-api-host) [Client **cipi-cli** Profiles, every command, token abilities.](https://cipi.sh/docs/cli-client) [Client **PHP SDK** Apps, deploys, cipi.yml, data, errors.](https://cipi.sh/docs/php-sdk) [Integration **WHMCS** Provisioning lifecycle and admin buttons.](https://cipi.sh/docs/whmcs)

FAQ

### Questions

#### Is the API hosted by Cipi?

No. Each server runs its own API on a subdomain you choose (`sudo cipi api api.example.com`). Nothing goes through a third party.

#### Can a token do everything?

Only if you create it with `--full-access`. Otherwise it gets the abilities you list, for example `deploy-manage` only for a CI job, and an optional expiry date.

#### What can't the API do?

On purpose: drop databases, remove PHP versions, change Zero Trust or install software outside a closed catalog of optional packages. Those stay on the CLI, so a leaked token can't do them.

#### Is there an OpenAPI spec?

Yes. Swagger UI is served at `/docs` on the API's domain, generated from the OpenAPI document.

#### Do I need the API?

Only for automation: the web panel, cipi-cli, the PHP SDK, CI pipelines, WHMCS and the server MCP use it. The CLI on the server works without it.

#### How do I install it?

`sudo cipi api api.example.com` on the server, with that hostname pointing at it. It issues its own certificate and runs as `www-data`. See [API docs](https://cipi.sh/docs/api).

#### How are tokens scoped?

Each token has abilities (for example `apps-view`, `deploy`, `ssl-manage`, `mcp-access`). Give each client only what it needs, and revoke with `sudo cipi api token revoke`.

#### Can I restrict who reaches the API?

Yes, with an IP allowlist in `/etc/cipi/api-ip-whitelist`, and by putting it behind [Cloudflare Zero Trust](https://cipi.sh/guides/cloudflare-zero-trust-laravel).

#### Is there an SDK?

Yes, a [PHP SDK](https://cipi.sh/docs/php-sdk) for Laravel apps, and [cipi-cli](https://cipi.sh/docs/cli-client) for terminals and CI.

#### Are long operations synchronous?

No. Deploys, SSL and backups return a job id you poll; the panel and SDK do it for you.

Related

### Also part of Cipi

[Cipi **Web panel** A browser view of your whole fleet, with roles and SSO.](https://cipi.sh/features/web-panel) [Cipi **REST API** Every server, scriptable: tokens, abilities, jobs.](https://cipi.sh/features/api) [Cipi **MCP for AI** Claude, Cursor and VS Code on your apps, with guardrails.](https://cipi.sh/features/mcp) [Cipi **Ecosystem** Every piece of Cipi, from the core to WHMCS, and how they fit.](https://cipi.sh/features/ecosystem)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
