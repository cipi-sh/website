# Cipi Academy | A server without a database

> Create a Laravel app on a Cipi server without a database: SQLite or a database elsewhere. Test the connection first, and find who backs up that data.

URL: https://cipi.sh/guides/cipi-academy-elsewhere-tour · Last updated: 2026-12-31 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

**Where does the next app keep its data?** Open **Databases**, then **Apps → New app**. The panel in the video has demo data; the shell is a real server. It needs Cipi 6.3.0 and the panel of version 5.6.0 or later.

**Video: [Cipi Academy | A server without a database](https://cipi.sh/video/cipi-academy-elsewhere.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-elsewhere.vtt, Italian captions: https://cipi.sh/video/cipi-academy-elsewhere.it.vtt)

This server was installed without a database server. The next Laravel app still needs a place for its data. There are two.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-elsewhere-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-elsewhere-tour#t=14) The server
- [0:24](https://cipi.sh/guides/cipi-academy-elsewhere-tour#t=24) The address
- [0:34](https://cipi.sh/guides/cipi-academy-elsewhere-tour#t=34) The test
- [0:44](https://cipi.sh/guides/cipi-academy-elsewhere-tour#t=44) Check from the CLI
- [0:54](https://cipi.sh/guides/cipi-academy-elsewhere-tour#t=54) Make the call
- [1:04](https://cipi.sh/guides/cipi-academy-elsewhere-tour#t=64) What to remember

[0:00](https://cipi.sh/guides/cipi-academy-elsewhere-tour#t=0) **The case.** A server can be installed [without a database server](https://cipi.sh/docs/installation#database): less to patch, more memory for PHP. The next app then has two places for its data: a SQLite file of its own, or a database on another machine.

## Read the panel

- [0:14](https://cipi.sh/guides/cipi-academy-elsewhere-tour#t=14) **Read what is missing.** The Databases page has a note for *staging*: it has no database server. It is not an error. Its apps are on SQLite, or read a database elsewhere.
- [0:24](https://cipi.sh/guides/cipi-academy-elsewhere-tour#t=24) **Say where it is.** Under *Database* choose **Elsewhere**, then give the host, the name, the user and the password. That database and its user have to exist already: nothing is made on that machine.
- [0:34](https://cipi.sh/guides/cipi-academy-elsewhere-tour#t=34) **Try it before.** Leave *Try the connection from the server before creating the app* ticked. If the answer is no, nothing is created. The error names the address that has to be allowed in.

## Check from the command line

[0:44](https://cipi.sh/guides/cipi-academy-elsewhere-tour#t=44) `app show` says where the data of an app is. The Database line has the engine, the name, the host and the port.

```bash
$ sudo cipi app show api
```

[Read the full command reference](https://cipi.sh/docs/create-app#database-elsewhere)

## Make the call

[0:54](https://cipi.sh/guides/cipi-academy-elsewhere-tour#t=54) **Who backs up that database?** Pause the video and decide which observation supports your answer.

[1:04](https://cipi.sh/guides/cipi-academy-elsewhere-tour#t=64) **The machine it is on.** This server's backups have the files of the app, and not that database. Check its copies where it is, and restore one. An app on SQLite is different: its file is here, and [the backup](https://cipi.sh/docs/databases#sqlite) takes it.

Try exercise 80 — [Can this server reach the database?](https://cipi.sh/guides/cipi-academy-marketplace-practice#note-80) — or go back to [the learning paths](https://cipi.sh/academy#path).

## Reference docs

- [Create an app](https://cipi.sh/docs/create-app)
- [Databases](https://cipi.sh/docs/databases)
- [Install Cipi](https://cipi.sh/docs/installation)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
