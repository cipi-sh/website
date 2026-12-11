# Deploys nobody notices

> Push to deploy with signed webhooks or from your CI. Cipi builds each release next to the live one, switches it in one step, checks its health and rolls it back on its own. Laravel, WordPress, Symfony, Node, Laravel Rust and Go.

URL: https://cipi.sh/features/deploys · Last updated: 2026-12-11

Zero-downtime deploys

## Deploys nobody notices.

Push to your branch, or let your CI decide. The server builds the new release next to the live one, migrates, switches in one step and checks that it answers. If it doesn't, it goes back on its own.

`sudo cipi deploy shop`

[How deploys work](https://cipi.sh/docs/how-deploys-work) [Set up push to deploy](https://cipi.sh/guides/cipi-agent-webhook-deploy)

- Zero dropped requests
- Instant rollback
- Every deploy audited

[Video: Deploys nobody notices (0:46)](https://cipi.sh/video/explainers/zero-downtime.mp4). Deploys nobody notices. git push sends a signed webhook to the server, which checks the signature and deploys: GitHub, GitLab, Bitbucket, Gitea, Forgejo and Azure DevOps. The new release is built beside the live one, cloned, installed, migrated and built, while visitors stay on the old one; then it is switched in one step, and no request is dropped. If the health check of a new release fails, Cipi rolls it back automatically, in under a second. Every branch can get its own live preview URL. Zero downtime for Laravel, WordPress, Symfony, Node, Laravel Rust and Laravel Go.

- **0** Requests dropped while a release goes live
- **<1 s** To roll back: the previous release is still on disk
- **6** Git providers with deploy keys and webhooks set up for you
- **9** Ready-made CI/CD recipes, from GitHub Actions to Jenkins

Product demo

### Watch a deploy, a rollback and a preview

A real session, start to finish: deploy and roll back, a push that deploys, the preview of a branch and the health check.

[All videos](https://cipi.sh/help#videos)

Demo · Terminal · 0:41

#### Deploy, roll back, preview

Releases kept on disk, a push that deploys, a preview for a branch and health checks, in the shell.

1. Deploy, list releases, roll back
2. A push deploys
3. The preview of a branch
4. Health checks

[Video: Deploy, roll back, preview (0:41)](https://cipi.sh/video/explainers/demo-deploys.mp4). Deploying an app and listing its releases; rolling back to the previous one instantly; a push to the branch deploying through a signed webhook; opening a preview environment for a branch, with its own URL and database; and the health check that rolls back a release that does not answer.

How a release goes live

### Built beside the live one. Switched in one step.

The same pipeline for every deploy, whoever starts it: a push, your CI, the panel, the API or an AI assistant.

#### Trigger

A push sends a signed webhook, or your pipeline calls the server with a token that can only deploy.

#### Build next to the live release

Clone the commit, install dependencies, build assets, run migrations. Visitors keep using the current release.

#### Switch and check

One atomic switch, then the health check. A release that doesn't answer is rolled back automatically.

```
$ sudo cipi deploy shop
$ sudo cipi deploy shop --releases
$ sudo cipi deploy shop --rollback
```

Two ways to ship

### You choose who says "go".

For Laravel, WordPress, Symfony and Node apps the server always does the work: it pulls your branch, builds, migrates and switches.

#### Push to deploy

webhook mode

Every push to your branch is live about a minute later. Nobody gets a key to the server, and nothing is installed in the app.

1. `git push`
2. Signed webhook to the server
3. Cipi checks it
4. Server deploys

`sudo cipi server domain set '*.example.com'`

GitHub, GitLab, Bitbucket, Gitea, Forgejo, Azure DevOps. Webhook created for you; any other branch gets a live preview.

[Set up push to deploy](https://cipi.sh/guides/cipi-agent-webhook-deploy)

#### From your pipeline

pipeline mode

Your CI runs the tests and deploys only when they pass, then checks the app and rolls back if it doesn't answer.

1. Tests pass
2. CI calls SSH or the API
3. Server deploys
4. Health check

`cipi-cli prod deploy shop`

A token that can only deploy. No build artifacts to upload.

[Set up a pipeline](https://cipi.sh/docs/ci-pipelines)

Ready-made recipes

- [GitHub Actions](https://cipi.sh/docs/ci-pipelines#github)
- [GitLab CI/CD](https://cipi.sh/docs/ci-pipelines#gitlab)
- [Bitbucket Pipelines](https://cipi.sh/docs/ci-pipelines#bitbucket)
- [Azure Pipelines](https://cipi.sh/docs/ci-pipelines#azure)
- [Jenkins](https://cipi.sh/docs/jenkins)
- [AWS CodeDeploy](https://cipi.sh/docs/aws-codedeploy)
- [Gitea & Forgejo Actions](https://cipi.sh/docs/ci-pipelines#gitea)
- [CircleCI](https://cipi.sh/docs/ci-pipelines#circleci)
- [Laravel Envoy](https://cipi.sh/docs/ci-pipelines#envoy)

Or deploy by hand from the server, your laptop (`cipi-cli`), the web panel, the REST API or an AI assistant. [Webhook or pipeline: which one?](https://cipi.sh/guides/agent-vs-pipeline-deploys)

Every app type

### Zero downtime, whatever you run

Each app type gets the release mechanism that fits it.

| Laravel | Atomic releases with Deployer: composer, migrations, optimize, queue restart, then one switch. Octane apps reload their workers. |
| --- | --- |
| WordPress | From Git, classic, Bedrock or Radicle, with uploads shared between releases. Or by SFTP, with updates from the dashboard as usual. |
| Symfony | Composer, AssetMapper, a warm cache and Doctrine migrations before the switch; Messenger workers restarted after it. |
| Node | SPA and static builds served by Nginx; Next.js, Nuxt, SvelteKit and Remix restarted blue/green. |
| Laravel Rust & Laravel Go | Compiled on the server at every deploy; the new binary starts beside the old one and Nginx moves only once it answers. |
| Any other PHP | From Git or SFTP into its folder, with build steps from `cipi.yml`; atomic releases with [a recipe of a few lines](https://cipi.sh/guides/zero-downtime-php-deploys). |

Preview environments

#### A live URL for every branch

Open a preview of a branch with one command, or let your pipeline open one for every pull request. Each preview is a live copy of the app with its own URL, HTTPS, database and workers, grouped under its app in the panel.

- Built in, or driven by your CI
- Its own database: empty, or a copy of the app's
- Removed when the branch is deleted

[Preview environments](https://cipi.sh/docs/preview-environments) [Guide](https://cipi.sh/guides/preview-branches)

![Preview environments of an app in the Cipi web panel](https://cipi.sh/img/gui/app-previews-light.webp)

Rollback & audit

#### Every release on the record

Every deploy, rollback and failure is written to a hash-chained ledger, whoever started it: a push, your CI, the panel, an AI agent or someone typing on the server. An auditor can verify that no record was changed.

- Health check after every deploy, rollback if it fails
- Commit, author, trigger and duration of each release
- `sudo cipi compliance deploys` verifies the chain

[Deploy audit](https://cipi.sh/docs/deploy-audit) [Health checks](https://cipi.sh/docs/health-checks)

![The deploy page of an app in the Cipi web panel, with the audit ledger](https://cipi.sh/img/gui/app-deploy-light.webp)

Docs & guides

### Go deeper

[Docs **How deploys work** Agent or pipeline: how each works and which to pick.](https://cipi.sh/docs/how-deploys-work) [Docs **CI/CD pipelines** GitHub Actions, GitLab, Bitbucket, Azure, Forgejo, CircleCI, Envoy.](https://cipi.sh/docs/ci-pipelines) [Docs **Git providers & deploy keys** Keys and webhooks set up for you, per app.](https://cipi.sh/docs/git) [Guide **Zero downtime for any PHP app** Craft, Drupal, plain PHP: atomic releases.](https://cipi.sh/guides/zero-downtime-php-deploys) [Guide **Zero-downtime migrations** Schema changes that don't break the live release.](https://cipi.sh/guides/laravel-zero-downtime-migrations) [Guide **A Git workflow for Laravel** Branches, previews, staging and production.](https://cipi.sh/guides/laravel-ci-cd-git-workflow)

FAQ

### Questions about deploys

#### Which apps get zero-downtime releases?

Laravel, WordPress (from Git), Symfony and Node apps have them built in; Laravel Rust and Laravel Go switch blue/green between two binaries. A custom PHP app deploys from Git or SFTP into its folder, and gets atomic releases too with [a recipe of a few lines](https://cipi.sh/guides/zero-downtime-php-deploys).

#### Do I have to install anything in my app?

No. The signed webhook works without a package. The optional [Cipi Agent](https://cipi.sh/docs/agent-install) adds a health endpoint, the App MCP server and cipi.yml tooling to a Laravel app.

#### How fast is a rollback?

Instant: the previous release is still on disk, so a rollback moves a pointer back. With a health check configured, a release that doesn't answer is rolled back automatically.

#### Can I deploy from GitHub Actions or GitLab CI?

Yes. [Ready-made recipes](https://cipi.sh/docs/ci-pipelines) call Cipi over SSH or the REST API with a token that can only deploy. Your CI runs the tests; the server pulls and builds the release.

#### What about database migrations?

They run as a step of the release, before the switch. [Safe deploy](https://cipi.sh/docs/safe-deploy) can back up the database or take a snapshot first, and you can turn migrations off for an app and run them yourself.

#### Can every branch get its own URL?

Yes: a [preview environment](https://cipi.sh/docs/preview-environments) is a live copy of the app for a branch, with its own database, opened by one command or by your pipeline for every pull request.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
