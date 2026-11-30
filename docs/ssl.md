# SSL certificates

> Free Let's Encrypt certificates for every app, renewed automatically: HTTP and Cloudflare DNS validation, every alias in one certificate, and how renewals work.

URL: https://cipi.sh/docs/ssl · Last updated: 2026-11-28 · Section: Domains & SSL

Free Let's Encrypt certificates for every app, renewed automatically. One command covers the primary domain and every alias.

Certificates:

```console
$ sudo cipi ssl install shop
✓ DNS: shop.example.com → 203.0.113.10
✓ DNS: www.shop.example.com → 203.0.113.10
→ Requesting a Let's Encrypt certificate...
✓ Certificate for shop.example.com, www.shop.example.com
✓ HTTPS vhost, HTTP → HTTPS   ✓ APP_URL=https://shop.example.com
$ sudo cipi ssl install shop --dns=cloudflare
Behind the Cloudflare proxy: DNS-01 validation, works with the orange cloud on
```

## Commands

| Command | Does |
| --- | --- |
| `sudo cipi ssl install myapp` | Issue or reissue (all names in one certificate); forces HTTPS; sets `APP_URL` |
| `sudo cipi ssl install myapp --dns=cloudflare` | Issue through Cloudflare DNS: wildcards, proxy on, no port 80 needed |
| `sudo cipi ssl install myapp --http` | Back to HTTP validation |
| `sudo cipi ssl force myapp` | Re-apply the HTTP → HTTPS redirect without reissuing |
| `sudo cipi ssl status` | Certificates, expiry, and per app the names not covered |
| `sudo cipi ssl renew` | Force renewal of everything |

## Two ways to validate

| | HTTP-01 (default) | DNS-01 via Cloudflare |
| --- | --- | --- |
| Needs | DNS pointing at the server, port 80 open | A Cloudflare API token (Zone → DNS → Edit) |
| Wildcards | No | Yes |
| Behind Cloudflare proxy | Depends on Cloudflare rules | Always works |
| Renewal | Automatic | Automatic, with the same token |

```bash
$ sudo cipi ssl dns set --token=CF_TOKEN
$ sudo cipi ssl install myapp --dns=cloudflare [--wildcard]
```

A certificate is always renewed the way it was issued, and Nginx reloads after each renewal (twice-daily timer plus a weekly safety cron). Cipi writes the HTTPS block itself, so aliases, redirects, Octane, Reverb, basic auth or suspension never drop HTTPS.

## Several Cloudflare accounts

Hosting clients with their own Cloudflare accounts? Give each token a name:

```bash
$ sudo cipi ssl dns set --name=client-a --token=TOKEN_A
$ sudo cipi ssl install shop --dns=cloudflare --account=client-a
$ sudo cipi ssl dns list      # accounts and what renews with each (tokens never shown)
$ sudo cipi ssl dns remove client-a
```

Tokens are root-only files in `/etc/cipi/cloudflare/`. Removing an account is refused while a certificate still renews with it, so nothing expires silently.

> [!WARNING]
> Behind the Cloudflare proxy set SSL/TLS to **Full (strict)**. *Flexible* creates a redirect loop with Cipi's HTTPS redirect. With [Zero Trust](https://cipi.sh/docs/zero-trust) tunnels, Cloudflare terminates HTTPS and Cipi adapts automatically.

## Common problems

| Problem | Fix |
| --- | --- |
| Certificate fails over HTTP | DNS not pointing at the server, or port 80 closed: check `dig` and the provider firewall |
| `ERR_TOO_MANY_REDIRECTS` behind Cloudflare | SSL/TLS mode is Flexible: set Full (strict) |
| Renewal failed alert | `sudo cipi ssl status`; a domain that moved away blocks renewal of the whole certificate: remove its alias |

## Questions

| Question | Answer |
| --- | --- |
| Do certificates renew by themselves? | Yes, twice daily checks, the same way they were issued. |
| Wildcards? | Yes, through Cloudflare DNS: `sudo cipi ssl install myapp --dns=cloudflare`. |
| Is it free? | Yes, Let's Encrypt. |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
