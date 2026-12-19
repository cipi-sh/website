---
title: "Your own Docker images and Compose projects beside Laravel, without opening the server"
seo_title: "Run your own Docker images and Compose projects next to Laravel on a VPS | Cipi"
description: "Self-hosted tools — an analytics dashboard with its Postgres, a search engine with its worker, the internal tool your team wrote — usually come as a compose file. How to run one next to your PHP apps from a Git repository or a file, with a private registry's images, without the ways Docker on a web server goes wrong: ports that bypass the firewall, a container that mounts the server, a compose file that asks for more than it should. What Cipi changes in your file, what it refuses and how to fix each, updates, data and backups."
seo_description: "Run a Compose project next to Laravel on your VPS, from Git or a file: checked before it runs, ports on 127.0.0.1, limits, private registries, updates."
lead: "Some of what a team needs only ships as a compose file: an analytics tool and its database, a queue dashboard, the tool a colleague wrote. Running it next to your apps is one command — and the command reads the file before anything starts."
category: laravel
order: 31
published: 2026-12-19
updated: 2026-12-19
howto: yes
keywords: docker compose next to laravel vps, run docker compose on web server safely, self-hosted umami docker postgres vps, docker compose from git repository deploy, private registry ghcr docker login server, docker compose privileged docker.sock security, docker ports bypass ufw, docker compose update pull rebuild
docs:
  - docker-services
  - redirects-proxies
  - basic-auth
  - firewall
  - environment
related:
  - mailpit-gotenberg-docker-laravel
  - vps-vs-kubernetes-vs-managed-paas
  - laravel-security-checklist
faq:
  - Can I run my Laravel app itself this way? | You can run anything that has a compose file, but for a Laravel, Symfony, WordPress or Node app it gives you less than a Cipi app does — releases with a rollback, a PHP pool and a database of its own, certificates, backups, deploys on push. Containers are for what isn't one of your apps.
  - Why does Cipi refuse a file that works on my laptop? | Because on your laptop privileged, the Docker socket or the host's network reach your laptop; on a server they reach every other site on it. Each refusal says what to change — usually a bind mount outside the project's folder, or a capability the container doesn't really need.
  - Which port do I use from my app? | The one Cipi gives: `add`, `show` and the panel say it (127.0.0.1:20104 → app:8080). It stays the same across updates, so it can go in an app's .env once.
  - Can I see the compose file that actually runs? | Yes: /opt/cipi/docker/<name>/compose.yml, readable by root. It is your file as Compose read it, with Cipi's ports, limits and names added.
  - Is a private repository's token stored? | There is none: a private repository is read over SSH with a deploy key made for the project (cipi docker key). A private registry's token is stored in root's Docker configuration, given once on standard input.
  - What about secrets in the compose file? | Leave them as ${VARIABLES} in the repository and give the values with --env (or in the panel): they stay in a file only root reads, never in Cipi's records, logs or the panel's jobs.
  - Are the containers' data backed up? | Not by Cipi's backups. Dump a database that matters on a schedule of your own — or use the databases Cipi runs natively, which are backed up.
---
## When a container, when an app {#when}

Cipi runs your apps natively — a Linux user, a PHP pool, a database each, releases with a symlink. Docker is for what isn't one of your apps:

