---
title: "The real visitor IP behind Cloudflare, a CDN, a load balancer or a tunnel"
seo_title: "Real visitor IP in Nginx and Laravel behind a proxy or CDN | Cipi"
description: "Why every visitor looks like the same address once a CDN, a load balancer or a tunnel is in front of your server, what breaks because of it (logs, rate limits, bans, Laravel's request ip), and how to fix it in Nginx for Cloudflare, Fastly, bunny.net, CloudFront, your own proxy, ngrok or Tailscale Funnel and the PROXY protocol — safely, so nobody can fake an address."
seo_description: "Get the real visitor IP behind Cloudflare, a CDN, a load balancer or a tunnel: one command per proxy in Nginx, and what changes for Laravel and WordPress."
lead: "Put anything in front of a server and every request arrives from that thing. One visitor in the logs, one address for every rate limit, and a ban that takes down the whole site. The fix is one command — if you pick the right one."
category: ops
order: 10
published: 2026-12-18
updated: 2026-12-18
howto: yes
keywords: real ip nginx cloudflare, x-forwarded-for nginx set_real_ip_from, laravel trusted proxies, real ip behind load balancer, proxy protocol nginx, tailscale funnel real ip, ngrok real ip nginx, cloudfront real ip, bunny cdn real ip
docs:
  - real-ip
  - nginx
  - balancer
  - shield
  - crowdsec
related:
  - cloudflare-proxy-ssl-wildcard
  - crowdsec-laravel-server
  - load-balance-laravel-two-servers
faq:
  - Why can't Nginx just read X-Forwarded-For from everyone? | Because anyone can send that header. A visitor could write any address — skip a rate limit, get past an IP rule, get someone else banned. Nginx must believe the header only from your proxy's addresses.
  - Do I still need Laravel's TrustProxies? | For the address, no — with real-ip on, PHP's REMOTE_ADDR is already the visitor, so `$request->ip()` is right without a list to maintain. Keep TrustProxies for the scheme: behind a proxy that ends TLS, Laravel still needs `X-Forwarded-Proto` to build https URLs.
  - I use Tailscale or NetBird. Which source do I pick? | None. A device of your mesh connects to the server with its own mesh address: Nginx already sees who it is. Only Tailscale Funnel, which publishes a site to the internet through Tailscale's relays, is a tunnel.
  - Can I have Cloudflare for one site and a load balancer for another? | One source per server: Nginx reads the address from one place. If the two really must share a server, put the load balancer behind Cloudflare too, or use the PROXY protocol for the balancer on its own port.
  - How do I check that it works? | `sudo cipi nginx real-ip status`, then load a page and look at the app's access log (`sudo cipi app logs shop --type=nginx`, or `sudo cipi traffic shop --range=1h` for the busiest addresses): the address should be yours, not the proxy's.
  - What if my CDN isn't on the list? | `sudo cipi nginx real-ip url https://…` reads a list of addresses from a URL every night — most CDNs publish one.
---
A request that passes through a proxy reaches your server **from the proxy's address**. That one fact quietly breaks four things:

| | What you see | What it costs |
| --- | --- | --- |
| **Logs** | Every line has the same address | You can't tell a visitor from an attacker |
| **Rate limits** | All visitors are counted as one | The limit either blocks everybody or nobody |
| **Bans** (Fail2ban, CrowdSec) | The "attacker" is your CDN | One ban takes the whole site down |
| **Your app** | `$request->ip()` is the proxy | Wrong audit logs, wrong geolocation, wrong throttling |

The proxy knows the real address and passes it along — in a header, or with the PROXY protocol. Nginx only has to be told **who to believe** and **where to look**.

## 1. Which one are you behind? {#which}

```bash
$ sudo cipi nginx real-ip sources
```

| In front of the server | Command |
| --- | --- |
| Cloudflare — proxy (orange cloud) or Tunnel | `sudo cipi nginx real-ip cloudflare` |
| Fastly, bunny.net, Amazon CloudFront | `sudo cipi nginx real-ip fastly` · `bunny` · `cloudfront` |
| Another CDN that publishes its addresses | `sudo cipi nginx real-ip url https://cdn.example.com/ips.txt` |
| Your own load balancer or reverse proxy (HAProxy, Nginx, a cloud load balancer, a Cipi balancer) | `sudo cipi nginx real-ip proxy 10.0.0.5` |
| A tunnel agent **on this server** — ngrok, Tailscale Funnel, frp | `sudo cipi nginx real-ip tunnel` |
| A load balancer that forwards TCP | `sudo cipi nginx real-ip proxy-protocol 10.0.0.5` |
| Tailscale or NetBird as a private network | Nothing: there is no proxy |

