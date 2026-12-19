# Docker services

> Run auxiliary services in Docker beside PHP and Node apps — Mailpit, Gotenberg, RabbitMQ, MongoDB or any image — with limits and ports on 127.0.0.1 only.

URL: https://cipi.sh/docs/docker-services · Last updated: 2026-12-19 · Section: Server & runtime

Your apps stay what they are — PHP-FPM, Node, a Rust or Go binary, under Nginx. But sometimes an app needs **something beside it** that Cipi doesn't run natively: a mail catcher on staging, an engine that turns HTML into PDFs, a message broker, a self-hosted tool your team uses. `cipi docker` runs those as containers — **a preset, any image, or a whole Compose project of your own** — with limits, and reachable by your apps only.

Docker services:

```console
$ sudo cipi docker presets
  mailpit     axllent/mailpit:latest       Mail catcher: every mail the app sends lands in a web inbox instead of being delivered
  gotenberg   gotenberg/gotenberg:8        PDF engine: HTML, Markdown and office documents to PDF, over HTTP
  rabbitmq    rabbitmq:management          Message broker, with its management page
  mongodb     mongo:latest                 Document database
$ sudo cipi docker add mail --preset=mailpit --app=staging
✓ 'mail' is running: 127.0.0.1:20100 (its 8025), 127.0.0.1:20101 (its 1025) — reachable from this server only
  For the app's .env (cipi app env staging):
    MAIL_MAILER=smtp
    MAIL_HOST=127.0.0.1
    MAIL_PORT=20101
```

```bash
$ sudo cipi docker install                        # Docker, from Ubuntu's own packages
$ sudo cipi docker presets                        # the services ready to add
$ sudo cipi docker add mail --preset=mailpit --app=staging
$ sudo cipi docker add thumbs --image=ghcr.io/acme/thumbs:1.4 --port=8080
$ sudo cipi docker add analytics --git=https://github.com/acme/analytics-stack.git --path=deploy
$ sudo cipi docker show mail                      # its ports, limits, and the lines for the app's .env
$ sudo cipi docker logs analytics --service=db --lines=200
$ sudo cipi docker                                # every service and its state   (--json)
```

Three ways to add one, the same rules for all of them:

| | What it is | Cipi writes |
| --- | --- | --- |
| [**A preset**](https://cipi.sh/docs/docker-services#presets) | Mailpit, Gotenberg, RabbitMQ, MongoDB — with the lines for the app's `.env` | its compose file |
| [**Any image**](https://cipi.sh/docs/docker-services#image) | One container: an image, the port it listens on, the folder it keeps | its compose file |
| [**A Compose project**](https://cipi.sh/docs/docker-services#projects) | Several containers — a web front, a worker, their database — from a Git repository or a compose file | nothing: **it reads yours, checks it**, and runs a copy with Cipi's limits |

## Presets

| Preset | What it is | The app gets |
| --- | --- | --- |
| `mailpit` | A mail catcher: every mail the app sends lands in a web inbox instead of being delivered. For staging and previews | `MAIL_MAILER=smtp`, `MAIL_HOST=127.0.0.1`, `MAIL_PORT=…` |
| `gotenberg` | A PDF engine: HTML, Markdown and office documents to PDF, over HTTP | `GOTENBERG_URL=http://127.0.0.1:…` |
| `rabbitmq` | A message broker, with its management page | `RABBITMQ_HOST`, `RABBITMQ_PORT`, `RABBITMQ_USER`, `RABBITMQ_PASSWORD` |
| `mongodb` | A document database | `MONGODB_URI=mongodb://cipi:…@127.0.0.1:…` |

`add` starts the service, makes any password it needs, and **prints the lines for the app's `.env`** with the real port and password. Paste them with `sudo cipi app env <app>` — `--app=` only records which app a service is for.

```bash
$ sudo cipi docker add mail --preset=mailpit --app=staging
  ✓ 'mail' is running: 127.0.0.1:20100 (its 8025), 127.0.0.1:20101 (its 1025) — reachable from this server only
  For the app's .env (cipi app env staging):
    MAIL_MAILER=smtp
    MAIL_HOST=127.0.0.1
    MAIL_PORT=20101
```

`--tag=` pins a version (`--preset=mongodb --tag=8`): do it for anything that holds data, so a `pull` never jumps a major version by surprise. Cipi says so itself when an image's tag is one that moves, like `latest`.

## Any image

```bash
$ sudo cipi docker add thumbs --image=vendor/thumbnailer:1.4.2 --port=8080 --env=MAX_SIZE=4000 --memory=512m
$ sudo cipi docker add ocr --image=vendor/ocr-server:2.1 --port=9998 --cpus=2
$ sudo cipi docker add graph --image=vendor/graphdb:5.3 --port=7474,7687 --volume=/data --env=DB_PASSWORD=…
$ sudo cipi docker add worker --image=ghcr.io/acme/pdf-worker:2.3.1 --port=9000 --command='worker --queue=pdf'
```

`--image` and `--port` (the port the service listens on **inside** its container; several with commas), optionally `--volume` (the one path in the container that holds its data), `--env`, `--command`. Cipi picks a free port on the server for each and tells you. From the panel and the API too: whatever the image, the compose file is Cipi's — `127.0.0.1`, limits, its own folder.

## Your own Compose project

A stack that is more than one container — an analytics tool with its Postgres, a search engine with its worker, the internal tool your team wrote — comes as a compose file. Cipi takes it **from a Git repository** or **from a file**, reads it, checks it, and runs it beside the apps:

```bash
# From Git: a public repository over https, a private one over SSH with a deploy key
$ sudo cipi docker add analytics --git=https://github.com/acme/analytics-stack.git --branch=main --path=deploy
$ sudo cipi docker key stack                      # the deploy key: add it to the repository, read access
$ sudo cipi docker add stack --git=git@github.com:acme/stack.git --env=DB_PASSWORD=… --env=APP_SECRET=…

# From a file, or a folder, of the server
$ sudo cipi docker add tools --compose=/home/cipi/tools/compose.yml
$ sudo cipi docker add tools --compose=- < compose.yml

# Check first, run later (the panel's way)
$ sudo cipi docker stage tools < compose.yml      # what it would run, or each reason it will not
$ sudo cipi docker add tools --compose=staged
```

A Compose project:

```console
$ sudo cipi docker stage tools < compose.yml
[ERROR] The compose file is not taken:
  - web: privileged — never
  - web: /var/run/docker.sock — a folder of the server: a project mounts its own folders (./data) or its volumes
  - worker: cap_add — not taken
$ sudo cipi docker key stack
  The deploy key of 'stack' — on GitHub: the repository → Settings → Deploy keys → Add (read access is enough):
  ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIK3q9vRcU8bX2mTz7pLw4dHs1yNfJ6oQe cipi-docker-stack@vps
$ sudo cipi docker add stack --git=git@github.com:acme/stack.git --path=deploy --env=DB_PASSWORD=…
→ Reading git@github.com:acme/stack.git...
→ Checking deploy/compose.yml...
→ Starting 'stack': app (built here), db (postgres:16-alpine), redis (redis:7-alpine)...
✓ 'stack' is running: app, db, redis — app 127.0.0.1:20104 → 8080, reachable from this server only
$ sudo cipi docker pull stack
→ Reading git@github.com:acme/stack.git again...
→ Checking deploy/compose.yml...
→ Pulling and building...
✓ 'stack' runs the repository as it is now, its images as they are now — app on 127.0.0.1:20104
```

- **`--path`** is the compose file in the repository, or its folder (`compose.yml`, `compose.yaml`, `docker-compose.yml` are looked for). The project's folder is `/var/lib/cipi/docker/<name>/project`: its `./folders` are there, and what the containers keep in them stays.
- **`--env=NAME=value`** feeds the file's `${VARIABLES}` — a password, a secret. The values stay in `/opt/cipi/docker/<name>/.env`, which only root reads; never in Cipi's records or logs.
- **`build:`** works: what a project builds is built here, under Cipi's name for it — the `umami` service of the project `analytics` is `cipi-analytics-umami:local` — and only from inside its folder.
- **`--memory` and `--cpus`** are the limits of each container that sets none; a container that sets its own (`mem_limit`, `deploy.resources.limits`) keeps them.
- **The ports it asks for are not the ones it gets.** `"8080:80"` becomes a port of Cipi's range on `127.0.0.1` — `show` and `add` say which — and the same one after every update.

### What a project's file may not do

Before anything runs, the file is read by Compose **as the user `nobody`** — so an `env_file` or an `include` that names one of root's files (`/etc/shadow`, another app's `.env`) is not read at all — and then **checked against a list**. The keys a container may set are named; a key that is not on the list is refused, so a key Compose adds one day is refused until it has been looked at. What is refused is said line by line, and nothing runs until the whole file is taken:

| Refused | Why |
| --- | --- |
| `privileged`, `cap_add`, `devices`, a GPU, `security_opt` other than `no-new-privileges`, a privileged `post_start` | Each one is a way out of the container, onto the server |
| `network_mode: host`, `pid`, `ipc: host`, `userns_mode`, `cgroup` | The server's own network, processes and memory |
| A bind mount outside the project's folder — `/var/run/docker.sock`, `/etc`, `../../` — or a link in it that leaves it | The containers see their own folder and nothing else of the server |
| A volume or a network of another project, `external`, `driver_opts`, a driver other than `local`/`bridge` | A volume with `driver_opts` can mount any folder; another project's network reaches its containers |
| A `build` whose context, Dockerfile, network, SSH agent or secrets reach past the folder | A build runs as root |
| A secret or a config read from a file of the server, or from root's environment | — |

```bash
$ sudo cipi docker stage tools < compose.yml
[ERROR] The compose file is not taken:
  - web: privileged — never
  - web: /var/run/docker.sock — a folder of the server: a project mounts its own folders (./data) or its volumes
  - worker: cap_add — not taken
```

To every container Cipi adds what it adds to a service: its ports on `127.0.0.1`, a memory, CPU and process limit, `no-new-privileges`, logs capped, `restart: unless-stopped` unless it says otherwise. The file Cipi runs is written to `/opt/cipi/docker/<name>/compose.yml` — readable, if you want to see exactly what runs.

### Updates

```bash
$ sudo cipi docker pull analytics
→ Reading https://github.com/acme/analytics-stack.git (main) again...
→ Checking deploy/compose.yml...
→ Pulling and building...
✓ 'analytics' runs the repository as it is now, its images as they are now
```

`pull` reads the repository again, **checks the file again**, pulls the images and builds what it builds. A file that now asks for something refused, or a build that fails, leaves the project **running as it was**.

## Private images

An image from a private registry — GitHub's, GitLab's, a cloud's — needs Docker signed in to it, once:

```bash
$ printf '%s' "$GHCR_TOKEN" | sudo cipi docker login ghcr.io --username=acme
✓ Signed in to ghcr.io as acme: its private images can be added (--image=ghcr.io/…, or in a project's compose file)
$ sudo cipi docker registries
$ sudo cipi docker logout ghcr.io
```

The password or token goes on **standard input** to `docker login --password-stdin` (asked for, at a terminal), never on a command line; it stays in root's Docker configuration (`/root/.docker/config.json`). A token that only reads packages is enough.

## How it stays out of the server's way

Docker on a server that already runs sites is easy to get wrong. These are fixed, not options:

| | |
| --- | --- |
| **Ports on `127.0.0.1` only** | Docker writes its own firewall rules, and they are read *before* ufw's: a port published on every address is open to the world **whatever your firewall says**. Cipi never publishes one — not for a preset, an image or a project. The app reaches the service on `127.0.0.1:<port>`; nobody else does |
| **Limits on everything** | Memory (`512m` unless you say), CPU (`1`), and a limit of processes — a container that goes wrong can't take the sites down with it |
| **No way up** | `no-new-privileges`; never privileged, never the host's network, never Docker's socket — for a project, [checked](https://cipi.sh/docs/docker-services#checks) before it runs |
| **One folder** | A service sees its own data folder (`/var/lib/cipi/docker/<name>/data`), a project its own (`…/<name>/project`), and no other folder of the server |
| **Secrets** | Passwords a preset makes, values given with `--env`, a registry's token: in files only root reads. `show` names the variables, not their values, unless you ask with `--secrets` |
| **Logs capped** | 10 MB, three files, per container |

To reach a service's web page from outside — Mailpit's inbox, RabbitMQ's management, a project's dashboard — don't open its port: put it behind an app's domain with [`cipi proxy`](https://cipi.sh/docs/redirects-proxies) and [basic auth](https://cipi.sh/docs/basic-auth), or use an SSH tunnel:

```bash
$ ssh -L 8025:127.0.0.1:20100 cipi@your-server     # then open http://localhost:8025
```

## Day to day

```bash
$ sudo cipi docker show pdf              # state, image, ports, limits, where its data is
$ sudo cipi docker pull pdf              # its image again (a project: its repository again, checked again)
$ sudo cipi docker logs analytics --service=db
$ sudo cipi docker stop pdf
$ sudo cipi docker remove pdf            # the containers go, the data stays
$ sudo cipi docker remove pdf --purge    # and the data — a project's folder, its volumes, its deploy key
```

A service restarts by itself after a crash and after a reboot.

**Its data is not in Cipi's backups.** A database in a container is yours to dump: for anything you'd miss, prefer the databases Cipi runs natively ([MariaDB, MySQL, PostgreSQL](https://cipi.sh/docs/databases), [Valkey](https://cipi.sh/docs/valkey), [Meilisearch](https://cipi.sh/docs/search)) — they are backed up, monitored and upgraded with the server.

## Why not the apps in Docker?

Because for PHP and Node apps on one server it buys little and costs a layer: Cipi's apps are already isolated — a Linux user, a PHP pool, a database each — and deploy in seconds with releases and a symlink. Docker is here for what *isn't* an app: the tool that only ships as an image, the stack someone else wrote.

## From the panel

**Server → Docker** lists every service — a project with its containers and the state of each — and **Add a service** has four tabs: *Preset*, *Image*, *Compose* (a compose file, pasted or loaded; **Check** sends it to the server, which says what it would run or each thing it will not take, and *Add* opens only for what was checked) and *Git* (a repository, with the deploy key of a private one). A project's logs are read all together or one container at a time; *Update from the repository* is `pull`. **Private registries**, below the services, signs Docker in and out: the token is typed once and never shown again. A compose file or a folder *of the server* stays the shell's.

![Server Docker in the panel: five services, four running, six containers, each with its limits, Docker 27.4.1 with its ports on 127.0.0.1 only; pdf from gotenberg, mail from mailpit, queue from rabbitmq exited, the Compose project umami from github.com/acme/analytics-stack on main with its containers db and umami, and worker from ghcr.io/acme/pdf-worker; each with its addresses on 127.0.0.1 and its memory and CPU; Private registries with ghcr.io signed in](https://cipi.sh/img/gui/server-docker-light.webp)

***Server → Docker**: presets, an image of a private registry and a Compose project with its containers — every address on 127.0.0.1 — and the registries Docker is signed in to.*

![The Add a service dialog of the panel on its Compose tab: a project named analytics, its compose file with umami from ghcr.io and postgres 16 with a volume, DB_PASSWORD given as a value for its variables; after Check, the server's answer Taken: what it will run — db on postgres:16-alpine, umami with its port 3000 on 127.0.0.1](https://cipi.sh/img/gui/server-docker-compose-light.webp)

**Add a service → Compose*: **Check** sends the file to the server, which reads it as `nobody` and says what it would run — or each thing it won't take. *Add* opens only for what was checked.*

## From the API, the SDK and cipi-cli

| | |
| --- | --- |
| **[REST API](https://cipi.sh/docs/api)** | `POST /api/docker/services` with one of `{preset}`, `{image, port, volume?, command?}`, `{git, branch?, path?}`, `{staged: true}` — and `name`, `memory`, `cpus`, `app`, `env`; `PUT /api/docker/staged/{service}` `{compose, env?}` (the file's text: `{ok, containers}` or `{ok: false, errors}`); `POST /api/docker/keys/{service}`; `PUT\|DELETE /api/docker/registries/{registry}` `{username, password}`; `GET …/logs?container=`. Abilities `docker-view`, `docker-manage` |
| **[PHP SDK](https://cipi.sh/docs/php-sdk)** | `->add('mail', 'mailpit')`, `->addImage('worker', 'ghcr.io/acme/worker:1.4', 9000)`, `->stage('tools', $yml)` then `->addStaged('tools')`, `->addFromGit('stack', 'git@github.com:acme/stack.git')`, `->deployKey('stack')`, `->login('ghcr.io', 'acme', $token)` |
| **[cipi-cli](https://cipi.sh/docs/cli-client)** | `cipi-cli docker add worker --image=… --port=9000`, `docker stage tools compose.yml`, `docker add tools --staged`, `docker add stack --git=…`, `docker key stack`, `docker login ghcr.io --username=acme --password-stdin` |
| **[MCP](https://cipi.sh/docs/mcp)** | An agent can list the services and add a preset or one image with its port — not a project, a command, variables or a registry |

Step by step: [Your own Docker images and Compose projects beside Laravel](https://cipi.sh/guides/docker-compose-projects-beside-laravel).

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
