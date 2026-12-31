---
title: Move a Laravel app's database, cache and jobs to AWS (RDS, ElastiCache, SQS)
description: On a Cipi server on EC2, move a Laravel app's database to Amazon RDS, its cache and sessions to ElastiCache for Valkey and its jobs to SQS, one at a time, with sudo cipi aws. The IAM policy, what the code needs, the copy with the app in maintenance, the checks, the costs and the way back.
seo_description: Move a Laravel app's MariaDB, MySQL or PostgreSQL database to Amazon RDS, its Redis cache to ElastiCache Valkey and its queues to SQS from a Cipi server on EC2. No keys to paste, one command each.
category: laravel
order: 26
published: 2026-12-10
updated: 2026-12-31
howto: yes
keywords: laravel rds, laravel move database to rds, laravel elasticache valkey, laravel redis elasticache tls, laravel sqs queue, laravel queue sqs dead letter, laravel aws ec2 database, mariadb to rds laravel
docs:
  - aws
  - yml
  - backups
related:
  - aws-ses-s3-ec2-setup
  - laravel-lambda-offload-routes
  - laravel-app-ready-for-lambda
faq:
  - Does the app go down while the database moves? | For the copy, yes: Cipi puts a Laravel app in maintenance mode (`php artisan down`), dumps its database on the server, restores it on RDS, writes the new settings and brings the app back up. How long it takes depends on the size of the database: a few seconds for a small one, minutes for gigabytes. Creating the RDS instance, the long part, happens before, with the app up.
  - Does RDS run another version of my database? | No. An app on MariaDB goes to RDS for MariaDB, on MySQL to RDS for MySQL, on PostgreSQL to RDS for PostgreSQL, at the newest version RDS has of the same major release as the server. The move is a dump and a restore, with nothing converted.
  - My server has no database server. Can the app have its database on RDS? | Yes, from Cipi 6.3.0. There is nothing to copy, so the app starts with an empty database on RDS for MariaDB, or for PostgreSQL with `--engine=pgsql`, and `sudo cipi deploy <app>` runs its migrations.
  - Does every app get its own RDS instance? | No, unless you ask for it. By default the apps of a server share one RDS instance and one ElastiCache instance, as they share MariaDB and Valkey on the server, each with a database or a cache user of its own. `--dedicated` gives an app an instance of its own.
  - Can I go back to the server's database? | Yes. `sudo cipi aws database <app> off --yes` puts the app back on the database on the server, as it was when it moved. What it wrote on RDS since then stays on RDS: take a backup first and restore it after, if you need it.
  - Do Cipi's backups still work? | Yes. While the database is on RDS, `sudo cipi db backup` and the backup profiles dump it from RDS, and a restore puts it back there. RDS also keeps its own automated backups for 7 days, with point-in-time recovery.
  - Can I keep Horizon? | Not with SQS: Horizon works with Redis only. Keep the jobs on the server's Valkey, or turn Horizon off and use plain workers on SQS.
  - What does it cost? | RDS and ElastiCache instances are billed by the hour while they exist, plus storage and backups. One shared instance of each serves every app of the server. SQS bills per request, so a queue that is mostly idle costs next to nothing.
---
A Laravel app on a Cipi server keeps its state on that server: MariaDB, Valkey, the queues. That is simple, and it is fine for most apps. When the server itself becomes the thing you'd rather not lose, the state can move to AWS's managed services, one piece at a time, without changing the app's code: **the database to Amazon RDS, the cache and sessions to ElastiCache for Valkey, the jobs to SQS**. `sudo cipi aws` creates them, gives the app a user of its own on each, copies the data and writes the app's `.env`.

## When it's worth it {#use-cases}

| You have | What changes |
| --- | --- |
| **A database you cannot lose**, with backups you have to trust | Daily snapshots kept 7 days, point-in-time recovery, encryption at rest, storage that grows by itself. The server can be rebuilt or resized without touching the data |
| **Payments, webhooks, emails** dispatched as jobs | Jobs wait on SQS whatever happens to the server, and a job whose worker keeps dying ends in a dead-letter queue, not in the void |
| **An app also on [Lambda](/guides/laravel-lambda-offload-routes)** | The functions reach RDS and ElastiCache directly, not through the server |
| **Several apps** on one server | One shared RDS instance and one ElastiCache instance for all of them, each app walled off in a database and a cache user of its own |

When it is **not** worth it: a small app whose database fits comfortably on the server and whose backups already go off-site with [backup profiles](/docs/backups). Each instance costs money every hour, used or not.

## How it looks {#how}

