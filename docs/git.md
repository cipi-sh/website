# Git providers & deploy keys

> Connect a repository on GitHub, GitLab, Bitbucket, Azure DevOps or any Git server: read-only deploy keys and signed webhooks, created and rotated for you.

URL: https://cipi.sh/docs/git · Last updated: 2026-12-28 · Section: Deploy

Cipi reads the repository with a per-app **read-only SSH deploy key** and deploys on push through a **signed webhook**. With a provider token, both are created, rotated and removed for you. On [Hub](https://cipi.sh/docs/git#hub), which has no SSH, a read-only **deploy token** takes the place of the key.

## Supported providers

The provider is recognised from the clone URL.

| Provider | Deploy key | Push webhook |
| --- | --- | --- |
| GitHub | Automatic | Automatic, HMAC-signed |
| GitLab (cloud or self-hosted) | Automatic | Automatic, secret token |
| Bitbucket Cloud | Automatic | Automatic, HMAC-signed |
| Azure DevOps | Automatic | Automatic (service hook) |
| [Hub](https://cipi.sh/docs/git#hub) (your own) | Automatic: a deploy token, over `https` | Automatic, HMAC-signed |
| Cursor Origin | Automatic | None: deploy with `sudo cipi deploy` or CI |
| AWS CodeCommit | Automatic (IAM RSA key) | None: deploy with `sudo cipi deploy` or CI |
| Anything else (Gitea, Forgejo…) | Manual | Manual |

No lock-in: any server that accepts SSH deploy keys works.

A **public repository that is not yours** works too, without a key: Cipi reads it over `https`. It has no webhook — only the owner of a repository can add one — so it deploys when you ask, not on push. See [a public repository that is not yours](https://cipi.sh/docs/auto-deploy#public).

```bash
$ sudo cipi app create --user=docs --domain=docs.example.com \
    --repository=https://github.com/laravel/docs.git --public
```

## Save a token

The installer offers this step; you can also do it any time:

```bash
$ sudo cipi git github-token ghp_xxx
$ sudo cipi git gitlab-url https://gitlab.example.com  # self-hosted only
$ sudo cipi git gitlab-token glpat-xxx
$ sudo cipi git bitbucket-token <token>            # or email:token
$ sudo cipi git azure-token <pat>
$ sudo cipi git hub-url https://hub.example.com        # your own Hub
$ sudo cipi git hub-token hub_pat_xxx
$ sudo cipi git origin-token <token>
$ sudo cipi git codecommit-token <access-key> <secret-key> <iam-user>
$ sudo cipi git remove-github                      # remove-gitlab, -bitbucket, …
```

| Provider | Minimum permissions |
| --- | --- |
| GitHub | Fine-grained: Administration + Webhooks, read & write. Classic: `repo` |
| GitLab | `api` |
| Bitbucket | Manage repository access keys and webhooks |
| Azure DevOps | Code (read & write) |
| Hub | *Use the API too* ticked, from an owner or a maintainer of the project |
| CodeCommit | IAM `UploadSSHPublicKey` (max 5 SSH keys per IAM user) |

Tokens are stored encrypted on the server ([Vault](https://cipi.sh/docs/vault)).

> [!TIP]
> Give the server [a domain of its own](https://cipi.sh/docs/server-domain#which) before the first app: the webhooks Cipi registers then answer at `webhooks.example.net/<app>`, for every type of app, and none of them depends on an app's domain.

## What happens automatically

| Event | Cipi |
| --- | --- |
| `sudo cipi app create` | Adds the deploy key and webhook, then **tests** that the key can read the branch |
| `sudo cipi app edit --repository=` | Removes them from the old repository, adds them to the new one, tests again |
| `sudo cipi app delete` | Removes them from the repository |

| Command | Use |
| --- | --- |
| `sudo cipi git status` | Connected providers and per-app key/webhook IDs |
| `sudo cipi git check [app]` | Can each key read its repository and branch? Exits 1 if not |
| `sudo cipi git refresh [app]` | Re-create keys and webhooks (after deletions or a new token) |
| `sudo cipi git refresh --rotate-keys` | New deploy keys for every app |
| `sudo cipi app deploy-key myapp` | [One app's key](https://cipi.sh/docs/git#deploy-key): show it, or `--regenerate` it |
| `sudo cipi git refresh --rotate-secret` | New webhook secrets |

## Hub: a Git host of your own

[Hub](https://hub.web.ap.it) is a Git platform you host yourself: repositories, pipelines, webhooks, deploy tokens. Connect a server to it once:

```bash
$ sudo cipi git hub-url https://hub.example.com
$ sudo cipi git hub-token hub_pat_xxx     # Hub: Settings → Access tokens, "Use the API too"
```

Cipi asks Hub before it saves the token: one for Git only, or a mistyped one, is refused there and then. From then on, give an app the address that Hub's **Clone** button copies:

```bash
$ sudo cipi app create --user=shop --domain=shop.example.com \
    --repository=https://hub.example.com/git/acme/shop.git
```

| | GitHub, GitLab, Bitbucket… | Hub |
| --- | --- | --- |
| The repository's address | `git@…`, over SSH | `https://hub.example.com/git/<project>/<repository>.git` |
| What the app reads it with | Its deploy key | A deploy token of its own, `cipi:shop`, which reads that repository and nothing else |
| Where it is kept | `~/.ssh` of the app's user | `~/.cipi/git-credentials`, readable by the app's user only. Git sends it for that repository only |
| Webhook | Registered, signed | Registered, signed |
| `sudo cipi git refresh shop` | Makes them again | A new token first, then the old one goes: one that fails leaves the app reading its repository |
| `sudo cipi app delete shop` | Takes them off the repository | The same |

The token of the server stays with Cipi and never reaches an app. `sudo cipi git remove-hub` forgets the token and the address; the apps keep their deploy tokens.

**Without a token of Hub's on the server**, save its address with `hub-url`, create the app, make a deploy token in Hub (repository → *Integrations*) and give it to the app:

```bash
$ sudo cipi git hub-deploy-token shop hub_dep_xxx   # refused when it can't read the repository
$ sudo cipi app webhook show shop                   # the URL and the secret, for Hub's Integrations page
```

Hub calls public `https://` addresses: the webhook of an app needs a certificate, which the [server's own domain](https://cipi.sh/docs/server-domain) has. In the web panel, the [Hub connector](https://cipi.sh/docs/gui-connectors#hub) shows its repositories, pipelines, webhooks and deploy tokens.

## The deploy key of an app

Every app has its own key pair, made for its Linux user: the repository is read with it, and Deployer signs in to the server with it too. One command shows it and replaces it.

```bash
$ sudo cipi app deploy-key myapp                         # the key, its fingerprint, where it is or where to add it
$ sudo cipi app deploy-key myapp --raw                   # the key alone, for a script
$ sudo cipi app deploy-key myapp --regenerate            # a new key, the old one revoked
$ sudo cipi app deploy-key myapp --regenerate --manual   # a new key, added to the repository by hand
```

`sudo cipi app myapp deploy-key` is the same command, with the app first. `--json` gives everything at once: the key, its fingerprint, the repository, whether Cipi put it there and its ID.

The deploy key, and a new one:

```console
$ sudo cipi app deploy-key shop
Deploy key of 'shop'
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBLE+WEdG1qLVpnrfY1jeFGduR shop@cipi
  Fingerprint  SHA256:PxsiQm/8ZCcVFJrWVPb+0ntT0lVwfkFYEgn3pJGATNs (ed25519)
  Repository   git@github.com:acme/shop.git (main)
  On GitHub    added by Cipi ✓ (ID 118204533, "cipi:shop", read only)
$ sudo cipi app deploy-key shop --regenerate
→ New deploy key...
→ GitHub: the new key on the repository...
✓ New key in place
✓ GitHub: the new key is on the repository (ID 118207761), the old one removed
→ Repository access...
✓ Repository reachable with the new key — branch 'main' found
  Fingerprint  SHA256:bONfp/kAX3L0lS8wnKfRQDezH8x8urbAp6NWl7wS8uw (was SHA256:PxsiQm/8ZCcV…)
```

| What it shows | |
| --- | --- |
| The key | On a line of its own, to copy. On AWS CodeCommit it's the RSA key IAM has, not the ed25519 one |
| Fingerprint | `SHA256:…`, the same that GitHub, GitLab and the others show next to the key |
| On the repository | *added by Cipi ✓* with its ID, or where to add it on your provider, and the token that would let Cipi do it |

### A new key

`--regenerate` replaces the key: after a leak, when someone who could read it leaves the team, or just on a schedule.

| `--regenerate` | What happens |
| --- | --- |
| With a provider token | The new key is put on the repository first, then takes the old one's place on the server; the old key is removed from the repository and the repository is read with the new one. Deploys keep working throughout |
| The provider refuses the token | A fine-grained token that does not list the repository, or an account that is not its admin: GitHub answers 404. The reason is shown and, on a terminal, Cipi asks *Make the new key all the same?* No, or no terminal, changes nothing: the app keeps its key |
| `--manual` | The provider is not asked at all. The key is made on the server; the output says where to add it and which old key (by fingerprint) to remove. Deploys fail until it is there |
| Without a token, or on Gitea, Forgejo, your own server | The same as `--manual`, after a confirmation on a terminal (`--yes` skips it) |

The old key's line in `~/.ssh/authorized_keys` is replaced by the new one; nothing else there is touched. While a deploy of the app is running the command refuses, so no deploy is cut short: run it again when the deploy is over. Every regeneration is written in `cipi.log` and [notified](https://cipi.sh/docs/notifications). The same from the [panel](https://cipi.sh/docs/gui) (an app's Deploy page), the [API](https://cipi.sh/docs/api#endpoints-deploy), [cipi-cli](https://cipi.sh/docs/cli-client#apps) and the [PHP SDK](https://cipi.sh/docs/php-sdk#deploy).

> [!TIP]
> One app at a time: `sudo cipi app deploy-key myapp --regenerate`. Every app at once, with a token: `sudo cipi git refresh --rotate-keys`.

## Manual setup

Without a token, or for an unsupported server:

```bash
$ sudo cipi app deploy-key myapp                   # add as a read-only deploy key
$ sudo cipi deploy myapp --webhook                 # payload URL and secret
$ sudo cipi deploy myapp --trust-host=git.example.com:2222  # self-hosted, custom port
```

`sudo cipi deploy myapp --key` shows the same as `sudo cipi app deploy-key myapp`.

> [!NOTE]
> With [CrowdSec](https://cipi.sh/docs/crowdsec) enabled, GitHub and Bitbucket webhook ranges are allowlisted automatically. For other providers, allow a blocked range with `sudo cipi crowdsec allow <cidr>`.

## Private packages: auth.json

`shared/auth.json` is linked into every release like `.env`, so Composer finds credentials for private packages (Packagist.com, Satis, GitHub) on every deploy.

```bash
$ sudo cipi auth create myapp  # creates it (mode 640) and opens the editor
$ sudo cipi auth edit myapp   # JSON is validated on save
$ sudo cipi auth show myapp
$ sudo cipi auth delete myapp
```

Non-interactive flags (`--file=`, `--json`, `--force`) serve scripts and the panel; REST `GET|POST|PUT|DELETE /api/apps/{name}/auth`.

## Common problems

| Problem | Fix |
| --- | --- |
| `git check` fails | Deploy key not added, or added to the wrong repository: `sudo cipi app deploy-key myapp` shows it and where it goes |
| The deploy key may have leaked | `sudo cipi app deploy-key myapp --regenerate`: a new one, and the old one off the repository |
| A repository on Hub is not read | `sudo cipi git check myapp` says why; `sudo cipi git refresh myapp` gives the app a new deploy token |
| Self-hosted Git on another port | `sudo cipi deploy myapp --trust-host=git.example.com:2222` |
| Private Composer packages | Add credentials with `sudo cipi auth` (`auth.json`) |

## Questions

| Question | Answer |
| --- | --- |
| Do I need a provider token? | No, but with one Cipi adds and rotates deploy keys and webhooks for you. |
| I lost the deploy key. | It's on the server: `sudo cipi app deploy-key myapp`. |
| Can I use HTTPS URLs? | Use SSH URLs (`git@…`): deploy keys are read-only and per app. Two exceptions: [Hub](https://cipi.sh/docs/git#hub), and [a public repository that is not yours](https://cipi.sh/docs/auto-deploy#public). |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
