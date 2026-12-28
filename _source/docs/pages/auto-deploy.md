@section ci-webhook

Push to your branch and the app is live a minute later. The Git provider calls a signed webhook; the deploy itself runs on the server as the app user. CI needs no SSH key and the server opens no extra port.

<cipi-term name="auto-deploy"></cipi-term>

## How it works {#flow}

```flow
git push | to the deploy branch
> You push commits to the app's deploy branch (`main` by default). Pushes to other branches are acknowledged and ignored.
Provider → webhook | signed request over HTTPS
> GitHub, GitLab, Bitbucket, Gitea, Azure DevOps or [Hub](/docs/git#hub) call the app's webhook URL over HTTPS, signed with the app's secret.
Verify & queue | signature, branch; answers at once
> Cipi checks the signature and the branch. If both are right it leaves a small trigger and answers immediately, so the provider never times out.
Cron, within a minute | starts the deploy as the app user
> A cron job checks for triggers every minute and starts the deploy as the app's own Linux user, never as root.
Deploy | the normal zero-downtime pipeline
> From here it's a normal deploy: new release, Composer, migrations, atomic swap, workers restarted. You get the usual notification. A push that arrives during a deploy waits for it; a commit whose deploy failed is not retried by itself.
```

The webhook only drops a trigger file; it never runs the deploy itself. That keeps the HTTP answer instant (providers time out after ~10 s) and the deploy in the same safe context as `sudo cipi deploy`.

## Who answers the webhook {#receivers}

Every type of app can deploy on push. What differs is the address the provider calls:

