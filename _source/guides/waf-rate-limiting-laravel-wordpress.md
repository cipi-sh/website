---
title: "A WAF and rate limits for a Laravel or WordPress site, without breaking it"
seo_title: "WAF and rate limiting for Laravel and WordPress on Nginx | Cipi"
description: "How to put a web application firewall (OWASP Coraza with the Core Rule Set) and rate limits in front of a Laravel or WordPress app on your own server: start with a safe preset, run the WAF in detect mode on real traffic, read what it would have blocked, write the two or three exclusions a real site needs, then turn blocking on. With commands, the false positives you will meet and how to test a request before a visitor sends it."
seo_description: "Add a WAF (Coraza + OWASP CRS) and rate limits to Laravel or WordPress on your VPS: detect first, fix false positives, then block. Step by step."
lead: "A WAF that blocks on its first day blocks a customer. The way to do it is the boring one: limits on the forms robots try first, the firewall watching without blocking for a few days, then two or three precise exclusions, then on. Here is the whole path, with the commands."
category: security
order: 8
published: 2026-12-18
updated: 2026-12-18
howto: yes
keywords: waf laravel, waf wordpress nginx, owasp coraza nginx, owasp core rule set false positives, rate limit login laravel nginx, block ai crawlers nginx, modsecurity alternative, protect wp-login rate limit
docs:
  - shield
  - real-ip
  - firewall
  - crowdsec
  - security-scanner
related:
  - crowdsec-laravel-server
  - laravel-security-checklist
  - real-visitor-ip-behind-cdn-load-balancer
faq:
  - Do I need a WAF if I keep everything updated? | Updates fix the holes you know about. A WAF buys time between a vulnerability being published and your update, and stops the generic attacks — SQL injection, XSS, path traversal — that are tried against every site all day. It's a second layer, not a replacement.
  - Will it slow my site down? | A rate limit, an IP rule and a blocked path are Nginx itself: nothing to measure. The WAF reads each request before PHP does — a small cost next to what PHP itself takes — and never the answer. A path that is hot and safe (a health check, a webhook with its own signature) can be taken out with `waf skip`.
  - What happens if the WAF crashes? | By default nothing a visitor sees: Nginx goes on without it. `sudo cipi waf failure closed` turns that round for a server where an unchecked request is worse than a 502.
  - I already use Cloudflare's WAF. Do I need this? | They stack. Cloudflare filters at the edge; Shield filters at the server, including requests that reach it without passing through Cloudflare. Set up the real visitor address first (`sudo cipi nginx real-ip cloudflare`), or every rate limit counts Cloudflare as one visitor.
  - Is it the same as CrowdSec? | No. CrowdSec bans an address after it has behaved badly, at the firewall. Shield decides per request, per app, per path. Use both.
  - Can I block AI crawlers? | Yes: `sudo cipi shield blog bots block ai`. They are refused with a 403, not asked through robots.txt. Keep the list off on a site that wants to be found by AI search.
---
Every public site gets the same visitors within hours of going online: a script trying passwords on the login form, another asking for `/.env` and `/wp-login.php`, a third pasting `' OR 1=1--` into every field. Most of it bounces off a well-kept app. **Shield** is how you stop paying attention to it — and stop the one request that wouldn't have bounced.

It has five parts, all per app, all in Nginx, before PHP runs:

| Part | Stops |
| --- | --- |
| **Rate limits** | Password guessing on a login form, a script hammering an API |
| **IP rules** | Anyone but you on `/admin` |
| **Blocked paths** | Requests for files nobody should ask for |
| **Bots** | AI crawlers, SEO crawlers, scanners that announce themselves |
| **WAF** | Requests that carry an attack: SQL injection, XSS, path traversal, known exploits |

## Before you start {#before}

- **Behind Cloudflare or a load balancer?** Tell Nginx where the visitor's address is first, or every limit counts all your visitors as one: `sudo cipi nginx real-ip cloudflare` ([other proxies](/guides/real-visitor-ip-behind-cdn-load-balancer)).
- Know your own address (`curl -s ifconfig.me` from your laptop) if you plan to close an admin area to everyone else.

## 1. A safe start in one command {#harden}

```bash
$ sudo cipi shield shop harden --dry-run     # what it would add
$ sudo cipi shield shop harden
```

`harden` looks at the kind of app and adds only what **can't lock anyone out**:

| | Laravel, Symfony, PHP | WordPress |
| --- | --- | --- |
| Rate limits | 10 a minute on `POST /login` and `/register`, 5 on `/forgot-password` | 10 a minute on `wp-login.php` and comments, 5 on `xmlrpc.php` |
| Bots | Scanners refused | Scanners refused |
| WAF | Detecting only, if its engine is installed | The same, with WordPress' exclusions |

Your login is at `/auth/sign-in`? Add your own:

```bash
$ sudo cipi shield shop rate add /auth/sign-in 10r/m --method=POST
$ sudo cipi shield shop rate add '/api/*' 30r/s --burst=60
```

A person never notices ten login attempts a minute. A script does: after the tenth it gets `429`.

