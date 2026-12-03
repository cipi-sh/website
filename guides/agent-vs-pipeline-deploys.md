# Push to deploy or CI pipeline? Webhook vs pipeline deploys for Laravel

> How Cipi's two deploy modes work, side by side, with an honest verdict on when to deploy on every push through the Git webhook, when to use a CI pipeline, and how to switch between them with one command.

URL: https://cipi.sh/guides/agent-vs-pipeline-deploys · Last updated: 2026-12-03 · By Andrea Pollastri · 6 min read · Category: Laravel

Every Cipi deploy runs on your server and does the same thing: pull the branch from Git, build a new release, migrate, switch to it with zero downtime, check it. The only question is **who presses the button**: your Git provider, every time you push (webhook mode), or your CI, when the tests pass (pipeline mode).

## In 30 seconds

| | Push to deploy (webhook) | CI pipeline |
| --- | --- | --- |
| Starts | On every push to the branch | When the pipeline's deploy job runs |
| Tests before going live | No | Yes |
| Setup | 2 minutes, mostly automatic | 10 to 30 minutes, once |
| Secret outside the server | None | An API token or an SSH key in CI |
| Best for | Side projects, staging, small teams, fast iteration | Production with real users, teams, regulated apps |

**Our verdict:** push to deploy for staging and personal projects; a pipeline for production once other people depend on the app. Many teams run both: webhook on staging, pipeline on production.

## Key ideas, in plain words

