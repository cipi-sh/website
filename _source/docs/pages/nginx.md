@section cli-nginx

Cipi runs Nginx from nginx.org's mainline repository, hardened and kept patched. This page covers the security report, upgrades, the default server, HTTP/2 and HTTP/3, the visitor's address behind Cloudflare and an app's own directives. The cache of whole pages — Nginx answering without running PHP — has [a page of its own](/docs/page-cache).

<cipi-term name="nginx-security"></cipi-term>

## Security report {#nginx-security}

```bash
$ sudo cipi nginx security
```

| Reports | Why it matters |
| --- | --- |
| Installed version vs. the oldest with every known fix | Are you exposed to a published CVE? |
| Whether the running binary is the one on disk | An upgrade isn't real until the old workers are gone |
| Whether HTTP/2 and HTTP/3 are on, and who turned them on | Most recent Nginx CVEs are in that code: off, they can't be reached |
| Whether Nginx is still updated every night while one of them is on | From then on its fixes matter here |

Cipi's vhosts use `listen 443 ssl;`: HTTP/1.1 over TLS, with [HTTP/2 and HTTP/3 off until you turn them on](#protocols). That removes a whole class of vulnerabilities from a standard Cipi server. [How Cipi handled the nginx 1.31.9 CVEs](/guides/php-nginx-cve-patching) walks through a real case.

## Upgrades {#upgrade}

Nginx is excluded from unattended upgrades so it never restarts unexpectedly. Patch it on your terms:

```bash
$ sudo cipi nginx upgrade [--yes]  # now
$ sudo cipi autoupdate on nginx   # or nightly, automatically
```

```flow
apt upgrade nginx | your nginx.conf kept
> Nginx is upgraded with apt; your `nginx.conf` and every vhost are kept.
nginx -t | must pass
> `nginx -t` must pass with the new binary before anything reloads. If it fails, the old Nginx keeps running.
Reload | graceful
> A graceful reload: new workers start, old ones finish their requests. No connection is dropped.
Check binary | restart if old workers linger
> Cipi checks that the running binary is the new one, and restarts if old workers linger, so the fix is really active.
```

If a long-lived connection (a WebSocket) keeps an old worker on the replaced binary, Cipi restarts Nginx instead of reloading (well under a second of interruption). A server found on Ubuntu's archive Nginx is moved to nginx.org mainline in one simulated-first transaction: if anything can't be done, nothing changes.

## Default server {#default-server}

```bash
$ sudo cipi nginx default-server status|on|off
```

On by default: requests for unknown hostnames, on HTTP and HTTPS, get an empty reply (444) instead of reaching one of your apps or a tenant resolver.

## Names under another app's wildcard {#wildcards}

```bash
$ sudo cipi nginx wildcards [--json]
$ sudo cipi nginx wildcards sync
```

With `*.example.com` on one app and `crm.example.com` on another, Nginx prefers the exact name only among the sites that listen on the same socket. Until `crm` has a certificate its site is not on 443, and HTTPS for it would be answered by the wildcard's app. Cipi holds such names on 443 — the handshake is refused — and this command lists them, each with the wildcard above it and the command that gives it HTTPS. `sync` writes the list again after a vhost was edited by hand. More, with examples: [another app on a name under the wildcard](/docs/wildcard-domains#exact-names).

## HTTP/2 and HTTP/3 {#protocols}

