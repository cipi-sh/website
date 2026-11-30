# Reverb WebSockets

> Enable Laravel Reverb WebSockets behind the app's own domain and certificate: no extra port to open, no second certificate, credentials generated for you.

URL: https://cipi.sh/docs/reverb · Last updated: 2026-11-28 · Section: Apps

Laravel Reverb is Laravel's own WebSocket server. Cipi runs it behind the app's own domain and certificate: no extra port to open, no second certificate, no credentials to invent.

Laravel Reverb:

```console
$ sudo cipi app reverb enable shop
→ Supervisor process, Nginx /app proxy, REVERB_* keys
✓ Reverb enabled on 127.0.0.1:9000
$ sudo cipi deploy shop
✓ Deploy completed (release 135, 52s)
```

```bash
$ sudo cipi app reverb enable myapp
$ sudo cipi app reverb status myapp
$ sudo cipi app reverb disable myapp
```

## What enable sets up

1. **Browser** — wss://myapp.com/app/{key}
   The browser opens a WebSocket to `wss://myapp.com/app/{key}`: same domain as the app, standard port 443.
2. **Nginx** — same domain, same certificate
   Nginx recognizes the WebSocket paths and proxies them, using the app's own certificate. No extra port to open.
3. **Reverb on 127.0.0.1** — port 9000–9099
   Reverb runs on `127.0.0.1`, on a port Cipi picks between 9000 and 9099, not exposed to the internet.
4. **Supervisor** — myapp-reverb, as the app user
   Supervisor runs Reverb as the app's user and restarts it if needed.

| Piece | Detail |
| --- | --- |
| Port | A free local port; Reverb never listens publicly |
| Process | `artisan reverb:start` under Supervisor; log in `~/logs/reverb.log` |
| Nginx | Proxies only `/app/{key}` (handshake) and `/apps/{id}/…` (broadcast API) |
| `.env` | `REVERB_*` credentials generated once and never rotated, plus `VITE_REVERB_*` for the front-end |
| Limits | 65 535 open files for Supervisor and Nginx, so thousands of clients can stay connected |

Running `enable` again is safe: it keeps port and credentials, re-derives host and scheme, and fills in missing keys. Laravel apps only.

## End to end

```bash
# in your project, then commit
$ composer require laravel/reverb && php artisan install:broadcasting
# on the server
$ sudo cipi app reverb enable myapp
$ sudo cipi ssl install myapp   # wss:// instead of ws://
$ sudo cipi deploy myapp        # Vite bakes VITE_REVERB_* into the bundle
```

The stock `resources/js/echo.js` reads exactly the variables Cipi writes; nothing to change. **Redeploy after a domain or certificate change** so the bundle picks up the new values.

## ws:// or wss://

| The app has | Clients use |
| --- | --- |
| No certificate | `ws://` on port 80 |
| A certificate | `wss://` on port 443 |
| A wildcard domain | A concrete host (e.g. `www.example.com`); browsers can't open a socket to `*` |

## Status and troubleshooting

```bash
$ sudo cipi app reverb status myapp
 Reverb: enabled 127.0.0.1:9000
 myapp-reverb RUNNING pid 21847, uptime 3 days
 Clients dial: wss://myapp.com:443/app/3f9c1ab27de40518b6c4
 Open files: 65535 (supervisor)
```

| Warning | Fix |
| --- | --- |
| `Missing in .env: …` | Run `sudo cipi app reverb enable myapp` again |
| Certificate present but scheme `http` | `enable` again, then deploy |
| Default open-file limit | `systemctl restart supervisor` (restarts all workers) or enable with `--restart-supervisor` |

> [!WARNING]
> `/app` and `/apps` belong to the WebSocket protocol. An app with its own `/app` or `/apps` routes should run Reverb on a separate subdomain.

## Disable, clone, cipi.yml

`disable` removes the process and the proxy rule and restores the previous broadcast driver (or `log`); credentials stay for a later re-enable. A [clone](https://cipi.sh/docs/manage-apps#cli-app-clone) gets its own port, credentials and host, never production's. In the repository:

```yaml
workers:
  reverb: true
```

## Common problems

| Problem | Fix |
| --- | --- |
| Events never arrive | Broadcasts are queued: make sure a worker runs |

## Questions

| Question | Answer |
| --- | --- |
| Full example? | [Real-time with Reverb](https://cipi.sh/guides/laravel-reverb-websockets). |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
