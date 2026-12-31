# Valkey

> Valkey, the open-source continuation of Redis, with one instance per app: move Laravel cache, sessions and queues to it, and give WordPress an object cache.

URL: https://cipi.sh/docs/valkey · Last updated: 2026-12-31 · Section: Server & runtime

Valkey is the open-source (BSD, Linux Foundation) continuation of Redis: same protocol, same `phpredis` driver, same `REDIS_*` variables. Cipi gives **each Laravel app its own instance**, so no app can read or flush another's cache, sessions or jobs — and a WordPress app one of its own for its [object cache](https://cipi.sh/docs/valkey#wordpress).

Valkey:

```console
$ sudo cipi valkey list
APP     VALKEY
shop    shared  127.0.0.1:6379
blog    shared  127.0.0.1:6379
$ sudo cipi valkey isolate shop --maxmemory=256mb
✓ shop: own Valkey on 127.0.0.1:6380 — 1204 key(s) copied
```

| Per-app instance | |
| --- | --- |
| Service | `cipi-valkey@myapp`, running as the app's user |
| Network | `127.0.0.1`, its own port (from 6400) and password |
| Config / data | `/etc/cipi-valkey/myapp.conf`, `/var/lib/cipi-valkey/myapp` |
| Cost | About 10 MB of RAM when idle |
| `.env` | `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` already written |

## Use it in Laravel

