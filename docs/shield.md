# Shield & WAF

> Cipi Shield protects each app in Nginx: rate limits on login forms, IP allow and deny rules, blocked paths, AI and SEO bots, and an OWASP Coraza WAF with the Core Rule Set.

URL: https://cipi.sh/docs/shield · Last updated: 2026-12-19 · Section: Security

Shield is what an app **refuses before PHP runs**: too many requests on a login form, an address that has no business on `/admin`, a path nobody should reach, crawlers you never asked for — and, when you turn it on, a **web application firewall** that reads each request and stops the ones that carry an attack. It's per app, it's off until you ask, and one command gives an app a sensible start.

Shield and the WAF:

```console
$ sudo cipi shield shop harden
✓ 'shop' has a start:
    rate limit: 10r/m on POST /login
    rate limit: 10r/m on POST /register
    rate limit: 5r/m on POST /forgot-password
    user agents of scanners refused
    WAF: detecting only
$ sudo cipi shield shop ip allow '/admin/*' 203.0.113.0/24
✓ 'shop': /admin/* answers only 203.0.113.0/24 — everyone else gets a 403
$ sudo cipi shield shop waf events --action=would-block
  2026-12-18T14:02:11Z  would-block  198.51.100.7  GET /search?q=%27+OR+1%3D1--
      942100 SQL Injection Attack Detected via libinjection
$ sudo cipi shield shop waf block
✓ The WAF of 'shop' blocks: a request the Core Rule Set reads as an attack gets a 403
```

```bash
$ sudo cipi shield shop harden                 # a safe start for its kind of app
$ sudo cipi shield shop rate add /login 10r/m --method=POST
$ sudo cipi shield shop ip allow '/admin/*' 203.0.113.0/24
$ sudo cipi shield shop block add /xmlrpc.php /.git
$ sudo cipi shield shop bots block ai scanners
$ sudo cipi shield shop waf detect             # the WAF looks, and blocks nothing yet
$ sudo cipi shield shop waf events             # what it would have stopped
$ sudo cipi shield shop waf block              # now it stops them
$ sudo cipi shield shop                        # everything that protects the app   (--json)
$ sudo cipi shield                             # every app
```

## Five things, each on its own

| | What it does | Answer to the visitor |
| --- | --- | --- |
| **`rate`** | Requests per second or per minute from one address, on a path: a login form, an API, `xmlrpc.php` | `429` past the limit |
| **`ip`** | A path only some addresses reach — or addresses refused everywhere | `403` |
| **`block`** | A path nobody reaches | `403` |
| **`bots`** | User agents refused: AI crawlers, SEO crawlers, scanners, your own list | `403` |
| **`waf`** | OWASP Coraza with the OWASP Core Rule Set: SQL injection, XSS, path traversal, remote code execution, known exploits | `403` when blocking; nothing when only detecting |

The first four are **Nginx itself**: maps and zones written for the app, no process more. The WAF is the only part that inspects what a request *contains*.

Everything is kept with the app and written into its vhost in one piece. `nginx -t` runs before every reload: **rules Nginx refuses change nothing** — the settings and the vhost go back to what they were, and the command says why.

