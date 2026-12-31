# AWS: SES and S3

> Send an app's mail through Amazon SES and keep its files on an S3 bucket of its own: one IAM user per app, a boundary you own, no access keys to paste.

URL: https://cipi.sh/docs/aws · Last updated: 2026-12-31 · Section: Server & runtime

On a Cipi server that runs on **Amazon EC2**, an app can send its mail through **Amazon SES** and keep its files on an **S3 bucket of its own**. It can also move its database to **Amazon RDS**, its cache to **Amazon ElastiCache** (Valkey) and its jobs to **Amazon SQS**. `sudo cipi aws` sets these up for Laravel, Symfony and WordPress apps. It creates the AWS resources, gives the app an IAM user of its own and writes the settings the app reads. You never paste an access key: the server uses the IAM role attached to its instance, and the app gets a key that can touch only its own identity, its own bucket and its own queues.

```bash
$ sudo cipi aws policy                                   # once: the IAM policies to create
$ sudo cipi aws install                                  # once: after attaching the role to the instance
$ sudo cipi aws mail shop on --domain=example.com        # mail through SES
$ sudo cipi aws storage shop on --public=avatars/        # files on a bucket of its own
$ sudo cipi aws database shop on                         # the database on RDS, copied
$ sudo cipi aws cache shop on --sessions                 # cache and sessions on ElastiCache
$ sudo cipi aws queues shop on --names=default,pdf       # jobs on SQS
$ sudo cipi aws doctor shop                              # what the app's code still needs
```