New apps keep cache, sessions and queues in their database. On a server [without a database server](https://cipi.sh/docs/installation#database) the cache of a new app is on Valkey from the start. Move whatever you want:

```bash
$ sudo cipi cache myapp store redis        # the cache
$ sudo cipi worker redis enable myapp      # the queues, with the workers you have
```

The sessions are a line in the `.env`. Everyone signs in again once:

```bash
$ sudo cipi app env myapp --set=SESSION_DRIVER=redis
$ sudo cipi app artisan myapp config:cache
$ sudo cipi worker restart myapp
```

The queues have a page of their own: [with plain workers](https://cipi.sh/docs/workers#redis), or [under Horizon](https://cipi.sh/docs/workers#horizon) for its dashboard.

### The cache: redis, file or database

What the app writes with `Cache::remember()`, not the [page cache](https://cipi.sh/docs/page-cache) of Nginx. From Cipi 6.3.0:

```bash
$ sudo cipi cache myapp store              # where it is, and whether its Valkey answers (--json)
$ sudo cipi cache myapp store redis
$ sudo cipi cache myapp store file
$ sudo cipi cache myapp store database
```

Where the cache of an app is:

```console
$ sudo cipi cache shop store
  Cache of 'shop': database (CACHE_STORE in the .env)
$ sudo cipi cache shop store redis
→ Trying redis from 'shop'...
→ Moving the cache of 'shop' to redis...
→ Restarting its workers (each finishes the job it is on)...
✓ The cache of 'shop' is on redis
  Nothing is copied: what was on database stays there, and is read again if you go back.
```

| | |
| --- | --- |
| Asked first | Which variable the app's config reads (`CACHE_STORE`, or `CACHE_DRIVER` before Laravel 11), and whether something put in the new store comes back. If it does not, the reason is printed and the `.env` is as it was |
| Changed | The variable in the `.env`, the cached config, then every worker, Horizon, Octane and Reverb |
| The keys | On the server's shared Valkey they get a prefix of the app's own, `CACHE_PREFIX=myapp-cache-`, unless the `.env` has one |
| What was cached | Nothing is copied: the cache starts empty. What was on file or in the database stays there, and the command prints how to delete it |
| `file` | A cache for each server: not for an app behind a [load balancer](https://cipi.sh/docs/balancer), nor for one on [Lambda](https://cipi.sh/docs/serverless) |
| `database` | Needs the cache table: `php artisan make:cache-table` (`cache:table` before Laravel 11), then a deploy |
| Refused | WordPress, which has its [object cache](https://cipi.sh/docs/valkey#wordpress). An app with its cache [on ElastiCache](https://cipi.sh/docs/aws#elasticache): `sudo cipi aws cache myapp off` first |

> [!WARNING]
> `php artisan cache:clear` empties the whole Redis database the cache is in. On an instance of the app's own that is the app's alone. On the shared instance it is the other apps' cache too: [give the app its own](https://cipi.sh/docs/valkey#manage).

## Manage instances

```bash
$ sudo cipi valkey list
$ sudo cipi valkey isolate shop                # move an app off the shared instance
$ sudo cipi valkey isolate --all
$ sudo cipi valkey isolate shop --maxmemory=256mb --policy=allkeys-lru
$ sudo cipi valkey restart shop
$ sudo cipi valkey flush-shared                # once no app uses it: empty + new password
```

1. **Maintenance on** — app returns 503
   The app briefly returns 503 (a few seconds) so nothing writes during the move.
2. **Workers stop** — nothing writes
   Its workers stop too.
3. **Copy keys** — with their expiry
   Every key is copied from the shared instance to the app's own, with its expiry time.
4. **Switch .env** — config cache rebuilt
   The app's `REDIS_*` variables are switched to its own instance and the config cache is rebuilt.
5. **Back online** — seconds later
   The app comes back online. If the copy failed, it stays on the shared instance, unchanged.

If the copy fails, the app stays exactly where it was. Apps whose Redis points elsewhere are left alone. Clones and synced apps get their own instance. `sudo cipi pending` lists apps still on the shared instance.

### From the panel

The server's **Services** tab in the [web panel](https://cipi.sh/docs/gui-overview) has a **Valkey per app** card: every Laravel app with what it uses — its own instance (port, memory, keys) or the shared one — and how many are still sharing. **Isolate** one app or all of them, **Share again**, **Restart** an instance, and, once no app uses the shared instance, **Empty the shared instance**. It takes *Manage* on the server.

The same, for one app, is on the app's own page: the **Cache** tab of a Laravel app has a **Valkey** card with the instance it uses — its own (port, state, memory, keys) or the shared one — and **Give it a Valkey of its own**, **Restart**, **Share again**. The buttons are for whoever has *Manage* on the server; the others see the card without them. Moving an app takes the few seconds of the [flow above](https://cipi.sh/docs/valkey#manage), and the panel follows it as a job.

![Valkey card on the Cache tab of a Laravel app: Shared — on the server's shared instance with every other app; the button Give it a Valkey of its own, and the command sudo cipi valkey isolate shop](https://cipi.sh/img/gui/app-valkey-light.webp)

*A Laravel app still on the shared instance: **Give it a Valkey of its own**, from its own page.*

| | |
| --- | --- |
| **API** | `GET /api/valkey`, `POST /api/valkey/isolate`, `/share`, `/{app}/restart`, `/flush-shared` — abilities `services-view`, `services-manage` ([endpoints](https://cipi.sh/docs/api#endpoints-valkey)) |
| **PHP SDK / cipi-cli** | `$cipi->valkey()->isolateAll()` · `cipi-cli valkey isolate --all` |
| **Passwords** | None travels through the API or the panel. The new shared password after *Empty the shared instance* stays on the server: `sudo cipi credentials` |

## WordPress: an object cache

A WordPress app — a [custom app](https://cipi.sh/docs/custom-apps) — has no `.env` and no Valkey until its object cache is turned on:

```bash
$ sudo cipi cache blog object on --memory=128mb
$ sudo cipi cache blog object            # the instance, its keys, the reads found
$ sudo cipi valkey restart blog          # like any instance of an app
```

It is `cipi-valkey@blog`, the same service, sandbox, port range and 40-character password a Laravel app's instance has, with the **cache profile**:

| | Laravel (`data`) | WordPress object cache (`cache`) |
| --- | --- | --- |
| **Holds** | Cache, sessions, queues | WordPress's objects: options, posts, terms, transients |
| **Saved to disk** | Yes | **No** — an object cache is rebuilt, never restored |
| **At its memory limit** | `--maxmemory` and `--policy` of your choice | Its memory (16 MB to 8 GB, 64 MB by default), the keys used least recently going first (`allkeys-lru`) |
| **Its address goes in** | `.env` (`REDIS_*`) | `wp-config.php` (`WP_REDIS_*`, between two lines Cipi writes) |
| **Listed by** | `sudo cipi valkey list` | `sudo cipi cache <app> object` |

`sudo cipi valkey isolate` and `sudo cipi valkey list` are for Laravel apps; a WordPress instance comes and goes with `sudo cipi cache <app> object on` and `off`. The how-to, the plugin it works with and what Cipi writes are in [Page cache → object cache](https://cipi.sh/docs/page-cache#object-cache).

> [!NOTE]
> `sudo cipi app create --valkey=shared` keeps one app on the server-wide instance. Valkey is excluded from unattended upgrades; patch it with [stack upgrades](https://cipi.sh/docs/stack-upgrades).

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
