# Node.js

> Official, checksum-verified Node.js LTS builds for Node apps and Laravel asset builds: pick a version per app and upgrade every app on a major at once.

URL: https://cipi.sh/docs/nodejs · Last updated: 2026-11-28 · Section: Server & runtime

Official Node.js builds for [Node apps](https://cipi.sh/docs/node-apps) and for Laravel asset builds. Every download is verified against nodejs.org's `SHASUMS256.txt`; only even (LTS) majors are offered.

## Commands

```bash
$ sudo cipi node install 24       # x64 or arm64, checksum-verified
$ sudo cipi node list             # majors, default, apps on each
$ sudo cipi node upgrade 22 --restart  # latest patch; SSR apps restart blue/green
$ sudo cipi node default 22       # server-wide Node for builds, app run, deploy.post
$ sudo cipi node default system   # back to the distribution package
$ sudo cipi node remove 20        # refused while in use
```

## Which Node is used

| Layer | Picks the Node used by |
| --- | --- |
| Server default (`sudo cipi node default`) | Laravel `--node-build`, `sudo cipi app run … npm`, `deploy.post`, new Node apps |
| Per Laravel app (`sudo cipi app edit myapp --node-version=24`) | That app's builds only |
| Per Node app (`--node-version`) | That app's runtime |

Runtimes live in `/opt/cipi/node/<version>` behind an atomic symlink per major, so `sudo cipi node upgrade` moves every app on that major at once. Files you installed yourself in `/usr/local/bin` are never overwritten. The panel can install, upgrade and remove runtimes and choose the server default too (ability `node-runtimes-manage`), and restart Node apps.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
