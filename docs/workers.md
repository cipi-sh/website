# Queues & Horizon

> Run Laravel queue workers and Horizon per app with Supervisor: add queues, scale processes, restart workers on deploy and keep each app's jobs isolated.

URL: https://cipi.sh/docs/workers · Last updated: 2026-12-31 · Section: Apps

Every Laravel app starts with one Supervisor worker on the `default` queue. Add queues, scale processes, or hand everything to Horizon.

> [!NOTE]
> Most of this page is about Laravel's queue workers. On a **Symfony app** the same commands run [Messenger workers](https://cipi.sh/docs/symfony-apps#workers): `sudo cipi worker add api --queue=async`, where `--queue` names a transport. A [Laravel Rust](https://cipi.sh/docs/laravel-rust#queue) or [Laravel Go](https://cipi.sh/docs/laravel-go#queue) app has a worker of its own, restarted on every release. On a WordPress, a Node or a custom app `sudo cipi worker` is refused.

Queue workers:

```console
$ sudo cipi worker add shop --queue=emails --processes=2
✓ Worker shop-emails: 2 processes under Supervisor
$ sudo cipi worker list shop
WORKER          PROCS  STATE
shop-default    1      RUNNING
shop-emails     2      RUNNING
```

```bash
$ sudo cipi worker add myapp --queue=emails --processes=3
$ sudo cipi worker add myapp --queue=exports --processes=1 --timeout=7200
$ sudo cipi worker edit myapp --queue=default --processes=3
$ sudo cipi worker list myapp
$ sudo cipi worker remove myapp emails
$ sudo cipi worker restart myapp
```

| Flag | Meaning | Default |
| --- | --- | --- |
| `--queue` | Queue to consume | `default` |
| `--processes` | Parallel processes | 1 |
| `--tries` | Attempts before `failed_jobs` | 3 |
| `--timeout` | Seconds a process lives before it's recycled (`--max-time`), and how long a stop waits for the running job | 3600 |

Workers read the queues in the app's database. [One command](https://cipi.sh/docs/workers#redis) moves them to Redis. A single job's time limit is its own `$timeout` property (Laravel's default is 60 seconds).

## Queues on Redis

From Cipi 6.3.0 the workers you have can read their queues from the app's [Valkey](https://cipi.sh/docs/valkey), with no package to install:

```bash
$ sudo cipi worker redis enable myapp
$ sudo cipi worker redis status myapp      # what the .env and each worker read, and the jobs waiting
$ sudo cipi worker redis disable myapp     # back to the database
```

The queues of an app on Redis:

```console
$ sudo cipi worker redis enable shop
→ Trying Redis from 'shop'...
→ Moving the queues of 'shop' to Redis (each worker finishes the job it is on)...
✓ The queues of 'shop' are on Redis — workers: default
$ sudo cipi worker redis status shop
  Queues on Redis: enabled
  .env: QUEUE_CONNECTION=redis
  Worker default: redis, RUNNING
  Valkey: own, 127.0.0.1:6408
  Waiting on Redis: 0 job(s)
```

**Cipi Academy:** [Cipi Academy | The jobs and the cache on Redis](https://cipi.sh/guides/cipi-academy-redis-tour), 1:09. The shop app keeps its jobs and its cache in the database. It has a Valkey of its own, ready. Let's move both.

| | |
| --- | --- |
| Asked first | Whether the app's Redis works. If it does not, the reason is printed and nothing is changed |
| Changed | `QUEUE_CONNECTION` in the `.env`, the cached config, and every worker, with its processes, tries and times as they were |
| Remembered | A worker added later, by hand or by [cipi.yml](https://cipi.sh/docs/yml), is on Redis too |
| Jobs queued before | They stay where they were. The command counts them and prints the one that runs them |
| Refused | An app with Horizon, which is on Redis already, or with its queues [on SQS](https://cipi.sh/docs/aws#sqs). Two apps on the server's shared Valkey with the same key prefix: each would run the other's jobs. [Give one an instance of its own](https://cipi.sh/docs/valkey#manage) first |
| Where | The server's shell only: not the panel, nor the API |

> [!WARNING]
> `QUEUE_CONNECTION=redis` in the `.env` is not enough. A worker has its connection on its command line, and goes on reading the database: the jobs wait in Redis and nothing runs them. `sudo cipi app status myapp` says so, and `sudo cipi worker redis enable myapp` ends it.

A [clone](https://cipi.sh/docs/manage-apps#clone) or a [preview](https://cipi.sh/docs/preview-environments) starts with its queues in the database, whatever its app has.

## Horizon

```bash
$ sudo cipi worker horizon enable myapp
$ sudo cipi worker horizon status myapp
$ sudo cipi worker horizon disable myapp
```

Horizon replaces the `queue:work` workers of that app (one or the other, not both). It needs the queues on Redis: set `QUEUE_CONNECTION=redis` with [cipi app env](https://cipi.sh/docs/environment); each app has its own [Valkey](https://cipi.sh/docs/valkey) instance ready.

When a deploy finds `laravel/horizon` installed, it helps without overriding your choices:

| The deploy finds | It does |
| --- | --- |
| Horizon, queues on Redis, no worker | Enables Horizon |
| Horizon plus existing workers | Explains how to switch; changes nothing |
| Horizon, queues not on Redis | Tells you which variable to set |

A Horizon you disabled stays disabled. `sudo cipi pending` lists apps with Horizon installed but nothing processing jobs.

## During deploys

1. **Build & migrate** — workers keep running
   While the new release is built and migrated, Horizon and the workers keep processing jobs on the live release. A deploy never waits for a long job.
2. **Swap release** — atomic
   The release switches in one atomic step.
3. **Restart workers** — after the job in hand
   Horizon and the queue workers get SIGTERM: each finishes the job it is running and exits, and Supervisor starts it again on the new release. Octane and Reverb are restarted; a program that was not running is started.

Nothing stops before the swap, so a deploy never waits for a running job. The flip side is that jobs taken before the swap run on the previous release, also after the migrations: keep migrations backward compatible for one release (add a column, deploy, then use it). Supervisor restarts a worker after any exit. Workers can also be declared in [cipi.yml](https://cipi.sh/docs/yml).

## As the app user

App users manage their own workers without root, through a narrow helper:

```bash
$ sudo cipi-worker status myapp
$ sudo cipi-worker restart myapp
```

## Common problems

| Problem | Fix |
| --- | --- |
| Jobs never run | No worker on that queue, or `QUEUE_CONNECTION=redis` with workers that read the database: `sudo cipi worker redis enable myapp` |
| Job killed after 60 s | Set `public $timeout` on the job and raise `retry_after` |
| Workers run old code | A long job started before the deploy finishes on the old release; the worker then restarts on the new one. Otherwise `sudo cipi worker restart myapp` |
| Horizon stuck in `STOPPING` after a deploy | An old Cipi release, whose deploys waited for running jobs: `sudo cipi self-update` |

## Questions

| Question | Answer |
| --- | --- |
| Workers or Horizon? | Workers for a few queues, in the database or [on Redis](https://cipi.sh/docs/workers#redis); Horizon for its dashboard and for balancing processes between queues. [Guide](https://cipi.sh/guides/laravel-horizon-queues). |
| How many processes? | Start with 1–2 per queue and watch wait times. |
| Do workers survive a reboot? | Yes, Supervisor starts them at boot. |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
