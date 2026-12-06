# Node apps

> Build and serve SPA, static and SSR frontends (Next.js, Nuxt, SvelteKit, Astro, Remix, Vite) with releases, rollback, webhooks, SSL and immutable asset caching.

URL: https://cipi.sh/docs/node-apps · Last updated: 2026-12-06 · Section: Apps

Node apps build and serve modern front-ends with the same lifecycle as Laravel apps: releases, rollback, webhook, SSL, basic auth, redirects, proxies and the deploy audit.

```bash
# Vite SPA: build, serve dist/ with an index.html fallback
$ sudo cipi app create --user=web --domain=web.example.com \
    --repository=git@github.com:you/web.git --node=spa --framework=vite
# Pre-rendered site (Astro, Nuxt generate, Next export)
$ sudo cipi app create --user=docs --domain=docs.example.com \
    --repository=git@github.com:you/docs.git --node=static --output=dist
# Node server with blue/green deploys
$ sudo cipi app create --user=shop --domain=shop.example.com \
    --repository=git@github.com:you/shop.git --node=ssr --framework=next --node-version=24
```

## Modes

| Mode | Nginx | Use for |
| --- | --- | --- |
| `spa` | Serves the build; unknown paths fall back to `/index.html` | Client-side routed apps |
| `static` | Serves the build; real 404s via `/404.html` | Pre-rendered sites |
| `ssr` | Proxies to a Node process on localhost, WebSockets included | Next.js, Nuxt, SvelteKit, Remix, Astro SSR |

Hashed assets (`assets/`, `_astro/`, `_nuxt/`, `_app/immutable/`) are cached as immutable; HTML is never cached.

## Options