A server Cipi installs answers HTTP/1.1 over TLS, and Nginx's HTTP/2 and HTTP/3 code — where most of its recent security fixes were — can't be reached at all. That stays the default. When you want them, each is one setting for the whole server, from the terminal or [the panel](#protocols-panel):

```bash
$ sudo cipi nginx http2 on       # every HTTPS site of the server
$ sudo cipi nginx http3 on       # every app with a certificate, over QUIC on 443/udp
$ sudo cipi nginx http3 status   # the same for http2; --json for scripts
$ sudo cipi nginx http3 off      # the same for http2
```

| | HTTP/2 | HTTP/3 |
| --- | --- | --- |
| **Who answers it** | Every HTTPS vhost: the apps, the panel, its API | Every app with a certificate. The panel and its API stay on TCP |
| **What Cipi writes** | One file, `/etc/nginx/conf.d/cipi-http2.conf` (`http2 on;`). No vhost changes | `/etc/nginx/conf.d/cipi-http3.conf`, which holds the QUIC socket and refuses a connection that names no app; in each app vhost, `listen 443 quic;` and the `Alt-Svc` header |
| **Firewall** | Nothing: the same port 443 | 443/udp opened in UFW as HTTP/3's own rule, closed again by `off` |
| **A visitor who can't use it** | Gets HTTP/1.1, as before | Gets HTTP/2 when it's on, HTTP/1.1 otherwise |
| **When a vhost is written again** | Nothing to keep | The lines are written again with it (a new alias, a PHP switch, the page cache), and an app answers HTTP/3 from the moment it gets its certificate |

Usually you turn on both: HTTP/3 alone works, but a visitor whose network blocks UDP then falls back to HTTP/1.1. A browser's first request is always over TCP — it reads `Alt-Svc` there and uses HTTP/3 from the next one — so the gain is for whoever comes back, and it is largest on phones and unsteady networks.

```flow
Check | can it, should it
> Refused on an Nginx that can't do it (the build of Ubuntu's archive) or that lacks the latest security fixes: with HTTP/2 or HTTP/3 on, those fixes are what a stranger reaches. `sudo cipi nginx upgrade` first.
Write | conf.d and the app vhosts
> The file in `conf.d`, and for HTTP/3 the lines in every app vhost that has a certificate. HTTP/2 or QUIC you already configured by hand is found and named, never written over.
nginx -t | must pass
> Nginx tests the whole configuration. Refused: every file goes back as it was and you get Nginx's reason.
Reload | graceful
> Passed: a graceful reload, no connection over TCP dropped.
Check the port | HTTP/3 only
> `nginx -t` can't see a port another program holds. After the reload Cipi asks who listens on 443/udp: if it isn't Nginx, every file goes back.
```

| | |
| --- | --- |
| **A firewall in front of the server** | Your provider's firewall (a cloud firewall, a security group) has to let 443/udp through too: UFW is only the server's own. `status` says when UFW isn't active |
| **Behind Cloudflare** | A proxied domain gets HTTP/2 and HTTP/3 from Cloudflare's edge, whatever the server speaks: turning them on here changes nothing for it |
| **With [Zero Trust](/docs/zero-trust)** | A lock that closes 80/443 closes 443/udp with them, and the unlock opens it again. Turned on under a lock, HTTP/3 is ready in Nginx and the port stays closed; `status` says who holds it |
| **What's left alone** | The panel and its API (HTTP/2 reaches them, HTTP/3 doesn't), an app without a certificate, and a vhost on HTTPS that isn't written the way Cipi writes it — named by `on` and by `status` |
| **A reload** | New workers take over 443/udp, and an HTTP/3 connection open at that moment can be cut: the browser opens it again. Connections over TCP finish on their old worker |
| **Bans** | [`sudo cipi firewall block`](/docs/firewall#block) and [CrowdSec](/docs/crowdsec) refuse every protocol to an address, 443/udp included. Fail2ban's bans are over TCP — the SSH port, and every TCP port for a repeat offender — so they don't keep an address from the sites over HTTP/3 |
| **Staying patched** | With one of them on, Nginx's HTTP/2 and HTTP/3 fixes matter on this server. The [nightly update](#upgrade) installs them; if you turned it off, `on` and [`sudo cipi nginx security`](#nginx-security) say so |
| **An Nginx you can't update yet** | `sudo cipi nginx http3 on --force` (the same for `http2`) turns it on over an Nginx that lacks the latest fixes or comes from Ubuntu's archive — not over one that can't do it. At the server's terminal only: the panel and the API never force it. [`sudo cipi nginx security`](#nginx-security) shows it in red until Nginx is updated |
| **Checking it from outside** | `curl -sI --http2 https://example.com` answers `HTTP/2 200` and, with HTTP/3 on, an `alt-svc` header. `curl -sI --http3-only https://example.com` answers `HTTP/3 200`, if your curl is built with HTTP/3. In a browser, the Network panel's *Protocol* column reads `h2` or `h3` |

### From the panel {#protocols-panel}

The server's [Firewall tab](/docs/firewall#panel) has an **HTTP/2 and HTTP/3** card: **Turn on** and **Turn off** for each, asked first. For HTTP/3 it shows how many apps on HTTPS answer it and where 443/udp stands. It takes **Manage** on the server.

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/firewall-protocols-light.webp" width="752" height="487" alt="HTTP/2 and HTTP/3 card, both on: HTTP/2 for every HTTPS site of the server; HTTP/3 answered by 8 of 8 apps on HTTPS over QUIC on 443/udp, closed here with 80/443 while Zero Trust keeps them to Cloudflare; Turn off next to each" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/firewall-protocols.webp" width="752" height="487" alt="HTTP/2 and HTTP/3 card, both on: HTTP/2 for every HTTPS site of the server; HTTP/3 answered by 8 of 8 apps on HTTPS over QUIC on 443/udp, closed here with 80/443 while Zero Trust keeps them to Cloudflare; Turn off next to each" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>The Firewall tab's HTTP/2 and HTTP/3 card, both on.</figcaption>
</figure>

| | |
| --- | --- |
| **HTTP/3's port** | *Open in this firewall*; *closed with 80/443* by the Zero Trust lock that holds them, named; *not filtered* when no firewall is active on the server; or *closed*, in red, with **Check it again** — the server goes over the vhosts and the port once more. In the rules list 443/udp reads *HTTP/3*: it closes when HTTP/3 is turned off |
| **Not offered** | Where the server would refuse: an Nginx to update first (the card says so, with the command), one that can't do it, QUIC already set up by hand. A refusal of the server — Nginx refusing the configuration, 443/udp held by another program — is shown as the server said it |
| **API, SDK, cipi-cli** | `protocols` in `GET /api/firewall`; `PUT` and `DELETE /api/firewall/http2` and `/api/firewall/http3` ([endpoints](/docs/api#endpoints-firewall)); `$cipi->protocols()` in the [PHP SDK](/docs/php-sdk#server); `cipi-cli nginx http2` and `cipi-cli nginx http3` from your laptop ([cipi-cli](/docs/cli-client#nginx)) |

## Behind Cloudflare: the visitor's real IP {#real-ip}

> [!note] Behind something else — a load balancer, [a Cipi balancer](/docs/balancer), Fastly, bunny.net, CloudFront, a tunnel like ngrok or Tailscale Funnel, the PROXY protocol — there is a source for each: [the visitor's real IP](/docs/real-ip). What follows is Cloudflare's.

A domain proxied by Cloudflare (the orange cloud) reaches Nginx from Cloudflare's addresses: the access log, Fail2ban, CrowdSec and your app all see Cloudflare instead of the visitor. One command fixes it for the whole server, or one button in the [panel](#real-ip-panel):

```bash
$ sudo cipi nginx real-ip cloudflare  # on
$ sudo cipi nginx real-ip status    # --json for scripts
$ sudo cipi nginx real-ip off       # back to the address of each connection
```

| | |
| --- | --- |
| **What it does** | Gives Nginx Cloudflare's IPv4 and IPv6 ranges and `CF-Connecting-IP`: a request from one of the ranges gets the visitor's address |
| **Why it can't be forged** | A request from anywhere else keeps the address of its connection, so sending the header straight to your server does nothing. Domains not behind Cloudflare are unaffected |
| **In the app** | With PHP-FPM the visitor's address is `REMOTE_ADDR`: `$request->ip()`, rate limiting and login throttling work with no change in Laravel. Octane and Node apps get it in `X-Forwarded-For`, as they already do for a direct visitor |
| **Fail2ban and CrowdSec** | Never ban Cloudflare's ranges (that would take every proxied site down), and `sudo cipi crowdsec enable` no longer needs `--force` behind the proxy |
| **Kept current** | The ranges are Cloudflare's public list — no token — fetched again every night; if the fetch fails, the previous ones stay |

`nginx -t` runs before the reload: if Nginx refuses (another `real_ip_header` in your `nginx.conf`, say), the file is taken back and you get Nginx's reason. A `real_ip` configuration Cipi didn't write is left alone.

> [!info] A firewall ban stops direct connections only. A visitor who comes through Cloudflare is blocked at Cloudflare (WAF rules), not on the server. With a [Zero Trust tunnel](/docs/zero-trust), `sudo cipi zt enable` already sets the same thing and the two share one file.

### Only Cloudflare reaches 80 and 443 {#real-ip-lock}

With real IP on, a request that comes straight to the server is treated as what it is: a direct visitor. The lock closes that door: ports 80 and 443 answer Cloudflare's ranges only, so nobody goes around its proxy, its WAF and its rate limits.

```bash
$ sudo cipi nginx real-ip lock        # 80/443 from Cloudflare only
$ sudo cipi nginx real-ip unlock      # open to everyone again
$ sudo cipi nginx real-ip status      # says whether it is locked
```

| Before it locks | |
| --- | --- |
| Certificates that renew over HTTP | Let's Encrypt could no longer reach port 80. The apps that renew that way are named and the lock is refused: move them to [Cloudflare DNS](/docs/ssl#validation), or to [a certificate of your own](/docs/ssl#custom) |
| Names that do not go through Cloudflare | DNS only, or pointing somewhere else: they would stop answering. They are named, and the lock is refused |
| `--force` | Locks anyway |
| The firewall | The rules are UFW's, written again every night with Cloudflare's ranges |
| Zero Trust | A server with a [tunnel](/docs/zero-trust) has a lock of its own: `sudo cipi zt lock http` |

`sudo cipi nginx real-ip off` is refused while the lock is on: unlock first.

### From the panel {#real-ip-panel}

The server's [Firewall tab](/docs/firewall#panel) has a **Cloudflare real IP** card: **Turn on**, **Fetch the ranges again** and **Turn off**, with the ranges trusted, when they were fetched and who keeps it on. It takes **Manage** on the server.

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/firewall-real-ip-light.webp" width="752" height="441" alt="Cloudflare real IP card: on, header CF-Connecting-IP, 22 trusted ranges fetched every night, kept by this setting, Fetch the ranges again and Turn off" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/firewall-real-ip.webp" width="752" height="441" alt="Cloudflare real IP card: on, header CF-Connecting-IP, 22 trusted ranges fetched every night, kept by this setting, Fetch the ranges again and Turn off" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>The Firewall tab's Cloudflare real IP card, on.</figcaption>
</figure>

| | |
| --- | --- |
| **Turning it off** | Only when this setting alone keeps it on: with [Zero Trust](/docs/zero-trust) the card says it stays on until the tunnel is disabled. With Fail2ban or CrowdSec running the panel asks first, saying why: a domain still proxied would turn every visitor into one of Cloudflare's addresses, and a ban would hit Cloudflare and the sites behind it |
| **Never through Cloudflare** | The API refuses to turn it off (`409`) when the panel reaches the server's API through Cloudflare: from then on the API would see Cloudflare instead of the panel, outside its [IP allowlist](/docs/api#cipi-api-ip-whitelist). Turn it off at the server |
| **API** | `real_ip` in `GET /api/firewall`; `PUT` and `DELETE /api/firewall/real-ip`, `POST /api/firewall/real-ip/refresh` ([endpoints](/docs/api#endpoints-firewall)) |

@section nginx-config

## Your own directives {#custom}

Cipi generates each vhost (`/etc/nginx/sites-available/myapp`) and writes it again whenever aliases, PHP, SSL, basic auth, redirects or proxies change — so an edit of that file never lasts. What lasts is a text of your own per app: Cipi keeps it and includes it in the app's server block.

```bash
$ sudo cipi nginx edit myapp               # in $EDITOR; tested and live when you save
$ sudo cipi nginx show myapp               # --json for scripts
$ sudo cipi nginx set myapp --file=myapp.conf  # the same from a file (- for stdin)
$ sudo cipi nginx reset myapp              # remove them
```

```nginx
client_max_body_size 512M;

location ^~ /downloads/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
    access_log off;
}

location ~* \.(?:woff2?|ttf)$ {
    add_header Access-Control-Allow-Origin "*";
    expires 1y;
}
```

| | |
| --- | --- |
| **Where it lives** | In the app's settings, so it follows [`sudo cipi sync`](/docs/sync), and in `/etc/nginx/cipi-custom/myapp.conf`, included before `location /` in every kind of vhost: Laravel, Octane, custom, Node |
| **What it's for** | Headers, browser caching, upload size, timeouts, rewrites, `location` blocks of your own. For caching whole pages in Nginx use [`sudo cipi cache`](/docs/page-cache), which writes and maintains it |
| **What it can't do** | Redefine a location Cipi already defines (`/`, `\.php$`, the ACME path): Nginx says *duplicate location* and nothing changes. For reverse proxies and redirects use [`sudo cipi proxy` and `sudo cipi redirect`](/docs/redirects-proxies) |
| **Limits** | 32 KB per app. A suspended app keeps its text; it's back in the vhost when you unsuspend |

```flow
Save | your text
> The text is saved with the app's settings and its vhost is written again with the `include`.
nginx -t | must pass
> Nginx tests the whole configuration. If it's already broken before your change, Cipi stops and touches nothing.
Reload | graceful
> Passed: a graceful reload, no connection dropped.
Refused | everything back
> Failed: the settings and the vhost go back to what they were and you get Nginx's reason by line (`line 3: unknown directive "foo"`). `sudo cipi nginx edit` offers the editor again on your text.
```

### From the panel, the API, the SDK and cipi-cli {#custom-api}

The same text can be read and replaced from the [web panel](/docs/gui-overview) — the app's **Routing** tab, *Nginx directives*, for whoever has Manage on the server — through the [API](/docs/api#endpoints-nginx) (`GET`, `PUT`, `DELETE /api/apps/{name}/nginx`), the [PHP SDK](/docs/php-sdk#domains) (`$cipi->nginx()`) and [cipi-cli](/docs/cli-client#nginx) from your laptop (`cipi-cli nginx edit myapp` opens your own editor). In the panel a refused text is listed with its reasons and stays in the form to fix.

> [!security] Through the API — so from the panel, the SDK and cipi-cli too — **a subset of Nginx's language** is accepted, and the server decides, not the client. With the whole language a token would be root: Nginx opens an `access_log` or `error_log` path and reads an `include` as root, `server_name` takes another app's domain, `listen` opens a port, a `*_pass` reaches another app's PHP socket or a database on the loopback.

| From the API | |
| --- | --- |
| **Accepted** | `location`, `if`, `return`, `rewrite`, `set`, `try_files`, `error_page`, `add_header`, `expires`, `gzip*`, `client_max_body_size` and the timeouts, `allow` / `deny`, `autoindex`, `types`, `sub_filter`, the `fastcgi_*` and `proxy_*` buffers and timeouts, `access_log off`, `auth_basic off`, `root` and `alias` under `/home/myapp/` |
| **Refused** | A log path, `include`, `listen`, `server_name`, every `*_pass`, certificates, `auth_basic_user_file`, a path outside the app's home, and anything not on the list — by name, with its line |
| **The whole language** | `sudo cipi nginx edit myapp` at the server, as root |

`sudo cipi nginx set myapp --file=… --strict` applies the API's check at the terminal, to try a text before sending it from a script.
