@section git-providers

Cipi reads the repository with a per-app **read-only SSH deploy key** and deploys on push through a **signed webhook**. With a provider token, both are created, rotated and removed for you.

## Supported providers {#providers}

The provider is recognised from the SSH clone URL.

| Provider | Deploy key | Push webhook |
| --- | --- | --- |
| GitHub | Automatic | Automatic, HMAC-signed |
| GitLab (cloud or self-hosted) | Automatic | Automatic, secret token |
| Bitbucket Cloud | Automatic | Automatic, HMAC-signed |
| Azure DevOps | Automatic | Automatic (service hook) |
| Cursor Origin | Automatic | None: deploy with `sudo cipi deploy` or CI |
| AWS CodeCommit | Automatic (IAM RSA key) | None: deploy with `sudo cipi deploy` or CI |
| Anything else (Gitea, Forgejo…) | Manual | Manual |

No lock-in: any server that accepts SSH deploy keys works.

A **public repository that is not yours** works too, without a key: Cipi reads it over `https`. It has no webhook — only the owner of a repository can add one — so it deploys when you ask, not on push. See [a public repository that is not yours](/docs/auto-deploy#public).

```bash
$ sudo cipi app create --user=docs --domain=docs.example.com \
    --repository=https://github.com/laravel/docs.git --public
```

@section git-auto-setup

## Save a token {#tokens}

The installer offers this step; you can also do it any time:

```bash
$ sudo cipi git github-token ghp_xxx
$ sudo cipi git gitlab-url https://gitlab.example.com  # self-hosted only
$ sudo cipi git gitlab-token glpat-xxx
$ sudo cipi git bitbucket-token <token>            # or email:token
$ sudo cipi git azure-token <pat>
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
| CodeCommit | IAM `UploadSSHPublicKey` (max 5 SSH keys per IAM user) |

Tokens are stored encrypted on the server ([Vault](/docs/vault)).

## What happens automatically {#lifecycle}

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
| `sudo cipi app deploy-key myapp` | [One app's key](#deploy-key): show it, or `--regenerate` it |
| `sudo cipi git refresh --rotate-secret` | New webhook secrets |

## The deploy key of an app {#deploy-key}

Every app has its own key pair, made for its Linux user: the repository is read with it, and Deployer signs in to the server with it too. One command shows it and replaces it.

```bash
$ sudo cipi app deploy-key myapp                         # the key, its fingerprint, where it is or where to add it
$ sudo cipi app deploy-key myapp --raw                   # the key alone, for a script
$ sudo cipi app deploy-key myapp --regenerate            # a new key, the old one revoked
$ sudo cipi app deploy-key myapp --regenerate --manual   # a new key, added to the repository by hand
```

`sudo cipi app myapp deploy-key` is the same command, with the app first. `--json` gives everything at once: the key, its fingerprint, the repository, whether Cipi put it there and its ID.

<cipi-term name="deploy-key"></cipi-term>

| What it shows | |
| --- | --- |
| The key | On a line of its own, to copy. On AWS CodeCommit it's the RSA key IAM has, not the ed25519 one |
| Fingerprint | `SHA256:…`, the same that GitHub, GitLab and the others show next to the key |
| On the repository | *added by Cipi ✓* with its ID, or where to add it on your provider, and the token that would let Cipi do it |

### A new key {#regenerate}

`--regenerate` replaces the key: after a leak, when someone who could read it leaves the team, or just on a schedule.

| `--regenerate` | What happens |
| --- | --- |
| With a provider token | The new key is put on the repository first, then takes the old one's place on the server; the old key is removed from the repository and the repository is read with the new one. Deploys keep working throughout |
| The provider refuses the token | A fine-grained token that does not list the repository, or an account that is not its admin: GitHub answers 404. The reason is shown and, on a terminal, Cipi asks *Make the new key all the same?* No, or no terminal, changes nothing: the app keeps its key |
| `--manual` | The provider is not asked at all. The key is made on the server; the output says where to add it and which old key (by fingerprint) to remove. Deploys fail until it is there |
| Without a token, or on Gitea, Forgejo, your own server | The same as `--manual`, after a confirmation on a terminal (`--yes` skips it) |

The old key's line in `~/.ssh/authorized_keys` is replaced by the new one; nothing else there is touched. While a deploy of the app is running the command refuses, so no deploy is cut short: run it again when the deploy is over. Every regeneration is written in `cipi.log` and [notified](/docs/notifications). The same from the [panel](/docs/gui) (an app's Deploy page), the [API](/docs/api#endpoints-deploy), [cipi-cli](/docs/cli-client#apps) and the [PHP SDK](/docs/php-sdk#deploy).

> [!tip] One app at a time: `sudo cipi app deploy-key myapp --regenerate`. Every app at once, with a token: `sudo cipi git refresh --rotate-keys`.

## Manual setup {#manual}

Without a token, or for an unsupported server:

```bash
$ sudo cipi app deploy-key myapp                   # add as a read-only deploy key
$ sudo cipi deploy myapp --webhook                 # payload URL and secret
$ sudo cipi deploy myapp --trust-host=git.example.com:2222  # self-hosted, custom port
```

`sudo cipi deploy myapp --key` shows the same as `sudo cipi app deploy-key myapp`.

> [!note] With [CrowdSec](/docs/crowdsec) enabled, GitHub and Bitbucket webhook ranges are allowlisted automatically. For other providers, allow a blocked range with `sudo cipi crowdsec allow <cidr>`.

@section cli-auth

## Private packages: auth.json {#auth-json}

`shared/auth.json` is linked into every release like `.env`, so Composer finds credentials for private packages (Packagist.com, Satis, GitHub) on every deploy.

```bash
$ sudo cipi auth create myapp  # creates it (mode 640) and opens the editor
$ sudo cipi auth edit myapp   # JSON is validated on save
$ sudo cipi auth show myapp
$ sudo cipi auth delete myapp
```

Non-interactive flags (`--file=`, `--json`, `--force`) serve scripts and the panel; REST `GET|POST|PUT|DELETE /api/apps/{name}/auth`.

## Common problems {#problems}

| Problem | Fix |
| --- | --- |
| `git check` fails | Deploy key not added, or added to the wrong repository: `sudo cipi app deploy-key myapp` shows it and where it goes |
| The deploy key may have leaked | `sudo cipi app deploy-key myapp --regenerate`: a new one, and the old one off the repository |
| Self-hosted Git on another port | `sudo cipi deploy myapp --trust-host=git.example.com:2222` |
| Private Composer packages | Add credentials with `sudo cipi auth` (`auth.json`) |

## Questions {#questions}

| Question | Answer |
| --- | --- |
| Do I need a provider token? | No, but with one Cipi adds and rotates deploy keys and webhooks for you. |
| I lost the deploy key. | It's on the server: `sudo cipi app deploy-key myapp`. |
| Can I use HTTPS URLs? | Use SSH URLs (`git@…`): deploy keys are read-only and per app. |