1. **Create the policies** — once per AWS account
   `sudo cipi aws policy` prints them with your account filled in. You create them in the IAM console, plus a role for EC2. A third one is for [Lambda](/docs/serverless) only, a fourth for [RDS, ElastiCache and SQS](#data) only.
2. **Attach the role** — to the instance
   EC2 → the instance → Actions → Security → Modify IAM role. No access key goes on the server.
3. **Install** — once per server
   `sudo cipi aws install` checks the role and lets only root use it.
4. **Turn it on** — per app
   `sudo cipi aws mail`, `storage`, `database`, `cache` and `queues`, from the shell, from [cipi.yml](#yml) or from the [panel](#panel).

## When to use it

| Use case | What you get |
| --- | --- |
| **Password resets, receipts, notifications** from a Laravel, Symfony or WordPress app on EC2 | Mail sent through SES from the app's own domain, signed with DKIM. EC2's blocked port 25 no longer matters, and there's no SMTP password to keep |
| **Several apps or client sites on one server** | One SES identity, one bucket and one IAM user per app. One app cannot send as another's domain or read another's files |
| **User uploads and media** (avatars, documents, product photos, the WordPress media library) | Files that survive rebuilding or replacing the server, served by S3 rather than by PHP, out of the server's backups |
| **Files nobody should lose by mistake** | Versioning keeps an overwritten or deleted file for 30 days |
| **A security review** of where cloud keys live | No long-lived key on the server. App keys are scoped to one identity, one bucket and the app's queues, under a boundary you own |
| **A database that outlives the server**, with backups you don't run yourself | The app's database on RDS, with the server's engine and version: daily snapshots kept 7 days and point-in-time recovery, storage that grows by itself, and the server free to be rebuilt |
| **Jobs that must not be lost**: payments, webhooks, emails to send | Queues on SQS, each with a dead-letter queue that keeps a job after 5 failed tries, whatever happens to the server |
| **A cache and sessions outside the server**, or an app also [on Lambda](https://cipi.sh/docs/serverless) | Valkey on ElastiCache, which the server and its functions reach alike |

It is **not** for servers outside EC2: there, put a key of your own in the app's environment, or use the [panel's AWS connector](https://cipi.sh/docs/aws#connector).

On the same set-up, a Laravel app can also run on **AWS Lambda**: a few routes, or the whole app behind CloudFront. See [Lambda](https://cipi.sh/docs/serverless).

**Step by step:**
- [SES and S3 for your apps on EC2](https://cipi.sh/guides/aws-ses-s3-ec2-setup): the one-time set-up, explained;
- [Send Laravel mail through Amazon SES](https://cipi.sh/guides/laravel-mail-amazon-ses): DKIM, the sandbox, queues, DMARC;
- [Laravel uploads on an S3 bucket of the app's own](https://cipi.sh/guides/laravel-files-s3-bucket): code changes, moving existing files, Filament, Livewire, Media Library;
- [WordPress mail and media on Amazon SES and S3](https://cipi.sh/guides/wordpress-ses-s3-offload): WP Offload SES and WP Offload Media, classic and Bedrock;
- [Symfony Mailer and Flysystem on Amazon SES and S3](https://cipi.sh/guides/symfony-ses-s3);
- [Move a Laravel app's database, cache and jobs to AWS](https://cipi.sh/guides/laravel-rds-elasticache-sqs): RDS, ElastiCache and SQS, one at a time, and the way back.

## Set up the server

`sudo cipi aws policy` prints the policies, with the server's account and region filled in, and the steps to follow in the AWS console:

1. **IAM → Policies → Create policy → JSON**: paste the first document and name it `cipi-app-boundary`. It is the most any app of this server can ever do: send mail through SES, read its sending settings, read and write objects in buckets named `cipi-*`, and send and receive jobs on queues named `*-cipi-*`.
2. **IAM → Policies → Create policy → JSON**: paste the second and name it `cipi-server`. It is what Cipi itself may do (see [How it is kept safe](https://cipi.sh/docs/aws#security)).
3. **IAM → Roles → Create role → AWS service: EC2**: attach `cipi-server` and name the role `cipi-server`.
4. **EC2 → your instance → Actions → Security → Modify IAM role**: choose `cipi-server`.

The other two documents it prints are for the same role, only when you need them:

- `cipi-server-lambda`, for [Lambda](https://cipi.sh/docs/serverless#setup);
- `cipi-server-data`, for [RDS, ElastiCache and SQS](https://cipi.sh/docs/aws#data).

Create each one and attach it to the role when the first app needs it. A boundary created before them needs updating with the document `policy` prints now: IAM → Policies → `cipi-app-boundary` → Edit → JSON. Without that update, Cipi says which statement is missing.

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
- **RDS and ElastiCache are never public.** Their instances live in two private subnets of the server's VPC. A security group lets in the server's private address and, once [Lambda](https://cipi.sh/docs/serverless) is set up, its functions' subnet, and nothing else. Every connection uses TLS, and the data is encrypted at rest.
- **Each app has a database user and a cache user of its own**, with a password of its own, even on a shared instance. The instance's master password is kept in Cipi's vault on the server, which only root reads, and never goes into an app.
- **Nothing is deleted from the panel or the API.** Deleting an identity, a bucket, a database, a cache, queues or an instance, and removing AWS from the server, are commands for the server's shell only ([below](https://cipi.sh/docs/aws#off)).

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

## Database, cache and jobs on AWS

An app's database on RDS, its cache on ElastiCache and its jobs on SQS work like MariaDB, Valkey and the queues on the server: **one RDS instance and one ElastiCache instance per server, shared by its apps**. Each app gets a database, a user and a password of its own on it. `--dedicated` gives an app an instance of its own instead.

> [!NOTE]
> Once every app reads its database from RDS, the server's own MariaDB, MySQL or PostgreSQL can be removed: [`sudo cipi db uninstall mariadb --remove`](https://cipi.sh/docs/databases#uninstall). It dumps what is left first, keeps the client tools, and `sudo cipi db install mariadb` brings a server back. `sudo cipi aws database shop off` needs it, for an app that was copied from there.

They need the fourth policy, `cipi-server-data`, attached to the server's role ([setup](https://cipi.sh/docs/aws#setup)), and, for SQS, the current `cipi-app-boundary`.

| | Database on RDS | Cache on ElastiCache | Jobs on SQS |
| --- | --- | --- | --- |
| Laravel | Yes | Yes | Yes |
| Symfony | Yes | Yes | Yes (Messenger) |
| WordPress, classic and Bedrock | Yes | No (the object cache is [Cipi's own](https://cipi.sh/docs/wordpress-apps#cache), on the server) | No |

> [!WARNING]
>  **RDS and ElastiCache instances are billed by the hour** for as long as they exist, used or not, plus storage and backups. The first app that moves its database or its cache creates the server's shared instance, which takes **5 to 15 minutes**. `sudo cipi aws instances` lists them with the apps on each. Turning an app off never deletes an instance: see [below](https://cipi.sh/docs/aws#off).

### The instances

```bash
$ sudo cipi aws instances
```

| Instance | Name | Created |
| --- | --- | --- |
| Shared RDS for MariaDB or MySQL | `cipi-<instance id>-db` | When the first app moves its database |
| Shared RDS for PostgreSQL | `cipi-<instance id>-pg` | When the first PostgreSQL app moves its database |
| Shared ElastiCache | `cipi-<instance id>-cache` | When the first app moves its cache |
| An app's own (`--dedicated`) | `cipi-<app>-<random>` | When that app moves |

`<instance id>` is the EC2 instance's id without `i-`. **`--class`** chooses the size of an instance created now: `db.t4g.micro` and `cache.t4g.micro` by default, any RDS class or ElastiCache node type otherwise (`db.m7g.large`, `cache.t4g.small`). An instance already there is used as it is: Cipi doesn't resize instances. To change one, use the AWS console.

The first time, Cipi also creates the network: two private `/27` subnets in the server's VPC (its zone and the next one, as RDS asks for two), a route table with no way out to the internet, and the security group `cipi-data-<instance id>`. The group opens 3306, 5432 and 6379 only on the ports an instance uses.

While an instance is being created, the command waits for it, up to 45 minutes. `--no-wait` returns at once: run the same command again once `sudo cipi aws instances` shows the instance as `available`, and it finishes the move. An app waiting for its instance keeps using the server's database and Valkey.

### Database on RDS

```bash
$ sudo cipi aws database shop on                       # copied, Laravel in maintenance meanwhile
$ sudo cipi aws database shop                          # where it is, the instance, since when
$ sudo cipi aws database shop off --yes                # back to the server's database
```

**The engine and version are the server's.** An app on MariaDB goes to RDS for MariaDB, on MySQL to RDS for MySQL, on PostgreSQL to RDS for PostgreSQL, at the newest version RDS has of the same major release. So moving it is a copy: a dump on the server, a restore on RDS, with nothing converted. The instance has:

- gp3 storage, 20 GB by default (`--storage`, up to 6000), growing by itself up to five times as much;
- encryption at rest, deletion protection, no public address;
- automated backups kept 7 days, with point-in-time recovery, and tags copied to snapshots.

**The copy.** `on` creates the database and its user on RDS, then copies the app's database from the server:

- A **Laravel** app goes into maintenance mode (`php artisan down`) for the copy, and comes back up when it ends. Nothing it would write in the meantime is lost.
- A **Symfony** or **WordPress** app has no maintenance mode Cipi can turn on: the copy is refused without `--force`. Run it when the site is quiet: what the app writes during the copy stays behind.
- `--no-copy` switches without copying: an empty database on RDS, or the one already there.
- A later `on`, after `off`, refuses to copy over the tables RDS already holds: `--replace` copies the server's database over them, `--no-copy` uses them as they are.

**On a server without a database server** ([installed without one](https://cipi.sh/docs/installation#database), or [removed](https://cipi.sh/docs/databases#uninstall)) there is nothing to copy. From Cipi 6.3.0:

```bash
$ sudo cipi aws database shop on                   # an empty RDS for MariaDB
$ sudo cipi aws database shop on --engine=pgsql    # an empty RDS for PostgreSQL
$ sudo cipi deploy shop                            # its migrations fill it
```

- The version is the one of the client on the server, or the newest RDS has before it. Without that client the command stops before it makes anything, and names the package to install.
- An app that keeps its data [in SQLite or in a database elsewhere](https://cipi.sh/docs/create-app#database-elsewhere) is not copied: the command stops and says so. `--no-copy` goes on, with an empty database on RDS; the data stays where it is.

**What Cipi writes** into the app's `shared/.env`. The settings the app had are kept, and `off` puts them back:

| App | Settings |
| --- | --- |
| Laravel | `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`. Over TLS: `MYSQL_ATTR_SSL_CA=/usr/local/share/cipi/rds-ca.pem` (the RDS certificate authorities, which Laravel's `config/database.php` reads) on MariaDB and MySQL, `DB_SSLMODE=require` on PostgreSQL. A `DB_URL` or `DATABASE_URL` would win over them, so it is emptied |
| Symfony | `DATABASE_URL`, with the database's `serverVersion` |
| WordPress | `DB_HOST` (with the port), `DB_NAME`, `DB_USER`, `DB_PASSWORD`, which Cipi's `wp-config.php` and Bedrock read |

A Laravel app's config is cached again and its workers restarted. An app also on [Lambda](https://cipi.sh/docs/serverless) gets the new values in its functions, with the certificate authorities in the package.

**Backups follow the database.** While it is on RDS, `sudo cipi db backup <app>` and the [backup profiles](https://cipi.sh/docs/backups) dump it from RDS, and a restore puts it back there.

**Back to the server.** `off --yes` puts back what the app had: the database on the server, its SQLite file or the database elsewhere, as it was when the app moved. If the database server it was copied from has been removed since, `off` is refused: install it again first. What the app wrote on RDS since then stays on RDS, and is not copied back. To bring it back, take a backup while the app is still on RDS (`sudo cipi db backup shop`), turn it off, then restore that backup (`sudo cipi db restore shop <file>`): with the app off RDS, the restore goes to the server's database.

> [!NOTE]
>  An app moves between a shared and a dedicated instance by deleting its database on RDS (`destroy`, [below](https://cipi.sh/docs/aws#off)) and turning it on again with or without `--dedicated`.

### Cache on ElastiCache

```bash
$ sudo cipi aws cache shop on                  # the cache
$ sudo cipi aws cache shop on --sessions       # the sessions too (Laravel)
$ sudo cipi aws cache shop off                 # back to Valkey on the server
```

ElastiCache for **Valkey**, one node, cluster mode off, TLS and encryption at rest. Cluster mode is off because Laravel's queues and multi-key commands don't work across slots, so ElastiCache Serverless is not used.

- **On the shared instance**, the app's user reaches only its own keys and channels (`cipi_<app>:*`), and never `FLUSHALL`, `FLUSHDB`, `KEYS` or `CONFIG`. So `php artisan cache:clear` is refused there: it would empty the other apps' keys too. Forget keys one by one, or tag them.
- **On a dedicated instance** (`--dedicated`), the app's user reaches every key.
- What the cache held on the server is not copied: a cache fills itself again.
- `--sessions` (Laravel) puts the sessions there too: everyone signed in signs in again once. `--no-sessions` takes them back.

| App | What Cipi writes |
| --- | --- |
| Laravel | `REDIS_URL` (`tls://…`), `REDIS_HOST`, `REDIS_PORT`, `REDIS_USERNAME`, `REDIS_PASSWORD`, `REDIS_PREFIX`, `CACHE_STORE=redis` (`CACHE_DRIVER` before Laravel 11), `SESSION_DRIVER=redis` with `--sessions`, and `HORIZON_PREFIX` with Horizon. Needs the PHP `redis` extension or `predis/predis` |
| Symfony | `REDIS_URL` (`rediss://…`), for the cache pools or the sessions you configure with it |

### Jobs on SQS

```bash
$ sudo cipi aws queues shop on --names=default,pdf     # the first is the default queue
$ sudo cipi aws queues shop                            # the queues, the jobs waiting
$ sudo cipi aws queues shop off                        # back to the app's own connection
```

Each name becomes a queue of the app's own, `<name>-cipi-<app>`, with a **dead-letter queue** `<name>-cipi-<app>-dlq`: a job that fails 5 times goes there and is kept 14 days. Jobs may take up to 15 minutes before SQS hands them out again. From 1 to 10 names, lower case letters, digits, `-` and `_`. Running `on` again with other names replaces the app's: a queue taken away stays on SQS with its jobs.

The app's IAM user gets its queues, and only them. The role of its [Lambda functions](https://cipi.sh/docs/serverless) does too.

| App | What Cipi writes |
| --- | --- |
| Laravel | `QUEUE_CONNECTION=sqs`, `SQS_PREFIX`, `SQS_QUEUE` (the first name), `SQS_SUFFIX=-cipi-<app>`, with the app's keys: `dispatch(...)->onQueue('pdf')` lands on `pdf-cipi-shop`. Needs `aws/aws-sdk-php`. Cipi's [workers](https://cipi.sh/docs/workers) of those queues run `queue:work sqs` |
| Symfony | `MESSENGER_TRANSPORT_DSN` (the first queue) and `SQS_<NAME>_DSN` for each, with `auto_setup=false`: name them in `config/packages/messenger.yaml`. Needs `symfony/amazon-sqs-messenger` |

- **Not with Horizon**: Horizon works with Redis only, so the app's queues stay where they are. Turn Horizon off first.
- **Jobs already waiting** on the server's queue stay there when the app moves: let the workers finish them first. After `off`, jobs still on SQS wait there, and `on` runs them again.

## In cipi.yml

```yaml
aws:
  mail:
    domain: example.com
  storage:
    public: [avatars/, media/]
  database: true                    # or { dedicated: true, class: db.t4g.small }
  cache:
    sessions: true                  # and dedicated, class
  queues: [default, pdf]
```

`storage: true` is a private bucket, and `database: true` or `cache: true` the server's shared instance. With an `aws:` key, the file decides: what it declares is turned on, and what it leaves out is turned off (detached, never deleted). Without an `aws:` key, the file changes nothing. `sudo cipi yml plan` shows what would change. The Cipi Agent's `php artisan cipi:yml validate` doesn't know the `aws` key yet, so check it with the plan on the server.

The plan blocks when AWS is not set up on the server, when the app is not Laravel, Symfony or WordPress (Laravel or Symfony for `cache` and `queues`), or when the domain is not one of the app's. Two more rules keep data safe:

- **A database left out does not go back by itself.** While the app uses RDS, a file without `database` blocks the plan: going back would leave behind what the app wrote on RDS. Turn it off yourself, with `sudo cipi aws database <app> off --yes`.
- **The apply after a deploy never moves a database and never creates an instance.** Moving a database puts the app in maintenance, and an instance takes minutes, so both wait for `sudo cipi yml apply <app>`, run by you.

See [cipi.yml](https://cipi.sh/docs/yml#cli-yml-aws).

## What the app's code needs

```bash
$ sudo cipi aws doctor shop
```

One line per check, each with what to do when it fails:

- **Laravel**: `aws/aws-sdk-php` for mail, `league/flysystem-aws-s3-v3` for storage, read from `composer.lock`;
- **Symfony**: `symfony/amazon-mailer`, and `league/flysystem-aws-s3-v3` for storage;
- **WordPress**: the WP Offload SES and WP Offload Media plugins, committed with the site. For Bedrock, the three lines to add to `config/application.php`;
- the metadata guard, whether the domain is verified in SES, and a cached Laravel config (the new values apply at the next deploy, or after `php artisan config:clear`);
- whether the database on RDS and the cache on ElastiCache answer from the server, a Redis client for PHP (the `redis` extension or `predis/predis`), and the package SQS needs: `aws/aws-sdk-php` for Laravel, `symfony/amazon-sqs-messenger` for Symfony.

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
| `sudo cipi aws database <app> off --yes` | Back to the database the app had before, as it was. The database on RDS stays | Yes |
| `sudo cipi aws cache <app> off` | Back to Valkey on the server. The app's user on ElastiCache stays | Yes |
| `sudo cipi aws queues <app> off` | Back to the app's own queue connection. The queues and their jobs stay | Yes |
| `sudo cipi aws database <app> destroy --confirm=<app>` | Takes a last dump of the database to `/var/backups/cipi-aws` on the server, then drops the database and its user on RDS. A dedicated instance is deleted, with a final snapshot | No |
| `sudo cipi aws cache <app> destroy --confirm=<app>` | Deletes the app's user on ElastiCache, or its dedicated instance | No |
| `sudo cipi aws queues <app> destroy --confirm=<app>` | Deletes the queues and their dead-letter queues, with the jobs they hold | No |
| `sudo cipi aws instances destroy <id> --confirm=<id>` | Deletes a shared instance once no app uses it. RDS: with a final snapshot | No |
| `sudo cipi aws uninstall` | Removes the metadata guard, the network of RDS and ElastiCache, and the server's AWS settings. Refused while an app still has an identity, a bucket, queues or a database or cache on AWS, even a detached one, and while an instance is left | No |

`destroy` refuses while the app still uses what it would delete: turn it `off` first. The app's IAM user is deleted with the last resource it had.

## `cipi aws` or the panel's AWS connector?

The web panel also has an **AWS connector** (Integrations → AWS). It works with an access key you give it, for a server anywhere. It lets you manage the account (EC2, S3, SES, Route 53, CloudWatch…) and create a key for one bucket, which you then put in an app yourself. `sudo cipi aws` is for servers **on EC2**. It needs no key, and it wires the identity and the bucket into the app: the `.env` or `wp-config.php`, the mailer, the disk. The two can be used side by side. [The comparison, in detail](https://cipi.sh/guides/aws-ses-s3-ec2-setup#connector).

## From the panel, the API and the CLI

- **Web panel**: **Server → AWS** shows the account, the role and whether only root may use it. Before the set-up it lists the steps and the policies to copy, and **Set up AWS** runs `install`. It also lists the RDS and ElastiCache instances with the apps on each. **App → AWS** turns mail, files, the database, the cache and the queues on and off. It shows the DKIM records to copy and the SES sandbox, lets you change the public prefixes, copies existing files, shows the jobs waiting on each queue, runs the doctor's checks and rotates the key. It never deletes.
- **[REST API](https://cipi.sh/docs/api#endpoints-aws)**: `GET /api/aws`, `GET /api/aws/instances`, `GET /api/apps/{name}/aws` and the routes that turn things on and off, with the abilities `aws-view` and `aws-manage`. MCP: `AwsStatus`, `AwsMail`, `AwsStorage`, `AwsData`.
- **[cipi-cli](https://cipi.sh/docs/cli-client#aws)**: `cipi-cli aws status|policy|install|doctor|mail|storage|database|cache|queues|instances|keys`.
- **[PHP SDK](https://cipi.sh/docs/php-sdk#aws)**: `$cipi->aws()`.

Everything is logged in the server's [ledger of who changed what](https://cipi.sh/docs/compliance#audit).

## Commands

| Command | Does |
| --- | --- |
| `sudo cipi aws policy [--json]` | The IAM policies and the role to create (the third only for Lambda, the fourth only for RDS, ElastiCache and SQS) |
| `sudo cipi aws install` | Once per EC2 server: checks the role, installs the AWS CLI, lets only root use the role |
| `sudo cipi aws status [<app>] [--json]` | The account, the metadata guard, and what each app has |
| `sudo cipi aws doctor <app> [--json]` | What the code still needs |
| `sudo cipi aws mail <app> on --domain=<domain> [--force]` | Send mail through SES as the domain |
| `sudo cipi aws mail <app> [status\|off\|destroy --confirm=<app>]` | DKIM records and sandbox; back to the earlier settings; delete the identity |
| `sudo cipi aws storage <app> on [--public=a/,b/\|none] [--force]` | Files on a bucket of the app's own |
| `sudo cipi aws storage <app> sync --from=<folder> [--to=<prefix>]` | Copy a folder of `~/shared` to the bucket |
| `sudo cipi aws storage <app> [status\|off\|destroy --confirm=<app>]` | The bucket; back to the disk; delete the empty bucket |
| `sudo cipi aws database <app> on [--dedicated] [--class=db.t4g.micro] [--storage=20] [--engine=mariadb\|pgsql] [--no-copy\|--replace] [--force] [--no-wait]` | The app's database copied to RDS and used there. `--engine` is for a server without a database server |
| `sudo cipi aws database <app> [status\|off --yes\|destroy --confirm=<app>]` | Where it is; back to the database it had before; delete it on RDS after a last dump |
| `sudo cipi aws cache <app> on [--dedicated] [--class=cache.t4g.micro] [--sessions\|--no-sessions] [--no-wait]` | The cache (and sessions) on ElastiCache for Valkey |
| `sudo cipi aws cache <app> [status\|off\|destroy --confirm=<app>]` | Where it is; back to Valkey on the server; delete the app's user or instance |
| `sudo cipi aws queues <app> on --names=default[,pdf]` | Jobs on SQS queues of the app's own, each with a dead-letter queue |
| `sudo cipi aws queues <app> [status\|off\|destroy --confirm=<app>]` | The queues and their jobs; back to the app's connection; delete them |
| `sudo cipi aws instances [--json]` | The RDS and ElastiCache instances, the apps on each, the network |
| `sudo cipi aws instances destroy <id> --confirm=<id>` | Delete an instance no app uses |
| `sudo cipi aws keys <app> rotate` | A new access key, the old one deleted |
| `sudo cipi aws uninstall` | Remove AWS from the server |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
