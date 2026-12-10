# AWS: SES and S3

> Send an app's mail through Amazon SES and keep its files on an S3 bucket of its own: one IAM user per app, a boundary you own, no access keys to paste.

URL: https://cipi.sh/docs/aws · Last updated: 2026-12-10 · Section: Server & runtime

On a Cipi server that runs on **Amazon EC2**, an app can send its mail through **Amazon SES** and keep its files on an **S3 bucket of its own**. `sudo cipi aws` sets both up for Laravel, Symfony and WordPress apps. It creates the AWS resources, gives the app an IAM user of its own and writes the settings the app reads. You never paste an access key: the server uses the IAM role attached to its instance, and the app gets a key that can touch only its own identity and its own bucket.

```bash
$ sudo cipi aws policy                                   # once: the IAM policies to create
$ sudo cipi aws install                                  # once: after attaching the role to the instance
$ sudo cipi aws mail shop on --domain=example.com        # mail through SES
$ sudo cipi aws storage shop on --public=avatars/        # files on a bucket of its own
$ sudo cipi aws doctor shop                              # what the app's code still needs
```

1. **Create two policies** — once per AWS account
   `sudo cipi aws policy` prints them with your account filled in. You create them in the IAM console, plus a role for EC2. A third one is for [Lambda](/docs/serverless) only.
2. **Attach the role** — to the instance
   EC2 → the instance → Actions → Security → Modify IAM role. No access key goes on the server.
3. **Install** — once per server
   `sudo cipi aws install` checks the role and lets only root use it.
