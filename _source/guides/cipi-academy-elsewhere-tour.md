---
title: "Cipi Academy | A server without a database"
seo_title: "Cipi Academy | A server without a database"
description: "Create a Laravel app on a Cipi server without a database: SQLite or a database elsewhere. Test the connection first, and find who backs up that data."
seo_description: "Create a Laravel app on a Cipi server without a database: SQLite or a database elsewhere. Test the connection first, and find who backs up that data."
lead: "This server was installed without a database server. The next Laravel app still needs a place for its data. There are two."
category: academy
order: 75
published: 2026-12-31
updated: 2026-12-31
video: elsewhere
keywords: Cipi Academy, Laravel external database, SQLite in production, server without a database
related:
  - cipi-academy-redis-tour
  - cipi-academy-marketplace-practice
  - cipi-academy-backup-tour
docs:
  - create-app
  - databases
  - installation
---
**Where does the next app keep its data?** Open **Databases**, then **Apps → New app**. The panel in the video has demo data; the shell is a real server. It needs Cipi 6.3.0 and the panel of version 5.6.0 or later.

<cipi-academy video="elsewhere"></cipi-academy>

[0:00](#t=0) **The case.** A server can be installed [without a database server](/docs/installation#database): less to patch, more memory for PHP. The next app then has two places for its data: a SQLite file of its own, or a database on another machine.

## Read the panel

- [0:14](#t=14) **Read what is missing.** The Databases page has a note for *staging*: it has no database server. It is not an error. Its apps are on SQLite, or read a database elsewhere.
- [0:24](#t=24) **Say where it is.** Under *Database* choose **Elsewhere**, then give the host, the name, the user and the password. That database and its user have to exist already: nothing is made on that machine.
- [0:34](#t=34) **Try it before.** Leave *Try the connection from the server before creating the app* ticked. If the answer is no, nothing is created. The error names the address that has to be allowed in.

## Check from the command line

[0:44](#t=44) `app show` says where the data of an app is. The Database line has the engine, the name, the host and the port.

```bash
$ sudo cipi app show api
```

[Read the full command reference](/docs/create-app#database-elsewhere)

## Make the call

[0:54](#t=54) **Who backs up that database?** Pause the video and decide which observation supports your answer.

[1:04](#t=64) **The machine it is on.** This server's backups have the files of the app, and not that database. Check its copies where it is, and restore one. An app on SQLite is different: its file is here, and [the backup](/docs/databases#sqlite) takes it.

Try exercise 80 — [Can this server reach the database?](/guides/cipi-academy-marketplace-practice#note-80) — or go back to [the learning paths](/academy#path).