| The app | Webhook URL | Answered by |
| --- | --- | --- |
| **Any app with a repository**, on a server with [its own domain](/docs/server-domain) | `https://webhooks.example.com/myapp` | Cipi. Nothing to install in the app |
| WordPress, Symfony, Node, Laravel Rust, Laravel Go — no server domain | `https://myapp.com/cipi/webhook` | Cipi, on the app's own domain |
| Laravel with [`cipi/agent`](/docs/agent-install) | `https://myapp.com/cipi/webhook` | The agent, inside the app. It comes first wherever it is installed |
| Laravel without the agent, no server domain | none | Nobody: set a server domain, or install the agent |
| [Custom PHP](/docs/custom-apps#push), no server domain | none | Nobody: set a server domain |

> [!tip] **Give the server a domain of its own, one no app uses** ([why](/docs/server-domain#which)). It is one DNS record and one command, and from then on no webhook depends on an app: not on its code, its domain, its certificate or its password.

Both receivers verify the same things: the HMAC signature of GitHub, Bitbucket, Gitea and Hub, the secret token of GitLab and Azure DevOps.

```bash
$ sudo cipi app webhook show myapp
```

tells you which row an app is in: the URL, who answers, the branch, whether pushes deploy, and whether your Git provider has the webhook.

## Set it up {#setup}

**With a server domain** (recommended: it works for every app, with nothing to add to the code):

```bash
# once per server
$ sudo cipi server domain set '*.example.com'
# then, for each app: is the webhook registered?
$ sudo cipi app webhook show myapp
# a custom PHP app that was there before the domain
$ sudo cipi app webhook auto mysite on
```

With a [Git token](/docs/git) on the server, Cipi registers the webhook on GitHub, GitLab, Bitbucket, Azure DevOps or Hub by itself when the app is created. Without one — or on Gitea and Forgejo — add it by hand with the URL and the secret that `show` prints. In the panel, the same is the **Git webhook** card of the app's Deploy section:

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/app-webhook-light.webp" width="734" height="299" alt="The Git webhook card of an app in the panel: answered by Cipi on the server's domain, Deploy automatically on push, the payload URL, the secret behind Show, registered on GitHub by Cipi, New secret and Recreate on the provider" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/app-webhook.webp" width="734" height="299" alt="The Git webhook card of an app in the panel: answered by Cipi on the server's domain, Deploy automatically on push, the payload URL, the secret behind Show, registered on GitHub by Cipi, New secret and Recreate on the provider" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>The <strong>Git webhook</strong> card: who answers, whether a push deploys, the URL and the secret.</figcaption>
</figure>


**With the agent** (a Laravel app on a server without its own domain):

```bash
# in your Laravel project
$ composer require cipi/agent && git commit -am "Add Cipi Agent" && git push
# on the server: one manual deploy, so the route exists
$ sudo cipi deploy myapp
$ sudo cipi app webhook show myapp
```

| Provider | Payload URL | Secret | Events | Content type |
| --- | --- | --- | --- | --- |
| GitHub | the URL from `show` | the secret from `show` | push | `application/json` |
| GitLab | same | Secret token: same value | Push events | — |
| Bitbucket, Gitea | same | same | push | `application/json` |
| Hub (repository → Integrations) | same | same | push | — |

Only pushes to the app's branch deploy; others are ignored. Cipi keeps the branch in step with `sudo cipi app edit --branch`.

Verify with a small commit:

```bash
$ sudo cipi deploy myapp --status
$ sudo cipi app logs myapp --type=deploy
```

Every webhook deploy lands in the [audit ledger](/docs/deploy-audit) with pusher, commit, delivery ID and source IP.

## Turn automatic deploys off and on {#auto}

Automatic deploys are **on by default**. Turn them off when you want to choose the moment yourself — a release that needs a maintenance window, a branch that receives many small pushes:

```bash
$ sudo cipi app webhook auto myapp off   # a push is ignored
$ sudo cipi app webhook auto myapp on    # a push deploys (the default)
```

| With automatic deploys off | |
| --- | --- |
| A push to the branch | Answered, and ignored. The deploy log says why |
| `sudo cipi deploy myapp`, the panel, the API | Deploy as always |
| The webhook on your Git provider | Stays where it is: turning deploys on again needs nothing else |

## Change the secret {#rotate}

```bash
$ sudo cipi app webhook rotate myapp
```

The old secret stops working at once. With a Git token on the server Cipi sets the new one on the provider too; otherwise it prints the new secret for you to paste into the repository's webhook. It works for every type of app.

To make the webhook again on the provider — after deleting it by mistake, or after moving the repository:

```bash
$ sudo cipi app webhook recreate myapp
```

## A public repository that is not yours {#public}

You can deploy a public repository you don't own — an open-source project, a demo, a template:

```bash
$ sudo cipi app create --user=docs --domain=docs.example.com \
    --repository=https://github.com/laravel/docs.git --public
```

| | A repository of yours | A public repository that is not yours |
| --- | --- | --- |
| How Cipi reads it | SSH, with the app's deploy key | `https`, with no key |
| Webhook | Registered on the provider | **None**: only the owner of a repository can add one |
| Deploy on push | Yes | **No** |
| `sudo cipi deploy docs` | Yes | Yes: it takes the latest commit of the branch |

Cipi notices by itself when the repository is public and the server's Git token can't manage it, and says so when the app is created. To get new commits, deploy by hand, or schedule it: [Scheduler & cron](/docs/scheduler).

Switch an existing app either way with `sudo cipi app edit myapp --public` and `--no-public`.

## From any tool, not only Git {#generic}

The agent's webhook also accepts the secret as a Bearer token, so anything that can send an HTTP request can queue a deploy: a CI job, a scheduler, a chat bot.

```bash
$ curl -fsS -X POST https://myapp.com/cipi/webhook \
    -H "Authorization: Bearer $CIPI_WEBHOOK_TOKEN" -H "Content-Type: application/json" \
    -d '{"ref":"refs/heads/main","pusher":{"name":"release-bot"}}'
{"status":"queued","app":"myapp","provider":"webhook","branch":"main", …}
```

It queues the deploy and answers at once; it doesn't wait for the result. When a pipeline must know whether the deploy worked, use SSH or the API instead: [CI/CD pipelines](/docs/ci-pipelines#connect).

## Troubleshooting {#troubleshooting}

| Symptom | Cause | Fix |
| --- | --- | --- |
| 404 on `/cipi/webhook` | A Laravel app with no agent and no server domain | `sudo cipi server domain set '*.example.com'`, or add `cipi/agent` and deploy once |
| 403, invalid signature | Secret mismatch | Copy the secret from `sudo cipi app webhook show myapp` again |
| Answered, but no deploy | Another branch was pushed | `sudo cipi app webhook show myapp` shows the branch that deploys |
| Answered, *automatic deploys are off* | They were turned off for this app | `sudo cipi app webhook auto myapp on` |
| The provider calls an old address | The webhook was added by hand | Set the URL from `sudo cipi app webhook show myapp` |
| The provider can't connect | The webhook address has no certificate yet | `sudo cipi server domain`: it says so. Set the domain again to issue it |
| Push queued, deploys later | A deploy was running | Nothing: it deploys when that one ends (`sudo cipi deploy myapp --status` says *queued*) |
| The same commit doesn't deploy again | It failed before and is [paused](/docs/deploying#paused) | Push a fix, or `sudo cipi deploy myapp` |
| Two deploys per push | Webhook and pipeline both active | Keep [one trigger](/docs/how-deploys-work) |

## Common problems {#problems}

| Problem | Fix |
| --- | --- |
| Push doesn't deploy | `sudo cipi app webhook show myapp` says why: another branch, automatic deploys off, no webhook on the provider, a public repository that is not yours |

## Questions {#questions}

| Question | Answer |
| --- | --- |
| Webhook or CI? | Webhook for most apps; CI when tests must pass first. [Guide](/guides/laravel-ci-cd-git-workflow). |
| Do I still need `cipi/agent`? | Not to deploy on push, once the server has [its own domain](/docs/server-domain). Install it for the health endpoint, the MCP server and the anonymizer |
| I install the agent later. Do I change the webhook? | No. The next deploy finds the agent and moves the webhook to its address |
| Can a preview deploy on push too? | Yes: a [preview](/docs/preview-environments) is an app with a webhook of its own, on its branch |