## 2. Close what only you use {#ip}

```bash
$ sudo cipi shield shop ip allow '/admin/*' 203.0.113.7 198.51.100.0/24
$ sudo cipi shield blog ip allow '/wp-admin/*' 203.0.113.7 --except='/wp-admin/admin-ajax.php'
$ sudo cipi shield blog block add /xmlrpc.php
```

The WordPress line matters: themes and plugins call `admin-ajax.php` from the public pages, so it stays open while the rest of `/wp-admin` answers only you. If your address changes often, skip the IP rule and put the admin behind [a private network](/guides/tailscale-netbird-private-server-access) instead.

## 3. Install the WAF and let it watch {#detect}

```bash
$ sudo cipi waf install                  # once per server: builds the engine, a couple of minutes
$ sudo cipi shield shop waf detect       # look, block nothing
```

Now leave it for a few days of real traffic — including whatever your editors, your shop's checkout and your API clients do. Nothing is blocked. Everything the WAF *would* have blocked is written down.

## 4. Read what it would have blocked {#events}

```bash
$ sudo cipi shield shop waf events --action=would-block
$ sudo cipi shield shop waf top --range=7d
```

You'll see two kinds of line.

**Real attacks** — a stranger's address, a path your app doesn't have, a payload nobody types by accident:

```
2026-12-18T03:12:44Z  would-block  198.51.100.23  GET /index.php?id=1%27%20UNION%20SELECT…
    942100 SQL Injection Attack Detected via libinjection
```

Leave those. That's the WAF working.

**False positives** — one of *your* users, on *your* admin, doing their job:

```
2026-12-18T10:41:07Z  would-block  203.0.113.7  POST /admin/pages/12
    941160 NoScript XSS InjectionChecker: HTML Injection
```

An editor saved a page with HTML in it. Of course it looks like HTML injection: it is HTML, and it's meant to be.

## 5. Exclude precisely {#exclude}

The fix is never "turn the rule off". It's "that rule, on that path, for that field":

```bash
$ sudo cipi shield shop waf exclude add 941160 --path='/admin/pages/*' --param=content
```

The rule still protects every other field of every other page. The usual handful on a real site:

| Where | Why it trips | Exclusion |
| --- | --- | --- |
| A rich-text editor in the admin | It posts HTML | The XSS rules (`9411xx`) on that path and field |
| A code or SQL snippet field (docs, a CMS for developers) | It posts code | The rule that fired, on that field |
| A webhook from a payment or Git provider | Signed JSON with anything inside | `waf skip add '/webhooks/*'` — the signature is the protection there |
| WordPress' block editor and REST API | The same as the first | `--preset=wordpress` covers them |

```bash
$ sudo cipi shield blog waf set --preset=wordpress
$ sudo cipi shield shop waf skip add '/webhooks/stripe'
```

Then **test the request without waiting for a visitor to send it**:

```bash
$ sudo cipi shield shop waf test '/admin/pages/12' --method=POST --data='content=<p>Hello</p>'     # passes now
$ sudo cipi shield shop waf test '/search?q=<script>alert(1)</script>'                             # still caught
```

## 6. Turn blocking on {#block}

When a few days of `would-block` show only what you want stopped:

```bash
$ sudo cipi shield shop waf block
```

Keep reading the events for a week — now with `--action=blocked`. If a customer reports a "403 Forbidden" on a form, the event is there with the rule's number, and the exclusion is one command.

```flow
harden | limits, scanners refused, WAF detecting
> Nothing that worked before stops working.
A few days of real traffic | waf events --action=would-block
> Real attacks, and the handful of false positives every site has.
Exclude precisely | rule + path + field
> Test each one with waf test: the false positive passes, the attack doesn't.
waf block | 403 for what the rules read as an attack
> Keep an eye on the blocked events for the first week.
```

## The whole thing as a file {#apply}

Once an app is set up, its Shield is one JSON object — commit it, and apply it to the next server or the staging copy:

```bash
$ sudo cipi shield shop --json \
    | jq '{rate, ip, block, bots, waf: (.waf | {mode, paranoia, threshold, preset, body_limit, upload_limit, oversize, exclusions, skip})}' > shield.json
$ sudo cipi shield staging apply "$(cat shield.json)"
```

`apply` takes the five parts and nothing else, which is why the state `--json` adds around them (is the engine running, what it met in the last day) is left out.

From your laptop or CI, the same with [cipi-cli](/docs/cli-client): `cipi-cli shield apply shop shield.json`.

## What it won't do {#limits}

- **It isn't DDoS protection.** A flood that fills the server's network has to be stopped before the server — a CDN, your provider.
- **It doesn't fix the app.** If a rule fires on *your own* endpoint with *ordinary* input, the exclusion is fine. If it fires because the endpoint really does build SQL from a query string, fix the endpoint. [The Security Scanner](/docs/security-scanner) helps find those.
- **It doesn't ban.** A blocked request is refused; the address may try again. Repeat offenders are [CrowdSec](/guides/crowdsec-laravel-server)'s job — the two work on the same logs.
