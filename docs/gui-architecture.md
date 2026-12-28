# Panel architecture

> How the panel works: a Laravel app (cipi/gui) that holds no state about your servers, authenticates to each server's API, submits jobs and polls them.

URL: https://cipi.sh/docs/gui-architecture · Last updated: 2026-12-22 · Section: Web panel

The panel is a standard **Laravel** application distributed as the `cipi/gui` package ([cipi-sh/gui](https://github.com/cipi-sh/gui)). It holds **no state about your servers**: it authenticates to each server's API, submits jobs and polls them. Tear it down and rebuild it elsewhere without touching a managed server. What it keeps of its own are accounts, roles, server connections and, for admins who use them, the credentials of [connectors](https://cipi.sh/docs/gui-connectors).

## Components

| Aspect | Detail |
| --- | --- |
| Framework | Laravel 12 or 13. Since panel 5 (for Cipi 6) the pages are React 19 with shadcn/ui and Tailwind 4, served through Inertia; a page's state is kept on the server, signed, and React draws it. The built assets ship in the package: nothing to build on the server |
| Package | `cipi/gui`, the latest release of [cipi-sh/gui](https://github.com/cipi-sh/gui/releases) (from Cipi 6.0.5; before, the tip of `main`) |
| Install path | `/opt/cipi/gui` |
| Config | `/etc/cipi/gui.json` |
| Isolation | Own FPM pool, `open_basedir` limited to its own directories |
| Auth | Session login, optional TOTP or [passkeys](https://cipi.sh/docs/gui-install#passkeys) (WebAuthn checked by the panel itself), optional OpenID Connect SSO |
| Connectors | Providers' APIs called from the panel over HTTPS; credentials encrypted with `APP_KEY` in `cipi_connector_accounts`, never sent back to the page |
| Jobs | No local queue worker: remote jobs polled through each server's API |

- **Panel (cipi/gui)** — sessions, roles, server connections
- **HTTPS + Bearer token** — one per server, IP allowlist
- **Cipi API (cipi/api)** — queues async jobs
- **cipi CLI via sudoers** — the same code path as SSH

## API coverage

| Area | Endpoints used |
| --- | --- |
| Server | `GET /api/status`; PHP, DB engines, Node runtimes, SSH keys, services, SMTP, search, packages (`POST`/`DELETE /api/packages/{id}` to install and remove), monitor, Zero Trust (`GET /api/zt` with `details`; the mesh network joined, locked and left with `/api/zt/mesh`), `GET /api/disk` and `/api/disk/dbs`, IP allowlist |
| Apps | CRUD, suspend, fix-permissions, basic auth, logs, `.env`, `auth.json`, Artisan, app commands; create with `engine`, `octane`, Node options; webhook rotation; per-app health check |
| Deploy | Deploy, rollback, unlock, `deploy/audit`, `deploy/history`, `GET /api/deploys/last`, `deploy-config` |
| `cipi.yml` | `GET /api/apps/{name}/yml`, `POST …/yml/apply`, `…/yml/auto/enable|disable` |
| Domains | Aliases, www ↔ apex, SSL install and force HTTPS |
| Routing | `/api/apps/{name}/redirect*`, `/api/apps/{name}/proxies` |
| Node | `GET /api/node`, `/api/apps/{name}/node`, SSR restart |
| Search | `GET /api/search`, per-app enable/disable |
| Databases | List, create, back up and [download the dump](https://cipi.sh/docs/databases#download), restore (with chunked upload), rotate password, link to apps; deletion stays on the host CLI |
| Backups | `/api/backups…` profiles, runs, destinations test |
| Firewall | `/api/firewall…`: rules, blocks, bans, the SSH login threshold, CrowdSec on/off and allowlist ([firewall](https://cipi.sh/docs/firewall#panel)), Cloudflare real IP (`/api/firewall/real-ip`), HTTP/2 and HTTP/3 (`/api/firewall/http2`, `/api/firewall/http3`) |
| Jobs | Status, output and parsed `result` (credentials, backup file, webhook token) |
| Cipi 6 | One table of the API's own (`CipiOps`, 174 operations), mirrored in the panel: Shield and the WAF, the Security Scanner, encryption's state, the SSH port, the visitor's real address, balancers, the Optimizer, traffic, analytics, point-in-time recovery, the slow log, WordPress, Docker (presets, images, Compose projects checked by the server, registries), the mail service, the storage, swap, log forwarding. A server below Cipi 6 keeps every other page; each new one says what it needs |

A server with an older API keeps every page it supports; a missing tab says what it needs. Disk sizes are measured when the tab opens, with their own timeout (`CIPI_GUI_HTTP_DISK_TIMEOUT`, 180 s). `sudo cipi ssh apps`, `sudo cipi firewall deny`, the CrowdSec rescue, disk limits and DNS accounts are changed on the host.

## Connectors

The [connectors](https://cipi.sh/docs/gui-connectors) are the one part of the panel that doesn't go through a Cipi server: Cloudflare, DigitalOcean, AWS, Sentry and the rest are called **from the panel's server**, with the account an admin saved. Requests leave from its IP — the address to allow where a provider filters by IP (Namecheap requires it; Cloudflare tokens can). A server behind [Cloudflare Access](https://cipi.sh/docs/zero-trust#service-tokens) is still called through its API, with the service token saved on Connections.

- **Panel (cipi/gui)** — Infrastructure pages, admins
- **HTTPS + the account's credentials** — encrypted at rest
- **Provider API** — Cloudflare, AWS, DigitalOcean, Sentry…

> [!NOTE]
> Prefer the terminal? The [CLI client](https://cipi.sh/docs/cli-client) does the same over the API, and the [WHMCS module](https://cipi.sh/docs/whmcs) automates it for hosting providers.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