| It is… | Run it as |
| --- | --- |
| Your Laravel, Symfony, WordPress, Node app | [A Cipi app](/docs/create-app): deploys on push, rollback, certificates, backups |
| A database, a cache, a search engine your app uses | What Cipi runs natively — [MariaDB, MySQL, PostgreSQL](/docs/databases), [Valkey](/docs/valkey), [Meilisearch](/docs/search) — backed up and upgraded with the server |
| A mail catcher, a PDF engine, a message broker | [A preset](/guides/mailpit-gotenberg-docker-laravel) |
| One tool that ships as an image | [An image](#image) |
| **A tool that ships as a compose file** — an analytics dashboard with its Postgres, a search UI with its worker, your team's internal tool | **[A Compose project](#git)** — this guide |

Docker first, if it isn't there yet. It changes nothing for the apps; every port it opens for Cipi is bound to `127.0.0.1`:

```bash
$ sudo cipi docker install
```

## One image, a private one too {#image}

The simplest case: one container, its port, maybe a folder it keeps.

```bash
$ sudo cipi docker add thumbs --image=ghcr.io/acme/thumbs:1.4.2 --port=8080 --volume=/cache --memory=512m --app=shop
✓ 'thumbs' is running: 127.0.0.1:20104 (its 8080) — reachable from this server only
```

If the image is private, sign Docker in to its registry once. On GitHub, a classic token with only `read:packages` is enough; give it on standard input, never as an argument:

```bash
$ printf '%s' "$GHCR_TOKEN" | sudo cipi docker login ghcr.io --username=acme
✓ Signed in to ghcr.io as acme: its private images can be added (--image=ghcr.io/…, or in a project's compose file)
```

GitLab (`registry.gitlab.com`, a deploy token with `read_registry`), Docker Hub (`docker.io`, an access token), a cloud's registry: the same command with its host. The token stays in root's Docker configuration on the server; `sudo cipi docker logout ghcr.io` takes it away.

Cipi writes the compose file of an image itself — the port on `127.0.0.1`, the limits, the folder `/var/lib/cipi/docker/thumbs/data` mounted on `/cache` — so whatever the image is, it runs inside the same rules.

## A Compose project from Git {#git}

Say the team wants [Umami](https://umami.is), a privacy-friendly analytics tool, with its Postgres. Keep its compose file in a repository of yours — with the secrets as variables, not values:

```yaml
# deploy/compose.yml in github.com/acme/analytics-stack
services:
  umami:
    image: ghcr.io/umami-software/umami:postgresql-latest   # a release tag, once you have picked one
    ports: ["3000"]
    environment:
      DATABASE_URL: postgresql://umami:${DB_PASSWORD}@db:5432/umami
      APP_SECRET: ${APP_SECRET}
    depends_on: [db]
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: umami
      POSTGRES_USER: umami
      POSTGRES_PASSWORD: ${DB_PASSWORD:?}
    volumes: ["db:/var/lib/postgresql/data"]
volumes:
  db: {}
```

A public repository is read over https. A private one over SSH, with a deploy key Cipi makes for the project — add it to the repository first (GitHub: *Settings → Deploy keys → Add*, read access):

```bash
$ sudo cipi docker key analytics
  ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI… cipi-docker-analytics@vps
```

Then add it, with the values of its variables:

```bash
$ sudo cipi docker add analytics --git=git@github.com:acme/analytics-stack.git --branch=main --path=deploy \
    --env=DB_PASSWORD="$(openssl rand -hex 16)" --env=APP_SECRET="$(openssl rand -hex 32)" --app=shop
→ Reading git@github.com:acme/analytics-stack.git (main)...
→ Checking deploy/compose.yml...
→ Starting 'analytics': db (postgres:16-alpine), umami (ghcr.io/umami-software/umami:postgresql-latest)...
✓ 'analytics' is running: db, umami — umami 127.0.0.1:20105 → 3000, reachable from this server only
```

`--path` is the compose file in the repository or its folder; without it, `compose.yml` (or `compose.yaml`, `docker-compose.yml`) at the top. The values given with `--env` fill `${DB_PASSWORD}` and `${APP_SECRET}`: they are kept in `/opt/cipi/docker/analytics/.env`, which only root reads, and appear nowhere else — not in Cipi's records, its log or the panel's jobs. `${DB_PASSWORD:?}` makes Compose refuse the file if the value is missing, which is what you want.

A compose file that isn't in a repository works too, from the server's shell:

```bash
$ sudo cipi docker add tools --compose=/home/cipi/tools/compose.yml    # its folder is copied as the project's
$ sudo cipi docker add tools --compose=- < compose.yml
```

## What Cipi changes in your file {#changes}

Your file is read by Compose itself, then run as a copy with Cipi's additions. It's in `/opt/cipi/docker/<name>/compose.yml` if you want to see it:

| You wrote | What runs | Why |
| --- | --- | --- |
| `ports: ["3000"]`, `"8080:80"`, `"0.0.0.0:80:80"` | A port of Cipi's range on `127.0.0.1`: `127.0.0.1:20105:3000` — the same after every update | Docker's port rules are read before ufw's: a port on every address is public, whatever the firewall says |
| Nothing about limits | `mem_limit` (512 MB unless `--memory`), `cpus` (1 unless `--cpus`), a limit of processes | A container that goes wrong can't take the sites down. One that sets its own limits keeps them |
| `./data:/data` | `/var/lib/cipi/docker/analytics/project/deploy/data:/data` | Everything of the project lives in its folder |
| `build: .` | Built here, named `cipi-analytics-umami:local` | Images it builds don't collide with anyone else's |
| `container_name:`, `profiles:` | Left out | Names are the project's; profiles nobody asked for don't run |
| — | `no-new-privileges`, logs capped at 10 MB × 3, `restart: unless-stopped` unless it says otherwise | The same for every container on the server |

## What it refuses, and how to fix each {#refused}

Before anything starts, the file is read by Compose **as the user `nobody`** — so an `env_file` or `include` that points at one of root's files isn't read at all — and checked against a list of what a container may set. Everything refused is said, line by line, and nothing runs until the whole file is taken:

```bash
$ sudo cipi docker add tools --compose=compose.yml
→ Checking compose.yml...
  - web: privileged — never
  - web: /var/run/docker.sock — a folder of the server: a project mounts its own folders (./data) or its volumes
  - worker: cap_add — not taken
  - volume uploads: driver_opts — not taken
[ERROR] 'tools' is not added — what its compose file asks is above
```

| Refused | What to do instead |
| --- | --- |
| A bind mount outside the project — `/srv/uploads:/data`, `../shared:/x` | A folder of the project (`./uploads:/data`) or a named volume |
| `/var/run/docker.sock` | Nothing: a container with Docker's socket is root on the server. A tool that wants it (Portainer, Watchtower, Traefik's Docker provider) doesn't belong on a shared server |
| `privileged`, `cap_add`, `devices`, a GPU | Most images that ask for `NET_ADMIN` or `SYS_ADMIN` don't need it for what you use them for: try without. If they really do, they don't belong beside your sites |
| `network_mode: host` | Publish its ports (`ports: ["8080"]`); containers of the same project reach each other by service name |
| `pid: host`, `ipc: host`, `security_opt: seccomp=unconfined` | Leave them out |
| A volume with `driver_opts`, `external`, another project's network | Volumes and networks of the project's own (`volumes: {db: {}}`) |
| `build` with a context outside the project, `network: host`, `ssh`, build secrets | Build from the project's folder; put what the build needs in it |

A key Cipi doesn't know yet — Compose adds some every year — is refused too, until it has been looked at. It's the safe default for a file that comes from a repository more people can write to.

## Check before it runs {#stage}

To see what a file would do without running anything — before merging a change to the repository, or from the panel:

```bash
$ sudo cipi docker stage tools --env=APP_KEY=… < compose.yml
✓ The compose file is taken: web (nginx:1.27), cache (redis:7-alpine)
  cipi docker add tools --compose=staged [--memory=…] [--cpus=…] [--app=…] [--env=…]
```

In the panel it's the **Compose** tab of **Server → Docker → Add a service**: paste the file or load it, press **Check**, and the server answers with what it would run or each thing it won't take. **Add** opens only for what was checked — change one character, and it asks for a check again.

## Reaching it {#reach}

From an app on the same server, the project is at `127.0.0.1:<port>` — put it in the app's `.env` once; the port doesn't change across updates:

```bash
$ sudo cipi docker show analytics
analytics — running
  From        git@github.com:acme/analytics-stack.git (main), deploy/compose.yml
  db          running      postgres:16-alpine
  umami       running      ghcr.io/umami-software/umami:postgresql-latest
  Ports       umami 127.0.0.1:20105 → 3000 (this server only)
```

From your browser, don't open its port. Either an SSH tunnel for yourself:

```bash
$ ssh -L 3000:127.0.0.1:20105 cipi@your-server     # then http://localhost:3000
```

or, for the team, behind an app's domain with [a proxy](/docs/redirects-proxies) and [basic auth](/docs/basic-auth) — the certificate, Shield and the WAF of that app come with it.

## Updates and pinned versions {#updates}

```bash
$ sudo cipi docker pull analytics
→ Reading git@github.com:acme/analytics-stack.git (main) again...
→ Checking deploy/compose.yml...
→ Pulling and building...
✓ 'analytics' runs the repository as it is now, its images as they are now
```

`pull` reads the repository again, **checks the file again**, pulls the images and rebuilds. If the new file asks for something refused, or a build fails, the project keeps running as it was — the old compose file is put back. So the repository is where versions are decided: pin images to a version (`postgres:16-alpine`, a release tag of the tool rather than `latest`), change the tag in a commit, and `pull`. From the panel it's *Update from the repository*.

## Data and backups {#data}

A project's named volumes and its folder stay when it's removed (`sudo cipi docker remove analytics`), and come back if it's added again with the same name; `--purge` deletes them, with its deploy key. They are **not in Cipi's backups**. For a database that matters, dump it on a schedule of your own:

```bash
$ sudo docker exec cipi-analytics-db-1 pg_dump -U umami umami | gzip > /home/cipi/backups/umami-$(date +%F).sql.gz
```

— or let the tool use a database Cipi runs natively, which is backed up with the server.

## From the panel, the API, cipi-cli {#panel}

Everything above is in **Server → Docker**: the four tabs of *Add a service* (Preset, Image, Compose for a compose file, Git for a repository with its deploy key), a project's containers and the state of each, its logs all together or one container at a time, **Private registries** to sign in and out. Through [the API](/docs/api#endpoints-docker) it's `POST /api/docker/services` with `git` or `staged`, `PUT /api/docker/staged/{name}` for the check; in [cipi-cli](/docs/cli-client), `docker stage`, `docker add --git=`, `docker key`, `docker login --password-stdin`. A compose file or a folder *of the server* is the shell's only: from outside, a project comes from a repository or from the file that was sent and checked.
