# Your brand. Your servers. Our engine.

> For hosting providers: sell Laravel and PHP hosting on servers you control. The WHMCS module creates, suspends and terminates isolated apps with auto-SSL; the REST API and PHP SDK let you build your own panel. MIT licensed, no per-account fees.

URL: https://cipi.sh/solutions/web-hosters · Last updated: 2026-12-21

Solutions · Web hosters

## Your brand. Your servers. Our engine.

Offer real Laravel and PHP hosting, with workers, queues, SSH and zero-downtime deploys, from your own billing panel. Orders become isolated apps with SSL; suspensions and terminations follow. And there is no license to pay per server or per account.

[WHMCS module](https://cipi.sh/docs/whmcs) [Explore the API](https://cipi.sh/features/api)

- WHMCS module
- Auto-SSL
- No per-account fee

[Video: For web hosters (0:38)](https://cipi.sh/video/explainers/web-hosters.mp4). For web hosters who sell Laravel and PHP hosting on servers they control. A paid order in WHMCS calls the Cipi API and becomes an isolated app, with its own user, database, PHP pool and virtual host, and a Let's Encrypt certificate. Suspend, change package, unsuspend and terminate from your billing panel: every step calls the Cipi API. There is no fee per server or per account to pass on, and the REST API, the PHP SDK and the CLI client let you build your own panel.

- **$0** License fee per server or per account
- **1 API call** From a paid order to an isolated app
- **Per app** PHP version, limits, SSH and SFTP
- **MIT** Build your own panel on the API

Sounds familiar?

### Hosting that Laravel customers actually want

What hosts hear from PHP developers, and what changes with Cipi.

The problem **Provisioning by hand doesn’t scale**

Every order is a ticket, every suspension a script.

With Cipi **WHMCS does it, end to end**

Create, suspend, unsuspend, change package and terminate call the Cipi API; SSL follows once the DNS points at you.

The problem **Shared hosting can’t run modern Laravel**

No queues, no workers, no SSH, the wrong PHP version.

With Cipi **Real apps, isolated**

Each customer gets their own user, PHP version, database, workers, SSH and SFTP, with resource limits.

The problem **Panel licenses cost per account**

Every customer adds to the bill you pass on.

With Cipi **MIT licensed**

No fee per server or per account, so your price is yours.

The problem **One customer’s hack spreads to others**

A shared user, a shared pool, a shared problem.

With Cipi **Walled off by default**

A Linux user, a PHP pool, a database user and a Valkey per app, nightly malware scans and suspension per app.

Product demo

### What your team sees in the panel

Create an app, deploy it with its audit trail, and manage its domains and certificates.

[All videos](https://cipi.sh/help#videos)

Demo · Web panel · 0:53

#### Create and ship an app in the panel

The real web panel: create an app, deploy it with its audit, and manage domains and HTTPS.

1. Create an app
2. Deploy and audit
3. Domains and HTTPS

[Video: Create and ship an app in the panel (0:53)](https://cipi.sh/video/explainers/demo-panel-apps.mp4). The Apps screen of the web panel; a new app with its type, domain and repository; the job that checks the deploy key and shows one-time credentials; the Deploy tab, the deploy log and the hash-chained audit; then the domains of the app, its certificate and the canonical host.

How it works

### How hosts run on Cipi

Billing

#### WHMCS, end to end

The official module maps the WHMCS lifecycle to the Cipi API: orders create apps, suspensions take them offline, terminations remove them. A self-contained drop-in, with a token that has only the abilities it needs.

- Create, suspend, unsuspend, change package, terminate
- Let's Encrypt once the customer's DNS points at you
- Test Connection and App Info in WHMCS

[WHMCS module](https://cipi.sh/docs/whmcs) [Guide](https://cipi.sh/guides/hosting-providers-laravel-whmcs)

01 **Order paid** WHMCS runs Create Account

02 **POST /api/apps** Scoped token, IP allowlist

03 **Isolated app** User, database, PHP pool, vhost

04 **Auto-SSL** When DNS points at the server

05 **Lifecycle** Suspend, upgrade, terminate

Your own panel

#### White-label on the API

Prefer your own customer area? The REST API covers apps, deploys, domains, certificates, databases, backups and more, as jobs you can poll; the PHP SDK wraps it for Laravel. Customers never see Cipi unless you want them to.

- Tokens with abilities, expiry and IP allowlists
- An audit trail of every request
- cipi-cli for your operations team

[REST API](https://cipi.sh/features/api) [White-label hosting](https://cipi.sh/guides/white-label-laravel-hosting-cipi-api)

provision.php

```
$cipi = Cipi::connect(baseUrl: $url, token: $token);

$cipi->wait($cipi->apps()->create([
    'user'   => 'client42',
    'domain' => 'client42.com',
    'php'    => '8.6',
]));
$cipi->ssl()->install('client42');
// later, from billing: suspend, unsuspend
$cipi->apps()->suspend('client42');
```

Operations

#### A fleet your NOC can watch

Every server in one panel with 29 connectors for your providers, DNS and monitoring; per-app limits and suspension; metrics, uptime and alerts per app; encrypted backups to your own storage.

- Publish DNS records at your DNS provider
- Per-app CPU, memory and disk limits
- A balancer in front of several servers, HTTP and TCP
- Mail and S3 storage per customer, from the API
- Server sync to move customers between servers

[Web panel](https://cipi.sh/features/web-panel) [Connectors](https://cipi.sh/docs/gui-connectors)

![Connectors to clouds, DNS, storage and monitoring in the Cipi web panel](https://cipi.sh/img/gui/infra-connectors-light.webp)

Get started

### From a server to a product

The API, a token for WHMCS, and the module in your billing panel.

#### Install the API

On a Cipi server, on its own domain.

`sudo cipi api api.yourhost.com`

#### Create a token for WHMCS

Only the abilities the module needs.

`sudo cipi api token create --name=whmcs --abilities=apps-view,apps-create,apps-edit,apps-suspend,apps-delete,deploy-manage,ssl-manage`

#### Add the WHMCS module

Drop it in, configure the server and your products.

Also for you

### The features you'll use most

- [Security & isolation](https://cipi.sh/security): Walls between customers, on by default. Security

- [Runtimes](https://cipi.sh/features/runtimes): Laravel, WordPress, Symfony, any PHP. Runtimes

- [Backups & monitoring](https://cipi.sh/features/operations): Per app, on your own storage. Operations

Docs & guides

### Go deeper

[Guide **SMTP for your customers** DKIM, SPF and DMARC per domain, on your servers.](https://cipi.sh/guides/self-hosted-smtp-dkim-spf-dmarc) [Guide **S3 storage as a service** Buckets, keys and quotas through the API.](https://cipi.sh/guides/self-hosted-s3-storage-laravel) [Guide **Balance across servers** One name, several servers, rolling deploys.](https://cipi.sh/guides/load-balance-laravel-two-servers) [Docs **WHMCS module** Requirements, abilities, configuration.](https://cipi.sh/docs/whmcs) [Docs **REST API** Every endpoint, tokens and jobs.](https://cipi.sh/docs/api) [Guide **Laravel hosting with WHMCS** For hosting providers, step by step.](https://cipi.sh/guides/hosting-providers-laravel-whmcs) [Docs **Limits & suspension** CPU, memory and disk per app.](https://cipi.sh/docs/limits) [Compare **Cipi vs cPanel** For PHP and Laravel hosting.](https://cipi.sh/alternatives/cpanel) [Compare **Cipi vs Plesk** Price, isolation, Laravel support.](https://cipi.sh/alternatives/plesk)

FAQ

### Questions from hosting providers

#### Which WHMCS versions are supported?

WHMCS 8.x, with a Cipi server running the REST API and a token with the abilities the module needs. See [the WHMCS module](https://cipi.sh/docs/whmcs).

#### Can I resell Cipi?

Cipi is MIT licensed: you can use it to sell hosting, and keep the brand of your service. Keep the license notice in the code you distribute.

#### Can customers have SSH and SFTP?

Yes. Each app has its own Linux user with SFTP and SSH, which you can switch off per app.

#### How do I limit a customer?

Cap CPU, memory and disk per app, and suspend an app on its own; the WHMCS module calls these for you.

#### Do you offer a partner program?

Not commercially: Cipi is free and open source. Hosts integrating Cipi are welcome to reach out on GitHub or Telegram to be listed and to shape the roadmap.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