Not sure? Look at an access log before changing anything:

```bash
$ sudo tail -n 20 /var/log/cipi-apps/shop/nginx-access.log
```

If every line starts with the same address, or with a handful from the same range, that's your proxy. `whois` on it says whose it is.

## 2. Turn it on {#on}

```bash
$ sudo cipi nginx real-ip proxy 10.0.0.5
$ sudo cipi nginx real-ip status
```

For a CDN, Cipi downloads the list of addresses the CDN publishes and **reads it again every night**: CDNs add ranges, and a list that goes stale silently brings the problem back for part of your visitors. A night when the list can't be read leaves the old one in place.

For your own proxy, give the address it connects **from**. On a private network between the two machines, that's the private one.

## 3. Check {#check}

Load a page from your phone on mobile data, then:

```bash
$ sudo tail -n 5 /var/log/cipi-apps/shop/nginx-access.log
$ curl -s https://ifconfig.me        # from the phone's browser: the address you should see in the log
```

In Laravel:

```php
Route::get('/whoami', fn (Request $request) => $request->ip());   // remove after the test
```

## What you can now trust {#trust}

Once the address is right, the things built on it are right:

- [Rate limits and IP rules](/guides/waf-rate-limiting-laravel-wordpress) count real visitors.
- [CrowdSec](/guides/crowdsec-laravel-server) bans the visitor — and Cipi puts the proxy's own addresses on its never-ban list, because a ban on a proxy is a ban on everyone behind it. (Cipi refuses to enable CrowdSec behind Cloudflare until this is set up, for that reason.)
- [Analytics](/docs/analytics) shows real countries and real returning visitors.
- Your app's own throttling (`RateLimiter::for(…)->by($request->ip())`) works per visitor.

## Laravel: what's left to configure {#laravel}

With real-ip on, **the address is solved below Laravel**: PHP-FPM gets the visitor as `REMOTE_ADDR`. What a proxy that ends TLS still changes is the *scheme* — Laravel sees plain HTTP and may build `http://` links. That is what `TrustProxies` is for:

```php
// bootstrap/app.php (Laravel 11 and later)
->withMiddleware(function (Middleware $middleware) {
    $middleware->trustProxies(at: ['10.0.0.5'], headers: Request::HEADER_X_FORWARDED_PROTO | Request::HEADER_X_FORWARDED_HOST);
})
```

Trust the proxy for the **scheme and the host**, and leave `X-Forwarded-For` out of it: Nginx already used it, and reading it twice is how wrong addresses come back.

WordPress has the same split. The address is right without a plugin; for HTTPS behind a proxy that ends TLS, the usual lines in `wp-config.php`:

```php
if (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') { $_SERVER['HTTPS'] = 'on'; }
```

## A load balancer that speaks TCP {#proxy-protocol}

A TCP load balancer can't add a header: it doesn't speak HTTP. It uses the **PROXY protocol** instead — one line in front of the connection saying who the visitor is.

```bash
$ sudo cipi nginx real-ip proxy-protocol 10.0.0.5 --port=8443
```

A port that expects that line refuses a connection without it, so Cipi leaves 443 alone: every HTTPS app answers on **a second port too** (8443 here), opened in the firewall to the balancer and to nobody else. Point the balancer at that port, with the PROXY protocol on, and you're done. Visitors who reach 443 directly are served as before.

## Meshes are not proxies {#mesh}

With Tailscale or NetBird, your laptop reaches the server as `100.x.y.z` — its own address on the mesh. There's nothing to translate, and nothing to configure. The two exceptions:

- **Tailscale Funnel** exposes a local port to the public internet through Tailscale's relays. To Nginx, every visitor comes from the Funnel agent on `127.0.0.1`: `sudo cipi nginx real-ip tunnel`.
- **A subnet router or an exit node** in front of the server rewrites addresses. Turn that off on the router (Tailscale: `--snat-subnet-routes=false`) rather than working around it in Nginx.

## Going back {#off}

```bash
$ sudo cipi nginx real-ip off
```

Nginx sees the address of each connection again. Do this when you remove the proxy — a header that is still believed from addresses that are no longer yours is a door left open.
