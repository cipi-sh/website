---
title: Push-to-deploy from GitHub, GitLab, Bitbucket or Gitea, for every app
seo_title: "Push-to-deploy from GitHub, GitLab or Bitbucket | Cipi"
description: Deploy Laravel, WordPress, Symfony and Node apps on every git push — signed webhooks answered by Cipi on the server's own domain (no package in the app) or by the Cipi Agent, branch filtering, automatic deploys on and off, secret rotation and an audit trail of who pushed.
seo_description: "Deploy on every git push from GitHub, GitLab, Bitbucket, Gitea or Azure DevOps: signed webhooks, no package needed, branch filtering, rotation and an audit trail."
category: start
order: 3
published: 2026-11-23
updated: 2026-12-28
howto: yes
keywords: laravel deploy webhook github, push to deploy php vps, wordpress deploy on push, symfony webhook deploy, laravel gitlab webhook deploy, laravel bitbucket deploy, gitea webhook deploy, auto deploy git push self-hosted
related:
  - laravel-ci-cd-git-workflow
  - agent-vs-pipeline-deploys
  - preview-branches
docs:
  - auto-deploy
  - server-domain
  - git
  - deploy-audit
  - agent-webhook
faq:
  - Do I need the Cipi Agent to deploy on push? | No. With the [server's own domain](/docs/server-domain) set, Cipi answers the webhook of every app itself, a Laravel app included. WordPress, Symfony, Node and Laravel Rust apps never needed it. The agent is for what only it does — a health endpoint, MCP inside the app, anonymized dumps — and where it is installed, its webhook comes first.
  - Does a push to another branch deploy? | No. Only pushes to the app's deploy branch trigger a deploy; others are acknowledged and ignored. Other branches can have [previews](/guides/preview-branches) of their own.
  - What if two pushes arrive at once? | Deploys are serialized per app: the second waits, then deploys the newest commit.
  - Is the webhook safe on a public URL? | Yes. Every request must carry a valid signature or token made with the app's own secret; anything else is refused before any work starts. The receiver can only drop a trigger: nothing else can be done through it.
  - Can I keep the webhook but deploy from CI? | Yes: `sudo cipi app webhook auto shop off`. Pushes are then acknowledged and ignored, and the pipeline deploys over SSH or the API.
  - Which apps can't deploy on push? | A repository that is public and not yours, where only its owner can add a webhook; and, on a server without [its own domain](/docs/server-domain), a custom PHP app and a Laravel app without the agent. Deploy those by hand, from the panel or from CI.
  - Will this affect other apps on the server? | No. Each app has its own secret and its own receiver, run by its own PHP pool.
---
A push to the app's branch, and a minute later it is live — with zero downtime, and nothing to click. Cipi gives every app a **Git webhook**: the provider calls it after each push, Cipi checks the signature and the branch, and the deploy runs on the server as the app's own user.

With a provider token saved, Cipi sets the webhook up on GitHub, GitLab, Bitbucket, Azure DevOps and Hub by itself. This guide shows what happens behind it, where the webhook lives for each kind of app, how to control it, and how to wire Gitea or Forgejo by hand.

## Key ideas, in plain words {#ideas}

| Term | Meaning |
| --- | --- |
| **Webhook** | An HTTP call your Git provider makes on each push |
| **Signature** | A hash of the request made with a shared secret, proving it came from your provider |
| **Server domain** | A wildcard record of the server itself (`*.example.com`): Cipi answers every app's webhook on `webhooks.example.com` |
| **Trigger** | A small file the webhook leaves; the deploy starts from it |

```flow
git push | to the deploy branch
> You push to the app's branch. Other branches are acknowledged and ignored.
Webhook | signed POST
> Your Git provider sends a signed request to the app's webhook URL.
Verify | signature, branch, auto
> Cipi checks the signature (only someone with the secret can trigger a deploy), the branch, and whether automatic deploys are on.
Trigger file | instant answer
> It drops a trigger file and answers at once, so the provider never sees a timeout, however long the build.
Deploy | within a minute, as the app user
> The deploy picks the trigger up and runs with zero downtime, recorded in the audit ledger.
```

The request never runs the deploy itself. A slow build can't time out a webhook, and a forged request can't start anything.

## 1. Where the webhook lives {#where}

| The app | Webhook URL | Answered by |
| --- | --- | --- |
| Any app with a repository, on a server with [its own domain](/docs/server-domain) | `https://webhooks.example.com/shop` | Cipi. Nothing to install in the app |
| WordPress, Symfony, Node, Laravel Rust — no server domain | `https://blog.example.com/cipi/webhook` | Cipi, on the app's own domain |
| Laravel with [`cipi/agent`](/docs/agent-install) | `https://shop.example.com/cipi/webhook` | The agent, inside the app. It comes first wherever it is installed |
| Laravel without the agent, no server domain | — | Nobody: set a server domain, or install the agent |
| [Custom PHP](/docs/custom-apps#push), no server domain | — | Nobody: set a server domain |

**The server's domain is the simple path, and the one to choose.** One wildcard DNS record pointing at the server, best on [a domain no app uses](/docs/server-domain#which), then:

```bash
$ sudo cipi server domain set '*.example.com'
```

Every app's webhook moves to `webhooks.example.com/<app>`, with a certificate of its own — so it works before an app has HTTPS, behind [basic auth](/docs/basic-auth), for a Laravel app without the agent, and for a custom PHP app. On a domain no app uses it also keeps working while an app is broken, or after it changes domain. The same record gives you [previews of a branch](/guides/preview-branches). Webhooks Cipi registered are moved on the provider then and there.

## 2. Let Cipi register it {#register}

Save a token for your provider once per server ([Git providers](/docs/git) has the scopes each needs):

```bash
$ sudo cipi git github-token ghp_…       # or gitlab-token, bitbucket-token, azure-token
$ sudo cipi git gitlab-url https://git.example.com   # a GitLab of your own
$ sudo cipi git hub-url https://hub.example.com      # a Hub of your own, then hub-token
```

From then on every new app gets a read-only deploy key and its webhook on the repository, and both are removed with the app. For apps created before the token: `sudo cipi git refresh shop`.

| Provider | Registered by Cipi | Verified with |
| --- | --- | --- |
| GitHub | Yes | HMAC-SHA256 signature |
| GitLab, GitLab self-hosted | Yes | Secret token |
| Bitbucket Cloud | Yes | HMAC signature |
| Azure DevOps | Yes | Secret token |
| [Hub](/docs/git#hub) | Yes | HMAC signature |
| Gitea, Forgejo | By hand ([step 3](#by-hand)) | HMAC signature |
| AWS CodeCommit | No HTTP webhook: deploy from [CodeDeploy](/guides/laravel-aws-codedeploy) or CI | — |

## 3. Or add it by hand {#by-hand}

```bash
$ sudo cipi app webhook show shop
```

<cipi-term name="webhook-show"></cipi-term>

Copy the URL and the secret into the repository:

| Provider | Where | Settings |
| --- | --- | --- |
| GitHub | *Settings → Webhooks → Add webhook* | Content type JSON, secret = the secret, *Just the push event* |
| GitLab | *Settings → Webhooks* | Secret token, *Push events* |
| Bitbucket Cloud | *Repository settings → Webhooks* | Secret, *Repository push* |
| Gitea, Forgejo | *Settings → Webhooks → Add webhook → Gitea* | POST, content type JSON, secret, *Push events* |

GitHub's ping answers `pong`; a push to another branch answers that it was skipped.

## 4. Push and watch {#watch}

```bash
$ git push origin main
$ sudo cipi deploy shop --status      # running, queued or idle
$ sudo cipi deploy shop --log         # what the deploy did, with times
```

<cipi-term name="auto-deploy"></cipi-term>

In the [web panel](/docs/gui-overview), the app's **Deploy** section follows a running deploy live, and its **Git webhook** card shows the same as `webhook show`: who answers, whether pushes deploy, the secret behind *Show*.

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/app-webhook-light.webp" width="734" height="299" alt="The Git webhook card of an app in the panel: answered by Cipi on the server's domain, nothing to install in the app; Deploy automatically on push ticked; a push to main deploys; the payload URL https://webhooks.example.com/shop; the secret hidden behind Show; registered on GitHub by Cipi; New secret and Recreate on the provider" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/app-webhook.webp" width="734" height="299" alt="The Git webhook card of an app in the panel: answered by Cipi on the server's domain, nothing to install in the app; Deploy automatically on push ticked; a push to main deploys; the payload URL https://webhooks.example.com/shop; the secret hidden behind Show; registered on GitHub by Cipi; New secret and Recreate on the provider" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>The <strong>Git webhook</strong> card, in an app's Deploy section.</figcaption>
</figure>

## 5. Control it {#control}

| You want | Command |
| --- | --- |
| Pushes to stop deploying — tests first, in CI | `sudo cipi app webhook auto shop off` (and `on` again) |
| A new secret | `sudo cipi app webhook rotate shop` — written where the receiver reads it, sent to the provider when Cipi can |
| The hook registered again (deleted by mistake) | `sudo cipi app webhook recreate shop` |
| To deploy another branch | `sudo cipi app edit shop --branch=release` — the webhook follows |
| A branch on a URL of its own, deployed on push | A [preview](/guides/preview-branches) |

With automatic deploys off, everything that isn't a push still deploys: `sudo cipi deploy`, the panel, the API, the agent's MCP tool. That is how a [pipeline](/guides/laravel-ci-cd-git-workflow) takes over without losing the webhook.

## 6. Know who pushed {#audit}

Each push records what it claimed — provider, pusher, commit, delivery ID, IP — in the [deploy audit](/docs/deploy-audit). It is recorded as a claim, not a fact, in a hash-chained ledger that can't be quietly edited later.

```bash
$ sudo cipi deploy shop --audit
```

## Troubleshooting {#troubleshooting}

| Problem | Fix |
| --- | --- |
| Provider shows 401/403 | Secret mismatch: copy it again from `sudo cipi app webhook show shop`, or `rotate` |
| 404 on `/cipi/webhook` of a custom PHP app | Nothing answers there: set the server's domain, then `sudo cipi app webhook auto shop on` |
| Provider shows a TLS or connection error | The URL has no certificate yet. On the server's domain: `sudo cipi server domain set '*.example.com'` again; on the app's domain: `sudo cipi ssl install shop` |
| 404 on `/cipi/webhook` of a Laravel app | No agent and no server domain: set the server's domain, or `composer require cipi/agent` and deploy once |
| 202 but no deploy | Automatic deploys are off (`webhook show` says so), or the push was to another branch |
| The provider still calls the old address | The hook was made by hand: `webhook show` names the new URL to set |
| Nothing at all reaches the server | Behind a Cloudflare tunnel or a mesh lock, 80/443 are closed to the world: publish the webhook address the way the apps are, or deploy from CI |
| Deploy starts a minute later | Normal: the trigger is picked up within a minute |
