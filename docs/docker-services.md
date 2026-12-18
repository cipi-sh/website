# Docker services

> Run auxiliary services in Docker beside PHP and Node apps — Mailpit, Gotenberg, RabbitMQ, MongoDB or any image — with limits and ports on 127.0.0.1 only.

URL: https://cipi.sh/docs/docker-services · Last updated: 2026-12-18 · Section: Server & runtime

Your apps stay what they are — PHP-FPM, Node, a Rust or Go binary, under Nginx. But sometimes an app needs **something beside it** that Cipi doesn't run natively: a mail catcher on staging, an engine that turns HTML into PDFs, a message broker, a document database. `cipi docker` runs those as containers, with limits, and reachable by your apps only.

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
$ sudo cipi docker add pdf --preset=gotenberg --memory=1g
$ sudo cipi docker show mail                      # its ports, limits, and the lines for the app's .env
$ sudo cipi docker logs mail --lines=200
$ sudo cipi docker restart mail
$ sudo cipi docker                                # every service and its state   (--json)
```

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

## Any other image

```bash
$ sudo cipi docker add thumbs --image=vendor/thumbnailer:1.4.2 --port=8080 --env=MAX_SIZE=4000 --memory=512m
$ sudo cipi docker add ocr --image=vendor/ocr-server:2.1 --port=9998 --cpus=2
$ sudo cipi docker add graph --image=vendor/graphdb:5.3 --port=7474,7687 --volume=/data --env=DB_PASSWORD=…
```

`--image` and `--port` (the port the service listens on **inside** its container; several with commas), optionally `--volume` (the one path in the container that holds its data), `--env`, `--command`. Cipi picks a free port on the server for each and tells you.

An image of your own is **root's, at the shell**: from the panel and the API a service is one of the presets.

## How it stays out of the server's way

Docker on a server that already runs sites is easy to get wrong. These are fixed, not options:

| | |
| --- | --- |
| **Ports on `127.0.0.1` only** | Docker writes its own firewall rules, and they are read *before* ufw's: a port published on every address is open to the world **whatever your firewall says**. Cipi never publishes one. The app reaches the service on `127.0.0.1:<port>`; nobody else does |
| **Limits on everything** | Memory (`512m` unless you say), CPU (`1`), and a limit of processes — a service that goes wrong can't take the sites down with it |
| **No way up** | `no-new-privileges`; never privileged, never the host's network, never Docker's socket |
| **One folder** | A service sees its own data folder (`/var/lib/cipi/docker/<name>/data`) and no other folder of the server |
| **Secrets** | The passwords a preset makes are in a file only root reads. `show` names the variables, not their values, unless you ask with `--secrets` |
| **Logs capped** | 10 MB, three files, per service |

To reach a service's web page from outside — Mailpit's inbox, RabbitMQ's management — don't open its port: put it behind an app's domain with [`cipi proxy`](https://cipi.sh/docs/redirects-proxies) and [basic auth](https://cipi.sh/docs/basic-auth), or use an SSH tunnel:

```bash
$ ssh -L 8025:127.0.0.1:20100 cipi@your-server     # then open http://localhost:8025
```

## Day to day

```bash
$ sudo cipi docker show pdf              # state, image, ports, limits, where its data is
$ sudo cipi docker pull pdf              # pull its image again and restart on it
$ sudo cipi docker stop pdf
$ sudo cipi docker remove pdf            # the container goes, its data stays
$ sudo cipi docker remove pdf --purge    # and its data
```

A service restarts by itself after a crash and after a reboot. Each one is a small compose file of its own in `/opt/cipi/docker/<name>` — readable, if you want to see exactly what runs.

**Its data is not in Cipi's backups.** A database in a container is yours to dump: for anything you'd miss, prefer the databases Cipi runs natively ([MariaDB, MySQL, PostgreSQL](https://cipi.sh/docs/databases), [Valkey](https://cipi.sh/docs/valkey), [Meilisearch](https://cipi.sh/docs/search)) — they are backed up, monitored and upgraded with the server.

## Why not the apps in Docker?

Because for PHP and Node apps on one server it buys little and costs a layer: Cipi's apps are already isolated — a Linux user, a PHP pool, a database each — and deploy in seconds with releases and a symlink. Docker is here for what *isn't* an app: the tool that only ships as an image.

## From the API, the SDK and cipi-cli

| | |
| --- | --- |
| **[REST API](https://cipi.sh/docs/api)** | `GET /api/docker`, `GET /api/docker/presets`, `POST /api/docker/install`; `POST /api/docker/services` `{name, preset, tag, memory, cpus, app, env}`; `GET|DELETE /api/docker/services/{service}`; `POST …/start`, `/stop`, `/restart`, `/pull`; `GET …/logs`; `GET …/env` (the values — ability `docker-manage`). Abilities `docker-view`, `docker-manage` |
| **[PHP SDK](https://cipi.sh/docs/php-sdk)** | `$cipi->docker()->add('mail', 'mailpit', app: 'staging')`, `->env('mail')`, `->get('mail')`, `->logs('mail', 200)`, `->restart('mail')` |
| **[cipi-cli](https://cipi.sh/docs/cli-client)** | `cipi-cli docker add mail --preset mailpit`, `docker list`, `docker logs mail`, `docker restart mail` |
| **[MCP](https://cipi.sh/docs/mcp)** | An agent can list the services and add one from a preset |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