```text
visitor → nginx → PHP-FPM (the server)
                    ├─ database → RDS (cipi-<instance>-db, shared)   TLS, private subnet
                    ├─ cache    → ElastiCache Valkey (cipi-<instance>-cache)
                    └─ jobs     → SQS (default-cipi-shop, pdf-cipi-shop, each with a -dlq)
          workers (Supervisor) → queue:work sqs
```

RDS and ElastiCache live in two private subnets of the server's VPC, with no public address. Their security group lets in the server's private address, and the functions' subnet once Lambda is set up, and nothing else.

## Before you start {#before}

- A Laravel app on a Cipi server that runs on **EC2**, deployed at least once.
- **AWS set up on the server**: [SES and S3 for your apps on EC2](/guides/aws-ses-s3-ec2-setup) walks through it. You don't need to turn mail or files on.
- A quiet moment for the database copy: the app is in maintenance mode while it runs.

## 1. Give the role what it needs {#iam}

```bash
$ sudo cipi aws policy
```

It prints four documents. In the IAM console:

1. **Policies → `cipi-app-boundary` → Edit → JSON**: paste the first document as it is now. Its `AppQueues` statement lets an app use queues named `*-cipi-*`, and nothing else on SQS.
2. **Policies → Create policy → JSON**: paste the fourth document and name it `cipi-server-data`. It lets Cipi create RDS and ElastiCache instances, subnets and security groups named `cipi-…`, the apps' ElastiCache users and their queues.
3. **Roles → `cipi-server` → Add permissions → Attach policies**: `cipi-server-data`.

Without them, Cipi stops before creating anything and says which statement is missing.

## 2. Check the app's code {#code}

```bash
$ sudo cipi aws doctor shop
```

- **The database** needs nothing: Laravel's `config/database.php` reads `MYSQL_ATTR_SSL_CA`, which Cipi points at the RDS certificate authorities, so the connection uses TLS. A `config/database.php` you changed must still read the `DB_*` variables.
- **The cache** needs the PHP `redis` extension, which Cipi installs with every PHP version, or `predis/predis` with `REDIS_CLIENT=predis`.
- **The jobs** need `aws/aws-sdk-php`:

```bash
$ composer require aws/aws-sdk-php
```

Two habits to drop on a shared ElastiCache instance and on SQS:

- **`php artisan cache:clear`** empties the whole Redis database: on the shared instance it is refused, since other apps' keys live there too. Forget keys by name, or use cache tags, or give the app an instance of its own (`--dedicated`).
- **Jobs delayed more than 15 minutes**: SQS takes delays of up to 15 minutes. For longer ones, schedule a command that dispatches the job when it is due.

## 3. Move the database {#database}

```bash
$ sudo cipi aws database shop on
```

The first app to do this creates the server's shared RDS instance: **5 to 15 minutes**, while the app keeps running on the server's database. The command waits for it. With `--no-wait`, it returns at once, and the same command run again later finishes the move.

Then, in a few seconds or a few minutes depending on the size of the database:

1. the database `shop` and its user are created on RDS, with a password of their own;
2. the app goes into maintenance mode;
3. its database is dumped on the server and restored on RDS;
4. `.env` gets the RDS endpoint, the user, the password and the certificate authorities; the config is cached again and the workers restarted;
5. the app comes back up.

```bash
$ sudo cipi aws database shop          # the instance, the endpoint, since when
```

The database on the server stays exactly as it was, unused. Keep it until you are sure, then drop it with `sudo cipi db delete`, if you wish.

**On a server without a database server** there is no copy: the app gets an empty database on RDS, and a deploy fills it. RDS runs MariaDB, or PostgreSQL with `--engine=pgsql` (Cipi 6.3.0+). An app that has its data in SQLite or in a database elsewhere is not copied: the command stops and says so, and `--no-copy` goes on with an empty one.

> [!tip]
> **A bigger instance for a busy app**: `--class=db.t4g.small` (or any RDS class) and `--storage=50` apply to an instance created now. With `--dedicated` the app gets an instance of its own, sized for it alone.

## 4. Move the cache and the sessions {#cache}

```bash
$ sudo cipi aws cache shop on --sessions
```

The first app creates the shared ElastiCache instance, in 5 to 15 minutes too. The app gets a user that reaches only its own keys (`cipi_shop:*`), and `.env` gets `REDIS_URL` over TLS, the prefix, `CACHE_STORE=redis` and, with `--sessions`, `SESSION_DRIVER=redis`.

What the cache held is not copied: it fills itself again. Moving the sessions signs everyone out once. Leave `--sessions` out to keep them where they are.

## 5. Move the jobs {#jobs}

