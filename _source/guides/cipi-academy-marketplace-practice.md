---
title: "Cipi Academy | Ready-made apps, data and email"
seo_title: "Cipi Academy | Ready-made apps, data and email"
description: "Seven exercises on the Cipi marketplace: choose an application, update it, reach a database elsewhere, move queues to Redis and follow a bounced email."
seo_description: "Seven exercises on the Cipi marketplace: choose an application, update it, reach a database elsewhere, move queues to Redis and follow a bounced email."
lead: An application is installed in minutes and used for years. Practise the questions that come before the installation, and the ones that come after.
category: academy
order: 78
published: 2026-12-31
updated: 2026-12-31
keywords: Cipi Academy, marketplace, SQLite, external database, Redis queues, Brevo
related:
  - cipi-academy-marketplace-tour
  - cipi-academy-elsewhere-tour
  - cipi-academy-redis-tour
docs:
  - marketplace
  - create-app
  - workers
  - valkey
---
Exercises 78–84 of the [Cipi Academy](/academy#practice). They need Cipi 6.3.0 or later, a test server you administer and a domain you can point to it. Replace the sample names. Where an exercise uses the [web panel](/docs/gui-overview), it needs version 5.6.0 or later.

## 78. Which application fits the request? {#note-78}

A shop wants to know which campaign brings orders. A blog wants the number of readers, without a cookie banner. Both asked for "analytics".

**In the panel.** Open **Apps → New app → Marketplace** and filter by *analytics*. Read the two descriptions, the licences and the database each one needs.

**Over SSH**

```bash
$ sudo cipi marketplace show matomo
$ sudo cipi marketplace show indiestats
```

**Check your result.** Matomo has campaigns, goals and e-commerce, and keeps its data on MySQL or MariaDB. IndieStats counts visits without cookies and runs on SQLite too. Write one sentence for each request with the reason for your choice, before you install anything.

[Read the docs on the marketplace](/docs/marketplace)

## 79. Is this application behind its current release? {#note-79}

Kimai was installed in spring. Nobody has touched it since, and a new release is out.

**In the panel.** Open the app's **Overview** and find the box *From the marketplace*. Read what **Update** keeps. Make a backup of the app and its database first.

**Over SSH**

```bash
$ sudo cipi backup run hours
$ sudo cipi marketplace update hours
```

**Check your result.** Sign in with the same administrator and open an old record. The settings and the data are as they were. For an application that is a repository, such as BookStack, the command is `sudo cipi deploy <app>`: `show` says which one it is.

[Read how each application is updated](/docs/marketplace#versions)

## 80. Can this server reach the database? {#note-80}

The database is on another machine. The host, the user and the password are right, and the connection is refused.

**In the panel.** In **New app** choose Laravel, then **Elsewhere** under *Database*. Leave *Try the connection from the server before creating the app* ticked.

**Over SSH**

```bash
$ sudo cipi app create --user=api --domain=api.example.com \
    --repository=git@github.com:you/api.git \
    --db-host=db.example.com --db-name=api --db-user=api
```

**Check your result.** Read the reason in the error. `Access denied` names the address the connection comes from: that user has to be allowed from there. A timeout is a firewall. Nothing was created, so run the same command again after the change.

[Read the docs on a database elsewhere](/docs/create-app#database-elsewhere)

## 81. Is the SQLite file in the backup? {#note-81}

A small app has its data in a file, and no database in the list of databases. Somebody says it has no backup.

**In the panel.** Open the app's **Overview** and find where its database is. Then open **Backups** on the server and look for the app.

**Over SSH**

```bash
$ sudo cipi app show notes
$ sudo cipi db backup notes
```

**Check your result.** The file is in the app's `shared` directory, so the deploys leave it alone and the backup of the app takes it. Restore the copy on a test app and open one record.

[Read the docs on databases and SQLite](/docs/databases#sqlite)

## 82. Which queue has the missing job? {#note-82}

The queues of an app moved to Redis this morning. An export asked for just before never arrived.

**Over SSH**

```bash
$ sudo cipi worker redis status shop
$ sudo cipi app status shop
```

**Check your result.** The jobs queued before the change stay where they were: `enable` counted them and printed the command that runs them. If the `.env` says `redis` and a worker says `database`, the new jobs wait too, and `sudo cipi worker redis enable shop` ends it. The panel does not do this: it is a command of the server's shell.

[Read the docs on queues on Redis](/docs/workers#redis)

## 83. Which store suits this cache? {#note-83}

The same Laravel app runs on two servers behind a load balancer. Its cache is on file. A price changed on one server and not on the other.

**Over SSH**

```bash
$ sudo cipi cache shop store
```

**Check your result.** `file` is a cache for each server, so two servers have two answers. Choose a store both servers reach, try it on staging, and expect an empty cache after the move: nothing is copied.

[Read the docs on the cache of an app](/docs/valkey#cache-store)

## 84. Will this domain's email be accepted? {#note-84}

A new shop is about to send its first orders from its own domain through Brevo.

**In the panel.** Open **Integrations → Brevo → Domains**. Find the domain, open its **DNS records**, and publish them on Cloudflare if its zone is there. Then choose **Authenticate**.

**Over SSH**

```bash
$ sudo cipi app status shop
```

**Check your result.** The domain says *yes* under *Authenticated* and *Verified*. The app has no warning on `MAIL_MAILER`. Send one order to an address of yours, and find it in **Log** as *delivered* before the first customer does.

[Read the docs on Brevo in the panel](/docs/gui-connectors#brevo)