4. **Turn it on** — per app
   `sudo cipi aws mail` and `sudo cipi aws storage`, from the shell, from [cipi.yml](#yml) or from the [panel](#panel).

## When to use it

| Use case | What you get |
| --- | --- |
| **Password resets, receipts, notifications** from a Laravel, Symfony or WordPress app on EC2 | Mail sent through SES from the app's own domain, signed with DKIM. EC2's blocked port 25 no longer matters, and there's no SMTP password to keep |
| **Several apps or client sites on one server** | One SES identity, one bucket and one IAM user per app. One app cannot send as another's domain or read another's files |
| **User uploads and media** (avatars, documents, product photos, the WordPress media library) | Files that survive rebuilding or replacing the server, served by S3 rather than by PHP, out of the server's backups |
| **Files nobody should lose by mistake** | Versioning keeps an overwritten or deleted file for 30 days |
| **A security review** of where cloud keys live | No long-lived key on the server. App keys are scoped to one identity and one bucket, under a boundary you own |

It is **not** for servers outside EC2: there, put a key of your own in the app's environment, or use the [panel's AWS connector](https://cipi.sh/docs/aws#connector). RDS and SQS are not available from Cipi yet.

On the same set-up, a Laravel app can also run on **AWS Lambda**: a few routes, or the whole app behind CloudFront. See [Lambda](https://cipi.sh/docs/serverless).

**Step by step:**
- [SES and S3 for your apps on EC2](https://cipi.sh/guides/aws-ses-s3-ec2-setup): the one-time set-up, explained;
- [Send Laravel mail through Amazon SES](https://cipi.sh/guides/laravel-mail-amazon-ses): DKIM, the sandbox, queues, DMARC;
- [Laravel uploads on an S3 bucket of the app's own](https://cipi.sh/guides/laravel-files-s3-bucket): code changes, moving existing files, Filament, Livewire, Media Library;
- [WordPress mail and media on Amazon SES and S3](https://cipi.sh/guides/wordpress-ses-s3-offload): WP Offload SES and WP Offload Media, classic and Bedrock;
- [Symfony Mailer and Flysystem on Amazon SES and S3](https://cipi.sh/guides/symfony-ses-s3).

## Set up the server

`sudo cipi aws policy` prints the policies, with the server's account and region filled in, and the steps to follow in the AWS console:

1. **IAM → Policies → Create policy → JSON**: paste the first document and name it `cipi-app-boundary`. It is the most any app of this server can ever do: send mail through SES, read its sending settings, and read and write objects in buckets named `cipi-*`.
2. **IAM → Policies → Create policy → JSON**: paste the second and name it `cipi-server`. It is what Cipi itself may do (see [How it is kept safe](https://cipi.sh/docs/aws#security)).
3. **IAM → Roles → Create role → AWS service: EC2**: attach `cipi-server` and name the role `cipi-server`.
4. **EC2 → your instance → Actions → Security → Modify IAM role**: choose `cipi-server`.

The third document it prints, `cipi-server-lambda`, is only for [Lambda](https://cipi.sh/docs/serverless#setup): create it and attach it to the same role when an app goes on Lambda. A role set up before Lambda needs `cipi-app-boundary` updated with the document `policy` prints now, too.

Then, on the server:

```bash
$ sudo cipi aws install
$ sudo cipi aws status          # the account, the role, the metadata guard, the apps
```

`install` reads the account and region from the instance metadata and installs the AWS CLI if it is missing. It then checks that the credentials in use are the instance's role (not a key left in `/root/.aws`) and that the role can read `cipi-app-boundary`. Last, it turns on the **metadata guard** (below). Run it again after you change the role. `--json` on `policy` and `status` prints the same as JSON.

## How it is kept safe

- **The role is for root only.** Any process on an EC2 instance can ask the instance metadata for the role's credentials. `install` adds a firewall rule (UFW, IPv4 `169.254.169.254` and IPv6 `fd00:ec2::254`) that refuses those requests to every user but root. An app, a WordPress plugin or a shell as the app's user cannot borrow the role. `sudo cipi aws status` and `sudo cipi aws doctor` check that the rule works.
- **Each app has an IAM user of its own**, `cipi-<app>`, under the path `/cipi/`. Its policy allows its own SES identity and its own bucket, and nothing else.
- **The boundary is yours, not Cipi's.** Every user Cipi creates carries `cipi-app-boundary` as its permissions boundary. The role may create users only under `/cipi/` and only with that boundary, and it may not change or remove the boundary. Even a mistake in Cipi, or a server taken over, cannot give an app more than you allowed in that policy.
- **The app's key goes where the app reads it**: `shared/.env` for Laravel, Symfony and WordPress with Bedrock; Cipi's block in `wp-config.php` for a classic WordPress. It never goes into the repository, a job of the panel or an answer of the API.
- **Nothing is deleted from the panel or the API.** Deleting an identity or a bucket, and removing AWS from the server, are commands for the server's shell only ([below](https://cipi.sh/docs/aws#off)).

> [!NOTE]
>  An agent that runs on the server as a user other than root and needs the instance role (the CloudWatch agent as `cwagent`, for one) is refused by the metadata guard too. Run it as root, or give it credentials of its own.

## Mail through SES

```bash
$ sudo cipi aws mail shop on --domain=example.com
$ sudo cipi aws mail shop                  # the DKIM records to add, verification, sandbox
```

`on` creates the SES identity of the domain with Easy DKIM in the server's region, or reuses one that is already there. It also creates the app's IAM user and key, and sets the app's mailer. The domain must be one of the app's domains or a parent of one (`shop.example.com` → `example.com`). An app sends from one domain: to change it, delete the identity first (`destroy`, [below](https://cipi.sh/docs/aws#off)).

**Add the three CNAME records** that `sudo cipi aws mail shop` lists at your DNS. SES checks them by itself, and the identity shows as verified within minutes to hours. Until then SES refuses to send from it.

| App | What Cipi writes |
| --- | --- |
| Laravel | `MAIL_MAILER=ses`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION` in `.env` (needs `aws/aws-sdk-php`) |
| Symfony | `MAILER_DSN=ses+api://KEY:SECRET@default?region=…` in `~/shared/.env`, which each release reads as `.env.local` (needs `symfony/amazon-mailer`) |
| WordPress | For the **WP Offload SES** plugin (choose the server's region in its settings). Classic: `WPOSES_AWS_ACCESS_KEY_ID` and `WPOSES_AWS_SECRET_ACCESS_KEY` in Cipi's block in `wp-config.php`. Bedrock: the keys in `.env`, and the two lines for `config/application.php` that [`doctor`](https://cipi.sh/docs/aws#doctor) prints |

> [!WARNING]
>  **A new AWS account is in the SES sandbox**: it sends only to addresses verified in SES, and at most 200 messages a day. Ask AWS for production access in the SES console of the server's region. `sudo cipi aws mail <app>` says whether the account is still in it, and shows its daily quota.

Keys the app already has for AWS (`AWS_ACCESS_KEY_ID` in `.env`, say) are refused, so a key of yours is never overwritten. `--force` replaces them. `off` keeps the values that were there before: `sudo cipi aws mail shop off` puts them back.

## Files on S3

```bash
$ sudo cipi aws storage shop on                              # private
$ sudo cipi aws storage shop on --public=avatars/,media/     # anyone may read these two prefixes
$ sudo cipi aws storage shop sync --from=storage/app/public --to=avatars/
$ sudo cipi aws storage shop                                 # the bucket and its public prefixes
```

`on` creates a bucket of the app's own, `cipi-<app>-<random>`, in the server's region:

- **versioning** on: an overwritten or deleted file can be recovered for 30 days, then the old version expires. Uploads left half done are cleaned up after 7 days;
- **ACLs off** (Bucket owner enforced) and **HTTPS only**;
- **readable by anyone only under the public prefixes** you give, by the bucket's policy. Everything else is private, and the app serves it with signed URLs. Run `on` again with other prefixes to change them: the ones you give replace the bucket's. `--public=none` makes it all private again.

| App | What Cipi writes |
| --- | --- |
| Laravel | `FILESYSTEM_DISK=s3`, `AWS_BUCKET` and the keys in `.env` (needs `league/flysystem-aws-s3-v3`) |
| Symfony | `AWS_BUCKET` and the keys in `~/shared/.env` (read as `.env.local`), for a Flysystem S3 storage you configure with `%env(AWS_BUCKET)%` (needs `league/flysystem-aws-s3-v3`) |
| WordPress | For the **WP Offload Media** plugin. Classic: `AS3CF_SETTINGS` (provider, keys, bucket, region) in Cipi's block in `wp-config.php`. Bedrock: `AWS_BUCKET` and the keys in `.env`, and the `AS3CF_SETTINGS` line for `config/application.php` that [`doctor`](https://cipi.sh/docs/aws#doctor) prints |

> [!TIP]
>  Laravel's `public` visibility sets an ACL, and Cipi's buckets have ACLs off. Put what the world may read under a public prefix (`avatars/…`) instead, and use `Storage::temporaryUrl()` for the rest.

**Existing files** stay where they are when storage is turned on. `sync` copies a folder of the app's `~/shared` to the bucket. Nothing is deleted on either side, and a copy that stops resumes when run again. For a classic WordPress, `sync` without `--from` copies `wp-content/uploads` to `wp-content/uploads/`.

## In cipi.yml

```yaml
aws:
  mail:
    domain: example.com
  storage:
    public: [avatars/, media/]
```

`storage: true` is a private bucket. With an `aws:` key, the file decides: what it declares is turned on, and what it leaves out is turned off (detached, never deleted). Without an `aws:` key, the file changes nothing. `sudo cipi yml plan` shows what would change. The Cipi Agent's `php artisan cipi:yml validate` doesn't know the `aws` key yet, so check it with the plan on the server. It blocks when AWS is not set up on the server, when the app is not Laravel, Symfony or WordPress, or when the domain is not one of the app's. RDS, SQS and ElastiCache are not available from the file yet: a `database`, `queues` or `cache` key under `aws:` is refused. See [cipi.yml](https://cipi.sh/docs/yml#cli-yml-aws).

## What the app's code needs

```bash
$ sudo cipi aws doctor shop
```

One line per check, each with what to do when it fails:

- **Laravel**: `aws/aws-sdk-php` for mail, `league/flysystem-aws-s3-v3` for storage, read from `composer.lock`;
- **Symfony**: `symfony/amazon-mailer`, and `league/flysystem-aws-s3-v3` for storage;
- **WordPress**: the WP Offload SES and WP Offload Media plugins, committed with the site. For Bedrock, the three lines to add to `config/application.php`;
- the metadata guard, whether the domain is verified in SES, and a cached Laravel config (the new values apply at the next deploy, or after `php artisan config:clear`).

`--json` prints the checks for scripts. The panel and `cipi-cli aws doctor` show the same, and `cipi-cli` exits with 1 when something is missing.

## Rotate the key

```bash
$ sudo cipi aws keys shop rotate
```

A new access key for the app's IAM user is written where the app reads it, then the old key is deleted. AWS can take up to a minute before a new key works. A Laravel app with a cached config picks the key up at its next deploy.

## Turn off, delete, uninstall

| Command | Does | Panel and API |
| --- | --- | --- |
| `sudo cipi aws mail <app> off` | The app's earlier mail settings come back. The identity stays | Yes |
| `sudo cipi aws storage <app> off` | Back to the server's disk. The bucket and its files stay | Yes |
| `sudo cipi aws mail <app> destroy --confirm=<app>` | Deletes the SES identity Cipi created | No |
| `sudo cipi aws storage <app> destroy --confirm=<app>` | Deletes the bucket, only when it is empty | No |
| `sudo cipi aws uninstall` | Removes the metadata guard and the server's AWS settings. Refused while an app still has an identity or a bucket, even a detached one | No |

The app's IAM user is deleted with the last resource it had.

## `cipi aws` or the panel's AWS connector?

The web panel also has an **AWS connector** (Integrations → AWS). It works with an access key you give it, for a server anywhere. It lets you manage the account (EC2, S3, SES, Route 53, CloudWatch…) and create a key for one bucket, which you then put in an app yourself. `sudo cipi aws` is for servers **on EC2**. It needs no key, and it wires the identity and the bucket into the app: the `.env` or `wp-config.php`, the mailer, the disk. The two can be used side by side. [The comparison, in detail](https://cipi.sh/guides/aws-ses-s3-ec2-setup#connector).

## From the panel, the API and the CLI

- **Web panel**: **Server → AWS** shows the account, the role and whether only root may use it. Before the set-up it lists the steps and the policies to copy, and **Set up AWS** runs `install`. **App → AWS** turns mail and files on and off. It shows the DKIM records to copy and the SES sandbox, lets you change the public prefixes, copies existing files, runs the doctor's checks and rotates the key. It never deletes.
- **[REST API](https://cipi.sh/docs/api#endpoints-aws)**: `GET /api/aws`, `GET /api/apps/{name}/aws` and the routes that turn things on and off, with the abilities `aws-view` and `aws-manage`. MCP: `AwsStatus`, `AwsMail`, `AwsStorage`.
- **[cipi-cli](https://cipi.sh/docs/cli-client#aws)**: `cipi-cli aws status|policy|install|doctor|mail|storage|keys`.
- **[PHP SDK](https://cipi.sh/docs/php-sdk#aws)**: `$cipi->aws()`.

Everything is logged in the server's [ledger of who changed what](https://cipi.sh/docs/compliance#audit).

## Commands

| Command | Does |
| --- | --- |
| `sudo cipi aws policy [--json]` | The IAM policies and the role to create (the third only for Lambda) |
| `sudo cipi aws install` | Once per EC2 server: checks the role, installs the AWS CLI, lets only root use the role |
| `sudo cipi aws status [<app>] [--json]` | The account, the metadata guard, and what each app has |
| `sudo cipi aws doctor <app> [--json]` | What the code still needs |
| `sudo cipi aws mail <app> on --domain=<domain> [--force]` | Send mail through SES as the domain |
| `sudo cipi aws mail <app> [status\|off\|destroy --confirm=<app>]` | DKIM records and sandbox; back to the earlier settings; delete the identity |
| `sudo cipi aws storage <app> on [--public=a/,b/\|none] [--force]` | Files on a bucket of the app's own |
| `sudo cipi aws storage <app> sync --from=<folder> [--to=<prefix>]` | Copy a folder of `~/shared` to the bucket |
| `sudo cipi aws storage <app> [status\|off\|destroy --confirm=<app>]` | The bucket; back to the disk; delete the empty bucket |
| `sudo cipi aws keys <app> rotate` | A new access key, the old one deleted |
| `sudo cipi aws uninstall` | Remove AWS from the server |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