Jobs already waiting on the server's queue stay there. Let the workers finish them first:

```bash
$ sudo cipi app artisan shop queue:monitor database:default,database:pdf   # 0 waiting on each
$ sudo cipi aws queues shop on --names=default,pdf
```

Each name becomes a queue of the app's own, `default-cipi-shop` and `pdf-cipi-shop`, each with a dead-letter queue. `.env` gets `QUEUE_CONNECTION=sqs` and the queue settings, and Cipi's workers of those queues switch to `queue:work sqs`. `dispatch(...)->onQueue('pdf')` lands on `pdf-cipi-shop` as before, and the first name is the default queue.

Laravel still records failed jobs in `failed_jobs`, as before. The dead-letter queue keeps the jobs that never got that far: a job whose worker died five times while running it, for 14 days.

## 6. Check it {#check}

```bash
$ sudo cipi aws status shop          # where each piece is, the jobs waiting on each queue
$ sudo cipi aws doctor shop          # the database and the cache answer, the packages are there
$ sudo cipi aws instances            # the instances, the apps on each
```

Open the app, sign in, dispatch a job. The [panel](/docs/aws#panel) shows the same under **App → AWS**, and lists the instances under **Server → AWS**.

## In cipi.yml {#yml}

```yaml
aws:
  database: true
  cache:
    sessions: true
  queues: [default, pdf]
```

`sudo cipi yml apply shop` does the three moves. With [auto-apply](/docs/yml#auto) on, the apply after each deploy keeps the cache and the queues as the file says. It never moves a database and never creates an instance: those wait for an apply you run yourself. A database left out of the file while the app uses RDS blocks the plan instead of going back silently.

## Costs {#costs}

- **RDS and ElastiCache instances** are billed by the hour for as long as they exist, used or not, plus RDS storage and backups beyond the free allowance. The smallest classes, `db.t4g.micro` and `cache.t4g.micro`, are the defaults. One shared instance of each serves every app of the server, so the cost doesn't grow with each app. See [RDS pricing](https://aws.amazon.com/rds/pricing/) and [ElastiCache pricing](https://aws.amazon.com/elasticache/pricing/) for your region.
- **SQS** bills per request, with a free allowance each month. Workers that poll an empty queue make requests too, but few.
- **Traffic** between the server and the instances stays inside the VPC. Across the two zones of the subnets, AWS bills a small amount per GB.

## Going back {#off}

```bash
$ sudo cipi aws queues shop off              # jobs back on the app's own connection
$ sudo cipi aws cache shop off               # back to Valkey on the server
$ sudo cipi aws database shop off --yes      # back to the server's database, as it was
```

Each one turns off without deleting: the queues and their jobs, the cache user and the database on RDS stay. For the database, what the app wrote on RDS since the move is not copied back. To keep it, take a backup while the app is still on RDS and restore it once it is off:

```bash
$ sudo cipi db backup shop                   # dumped from RDS
$ sudo cipi aws database shop off --yes
$ sudo cipi db restore shop <the backup>     # into the server's database
```

Deleting is the server's shell only, and asks for the app's name: `sudo cipi aws database|cache|queues shop destroy --confirm=shop`. A database is dumped to `/var/backups/cipi-aws` before it is dropped. A shared instance no app uses any more is deleted with `sudo cipi aws instances destroy <id> --confirm=<id>`, with a final snapshot for RDS.

## Troubleshooting {#troubleshooting}

| What you see | What to do |
| --- | --- |
| `AccessDenied` while creating the instance | The `cipi-server-data` policy is not attached to the role yet ([step 1](#iam)) |
| `the boundary does not allow … AppQueues` | Update `cipi-app-boundary` with the document `sudo cipi aws policy` prints now |
| `The data of … is not on this server`, or it is in SQLite | Cipi does not copy it to RDS. `--no-copy` starts with an empty database there; the copy is yours to make |
| The copy is refused: RDS already holds tables | The app was on RDS before. `--replace` copies the server's database over them, `--no-copy` uses them as they are |
| `SQLSTATE[HY000] [2002]` or a timeout after the move | `sudo cipi aws doctor shop`. A security group changed by hand, or a `DB_HOST` written into the code instead of `.env` |
| `NOPERM` or `cache:clear` fails | The shared instance refuses commands that touch other apps' keys: forget keys by name, or move to `--dedicated` |
| Jobs are processed twice | A job ran longer than 15 minutes and SQS handed it out again: split it, or dispatch the rest as another job |
| Horizon refuses to start, or `queues on` is refused | Horizon needs Redis: keep its queues on Valkey, or turn Horizon off and use workers |