Two things no rule ever touches: `/.well-known/acme-challenge/` (certificates keep renewing) and, for the WAF, the routes of [Cipi Agent](https://cipi.sh/docs/agent-webhook) — a Git webhook carries code, which is exactly what a WAF is written to refuse.

## A sensible start: `harden`

```bash
$ sudo cipi shield shop harden --dry-run      # what it would add
$ sudo cipi shield shop harden
```

`harden` looks at the kind of app and adds what fits it. It **adds and takes nothing away**: run it on an app that already has rules and yours stay.

| App | Rate limits | Also |
| --- | --- | --- |
| **Laravel, Symfony, PHP, Node…** | `10r/m` on `POST /login` and `POST /register`, `5r/m` on `POST /forgot-password` | Scanners' user agents refused; the WAF in `detect` if its engine is installed |
| **WordPress** | `10r/m` on `POST /wp-login.php` and `POST /wp-comments-post.php`, `5r/m` on `/xmlrpc.php` (under `/wp/` for Bedrock and Radicle) | The same, with the WAF's exclusions for WordPress |

No address is locked out and the WAF blocks nothing until you say so.

## Rate limits

```bash
$ sudo cipi shield shop rate add /login 10r/m --method=POST
$ sudo cipi shield shop rate add '/api/*' 20r/s --burst=40
$ sudo cipi shield shop rate remove /login
$ sudo cipi shield shop rate                    # the list
```

A rate is `<n>r/s` or `<n>r/m`, counted per visitor address. `--burst` lets a few requests through at once before the limit bites (5 by default): a page that fires three calls together isn't punished, a script that fires three hundred is. `--method=POST` limits the form's submission and leaves reading the page alone. Up to 10 rules per app.

Behind a CDN or a load balancer, every visitor seems to come from the same address until Nginx is told where the real one is: [the visitor's real address](https://cipi.sh/docs/real-ip). Do that first, or a rate limit counts all your visitors as one.

## Addresses

```bash
$ sudo cipi shield shop ip allow '/admin/*' 203.0.113.0/24 198.51.100.7
$ sudo cipi shield shop ip allow '/api/*' 10.0.0.0/8 --except='/api/webhooks/*'
$ sudo cipi shield shop ip deny 192.0.2.66 192.0.2.0/28
$ sudo cipi shield shop ip remove '/admin/*'
```

`allow` makes a path private to the addresses you name: everyone else gets `403` there, and the rest of the site is untouched. `--except` keeps part of it open (a webhook that a payment provider calls). `deny` refuses addresses on the whole app, or on one `--path`.

This is for *an app*. To close a port, ban an address from the whole server or see who fail2ban keeps out, that's [the firewall](https://cipi.sh/docs/firewall).

## Paths nobody reaches

```bash
$ sudo cipi shield blog block add /xmlrpc.php /.git '/wp-content/uploads/*.php'
$ sudo cipi shield blog block remove /xmlrpc.php
```

A blocked path answers `403` before PHP is asked. Cipi's vhosts already refuse dotfiles and the framework's private folders; this is for what only you know about your app.

## Bots

```bash
$ sudo cipi shield blog bots block ai seo scanners empty
$ sudo cipi shield blog bots allow seo
$ sudo cipi shield blog bots add 'MyOldScraper' 'python-requests'
```

| List | Who is on it |
| --- | --- |
| `ai` | Crawlers that collect pages for AI models and AI search: GPTBot, ClaudeBot, CCBot, PerplexityBot, Bytespider, Amazonbot, Meta's and others |
| `seo` | Crawlers of SEO tools: AhrefsBot, SemrushBot, MJ12bot, DotBot, DataForSeoBot… |
| `scanners` | Tools that announce themselves: sqlmap, nikto, nuclei, wpscan, gobuster, ffuf… |
| `empty` | Requests with no user agent at all |

They are **refused**, not asked politely: this isn't `robots.txt`. A site that wants to be found by AI search keeps `ai` off. Search engines (Googlebot, Bingbot) are on no list. A user agent is only what a client says about itself — a rule here stops the honest crawlers and the lazy scripts, and for the rest there are the rate limits and the WAF.

## The WAF

```bash
$ sudo cipi waf install                          # once per server: the engine
$ sudo cipi shield shop waf detect               # look, block nothing
$ sudo cipi shield shop waf events   # what it saw   (--action=would-block --path='/admin/*' --limit=50)
$ sudo cipi shield shop waf top --range=24h      # which rules, which paths, which addresses
$ sudo cipi shield shop waf block                # block
$ sudo cipi shield shop waf off
```

The engine is [OWASP Coraza](https://coraza.io) with the [OWASP Core Rule Set](https://coreruleset.org), in a small daemon of Cipi's own. `sudo cipi waf install` builds it on the server (Go, a couple of minutes) and starts it as a service under its own unprivileged user; one engine serves every app that turns the WAF on.

**It is never between Nginx and your app.** Nginx sends the engine a copy of the request — method, URL, headers, body — and gets a verdict. When the verdict is *go on*, Nginx serves the request itself, exactly as it would without a WAF. So the WAF adds a check, not a hop, and it cannot change a response.

### Detect first, then block

A WAF that blocks on its first day blocks something legitimate. Use the two modes in order:

| | `detect` | `block` |
| --- | --- | --- |
| A request that looks like an attack | Served, and written to the events as `would-block` | Answered `403`, written as `blocked` |
| Use it | For the first days, on real traffic | Once the events show only what you want stopped |

```bash
$ sudo cipi shield shop waf events --action=would-block
  2026-12-18T14:02:11Z  would-block  203.0.113.7  POST /admin/pages/12
      942100 SQL Injection Attack Detected via libinjection
```

If a line is **not** an attack — an editor saving HTML, a JSON API with a field that looks like SQL — tell the WAF, as narrowly as you can:

```bash
$ sudo cipi shield shop waf exclude add 942100 --path='/admin/pages/*' --param=content   # that rule, there, for that field
$ sudo cipi shield shop waf skip add '/api/webhooks/*'   # the WAF does not look at this path
$ sudo cipi shield shop waf test '/search?q=<script>alert(1)</script>'   # what would it say to this request?
```

`waf test` asks the engine about a request without sending it from outside: the verdict, the score and the rules that fired. Use it after an exclusion to see that the false positive is gone and the real attack is still caught.

### Settings

```bash
$ sudo cipi shield shop waf set --paranoia=2 --threshold=5
$ sudo cipi shield blog waf set --preset=wordpress
$ sudo cipi shield shop waf set --body-limit=256k --upload-limit=64m --oversize=block
```

| Setting | Default | What it is |
| --- | --- | --- |
| `--paranoia` | `1` | 1 to 4. Level 1 is the rules with almost no false positives; each level adds stricter ones, and more exclusions to write |
| `--threshold` | `5` | The anomaly score at which a request is stopped. Each rule that fires adds to the score; a critical one adds 5, so by default one is enough |
| `--preset` | none | `wordpress`: the Core Rule Set's own exclusions for WordPress' admin, editor and REST API |
| `--body-limit` | `128k` | How much of a form or a JSON body is read (8k to 16m) |
| `--upload-limit` | `32m` | How large a file upload may be and still be looked at |
| `--oversize` | `pass` | What happens to a body larger than what is read: `pass` (served, the rest unread) or `block` |

### When the engine doesn't answer

```bash
$ sudo cipi waf status
$ sudo cipi waf failure closed     # 502 on the protected apps while the engine is down
$ sudo cipi waf failure open       # serve them without the check (the default)
```

By default the WAF **fails open**: if its daemon is down or slow, Nginx goes on without it and your sites stay up. `failure closed` turns that round — the apps it protects answer `502` until it is back — for a server where an unchecked request is worse than an error page. `sudo cipi waf upgrade` rebuilds the engine with newer rules; `sudo cipi waf restart` restarts it.

## All of it at once

The whole Shield of an app is one JSON object — `rate`, `ip`, `block`, `bots`, `waf`. `apply` takes any part of it and leaves the rest as it is; it's what the panel and the API send.

```bash
$ sudo cipi shield shop apply '{"rate":[{"path":"/login","rate":"10r/m","method":"POST","burst":5}],"bots":{"lists":["ai","scanners"],"custom":[]}}'
$ sudo cipi shield shop --json | jq '{rate, ip, block, bots}' > rules.json   # one app's rules, to apply to another
$ sudo cipi shield staging apply "$(cat rules.json)"
$ sudo cipi shield shop off          # every rule gone, the WAF off (its exclusions are kept)
```

`--json` also says how things are — is the engine running, what it met in the last day — which `apply` doesn't take: pick the parts.

![The Shield tab of an app in the panel: 11 rules, 60 requests blocked by the WAF in 24 hours, 0 that it would have blocked while detecting, 7 flagged below the threshold; the web application firewall set to Block with paranoia 2 and threshold 5, /webhooks/stripe not read, rule 942100 turned off under /admin/pages/* for the field content](https://cipi.sh/img/gui/app-shield-light.webp)

*An app's **Shield** tab: the WAF in *Block*, paranoia and threshold, paths it doesn't read and rules turned off where they misread — then rate limits, IP rules, blocked paths and bots below.*

## From the API, the SDK and cipi-cli

| | |
| --- | --- |
| **[REST API](https://cipi.sh/docs/api)** | `GET /api/shield`, `GET|PUT|DELETE /api/apps/{name}/shield`, `POST /api/apps/{name}/shield/harden`, `GET /api/apps/{name}/waf/events` and `/waf/top`, `POST /api/apps/{name}/waf/test`, `GET /api/waf`, `POST /api/waf/install|upgrade|restart`, `PUT /api/waf/failure`. Abilities `shield-view`, `shield-manage` |
| **[PHP SDK](https://cipi.sh/docs/php-sdk)** | `$cipi->shield()->apply('shop', ['waf' => ['mode' => 'detect']])`, `->harden('shop')`, `->wafEvents('shop', action: 'would-block')`, `->wafTest(…)`; `$cipi->waf()->status()` |
| **[cipi-cli](https://cipi.sh/docs/cli-client)** | `cipi-cli shield apply shop rules.json`, `shield harden shop`, `shield events shop`, `shield test shop`, `shield top shop`, `waf install` |
| **[MCP](https://cipi.sh/docs/mcp)** | An AI agent can read an app's Shield and the WAF's events, and apply rules, with the same abilities |

Removing the WAF engine from a server (`sudo cipi waf uninstall`) is the server's shell only: no route does it.

## What Shield is not

- **Not a DDoS shield.** A rate limit protects a form from a script; a flood that fills the server's uplink has to be stopped before it arrives — a CDN or your provider's protection, with [the real address](https://cipi.sh/docs/real-ip) set up behind it.
- **Not a replacement for updates.** A WAF buys time against a known exploit; the fix is still the update. [The Security Scanner](https://cipi.sh/docs/security-scanner) tells you which.
- **Not the server's firewall.** Ports, bans and CrowdSec are [the firewall](https://cipi.sh/docs/firewall) and [CrowdSec](https://cipi.sh/docs/crowdsec): they stop an address before Nginx; Shield decides per app, per path.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