| Flag | Meaning |
| --- | --- |
| `--framework` | Preset: `vite` (spa), `next`, `nuxt`, `sveltekit`, `astro`, `remix` (ssr). Explicit flags win |
| `--node-version` | LTS major: `22` or `24` (default: the [server default](https://cipi.sh/docs/nodejs)) |
| `--build` | Build command (default `npm run build`) |
| `--start` | SSR start command, a Node runner plus arguments, e.g. `node build` |
| `--output` | Build folder for spa/static; the deploy fails if it has no `index.html` |
| `--health-path` | SSR path that must answer below 500 before a release takes traffic (default `/`) |
| `--db=NAME` | A new database made with the app and shown as its own ([below](https://cipi.sh/docs/node-apps#database)) |
| `--shared-dirs` | Folders the app writes to while it runs (`media`, `data`), kept in `shared/` and linked into every release; `none` for none. Not the build output ([Shared directories](https://cipi.sh/docs/shared-directories)) |
| `--switch` | SSR: `bluegreen` (default) or `recreate` ([below](https://cipi.sh/docs/node-apps#recreate)) |

The build installs from your lockfile (`npm ci`, `pnpm install --frozen-lockfile`, `yarn install --immutable`, `bun install --frozen-lockfile`) with `NODE_ENV=production`. `shared/.env` is read at build time and by SSR servers at runtime; edit it with [cipi app env](https://cipi.sh/docs/environment).

## Zero-downtime SSR: blue/green

1. **Start new release** — on the idle slot
   Each Node app has two slots (blue and green). The new release starts on the slot that isn't serving traffic.
2. **Health check** — must answer < 500 in 60 s
   It must answer with a status below 500 within 60 seconds. If it crashes or never answers, it's stopped and the deploy fails: visitors never see it.
3. **Switch upstream** — nginx -t, reload
   Nginx is pointed at the new slot, tested with `nginx -t`, and reloaded gracefully.
4. **Drain old slot** — then stop it
   The old slot finishes its open requests, then stops. Rollback switches back the same way.

Two Supervisor programs (`shop-node-blue`, `shop-node-green`) each own a local port. If the new release crashes or never answers, it is stopped, the old slot keeps serving and the deploy fails before anything goes live. Rollback and `sudo cipi node restart` switch the same way.

> [!IMPORTANT]
> The switch runs as root through a narrow rule: ports, start command, Node version and health path come from a root-owned file, not from the app. `.env` is read as data, never executed; `HOST` is forced to `127.0.0.1` and the start command runs without a shell.

> [!TIP]
> The same blue/green switch serves [Laravel Rust](https://cipi.sh/docs/laravel-rust) and [Laravel Go](https://cipi.sh/docs/laravel-go) apps: the binary is compiled on deploy, started on the idle slot and given the traffic once it answers.

### Stop, then start

Blue/green runs two releases at once for a few seconds. Some apps cannot: one that holds a session or a connection only one process may have — a client of an outside service that allows one login, a socket to a device, an SQLite file opened in exclusive mode, a lock. For those, the switch can stop the serving release first:

```bash
$ sudo cipi app edit shop --switch=recreate   # stop, then start
$ sudo cipi app edit shop --switch=bluegreen  # back to the default
$ sudo cipi app create … --node=ssr --switch=recreate
```

| | Blue/green (default) | Recreate |
| --- | --- | --- |
| During a deploy | The old release serves until the new one answers | Nginx answers 502 until the new one answers |
| Two releases at once | For a few seconds | Never |
| The new one never answers | It is stopped; the old one never stopped | It is stopped; the old one is started again |

On a [Laravel Rust](https://cipi.sh/docs/laravel-rust) or [Laravel Go](https://cipi.sh/docs/laravel-go) app, what runs beside the release — the queue worker, Reverb, SSR — stops with it. Rollback and `sudo cipi node restart` switch the same way. `sudo cipi app show` and `sudo cipi node status` say which one the app uses.

## Manage

```bash
$ sudo cipi node status shop            # mode, commands, slots
$ sudo cipi node restart shop           # zero downtime
$ sudo cipi node logs shop --lines=100
$ sudo cipi app edit shop --start="node .output/server/index.mjs" --health-path=/health
$ sudo cipi app edit web --node=static --output=dist
```

The same settings can live in your repository in the [`node:` section of cipi.yml](https://cipi.sh/docs/yml). Push-to-deploy works without a Laravel agent: Cipi ships a hardened webhook receiver that verifies GitHub/Bitbucket signatures and GitLab/Azure tokens.

## Deploy options

A Node app has a release recipe like a Laravel app, without the artisan steps. Four of its options are yours to set:

```bash
$ sudo cipi app deploy-config shop                    # show
$ sudo cipi app deploy-config shop --keep-releases=3
$ sudo cipi app deploy-config shop --build-timeout=2700  # the install and the build: 45 minutes each
$ sudo cipi app deploy-config shop --step-timeout=600
$ sudo cipi app deploy-config shop --predeploy-snapshot  # with a linked database
```

| Option | Effect | Default |
| --- | --- | --- |
| `--keep-releases` | Releases kept for rollback (1 to 20) | 5 |
| `--build-timeout` | Seconds `node:install` and `node:build` may each run, 60 to 3600 | 1800 |
| `--step-timeout` | Seconds every other command may run, 60 to 1800 | 300 |
| `--predeploy-snapshot` | Dump every database [linked to the app](https://cipi.sh/docs/node-apps#database) before each deploy. With none linked the deploy says so and goes on | off |

The build command itself is `sudo cipi app edit shop --build="…"`. The same four live under `deploy:` in [cipi.yml](https://cipi.sh/docs/yml#cli-yml-node), in the panel's *Deploy pipeline* card, and in the API (`PUT /api/apps/{name}/deploy-config`). More on the two clocks: [how long a step may take](https://cipi.sh/docs/deploying#time-limits).

## A database with the app

A Node app has no database unless you ask for one. Ask while creating it:

```bash
$ sudo cipi app create --user=shop --domain=shop.example.com \
    --repository=git@github.com:you/shop.git --node=ssr --framework=next --db=shop
```

`--db=NAME` creates the database, a user of the same name and a password, shown once in the summary next to the app's own credentials, and links the database to the app: it is listed as the app's in `sudo cipi db list` and in the panel, and it is what `--predeploy-snapshot` dumps before each deploy. Deleting the app leaves a linked database in place. `--db` without a name uses the app's name; `--engine=pgsql` picks the engine where more than one is installed. At a terminal, without the flag, `sudo cipi app create` asks *New database for this app*: a name, or Enter for none. Put the credentials in `shared/.env` with [cipi app env](https://cipi.sh/docs/environment) (`DATABASE_URL=…`). Later, or for a second one: [cipi db create --app=shop](https://cipi.sh/docs/databases).

> [!NOTE]
> `sudo cipi sync` does not handle Node apps yet: create the app on the other server, and it deploys from Git. A copy of a Node app on the same server is the [preview of a branch](https://cipi.sh/docs/preview-environments).

## Common problems

| Problem | Fix |
| --- | --- |
| Deploy fails: no index.html | `--output` points at the wrong build folder |
| SSR release never goes live | It must answer the health path within 60 s; check `--start` and the logs |
| Deploy stops at `node:install` or `node:build`: `exceeded the timeout of 300 seconds` | The recipe was written by an old release: `sudo cipi self-update` gives the install and the build [their own clock](https://cipi.sh/docs/deploying#time-limits), 30 minutes each |
| The install or the build is stopped at 30 minutes | Look at [why it is slow](https://cipi.sh/docs/deploying#flaky-build), then give it more: `sudo cipi app deploy-config shop --build-timeout=3600` |
| The build is slow, or passes some days and not others | It is short of memory, or the server is busy: [what to check](https://cipi.sh/docs/deploying#flaky-build) |

## Questions

| Question | Answer |
| --- | --- |
| Which frameworks? | Vite SPAs, static builds, Next, Nuxt, SvelteKit, Astro, Remix. |
| With a Laravel API? | [API + Next.js/Nuxt guide](https://cipi.sh/guides/laravel-api-nextjs-nuxt). |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
