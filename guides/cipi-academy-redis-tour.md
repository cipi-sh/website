# Cipi Academy | The jobs and the cache on Redis

> Move the queues and the cache of a Laravel app to Redis with two Cipi commands. Read what each worker reads, and see why the .env alone is not enough.

URL: https://cipi.sh/guides/cipi-academy-redis-tour · Last updated: 2026-12-31 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

**What has to change for the jobs to run?** This course is in the shell only, on a real server: the panel and the API do not move an app between stores. It needs Cipi 6.3.0 or later.

**Video: [Cipi Academy | The jobs and the cache on Redis](https://cipi.sh/video/cipi-academy-redis.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-redis.vtt, Italian captions: https://cipi.sh/video/cipi-academy-redis.it.vtt)

The shop app keeps its jobs and its cache in the database. It has a Valkey of its own, ready. Let's move both.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-redis-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-redis-tour#t=14) The queues
- [0:24](https://cipi.sh/guides/cipi-academy-redis-tour#t=24) The proof
- [0:34](https://cipi.sh/guides/cipi-academy-redis-tour#t=34) The cache
- [0:44](https://cipi.sh/guides/cipi-academy-redis-tour#t=44) Check from the CLI
- [0:54](https://cipi.sh/guides/cipi-academy-redis-tour#t=54) Make the call
- [1:04](https://cipi.sh/guides/cipi-academy-redis-tour#t=64) What to remember

[0:00](https://cipi.sh/guides/cipi-academy-redis-tour#t=0) **The case.** The `shop` app keeps its jobs in the `jobs` table and its cache in the `cache` table, as a new Laravel app does. It has a [Valkey](https://cipi.sh/docs/valkey) of its own on the same server, which speaks the Redis protocol.

## Move them over SSH

- [0:14](https://cipi.sh/guides/cipi-academy-redis-tour#t=14) **Move the workers too.** `cipi worker redis enable` tries Redis first, then changes `QUEUE_CONNECTION` in the `.env` and every worker. A worker has its connection on its command line: with the `.env` alone it goes on reading the database.
- [0:24](https://cipi.sh/guides/cipi-academy-redis-tour#t=24) **Read what each worker reads.** The status has one line for the `.env` and one for each worker. Both say `redis`, and the worker is `RUNNING`. The last line counts the jobs that wait.
- [0:34](https://cipi.sh/guides/cipi-academy-redis-tour#t=34) **Start from empty.** `cipi cache shop store redis` writes a value and reads it back before it moves the cache. Nothing is copied: the first requests fill it again, so choose a quiet hour.

## Check from the command line

[0:44](https://cipi.sh/guides/cipi-academy-redis-tour#t=44) Check the two settings again after the next deploy.

```bash
$ sudo cipi worker redis status shop
$ sudo cipi cache shop store
```

[Read the full command reference](https://cipi.sh/docs/workers#redis)

## Make the call

[0:54](https://cipi.sh/guides/cipi-academy-redis-tour#t=54) **The .env says redis. Are the jobs running?** Pause the video and decide which observation supports your answer.

[1:04](https://cipi.sh/guides/cipi-academy-redis-tour#t=64) **Not by that alone.** A worker that was started on the database goes on reading the database. The status shows what each one reads. The jobs queued before the change stay where they were: `enable` counts them and prints the command that runs them.

Try exercise 82 — [Which queue has the missing job?](https://cipi.sh/guides/cipi-academy-marketplace-practice#note-82) — or go back to [the learning paths](https://cipi.sh/academy#path).

## Reference docs

- [Queues & Horizon](https://cipi.sh/docs/workers)
- [Valkey](https://cipi.sh/docs/valkey)
- [Environment variables](https://cipi.sh/docs/environment)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