| Term | Meaning |
| --- | --- |
| **Deploy branch** | The Git branch an app follows, `main` by default. Only pushes to it deploy |
| **Webhook** | A URL your Git provider calls after every push: `https://webhooks.example.com/shop` on a server with [its own domain](https://cipi.sh/docs/server-domain), `https://your-app/cipi/webhook` otherwise |
| **Agent** | [`cipi/agent`](https://cipi.sh/docs/agent-install), a Composer package that can receive the webhook inside a Laravel app — optional once the server has its own domain |
| **Pipeline** | The steps your CI runs on each push: install, test, then deploy |
| **Deploy lock** | Cipi lets only one deploy per app run at a time |

## How push to deploy works

1. **git push** — to main
   You push to the deploy branch.
2. **Signed webhook** — provider → server
   GitHub, GitLab, Bitbucket, Gitea, Forgejo or Azure DevOps call the app's webhook, signed with a secret only they and your server know.
3. **Verify and queue** — answers in milliseconds
   Cipi — or the agent, where it is installed — checks the signature and the branch, leaves a small trigger file and answers immediately.
4. **Server deploys** — within a minute
   The server picks up the trigger and runs the normal deploy as the app user.

What makes it good:

- **Nothing to configure.** With a Git provider token saved on the server, Cipi creates the webhook and its secret when it creates the app. With the [server's own domain](https://cipi.sh/docs/server-domain) set, there is nothing to install in the app either.
- **No access for anyone.** No SSH key, no API token leaves the server. The provider only calls a signed URL over HTTPS.
- **Fast feedback.** Push, and about a minute later it's live.

What it doesn't do: it deploys every push to the branch, **including a push with a failing test**. Cipi's [health check](https://cipi.sh/docs/health-checks) can roll back a release that doesn't answer, but it can't know your tests failed.

## How a pipeline works

1. **git push** — to main
   You push. Automatic deploys are off for this app, so the webhook deploys nothing.
2. **Tests** — on CI machines
   Your CI installs the app and runs `php artisan test`. Red tests stop everything here.
3. **Deploy** — SSH or API
   The deploy job asks the server to deploy, over SSH or through the Cipi API, and waits for the result.
4. **Check** — health URL
   The job calls the app's health URL. If the new release doesn't answer, the job rolls back and turns red.

What makes it good:

- **A gate.** Only code that passes the tests reaches production.
- **More steps.** A backup before the release, an approval, a message to the team, a deploy to several servers in order.
- **Visible.** Every deploy is a green or red job in the tool your team already watches.

What it costs: a secret in CI, a workflow file to maintain, and slower releases (your tests run first).

## Side by side

| | Push to deploy (webhook) | CI pipeline |
| --- | --- | --- |
| Who starts the deploy | The Git provider | Your CI job |
| Time from push to live | About a minute | Test time + about a minute |
| Failing tests | Still deployed | Never deployed |
| Bad release that crashes | Rolled back by Cipi if [automatic rollback](https://cipi.sh/docs/health-checks#auto-rollback) is on | Rolled back by the pipeline's health check, or by Cipi |
| Secret outside the server | None | API token (`deploy-manage` only) or SSH key |
| Network | Provider → server over HTTPS | CI → server over SSH (port 22) or the API |
| Works with | GitHub, GitLab, Bitbucket, Gitea, Forgejo, Azure DevOps | Any CI: GitHub Actions, GitLab, Bitbucket, Azure, Jenkins, CircleCI, AWS CodeDeploy… |
| App requirement | None with a [server domain](https://cipi.sh/docs/server-domain); otherwise `cipi/agent` in a Laravel app (built in for WordPress, Symfony and Node) | None |
| Approvals before production | No | Yes, with your CI's environments |
| Several servers | One webhook per app on each server | One pipeline deploys them in order |
| Where you see the result | [Deploy notifications](https://cipi.sh/docs/deploy-notifications), panel, `sudo cipi deploy --status` | The CI job, plus the same notifications |
| Audit ledger origin | `webhook`, with pusher and commit | `cipi-cli` (SSH) or `panel` (API), with the operator |

## When to choose push to deploy

- A personal project, a prototype, an internal tool.
- A **staging** app where fast feedback matters more than a gate.
- A team that deploys many times a day and has good tests running elsewhere (pull request checks), so `main` is always green.
- You don't want any server secret stored in a third-party CI.

Set it up: [Push-to-deploy from GitHub, GitLab, Bitbucket or Gitea](https://cipi.sh/guides/cipi-agent-webhook-deploy).

## When to choose a pipeline

- Production with paying users.
- More than one person pushes to the deploy branch.
- You need a backup, an approval or a compliance trail before every release.
- Your company already standardised on a CI: [GitHub Actions, GitLab, Bitbucket, Azure, Forgejo, CircleCI](https://cipi.sh/docs/ci-pipelines), [Jenkins](https://cipi.sh/docs/jenkins) or [AWS CodeDeploy](https://cipi.sh/docs/aws-codedeploy).

Set it up: [CI/CD for Laravel](https://cipi.sh/guides/laravel-ci-cd-git-workflow).

## The hybrid most teams end up with

Two Cipi apps from the same repository, one per environment, each with its own branch and its own mode.

| App | Branch | Mode |
| --- | --- | --- |
| `shopstaging` | `develop` | Push to deploy: every push is live on staging a minute later |
| `shop` | `main` | Pipeline: merge `develop` into `main`, tests run, then deploy |

```bash
# staging follows develop and deploys on every push
$ sudo cipi app create --user=shopstaging --domain=staging.shop.example.com \
    --repository=git@github.com:you/shop.git --branch=develop --env=staging
# production follows main; pushes are ignored, CI deploys it
$ sudo cipi app edit shop --branch=main
$ sudo cipi app webhook auto shop off
```

Each app can read its own [`cipi-staging.yml`](https://cipi.sh/docs/yml) or `cipi.yml`, so workers, crons and limits can differ. And any other branch can get a [preview](https://cipi.sh/guides/preview-branches) of its own.

## Switching from one mode to the other

### From push to deploy to a pipeline

1. **Add the pipeline** — workflow file + secrets
   Add the workflow for your CI and its secrets. Don't push yet.
2. **Turn automatic deploys off** — one command
   `sudo cipi app webhook auto shop off`: pushes are acknowledged and ignored. The webhook stays, so switching back is one command too.
3. **Push** — first pipeline deploy
   Push a small change. Only the pipeline deploys now.
4. **Verify** — audit origin
   `sudo cipi deploy shop --audit`: the newest entry should not say `webhook`.

If the app has the agent, keep it: its health endpoint and MCP server are still useful.

### From a pipeline back to push to deploy

```bash
$ sudo cipi app webhook auto shop on   # pushes deploy again
$ sudo cipi app webhook show shop      # the URL and whether the provider has it
$ sudo cipi app webhook recreate shop  # if the hook was deleted on the provider
```

A Laravel app on a server without its own domain needs the agent for this: `composer require cipi/agent`, push, and `sudo cipi deploy shop` once.

Then remove the deploy job from your pipeline (keep the tests: they still protect pull requests).

## Mistakes to avoid

| Mistake | What happens | Instead |
| --- | --- | --- |
| Webhook and pipeline both deploying | Two deploys per push; the second hits the lock and fails | `sudo cipi app webhook auto shop off` on the app CI deploys |
| Rolling back whenever the deploy command fails | A failed build publishes nothing; the rollback takes you to older code | Roll back only when the new release is live and unhealthy ([why](https://cipi.sh/docs/ci-pipelines#deploy-step)) |
| Giving CI a personal SSH key | Leaks your access with the CI | A dedicated key, or an API token with `deploy-manage` |
| Calling the webhook from CI and expecting a result | CI turns green before the deploy even starts | Use SSH or the API when CI must wait |
| No health URL | A release that returns 500 counts as deployed | Set `sudo cipi health set shop --url=https://shop.example.com/up` |

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Push doesn't deploy (webhook mode) | `sudo cipi app webhook show shop`: wrong branch, automatic deploys off, or no hook on the provider (`sudo cipi app webhook recreate shop`) |
| 404 on `/cipi/webhook` of a Laravel app | No agent and no server domain: set the [server's domain](https://cipi.sh/docs/server-domain), or add the agent and `sudo cipi deploy shop` once |
| Two deploys per push | `sudo cipi app webhook auto shop off` on the app that uses a pipeline |
| *A deploy of 'shop' is running* in CI | Limit your CI to one deploy at a time and keep one trigger per app; a stale lock is removed by the next deploy |
| Pipeline green, site broken | Add the health check step from the [recipes](https://cipi.sh/docs/ci-pipelines#recipes) |

## Reference docs

- [How deploys work](https://cipi.sh/docs/how-deploys-work)
- [Auto-deploy on push](https://cipi.sh/docs/auto-deploy)
- [CI/CD pipelines](https://cipi.sh/docs/ci-pipelines)
- [Install the agent](https://cipi.sh/docs/agent-install)
- [Jenkins](https://cipi.sh/docs/jenkins)
- [AWS CodeDeploy](https://cipi.sh/docs/aws-codedeploy)

## Questions

### Is one mode faster?

Push to deploy starts within a minute of the push. A pipeline starts the deploy after your tests, so it takes as long as the tests plus the deploy. The deploy itself is the same in both.

### Is one mode more secure?

Push to deploy gives nobody access to the server: the Git provider only calls a signed URL. A pipeline needs a secret on the CI side; with an API token limited to `deploy-manage`, the exposure is small.

### Can I use both on the same app?

Not both deploying: every push would deploy twice. Keep the webhook but turn automatic deploys off (`sudo cipi app webhook auto shop off`) on the app the pipeline deploys — or the webhook on staging and a pipeline on production.

### Do I need the Cipi Agent for either?

No. Pipelines work over SSH or the API for every app. Push to deploy needs either the [server's own domain](https://cipi.sh/docs/server-domain) — Cipi answers the webhook itself — or the agent in a Laravel app.

### What does the agent install in my app?

A Composer package with a few routes under `/cipi`: the deploy webhook, a health endpoint and, if you turn them on, an MCP server and a database anonymizer. See [Install the agent](https://cipi.sh/docs/agent-install).

### Which mode do most people use?

Start with push to deploy: it takes two minutes and covers most apps. Move to a pipeline when a broken test has reached production once, or when the team grows.

### Does the mode change how migrations run?

No. In both modes the server runs migrations inside the new release, before it goes live.

### Can I deploy a specific commit?

Neither mode pins a commit: the server deploys the latest commit of the app's branch. Keep one deploy per branch at a time and it's the commit you just pushed or tested.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
