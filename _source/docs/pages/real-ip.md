@section real-ip

Put anything in front of a server — a CDN, a load balancer, a tunnel — and every request arrives **from that thing's address**. The logs show one visitor, a rate limit counts everybody as one, and a ban on "the attacker" is a ban on the whole world. `cipi nginx real-ip` tells Nginx who is in front of it and where the visitor's real address is.

<cipi-term name="real-ip"></cipi-term>

```bash
$ sudo cipi nginx real-ip sources              # what Nginx can be told it is behind
$ sudo cipi nginx real-ip cloudflare           # Cloudflare's proxy or tunnel
$ sudo cipi nginx real-ip proxy 10.0.0.5       # a load balancer or a reverse proxy of yours
$ sudo cipi nginx real-ip tunnel               # an agent on this server: ngrok, Tailscale Funnel, frp
$ sudo cipi nginx real-ip fastly               # or: bunny, cloudfront
$ sudo cipi nginx real-ip url https://example.com/edge-ips.txt
$ sudo cipi nginx real-ip proxy-protocol 10.0.0.5 --port=8443
$ sudo cipi nginx real-ip status               # (--json)
$ sudo cipi nginx real-ip off
```

## Which one {#sources}

| You are behind | Command | The address is read from |
| --- | --- | --- |
| **Cloudflare** (proxy or Tunnel) | `real-ip cloudflare` | `CF-Connecting-IP` |
| **A load balancer or reverse proxy of your own** — HAProxy, another Nginx, a cloud load balancer, [a Cipi balancer](/docs/balancer) | `real-ip proxy <ip\|cidr>…` | `X-Forwarded-For` (or `--header=`) |
| **A tunnel's agent on this server** — ngrok, Tailscale Funnel, frp, a `cloudflared` you run yourself | `real-ip tunnel` | `X-Forwarded-For` (or `--header=`) |
| **Fastly** | `real-ip fastly` | `Fastly-Client-IP` |
| **bunny.net** | `real-ip bunny` | `X-Real-IP` |
| **Amazon CloudFront** | `real-ip cloudfront` | `X-Forwarded-For` |
| **Another CDN** that publishes its addresses | `real-ip url <https://…>` | `X-Forwarded-For` (or `--header=`) |
| **Something that forwards TCP**, not HTTP — a TCP load balancer, a tunnel with the PROXY protocol | `real-ip proxy-protocol <ip\|cidr>…` | The PROXY protocol |
| **Tailscale or NetBird** (a private mesh) | Nothing | A device of the mesh connects with its own address — see [below](#mesh) |

One source for the server: Nginx reads the address from one place. With one on, the others are refused until it is off.

## Why Nginx needs to be told who to believe {#trust}

`X-Forwarded-For` is a header, and anyone can send a header. If Nginx believed it from everybody, a visitor could write any address they like — skip a rate limit, get past an IP rule, or get someone else banned.

So there are always two halves: **who** is believed (the addresses of your proxy, and only those) and **where** the visitor's address is (which header). A request that arrives from anyone else keeps the address of its own connection, and the header it sends is not read.

That's why `proxy` asks for addresses and `tunnel` doesn't: a tunnel's agent runs on the server itself and connects from `127.0.0.1`, so only this machine is believed.

## A proxy or a load balancer {#proxy}

```bash
$ sudo cipi nginx real-ip proxy 10.0.0.5 10.0.0.6
$ sudo cipi nginx real-ip proxy 172.16.0.0/12 --header=X-Real-IP
```

Give the addresses your proxy connects **from** — the private ones if it reaches the server over a private network. Behind [a Cipi balancer](/docs/balancer), this is the command to run on every backend, with the balancer's address.

## A CDN {#cdn}

```bash
$ sudo cipi nginx real-ip fastly
$ sudo cipi nginx real-ip url https://cdn.example.com/ips.txt --header=X-Forwarded-For
$ sudo cipi nginx real-ip refresh        # read the list again now
```

A CDN connects from thousands of addresses, and they change. Cipi reads the list the CDN publishes — Cloudflare's, Fastly's, bunny.net's, CloudFront's from AWS' own ranges — and **reads it again every night**. A list that doesn't arrive, or arrives empty, leaves the one in place: a bad night at the CDN never opens the header to everyone.

`url` is for a CDN that isn't on the list: a URL that answers one address or network per line.

## A tunnel {#tunnel}

```bash
$ sudo cipi nginx real-ip tunnel
```

For an agent that runs on the server and hands requests to Nginx locally: ngrok, Tailscale Funnel, frp. Only `127.0.0.1` is believed.

A Cloudflare Tunnel set up with [Zero Trust](/docs/zero-trust#visitors) needs nothing here: it turns the real address on itself. For a `cloudflared` you run yourself, `sudo cipi nginx real-ip tunnel --header=CF-Connecting-IP`.

## The PROXY protocol {#proxy-protocol}

```bash
$ sudo cipi nginx real-ip proxy-protocol 10.0.0.5 --port=8443
```

A load balancer that forwards **TCP** doesn't speak HTTP, so it can't add a header. The PROXY protocol is how it says who the visitor is: one line in front of the connection.

A listener that expects that line refuses a connection without it — so Cipi doesn't touch port 443. Every app on HTTPS answers on **a second port too** (`8443` unless you choose), opened in the firewall to the addresses you gave and to nobody else. Point the balancer at that port; visitors who come straight to 443 are served as before.

## Tailscale, NetBird and other meshes {#mesh}

A mesh VPN is not a proxy. A device of your tailnet or of your NetBird network connects to the server **with its own mesh address** (`100.x.y.z`): Nginx already sees who it is, and there is nothing to configure.

Two cases do put something in the visitor's place:

- **Tailscale Funnel** publishes a site of the server to the internet through Tailscale's relays: that's a tunnel — `real-ip tunnel`.
- **An exit node or a subnet router** in front of the server hides the devices behind it. That's the mesh doing address translation: fix it there (in Tailscale, `--snat-subnet-routes=false` on the router), not in Nginx.

To reach SSH or the panel only over a mesh, see [the private network](/docs/mesh-network).

## What changes once it's on {#effects}

| | |
| --- | --- |
| **Access logs** | The visitor's address, in every app's log |
| **Your app** | `REMOTE_ADDR` is the visitor: Laravel's `$request->ip()` without a list of trusted proxies to keep |
| **[Shield](/docs/shield)** | Rate limits and IP rules count and match real visitors |
| **Fail2ban and [CrowdSec](/docs/crowdsec)** | They ban the visitor — and the proxy's own addresses are on their never-ban list, because a ban on a proxy is a ban on everyone behind it |
| **[Analytics](/docs/analytics) and [traffic](/docs/traffic)** | Visitors, countries and top addresses are real |

Without it, Cipi refuses to enable CrowdSec behind Cloudflare: a ban would land on Cloudflare.

## Only Cloudflare may reach the server {#lock}

```bash
$ sudo cipi nginx real-ip lock      # 80/443 answer Cloudflare's addresses only
$ sudo cipi nginx real-ip unlock
```

Behind Cloudflare, someone who knows the server's address can go around it. `lock` closes ports 80 and 443 to everyone but Cloudflare. Let's Encrypt's HTTP check can't get in either, so certificates need [DNS validation](/docs/wildcard-domains) or one of your own — the command says so before it does anything. The details, and the panel's card for Cloudflare, are in [Nginx](/docs/nginx#real-ip-lock).

## From the API, the SDK and cipi-cli {#api}

| | |
| --- | --- |
| **[REST API](/docs/api)** | `real_ip` in `GET /api/firewall` (the state); `GET /api/firewall/real-ip/sources`; `PUT /api/firewall/real-ip` (Cloudflare), `PUT /api/firewall/real-ip/proxy` `{addresses, header}`, `…/tunnel` `{header}`, `…/cdn` `{cdn}`, `…/url` `{url, header}`, `…/proxy-protocol` `{addresses, port}`; `POST /api/firewall/real-ip/refresh`; `DELETE /api/firewall/real-ip`. Abilities `firewall-view`, `firewall-manage` |
| **[PHP SDK](/docs/php-sdk)** | `$cipi->realIp()->proxy(['10.0.0.5'])`, `->tunnel()`, `->cdn('fastly')`, `->url('https://…')`, `->proxyProtocol(['10.0.0.5'], 8443)`, `->sources()` |
| **[cipi-cli](/docs/cli-client)** | `cipi-cli real-ip proxy 10.0.0.5`, `real-ip tunnel`, `real-ip cdn fastly`, `real-ip url https://…`, `real-ip proxy-protocol 10.0.0.5 --port 8443`, `real-ip sources` |
