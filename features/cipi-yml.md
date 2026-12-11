# cipi.yml: your server settings, in your repository

> cipi.yml puts an app's PHP version, workers, scheduler, domains, databases, health checks, backups and deploy steps in your Git repository. Every change is planned, reviewed and applied all-or-nothing.

URL: https://cipi.sh/features/cipi-yml · Last updated: 2026-11-23

## What it is, in one minute

Without `cipi.yml`, an app's server settings (PHP version, queue workers, domains, backups…) live only on the server: you change them with commands, and nobody else sees what changed or why. With `cipi.yml`, they live in a file **at the root of your repository**, next to `composer.json`. You change the file, a teammate reviews it, you deploy, and Cipi makes the server match it.

[Video: Server settings in your repository (0:36)](https://cipi.sh/video/explainers/cipi-yml.mp4). Server settings, in your repository: cipi.yml ships with each release. PHP, workers, the scheduler, the health check and backups are all in one file, reviewed in pull requests like the rest of your code. The server shows the plan first, then applies every change or none of them, and a file can't touch other apps. Infrastructure, reviewed like code: cipi.yml for production, cipi-staging.yml for staging, one repository for every environment.

| Without cipi.yml | With cipi.yml |
| --- | --- |
| Settings scattered across commands you ran months ago | One readable file that describes the whole app |
| "Who added that worker?" | Git history and pull requests answer it |
| A new server means retyping everything | Deploy the same repository: the file recreates the setup |
| Staging and production drift apart | `cipi.yml` and `cipi-staging.yml`, side by side |
| A typo can half-change a server | Every change is planned first and applied all or nothing |

> [!TIP]
> You don't have to adopt it all at once. A file with only `workers:` is valid: everything you don't write stays as it is on the server.

## Create your first cipi.yml

### From an app you already have (recommended)

Cipi writes the file from the app's current setup, so the first plan changes nothing:

```bash
$ ssh cipi@your-server
$ sudo cipi yml generate shop > cipi.yml        # or --save to keep a copy on the server
```

Copy the output into `cipi.yml` at the root of your repository, commit, push, deploy. Then `sudo cipi yml plan shop` should say **Nothing to do**: the file and the server agree. From now on, change the file instead of running commands.

### From zero

Start from a commented template that already validates:

```bash
$ sudo cipi yml example shop
```

Or write the smallest useful file by hand:

```yaml
version: 1

workers:
  queues:
    - { queue: default, processes: 2 }

schedule: true
```

Validate it before committing, with the same rules as the server (needs [Cipi Agent](https://cipi.sh/docs/agent-yml)):

```bash
$ composer require cipi/agent
$ php artisan cipi:yml validate
```

### Where it goes

```text
your-repository/
  app/
  composer.json
  cipi.yml              ← production (and any app without its own file)
  cipi-staging.yml      ← optional: apps created with --env=staging
```

## The workflow, step by step

Click a step to jump to it. The map stays at the top while you read.

1. **Edit cipi.yml** — in a branch
2. **Review** — in the pull request
3. **Deploy** — the file ships with the release
4. **Plan** — every change listed
5. **Apply** — all or nothing

## 1. Edit: the whole app, in one file

```yaml
version: 1

app:
  php: "8.6"
  aliases: ["www.shop.example.com"]
  www: to-root
  ini: { upload_max_filesize: 50M }

workers:
  horizon: true
  reverb: true

schedule: true
search: true

health:
  url: "https://shop.example.com/up"
  rollback_on_unhealthy: true

deploy:
  predeploy_snapshot: true
  node_build: "npm ci && npm run build"
  post:
    - artisan scout:sync-index-settings

env: { required: [STRIPE_KEY, MAIL_HOST] }

backup:
  profiles:
    - { name: shop-nightly, scope: all, cron: "0 2 * * *", keep_days: 14, destinations: [s3], encrypt: true }
```

| Block | What it controls |
| --- | --- |
| `app` | PHP version, aliases, www/apex, `php.ini` values, resource limits, basic auth |
| `workers`, `schedule` | Queues, Horizon, Reverb, the scheduler |
| `search` | Meilisearch for Laravel Scout |
| `health` | URL probed every 5 minutes and after each deploy, with automatic rollback |
| `deploy` | Branch, releases kept, DB snapshot, asset build, post-deploy steps |
| `databases`, `backup` | Extra databases and backup profiles for this app |
| `redirects`, `proxies`, `crons`, `node` | Routes, scheduled commands, Node apps |

Full reference: [cipi.yml docs](https://cipi.sh/docs/yml). Ready-made files: [recipes](https://cipi.sh/guides/cipi-yml-recipes).

## 2. Review: validate before you push

```bash
$ composer require cipi/agent
$ php artisan cipi:yml validate          # same validator as the server
$ php artisan cipi:yml generate --write  # a first file inferred from your code
$ php artisan cipi:yml schema --write    # autocompletion in your editor
```

Add `php artisan cipi:yml validate --json` to CI and a broken file never reaches a server. AI assistants connected through the [agent's MCP](https://cipi.sh/guides/cipi-mcp-ai-agents) can validate drafts too.

## 3. Deploy: one repository, every environment

The file ships inside each release: what you merged is what the server reads. Which file an app reads depends on its environment.

| File | Read by |
| --- | --- |
| `cipi.yml` | Production apps |
| `cipi-staging.yml` | Apps created with `--env=staging` |
| `cipi-preview.yml` | Preview apps per branch |

Walkthrough: [staging and production from one repository](https://cipi.sh/guides/cipi-yml-staging-production).

## 4. Plan: see every change first

cipi.yml:

```console
$ sudo cipi yml plan shop
 
Plan for 'shop' (/home/shop/current/cipi.yml)
 
  Would change
    → PHP 8.5 → 8.6
    → workers: add queue 'emails' (2 processes)
    → alias add: shop.example.org
    → backup profile 'nightly': every 1d to s3, keep 14 days
 
$ sudo cipi yml apply shop
✓ Applied 4 change(s) from cipi.yml
$ sudo cipi yml auto shop on
✓ cipi.yml will be applied after every successful deploy of 'shop'
! Anyone who can commit to the repository can now change this app's
```

`plan` lists each change and each blocker. `apply` performs them in one transaction. `auto on` applies the file after every successful deploy, from the CLI, the webhook or the panel.

## 5. Apply: all or nothing, safe to accept from Git

`sudo cipi yml apply` performs the plan in one transaction: if any step fails, nothing is left half done. With `sudo cipi yml auto <app> on` it runs after every deploy. Anyone who can push controls the file, so it's designed to fail closed.

| Guard | Effect |
| --- | --- |
| Configure only | It can never create, rename or delete an app |
| Namespaced | Databases are `shop` or `shop_*`, backup profiles `shop` or `shop-*`: no reaching into other apps |
| No secrets | Required variables are names; generated credentials stay on the server |
| No shell | Only allowlisted runners (`artisan`, `composer`, `npm`, `php`…), no pipes or `;` |
| Small YAML | Anchors, tags, merges and block scalars are refused |
| Strict routes | Proxies can't target Cipi's own ports, link-local or cloud-metadata addresses |
| Server picks the file | Staging reads `cipi-staging.yml` because the server says so, never because a commit asks |

## Start in two minutes

```bash
$ sudo cipi yml generate shop --save      # the app as it is today
$ cat /home/shop/cipi.yml                 # commit it at the repository root
$ sudo cipi deploy shop && sudo cipi yml plan shop
```

Step by step: [keep your server settings in the repository](https://cipi.sh/guides/manage-apps-with-cipi-yml).

## Questions

### Is it like Docker Compose or Terraform?

Smaller and safer. It configures one app on a Cipi server (runtime, workers, domains, backups), can't create or delete apps, and refuses anything outside the app's own namespace.

### What happens with an invalid file?

Nothing is applied. The plan reports the error; with auto-apply on you get a `yml_fail` notification and the deploy itself still succeeds.

### Can I start using it on an existing app?

Yes. `sudo cipi yml generate <app> --save` writes the current setup as a file; commit it and the next plan shows nothing to change.

### Do I have to describe everything?

No. Write only the sections you want to manage from the repository. Anything you leave out stays as it is on the server, and you can keep using the CLI or the panel for it.

### Who can change the server once auto-apply is on?

Anyone who can merge to the deploy branch. Protect the branch and require reviews, as you do for code. Without `sudo cipi yml auto <app> on`, changes apply only when someone runs `sudo cipi yml apply`.

### How do I undo a change?

Revert the commit and deploy: the plan shows the way back. Or roll back the release and apply.

### Where can I see every option?

In the [cipi.yml reference](https://cipi.sh/docs/yml), with ready-made setups in the [recipes](https://cipi.sh/guides/cipi-yml-recipes).

### Does it work for Node and custom apps?

Yes, with the sections that apply to them (domains, routes, deploy steps, backups). Workers, scheduler and search are Laravel-only.

### Do secrets end up in Git?

No. `env.required` lists names only; credentials Cipi creates go to `shared/`, and basic-auth users are names or hashes.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
