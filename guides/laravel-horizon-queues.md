# Laravel queues and Horizon in production

> Queues explained from zero, then everything for production on your own server: what a worker is, adding and scaling queues under Supervisor, timeouts and retries, switching to Horizon on Valkey, protecting the dashboard, deploys that never wait for a long job, failed jobs, alerts and cipi.yml.

URL: https://cipi.sh/guides/laravel-horizon-queues · Last updated: 2026-12-31 · By Andrea Pollastri · 4 min read · Category: Laravel

A **queue** lets your app answer the visitor immediately and do slow work (e-mails, PDFs, imports, webhooks) a moment later, in the background. A **worker** is a long-running process that takes jobs from the queue and runs them. This guide sets both up for production, then switches to **Horizon** when you want a dashboard.

## Key ideas, in plain words

| Term | Meaning |
| --- | --- |
| **Job** | A class with a `handle()` method, dispatched with `SendInvoice::dispatch($order)` |
| **Queue** | A named line of jobs: `default`, `emails`, `exports` |
| **Connection** | Where jobs are stored: `database` (Cipi's default) or `redis` (Valkey) |
| **Worker** | `php artisan queue:work`, running forever, processing jobs |
| **Supervisor** | The Linux service that keeps workers running and restarts them if they crash |
| **Horizon** | Laravel's worker manager for Redis queues, with a dashboard |

1. **Request** — dispatch job, reply fast
   The controller calls `SendInvoice::dispatch($order)` and answers the visitor straight away.
2. **Queue** — database or Valkey
   The job is stored in the queue: the database by default, or Valkey with Horizon.
3. **Worker** — Supervisor keeps it alive
   A worker kept alive by Supervisor takes the next job.
4. **Job runs** — retries on failure
   The job runs. If it throws, it's retried according to `$tries` and `$backoff`.
5. **failed_jobs** — after the last try
   After the last failed attempt it lands in `failed_jobs`, where you can inspect and retry it.

## Before you start

- A Laravel app deployed with Cipi: it already has **one worker on `default`**.
- Jobs implement `ShouldQueue`. Without it they run inline, in the request.

```bash
$ sudo cipi worker list shop
```

Queue workers:

```console
$ sudo cipi worker add shop --queue=emails --processes=2
✓ Worker shop-emails: 2 processes under Supervisor
$ sudo cipi worker list shop
WORKER          PROCS  STATE
shop-default    1      RUNNING
shop-emails     2      RUNNING
```

## 1. Add and scale queues

Put slow or bursty work on its own queue, so a big export never delays password-reset e-mails:

```bash
$ sudo cipi worker add shop --queue=emails --processes=3
$ sudo cipi worker add shop --queue=exports --processes=1 --timeout=7200
$ sudo cipi worker edit shop --queue=default --processes=2
$ sudo cipi worker list shop
```

| Flag | Meaning | Default |
| --- | --- | --- |
| `--queue` | Queue to consume | `default` |
| `--processes` | Parallel processes | 1 |
| `--tries` | Attempts before a job goes to `failed_jobs` | 3 |
| `--timeout` | Seconds a worker process lives before it's recycled (`--max-time`), and how long a stop waits for the running job | 3600 |

Plain workers consume the **`database`** connection. To move queues to Valkey, use Horizon (step 4).

```php
SendInvoice::dispatch($order)->onQueue('emails');
ExportOrders::dispatch($user)->onQueue('exports');
```

## 2. Timeouts and retries, the part people get wrong

- **$timeout on the job** — the job is killed after N seconds (Laravel's default: 60)
- **retry_after** — the queue hands the job to another worker after N seconds
- **--timeout of the worker** — how long the process lives, and how long a stop waits for it
- **$tries / $backoff** — per job: how many attempts, how long between

| Rule | Example |
| --- | --- |
| Long jobs declare their own limit | `public $timeout = 7000;` on `ExportOrders` |
| The worker waits at least that long | `sudo cipi worker add shop --queue=exports --timeout=7200` |
| `retry_after` > the longest job | `'retry_after' => 7260` for that connection |
| Jobs that call APIs get a backoff | `public $backoff = [10, 60, 300];` |
| Limit attempts | `public $tries = 5;` or `retryUntil()` |
| Make jobs safe to run twice | Check state first: "already sent?" |

`retry_after` is set per connection in `config/queue.php`. If it's shorter than a job's runtime, the job runs twice.

## 3. Failed jobs

```bash
$ sudo cipi app artisan shop queue:failed
$ sudo cipi app artisan shop queue:retry all
$ sudo cipi app artisan shop queue:retry 5f1c…           # one job
$ sudo cipi app artisan shop queue:prune-failed --hours=168
```

Add a `failed()` method to the job to notify yourself, or alert on the count from the scheduler.

## Queues on Redis, without Horizon

New apps keep their queues in the database. With many jobs, each worker asks the database for the next one all day long. Redis takes that load, and the workers you have can read from it with nothing to install (Cipi 6.3.0+):

```bash
$ sudo cipi worker redis enable shop
$ sudo cipi worker redis status shop
```

Cipi tries the app's Redis first, then changes `QUEUE_CONNECTION`, rebuilds the cached config and moves every worker, with the processes, tries and times it had. Jobs already in the `jobs` table stay there: the command counts them and prints the line that runs them. `sudo cipi worker redis disable shop` goes back.

> [!WARNING]
> Don't set `QUEUE_CONNECTION=redis` by hand and stop there: the app would send its jobs to Redis while the workers go on reading the database.

## 4. Switch to Horizon

Horizon needs the queues on Redis. Each app has its own [Valkey](https://cipi.sh/guides/laravel-valkey-cache-sessions) ready.

```bash
# on your laptop
$ composer require laravel/horizon
$ php artisan horizon:install
$ git commit -am "Add Horizon" && git push
# on the server
$ sudo cipi app env shop --set=QUEUE_CONNECTION=redis
$ sudo cipi app artisan shop config:cache
$ sudo cipi worker horizon enable shop
$ sudo cipi worker horizon status shop
```

Horizon replaces the app's `queue:work` workers: one or the other. Define supervisors in `config/horizon.php`:

```php
'environments' => [
    'production' => [
        'fast' => ['connection' => 'redis', 'queue' => ['default', 'emails'],
                   'balance' => 'auto', 'minProcesses' => 1, 'maxProcesses' => 6, 'tries' => 3],
        'slow' => ['connection' => 'redis', 'queue' => ['exports'],
                   'maxProcesses' => 1, 'timeout' => 7200, 'tries' => 1],
    ],
],
```

| The deploy finds | It does |
| --- | --- |
| Horizon, queues on Redis, no worker | Enables Horizon |
| Horizon plus existing workers | Explains how to switch; changes nothing |
| Horizon, queues not on Redis | Tells you which variable to set |

## 5. Protect the dashboard

`/horizon` is closed in production until you open it:

```php
// app/Providers/HorizonServiceProvider.php
protected function gate(): void
{
    Gate::define('viewHorizon', fn ($user) => in_array($user->email, [
        'you@example.com',
    ]));
}
```

For extra safety, [basic auth](https://cipi.sh/docs/basic-auth) or [Zero Trust](https://cipi.sh/guides/cloudflare-zero-trust-laravel) in front of the app.

## 6. Deploys don't break jobs

1. **Build & migrate** — workers keep running
   While the new release is built and migrated, workers keep processing jobs on the live code. The deploy never waits for a long job.
2. **Swap release** — atomic
   The new release goes live in one atomic switch.
3. **Restart workers** — after the job in hand
   Each worker (and Horizon) gets SIGTERM, finishes the job it is running and exits; Supervisor starts it again on the new code.

A job that was running when the deploy started finishes on the old code, after the migrations have run: keep migrations backward compatible for one release (add a column, deploy, use it in the next release). Jobs dispatched by the old code must still work with the new code, so don't rename a job class or change its constructor in the same deploy that removes the old one.

## 7. Get alerted

| Signal | How |
| --- | --- |
| Worker crashed repeatedly | Supervisor restarts it; [Cipi alerts](https://cipi.sh/guides/notifications-alerts) cover server events |
| Long waits | Horizon's `waits` config sends a notification when a queue waits too long |
| Failed jobs | `failed()` on the job, or a scheduled count check |
| Nothing processing at all | `sudo cipi pending` lists apps with Horizon installed but no worker |

## 8. In cipi.yml

```yaml
workers:
  horizon: false
  queues:
    - { queue: default, processes: 2 }
    - { queue: emails, processes: 3, tries: 5, timeout: 300 }
    - { queue: exports, processes: 1, timeout: 7200 }
```

Or `horizon: true` to hand everything to Horizon. [More on cipi.yml](https://cipi.sh/guides/manage-apps-with-cipi-yml).

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Jobs never run | No worker on that queue (`sudo cipi worker list shop`), job not `ShouldQueue`, or `QUEUE_CONNECTION=redis` with workers that read `database`: [`sudo cipi worker redis enable shop`](https://cipi.sh/guides/laravel-horizon-queues#redis) |
| Job runs twice | `retry_after` shorter than the job's runtime |
| `MaxAttemptsExceededException` / job killed at 60 s | Set `$timeout` on the job and raise `retry_after` |
| Code change ignored by jobs | Workers not restarted: `sudo cipi worker restart shop` |
| Horizon shows "Inactive" | Not enabled: `sudo cipi worker horizon enable shop`; or `QUEUE_CONNECTION` isn't `redis` |
| `/horizon` returns 403 | The `viewHorizon` gate doesn't include your user |
| Memory grows over time | A job leaks: `--max-jobs` / `maxJobs` in Horizon restarts processes regularly |

## Reference docs

- [Queues & Horizon](https://cipi.sh/docs/workers)
- [Valkey](https://cipi.sh/docs/valkey)
- [Environment variables](https://cipi.sh/docs/environment)
- [cipi.yml](https://cipi.sh/docs/yml)

## Questions

### Workers or Horizon?

Plain workers are enough for a few queues, in the database or on Redis (`sudo cipi worker redis enable shop`). Horizon adds a dashboard, metrics, auto-balancing between queues and tagged job search, and needs the queues on Redis (Valkey). One or the other per app, not both.

### Do workers run old code after a deploy?

Only the job they already had in hand. Workers keep running during the deploy; after the release swap each one finishes its job and restarts on the new code. Keep migrations backward compatible for one release.

### My job takes 20 minutes and gets killed.

Laravel kills a job after 60 seconds unless the job says otherwise: set `public $timeout = 1500;` on it, give its worker a `--timeout` at least as long, and set `retry_after` in `config/queue.php` higher, or it may be picked up twice.

### Where do failed jobs go?

The `failed_jobs` table. List them with `sudo cipi app artisan shop queue:failed`, retry with `queue:retry all`. Horizon shows them in the dashboard.

### How many processes should I run?

Start with 1–2 per queue and watch the wait time. Each process uses about the memory of one request (often 50–150 MB). Horizon can scale between a min and max for you.

### Who can open /horizon in production?

Nobody until you allow them in the `viewHorizon` gate. Add your team's e-mails, or put the whole app behind basic auth or Zero Trust.

### Do queued jobs survive a server restart?

Yes. Jobs live in the database or in Valkey (saved to disk), and Supervisor starts the workers again at boot.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
