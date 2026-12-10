# SES and S3 for your apps on EC2, without access keys

> Let every Laravel, Symfony and WordPress app on a Cipi server on AWS EC2 send mail through Amazon SES and keep its files on an S3 bucket of its own. The two IAM policies, the instance role, sudo cipi aws install, and how each app is kept to what it owns.

URL: https://cipi.sh/guides/aws-ses-s3-ec2-setup · Last updated: 2026-12-10 · By Andrea Pollastri · 8 min read · Category: Cloud providers

On a Cipi server that runs on **Amazon EC2**, every Laravel, Symfony or WordPress app can send its mail through **Amazon SES** and keep its files on an **S3 bucket of its own**. Nobody pastes an access key: the server uses the role of its instance, and each app gets an IAM user that can touch only its own identity and its own bucket. This guide does the one-time set-up of the server. The guides for [Laravel mail](https://cipi.sh/guides/laravel-mail-amazon-ses), [Laravel files](https://cipi.sh/guides/laravel-files-s3-bucket), [WordPress](https://cipi.sh/guides/wordpress-ses-s3-offload) and [Symfony](https://cipi.sh/guides/symfony-ses-s3) take it from there.

## When it's worth it

| You have | What changes |
| --- | --- |
| **Several apps or client sites on one EC2 server**, each sending password resets, invoices or contact-form mail | Each sends through SES from its own domain, signed with DKIM, with no shared SMTP password. A leak in one site's code cannot send as another's domain |
| **User uploads** (avatars, documents, product photos) that live in `storage/` or `wp-content/uploads` | They move to a bucket that survives rebuilding, resizing or replacing the server, and backups of the server shrink |
| **A second server**, or plans for one | Both read the same files from the bucket instead of each keeping its own copy |
| **Files people must never lose by mistake** | Versioning keeps an overwritten or deleted file for 30 days |
| **A security review** that asks where cloud keys live | There are no long-lived keys on the server, one IAM user per app, and a boundary on what any of them can do, set by you and not by Cipi |

When it is **not** the right tool:

- **The server is not on EC2.** The role is what makes it work. Use a key of your own in the app's environment, or [Johnny](https://cipi.sh/guides/johnny-s3-storage) for storage on your own server.
- **You already send through Postmark, Mailgun or similar** and are happy with it: nothing to gain for mail. S3 can still be turned on alone.
- **You need RDS, ElastiCache or SQS too.** They use the same set-up plus the fourth policy, `cipi-server-data`: see [move a Laravel app's database, cache and jobs to AWS](https://cipi.sh/guides/laravel-rds-elasticache-sqs). Lambda too: see [offload routes to Lambda](https://cipi.sh/guides/laravel-lambda-offload-routes).

## Key ideas, in plain words

| Term | Meaning |
| --- | --- |
| **IAM** | AWS's users and permissions |
| **Instance role** | Permissions attached to the EC2 instance itself. Programs on it get short-lived credentials from the **instance metadata** (`169.254.169.254`), with no key stored on disk |
| **Metadata guard** | A firewall rule Cipi adds so that only root can ask the instance metadata for those credentials |
| **IAM user per app** | `cipi-shop`, `cipi-blog`…: one per app, with a key the app reads from its `.env` or `wp-config.php` |
| **Permissions boundary** | A policy that caps what a user can ever do, whatever else it is given. You create it; Cipi attaches it to every app user and cannot change it |
| **SES identity** | A domain SES may send from, once you have added its **DKIM** records at your DNS |
| **SES sandbox** | Where every new AWS account starts, per region: 200 messages a day, only to verified addresses |
| **Public prefix** | A folder of the bucket (`avatars/`) anyone may read. The rest of the bucket stays private |

- **Your AWS account** — cipi-app-boundary (the cap) · cipi-server (the role)
- **EC2 instance** — root and Cipi use the role, nobody else
- **App users** — cipi-shop, cipi-blog: keys in each app's .env
- **SES and S3** — one identity and one bucket per app

## Before you start

- A Cipi server on **EC2**, with UFW active as Cipi sets it up. If you don't have one yet: [Install Cipi on AWS EC2](https://cipi.sh/guides/cipi-aws-ec2).
- An AWS user who may create **IAM policies and roles** (an administrator, once).
- The apps you want to wire, with their domains, and access to those domains' DNS.

The identity and the bucket are created in the **server's region**. If you are still choosing one, pick a region where SES is offered.

1. **Print the policies** — sudo cipi aws policy
2. **Create them in IAM** — two policies, one role
3. **Attach the role** — to the instance
4. **Install** — sudo cipi aws install
5. **Turn it on per app** — mail, storage

## 1. Print the two policies

```bash
$ ssh cipi@your-server
$ sudo cipi aws policy
```

Cipi reads the account and region from the instance and prints the policy documents with your account number already in them, then the steps below. The first two are the ones for SES and S3. The third, `cipi-server-lambda`, is only for apps on [Lambda](https://cipi.sh/docs/serverless): skip it for now, or create it too and attach it to the same role in step 3. `sudo cipi aws policy --json` gives the same as JSON, and the web panel shows them under **Server → AWS** with a copy button.

## 2. Create the two policies in IAM

In the AWS console, **IAM → Policies → Create policy → JSON**, twice:

| Name | Paste | What it means |
| --- | --- | --- |
| `cipi-app-boundary` | The first document | The most any app of this server can **ever** do: send mail through SES, read its sending settings, read and write objects in buckets named `cipi-*`. For apps on Lambda, also what a function needs: its logs, the private subnet, its own parameters |
| `cipi-server` | The second document | What Cipi may do: manage SES identities, create and configure `cipi-*` buckets, and create IAM users **only** under `/cipi/` and **only** with `cipi-app-boundary` attached. It is denied changing, removing or replacing that boundary |

Keep the names exactly as printed: the second policy refers to the first by name.

## 3. Create the role and attach it to the instance

1. **IAM → Roles → Create role → AWS service → EC2.** Attach `cipi-server` and name the role `cipi-server`.
2. **EC2 → Instances →** your server **→ Actions → Security → Modify IAM role**, choose `cipi-server`, save.

Nothing else: no access key, no file on the server. AWS gives the instance short-lived credentials for the role and renews them by itself.

## 4. Set it up on the server

```bash
$ sudo cipi aws install
```

It checks, in order:

- that the server **is** an EC2 instance, and which account and region it is in;
- that the credentials in use **are the role's**, not a key left in `/root/.aws` or in the environment;
- that the role can read `cipi-app-boundary`, so the boundary exists.

It then installs the AWS CLI for the machine's architecture (Graviton included) and turns on the **metadata guard**. That is a UFW rule, for IPv4 `169.254.169.254` and IPv6 `fd00:ec2::254`, that refuses the instance metadata to every user but root. Install tests the rule with a real request made by another user before it says it is done.

## 5. Check it

```bash
$ sudo cipi aws status
```

It shows the account and region, the role, **who may use it** (root only), and the apps with SES or S3: none yet. To see the guard at work, ask the metadata as an app's user:

```bash
$ sudo -u shop curl -sS -m 3 -X PUT http://169.254.169.254/latest/api/token \
    -H 'X-aws-ec2-metadata-token-ttl-seconds: 60'
curl: (7) Failed to connect to 169.254.169.254 port 80 …     # refused by the guard
```

Root still gets an answer. That is the point: only Cipi uses the role.

> [!NOTE]
>  A monitoring agent that runs as a user other than root and needs the role, such as the CloudWatch agent as `cwagent`, is refused too. Run it as root, or give it credentials of its own.

## 6. Turn it on for an app

```bash
$ sudo cipi aws mail shop on --domain=example.com      # mail through SES
$ sudo cipi aws status shop                            # the 3 DKIM records to add at your DNS
$ sudo cipi aws storage shop on --public=avatars/      # a bucket of its own
$ sudo cipi aws doctor shop                            # what the app's code still needs
```

Or in the app's `cipi.yml`, so the settings travel with the repository:

```yaml
aws:
  mail:
    domain: example.com
  storage:
    public: [avatars/]
```

Or from the web panel, under **App → AWS**. What to change in the code, per framework:

| App | Guide |
| --- | --- |
| Laravel, mail | [Send Laravel mail through Amazon SES](https://cipi.sh/guides/laravel-mail-amazon-ses) |
| Laravel, files | [Laravel uploads on an S3 bucket of the app's own](https://cipi.sh/guides/laravel-files-s3-bucket) |
| WordPress | [WordPress mail and media on SES and S3](https://cipi.sh/guides/wordpress-ses-s3-offload) |
| Symfony | [Symfony Mailer and Flysystem on SES and S3](https://cipi.sh/guides/symfony-ses-s3) |

## What each piece may do

| Who | Can | Cannot |
| --- | --- | --- |
| **`cipi-server`** (the role, root only) | Create and delete SES identities. Create and configure `cipi-*` buckets. Create users under `/cipi/` that carry the boundary, and manage their keys and policies | Create a user without the boundary, take the boundary off a user, change or delete the boundary policy, touch any bucket not named `cipi-*` |
| **`cipi-shop`** (one app) | Send mail from its own identity. Read, write and delete in its own bucket | Reach another app's bucket or identity, change bucket settings, create users |
| **`cipi-app-boundary`** (yours) | Is the ceiling of every app user: SES sending, `cipi-*` objects | Is never edited by Cipi |

Every change is recorded in the server's [ledger of who changed what](https://cipi.sh/docs/compliance#audit), with the SSH key or panel token that made it.

## The panel's AWS connector is something else

The web panel has an **AWS connector** too, under Integrations. The two work side by side:

| | `sudo cipi aws` (this guide) | The panel's AWS connector |
| --- | --- | --- |
| Where the server runs | EC2 only | Anywhere |
| Credentials | The instance role; nothing to paste | An access key of an IAM user, kept encrypted in the panel |
| What it does for an app | Creates the identity and the bucket and **wires them into the app**: `.env` or `wp-config.php`, the mailer, the disk | Lets you browse and manage the account (EC2, S3, SES, Route 53…) and create a key for one bucket, which you put in the app yourself |
| Best for | Apps on EC2 that should just work | Managing an AWS account from one place |

## Turning it off and removing it

- `sudo cipi aws mail shop off` and `sudo cipi aws storage shop off` put the app's earlier settings back. The identity, the bucket and its files stay, so you can turn them on again.
- `sudo cipi aws mail shop destroy --confirm=shop` deletes the SES identity. `sudo cipi aws storage shop destroy --confirm=shop` deletes the bucket, **only when it is empty**: empty it first in the S3 console.
- `sudo cipi aws uninstall` takes the guard and the settings off the server, once no app has an identity or a bucket.

Deleting is only possible from the server's shell. The panel, the API and `cipi-cli` turn things off but never delete them.

## Troubleshooting

| Message or symptom | Fix |
| --- | --- |
| `No instance metadata: this server is not an EC2 instance` | The server runs elsewhere (Lightsail, another provider). See [when it's not the right tool](https://cipi.sh/guides/aws-ses-s3-ec2-setup#use-cases) |
| `No AWS credentials on this instance` | The role is not attached yet: [step 3](https://cipi.sh/guides/aws-ses-s3-ec2-setup#role). It can take a minute to apply |
| `The credentials in use are not this instance's role` | A key in `/root/.aws/credentials` or `AWS_*` variables in root's environment win over the role. Remove them |
| `The policy cipi-app-boundary is missing, or the role may not read it` | The first policy has another name, or the role has the wrong policy attached: [step 2](https://cipi.sh/guides/aws-ses-s3-ec2-setup#iam) |
| `UFW is not active` | `sudo ufw enable`. Cipi's firewall is normally on: check `sudo cipi firewall status` first |
| `AccessDenied` on a later command | The role's policy is older than your Cipi: print it again with `sudo cipi aws policy` and replace the `cipi-server` policy's document |
| `AWS is not set up on this server` | `sudo cipi aws install` has not run, or ran on another server |
| A CloudWatch or other agent stopped working | The metadata guard refuses users other than root: [see the note](https://cipi.sh/guides/aws-ses-s3-ec2-setup#check) |

## Reference docs

- [AWS: SES and S3](https://cipi.sh/docs/aws)
- [cipi.yml](https://cipi.sh/docs/yml)
- [Firewall & bans](https://cipi.sh/docs/firewall)

## Questions

### Does this work on Lightsail, Hetzner or DigitalOcean?

No: it needs an EC2 instance, because it relies on the IAM role attached to the instance. Elsewhere, an app can still use SES and S3 with an access key of its own in its environment, or with a key the web panel's AWS connector creates for one bucket.

### Do I paste an access key anywhere?

No. The server uses the role attached to the instance, whose credentials AWS rotates by itself. Each app gets a key of its own, created by Cipi and written only where the app reads it.

### Can one app read another app's bucket or send as another app's domain?

No. Each app has its own IAM user, whose policy names its own bucket and its own SES identity. A WordPress plugin or a compromised app cannot borrow the server's role either: the firewall refuses the instance metadata to every user but root.

### What if someone takes over the server?

They get what root has: the role. The role can create users only with the boundary you created, and may not change or remove it, so no app user can ever do more than send mail and use `cipi-*` buckets. Keep the boundary as narrow as the one Cipi prints.

### Which region are the identity and the bucket in?

The server's. SES's sandbox, quotas and production access are per region, so ask for production access in that one.

### Does Cipi charge for this?

No. AWS bills SES per message and S3 per GB stored and per request, on your account. Versioning keeps overwritten files for 30 days, and those count as storage.

### Can I undo everything?

Yes. Turning mail or storage off puts the app's earlier settings back. Deleting the identity and the empty bucket, then `sudo cipi aws uninstall`, leaves the server as it was. The two policies and the role stay in your account until you delete them.

### Does it cover RDS, SQS or Lambda?

Yes, on the same set-up. With a third IAM policy, a Laravel app can run some routes or all of itself on AWS Lambda ([Lambda](https://cipi.sh/docs/serverless)). With a fourth, `cipi-server-data`, an app moves its database to RDS, its cache to ElastiCache and its jobs to SQS ([database, cache and jobs on AWS](https://cipi.sh/docs/aws#data)), from the shell, from cipi.yml or from the panel.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
