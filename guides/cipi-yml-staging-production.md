# Staging and production from one repository with cipi.yml

> A beginner-friendly walkthrough to run a staging copy and a production copy of the same Laravel app, each deploying its own branch with its own settings, driven by cipi-staging.yml and cipi.yml.

URL: https://cipi.sh/guides/cipi-yml-staging-production · Last updated: 2026-12-03 · By Andrea Pollastri · 4 min read · Category: cipi.yml

Most teams want two copies of the same app: **production**, which your customers use, and **staging**, where you try changes first. This guide sets that up on Cipi from scratch, explaining each idea along the way. No previous Cipi experience needed.

## What you'll build

- **Git repository** — one codebase, two branches
- **shop (production)** — branch main → reads cipi.yml
- **shopstg (staging)** — branch develop → reads cipi-staging.yml

| | Production | Staging |
| --- | --- | --- |
| App name (Linux user) | `shop` | `shopstg` |
| Domain | `shop.example.com` | `staging.shop.example.com` |
| Branch that deploys | `main` | `develop` |
| Settings file | `cipi.yml` | `cipi-staging.yml` |
| Database | `shop` | `shopstg` (separate) |
| Who can see it | everyone | only your team (password) |

## Key ideas, in plain words

| Term | Meaning |
| --- | --- |
| **App** | One running copy of your code on the server: its own user, folder, PHP pool, database and domain |
| **Environment** | A label on an app (`production`, `staging`…). Laravel sees it as `APP_ENV`, Cipi uses it to pick a settings file |
| **Branch** | The Git branch an app deploys. Push to it and that app updates |
| **`cipi.yml`** | A file in your repository that describes how the server should run the app: PHP version, workers, backups… ([what it is](https://cipi.sh/features/cipi-yml)) |
| **Plan / apply** | Cipi first shows what the file would change (plan), then does it (apply) |

## Before you start

- A server with Cipi and your production app already running ([Deploy Laravel on a VPS](https://cipi.sh/guides/deploy-laravel-ubuntu-vps)).
- A `develop` branch in your repository: `git checkout -b develop && git push -u origin develop`.
- A DNS record for `staging.shop.example.com` pointing at the server (same IP as production).

## 1. Create the staging app as a clone

A **clone** copies the app's configuration (PHP version, repository, workers, deploy settings) into a new, fully separate app:

```bash
$ sudo cipi app clone shop --domain=staging.shop.example.com --name=shopstg \
    --branch=develop --env=staging --with-db
```

| Flag | Why |
| --- | --- |
| `--domain` | The address of the new app |
| `--name` | Its Linux user and app name |
| `--branch=develop` | Staging deploys the `develop` branch |
| `--env=staging` | Marks it as staging: it will read `cipi-staging.yml` and get `APP_ENV=staging` |
| `--with-db` | Creates a fresh, **empty** database for it |

The clone gets new database credentials, its own deploy key, its own Reverb credentials and search key. **Nothing points back to production.** Save the summary it prints.

Then deploy it once and add HTTPS:

```bash
$ sudo cipi deploy shopstg
$ sudo cipi ssl install shopstg
```

Deploy, list releases, roll back:

```console
$ sudo cipi deploy shop
task deploy:prepare
task deploy:update_code    main @ 9d1f3a5
task deploy:vendors
task artisan:migrate
task artisan:optimize
task deploy:symlink        current → releases/133
task artisan:queue:restart
✓ Deploy completed  (release 133, 1m43s)
$ sudo cipi deploy shop --releases
Releases for 'shop'
  133  2026-10-27 05:30  1m43s  9d1f3a5  hotfix: checkout tax rounding   (current)
  132  2026-10-26 08:30    45s  e4a8b1c  orders: export to CSV
$ sudo cipi deploy shop --rollback
✓ Rollback done  (now on release 132)
```

## 2. Keep strangers out of staging

Staging often contains unfinished features. Put a password in front of it:

```bash
$ sudo cipi basicauth enable shopstg --user=preview --password='a-long-random-passphrase'
```

Pick a long password and share it with your team (without `--user` and `--password`, Cipi generates both and shows them once). Search engines and visitors now get a login prompt.

## 3. Write the two settings files

In your repository root, production keeps its `cipi.yml`. Add a second file, `cipi-staging.yml`, with what staging needs. The staging file **does not inherit** from `cipi.yml`: write everything staging needs.

```yaml
# cipi.yml — production
version: 1
app:
  php: "8.6"
  aliases: ["www.shop.example.com"]
  www: to-root
workers:
  horizon: true
schedule: true
health:
  url: "https://shop.example.com/up"
  rollback_on_unhealthy: true
deploy:
  branch: main
  predeploy_snapshot: true
env: { required: [STRIPE_KEY, MAIL_HOST] }
backup:
  profiles:
    - { name: shop-nightly, scope: all, cron: "0 2 * * *", keep_days: 14, destinations: [s3], encrypt: true }
```

```yaml
# cipi-staging.yml — staging
version: 1
app:
  php: "8.6"
  basic_auth:
    users: [preview]           # the user created above; keeps its password
workers:
  queues:
    - { queue: default, processes: 1 }
schedule: true
deploy:
  branch: develop
env: { required: [STRIPE_KEY] }   # test keys, set on the staging server
```

| Difference | Why |
| --- | --- |
| No aliases or www redirect | Staging has one domain |
| One queue worker instead of Horizon | Less memory; enough for testing |
| No backup profile | Staging data is disposable |
| `basic_auth` in the file | The password protection can't be removed by accident |
| `deploy.branch: develop` | Pushes to `develop` deploy staging |

Validate both before you commit (with the [Cipi Agent](https://cipi.sh/docs/agent-yml) installed in the app):

```bash
$ php artisan cipi:yml validate
$ CIPI_ENV=staging php artisan cipi:yml validate
```

Commit and push to **both** branches (merge `develop` into `main` later, or cherry-pick the files).

## 4. Plan, then apply on staging

After the next deploy of `shopstg` the file is on the server. See what it would change:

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

```bash
$ sudo cipi yml plan shopstg
$ sudo cipi yml apply shopstg
$ sudo cipi yml auto shopstg on      # apply after every deploy from now on
```

Do the same for production with `shop`. From now on, the files are the source of truth: change them in a pull request, merge, and each app applies its own file on the next deploy.

## 5. Push-to-deploy for each branch

Each app has its own webhook and only deploys its own branch:

1. **git push develop** — GitHub webhook
   You push to `develop`. GitHub calls the webhook of the staging app.
2. **shopstg** — deploys develop
   The staging app `shopstg` deploys `develop` and reads `cipi-staging.yml`.
3. **git push main** — GitHub webhook
   You push (or merge) to `main`. GitHub calls the production app's webhook.
4. **shop** — deploys main
   The production app `shop` deploys `main` and reads `cipi.yml`. One repository, two apps, never mixed.

With a Git provider token saved, Cipi registered both webhooks when it made the apps. `sudo cipi app webhook show shopstg` shows the URL and the secret if you add one by hand ([push-to-deploy](https://cipi.sh/guides/cipi-agent-webhook-deploy)). Pushes to other branches are acknowledged and ignored.

> [!TIP]
> **Every other branch can have its own copy too.** With the [server's own domain](https://cipi.sh/docs/server-domain) set, `sudo cipi preview create shop feature/new-cart` makes a preview of a feature branch — its own address, database and HTTPS — that reads **`cipi-preview.yml`** before `cipi.yml`, exactly as staging reads `cipi-staging.yml`. It goes when the branch is deleted: [preview branches](https://cipi.sh/guides/preview-branches).

## 6. Get realistic data into staging

An empty database isn't much of a test. Never copy production as is: personal data ends up in a less protected place. Use an **anonymized dump**:

```bash
$ cipi-cli prod db anonymize shop --email you@example.com
$ cipi-cli db anonymize download "<signed link>" -o shop-anon.sql
# copy it to the server, then:
$ sudo cipi db restore shopstg /home/cipi/shop-anon.sql
```

Step by step: [GDPR-safe production data](https://cipi.sh/guides/anonymized-database-dumps).

## The daily workflow

1. **Branch** — feature/x from develop
   Create a feature branch from `develop` and work there.
2. **Merge to develop** — staging deploys
   Merge it into `develop`: staging deploys it automatically.
3. **Test on staging** — behind the password
   Test on the staging URL, behind its password, with anonymized data.
4. **Merge to main** — production deploys
   When it's good, merge `develop` into `main`: production deploys.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `sudo cipi yml plan shopstg` says it reads `cipi.yml` | The app's env isn't `staging`: `sudo cipi app edit shopstg --env=staging` |
| Plan says "blocked: STRIPE_KEY missing" | Set it on the staging app: `sudo cipi app env shopstg --set=STRIPE_KEY=sk_test_…` |
| Staging deploys `main` | `deploy.branch` is applied from the **next** deploy, or set it now: `sudo cipi app edit shopstg --branch=develop` |
| Invalid `cipi-staging.yml` | The error names the file; validate locally with `CIPI_ENV=staging php artisan cipi:yml validate` |
| Staging sends real e-mails | Use a mail catcher or a sandbox SMTP in the staging `.env` |

## Reference docs

- [cipi.yml](https://cipi.sh/docs/yml)
- [Manage apps](https://cipi.sh/docs/manage-apps)
- [Environment variables](https://cipi.sh/docs/environment)
- [Basic auth](https://cipi.sh/docs/basic-auth)
- [Auto-deploy on push](https://cipi.sh/docs/auto-deploy)

## Questions

### What is the difference between an "app" and an "environment" here?

On Cipi every running copy of your code is an app with its own Linux user, database and domain. "Environment" is a label on the app (production, staging, preview…) that decides which settings file it reads. Two environments of the same project are two apps.

### Do staging and production share a database?

No. The staging app has its own database and credentials. Copy data in on purpose, ideally an anonymized dump, never by pointing staging at production.

### Can staging and production be on different servers?

Yes, and it's often wiser. Create the staging app on the other server with `--env=staging`; it reads the same `cipi-staging.yml` from the same repository.

### Which file wins if both cipi.yml and cipi-staging.yml exist?

An app with env `staging` reads `cipi-staging.yml`. If that file doesn't exist it falls back to `cipi.yml`. If it exists but is invalid, nothing is applied and the error names the file: there is no silent fallback.

### Can a developer make production read the staging file by committing something?

No. The environment is set on the server (`--env`), never in the file. A commit can change what a file says, not which file an app reads.

### How do I keep production settings out of staging, like backups to S3?

Put them only in `cipi.yml`. The staging file starts from nothing: it doesn't inherit from `cipi.yml`, so anything you don't write in it isn't applied to staging.

### What about secrets that differ, like Stripe test keys?

Keep them in each app's `.env` on the server (`sudo cipi app env shopstg --set=STRIPE_KEY=…`). Both files can require them by name with `env.required`, so a missing key blocks the plan.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
