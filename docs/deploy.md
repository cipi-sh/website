# Deploy

> Zero-downtime Git releases and instant rollback for Laravel, WordPress, Symfony and Node apps, push-to-deploy webhooks, CI/CD pipelines, and custom apps.

URL: https://cipi.sh/docs/deploy

Zero-downtime releases from Git for Laravel, WordPress, Symfony, Node and Laravel Rust apps, triggered by you, a push or your CI — and how a custom PHP app deploys.

- [How deploys work](https://cipi.sh/docs/how-deploys-work): A Cipi deploy always runs on your server as the app user. Compare push-to-deploy through the Cipi Agent with deploys from your CI pipeline, and pick one.
- [Deploy & roll back](https://cipi.sh/docs/deploying): How cipi deploy ships a Laravel app with zero downtime: Deployer releases, one atomic symlink switch, instant rollback to the last five releases, and logs.
- [Shared directories](https://cipi.sh/docs/shared-directories): Keep what a Laravel, Symfony, WordPress or Node app writes — uploads, an SQLite database — between zero-downtime releases. A deploy that would lose it stops first.
- [Git providers & deploy keys](https://cipi.sh/docs/git): Connect a repository on GitHub, GitLab, Bitbucket, Azure DevOps or any Git server: read-only deploy keys and signed webhooks, created and rotated for you.
- [Auto-deploy on push](https://cipi.sh/docs/auto-deploy): Push to your branch and the app is live a minute later: the signed webhook Cipi sets up, how the deploy runs on the server, and why CI needs no SSH key.
- [CI/CD pipelines](https://cipi.sh/docs/ci-pipelines): Deploy Laravel from CI after the tests pass: ready-to-copy pipelines for GitHub Actions, GitLab CI, Bitbucket, Azure, Forgejo, CircleCI and Envoy.
- [Jenkins](https://cipi.sh/docs/jenkins): A Jenkinsfile that runs your Laravel tests, asks the Cipi server to deploy and checks the release, without copying files or knowing where the app lives.
- [AWS CodeDeploy](https://cipi.sh/docs/aws-codedeploy): Let AWS CodeDeploy orchestrate releases across Cipi servers, on EC2 or anywhere, with CodePipeline and approvals, while Cipi builds and switches each release.
- [cipi.yml](https://cipi.sh/docs/yml): cipi.yml keeps an app's server settings in its repository: PHP version, workers, Horizon, Reverb, crons, health check and deploy steps, with plan and apply.
- [Customize the pipeline](https://cipi.sh/docs/deploy-script): Deploy options for Laravel apps, kept safely across updates, and how to add your own Deployer tasks and Artisan hooks to the deploy recipe.
- [Safe deploy & DB snapshots](https://cipi.sh/docs/safe-deploy): Take a restore point before every Laravel release: a backup before the deploy and a database snapshot before migrations, so a bad release is easy to undo.
- [Deploy audit ledger](https://cipi.sh/docs/deploy-audit): Every deploy, rollback and failure is written to a hash-chained, tamper-evident ledger, whoever started it: CLI, panel, webhook, AI agent, cron or SSH.
- [Preview environments](https://cipi.sh/docs/preview-environments): A live copy of your app for a branch or a pull request, with its own URL, HTTPS and database: one command on the server, or a script in GitHub, GitLab or Jenkins.
- [Deploy notifications](https://cipi.sh/docs/deploy-notifications): Get notified about every successful or failed deploy on Slack, Telegram, email or a webhook, with app, branch, commit, author, duration and health verdict.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
