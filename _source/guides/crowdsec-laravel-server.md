---
title: "CrowdSec on a Laravel or PHP server: what it is, why use it, and how"
seo_title: "CrowdSec for Laravel and PHP servers: what, why and how | Cipi"
description: "What CrowdSec is and how it works (engine, scenarios, decisions, bouncer, community blocklist), why it helps next to Fail2ban, Cloudflare and a WAF, and how to run it on a Cipi server: enabling it safely, allowlists for you, your CDN and your Git provider, watching what it blocks from the CLI or the panel, the break-glass rescue, and removing it."
seo_description: "CrowdSec explained for Laravel and PHP servers: how it works, why it helps next to Fail2ban and Cloudflare, and how to enable it safely with Cipi."
lead: "Every public server is probed all day. CrowdSec recognises the bots by what they do, bans them at the firewall and shares what it learns with everyone else. On Cipi it's one command, with guards so it can never lock you out."
category: security
order: 6
published: 2026-11-23
updated: 2026-11-30
howto: yes
keywords: crowdsec laravel, crowdsec nginx ubuntu, what is crowdsec, crowdsec vs fail2ban, crowdsec firewall bouncer, crowdsec community blocklist, block bots laravel server, protect wordpress from bots
docs:
  - crowdsec
  - firewall
  - nginx
  - zero-trust
  - security-model
related:
  - ssh-security-best-practices
  - cloudflare-zero-trust-laravel
  - laravel-security-checklist
faq:
  - What is CrowdSec? | An open-source security engine. It reads your logs, recognises attack behaviour with "scenarios" (vulnerability scanners, credential stuffing, exploit probes, brute force), turns it into "decisions" (ban this IP for a while) and a firewall "bouncer" enforces them. It also receives a community blocklist of IPs that other users have seen attacking.
  - Do I still need Fail2ban? | Cipi keeps both. Fail2ban guards SSH logins on every server; CrowdSec adds behaviour detection on web traffic and SSH, and the shared blocklist. `sudo cipi ban list` shows the bans of both.
  - Is it a WAF? | No. A WAF inspects each request and blocks bad ones; CrowdSec bans an IP after it has seen bad behaviour, at the firewall, before it reaches Nginx. For request filtering, put Cloudflare in front ([guide](/guides/cloudflare-proxy-ssl-wildcard)).
  - Can it ban my own users? | It bans on behaviour, not on normal browsing. Shared IPs (offices, mobile carriers) can rarely be caught; allowlist known addresses with `sudo cipi crowdsec allow`, and lift a ban with `sudo cipi ban lift`.
  - I'm behind Cloudflare. Will it ban Cloudflare? | No: Cipi refuses to enable it behind a proxy until Nginx sees the real visitor IP. `sudo cipi nginx real-ip cloudflare` sets that up (or one button in the panel's Firewall tab); then CrowdSec bans real visitors, not Cloudflare.
  - How much memory does it need? | Cipi refuses below 512 MB of available RAM. On a very small server, keep Fail2ban only.
  - Does it share my data? | The community blocklist works by sharing signals about the IPs that attacked you (IP, scenario, time) with CrowdSec, not your logs or your apps' data. Read CrowdSec's privacy terms; Cipi itself sends nothing anywhere.
  - Does it block HTTP/3 too? | Yes. CrowdSec's bans refuse every protocol to an address, 443/udp included.
  - How do I remove it? | `sudo cipi crowdsec disable` flushes its firewall rules first, then removes it. Nothing is left blocking traffic.
---
Within minutes of going online, a server starts receiving requests for `/wp-login.php`, `/.env`, `/vendor/phpunit/…`, old admin panels and known exploits. Most of them are harmless to a well-kept app — but they fill your logs, waste PHP workers, and every so often one of them finds something. **CrowdSec** recognises those bots by what they *do*, bans them at the firewall before they reach Nginx, and learns from thousands of other servers which addresses are attacking right now.

## What CrowdSec is {#what}

CrowdSec is an open-source (MIT) security engine. It has four parts, and on Cipi you never configure them by hand:

| Part | What it does | On a Cipi server |
| --- | --- | --- |
| **Engine** (agent) | Reads logs and matches behaviour against scenarios | Reads every app's Nginx log (`/home/*/logs/nginx-*.log`) and SSH |
| **Scenarios** | Patterns of bad behaviour: "many 404s on admin paths", "credential stuffing", "known CVE probe" | The `linux`, `nginx` and `sshd` collections |
| **Decisions** | "Ban this IP for this long" | Created by the engine, or by the community blocklist |
| **Bouncer** | Enforces decisions | The firewall bouncer: the IP is dropped at the network level |
| **Community blocklist** | IPs reported by many CrowdSec users as attacking | Received automatically; your server reports what it sees |

```flow
A bot probes your site | /.env, /wp-login.php, exploits
> The requests reach Nginx like any visitor's and are written to the app's access log.
The engine reads the logs | nginx, sshd, linux scenarios
> Behaviour is matched against scenarios: one request means nothing, a pattern does.
A decision is made | ban the IP for a while
> When a scenario triggers, the IP gets a ban with a duration.
The bouncer drops it | before Nginx
> The firewall drops every packet from that IP — HTTP, HTTPS, HTTP/3 and SSH. Your apps never see it again.
The crowd learns | shared blocklist
> Your signal joins everyone else's. Attackers reported by others are blocked on your server too, often before they try.
```

## Why use it {#why}

A Cipi server is already hardened: SSH keys only, a firewall with three ports open, Fail2ban on SSH, PHP and Nginx patched every night. CrowdSec covers what those don't:

| Tool | Stops | Misses |
| --- | --- | --- |
| **UFW** (always on) | Every port except SSH, 80 and 443 | Anything on 80/443 |
| **Fail2ban** (always on) | SSH password guessing | Web scanners, exploit probes |
| **CrowdSec** | Scanners, probes and brute force on the web and SSH, plus known attackers from the community | Attacks inside normal-looking requests |
| **Cloudflare proxy / WAF** | Bad requests at the edge, DDoS | Traffic that reaches the server directly |
| **Your code** | App-level bugs | — |

What you gain in practice:

- **Quieter logs and fewer wasted PHP workers.** A scanner that would have tried hundreds of paths is dropped after the first few.
- **Protection before the attack.** IPs caught elsewhere are banned on your server before they knock.
- **One more layer for WordPress and older apps**, the ones bots target most.
- **The SSH side too**: the `sshd` scenarios ban credential stuffing next to Fail2ban.

It is not a replacement for patching, for a WAF in front of the server, or for fixing your code: it's the layer that makes the noise go away.

## Before you start {#before}

- A Cipi server with at least **512 MB of available RAM** (the engine and the bouncer stay resident).
- **Behind Cloudflare's proxy** (orange cloud)? Nginx must see the visitor's real IP, or CrowdSec would ban Cloudflare itself. Cipi refuses to enable it until that's in place:

```bash
$ sudo cipi nginx real-ip cloudflare     # Cloudflare's ranges, refreshed every night
```

  With a [Zero Trust tunnel](/guides/cloudflare-zero-trust-laravel), `sudo cipi zt enable` sets the same thing. In the panel: the server's Firewall tab, **Cloudflare real IP**.
- Note your own public IP (`curl -s ifconfig.me` from your laptop), your office's, your CI runners' and your uptime monitor's.

## 1. Enable it {#enable}

From an SSH session as `cipi`:

```bash
$ sudo cipi crowdsec enable
$ sudo cipi crowdsec enable --allow=203.0.113.7    # the same, and never ban this address
$ sudo cipi crowdsec status                        # engine, bouncer, rescue, decisions
```

| What `enable` does | Why |
| --- | --- |
| Allowlists the IP of your current SSH session **first** | You can't ban yourself while enabling |
| Allowlists Let's Encrypt, localhost and private ranges | Certificates keep renewing, the server keeps talking to itself |
| Allowlists GitHub, Bitbucket and GitLab webhook ranges, refreshed every week | Push-to-deploy keeps working |
| Installs the engine, the firewall bouncer and the `linux`, `nginx`, `sshd` collections | Detection plus enforcement, with the scenarios that matter on a web server |
| Starts a small rescue listener | A way back in if you're ever banned (step 5) |
| Raises the `crowdsec_enable` security event | Your security notification channel hears about it |

From the [web panel](/docs/firewall#panel): the server's **Firewall** tab, **CrowdSec**, *Enable*. It runs as a job, allowlists the panel's own address, and shows beforehand what would stop it (too little RAM, a proxy without the real IP).

## 2. Allow the addresses you trust {#allow}

```bash
$ sudo cipi crowdsec allow 203.0.113.42        # office
$ sudo cipi crowdsec allow 198.51.100.0/28     # CI runners
$ sudo cipi crowdsec unallow 203.0.113.42
```

Allowlist anything that hits the site hard on purpose: uptime monitors, load tests, and security scanners such as [Hackly](/guides/hackly-security-scanning) pointed at your own apps — otherwise CrowdSec does its job and bans them.

## 3. See what it blocks {#watch}

```bash
$ sudo cipi crowdsec status        # engine, bouncer, rescue, active decisions
$ sudo cipi ban list               # banned IPs, CrowdSec and Fail2ban together
$ sudo cipi ban lift 192.0.2.10                       # lift a ban everywhere at once
$ sudo cipi ban lift 192.0.2.10 --from=crowdsec       # CrowdSec's decision only
$ sudo cipi ban lift 203.0.113.0/24 --from=crowdsec   # a range decision
```

Within a day you'll usually see bans for scanners that probed paths your apps don't have. The panel's **Firewall** tab shows the same list, CrowdSec's decisions next to Fail2ban's bans, each with *Lift*, and edits the allowlist in place.

Curious about the details? CrowdSec's own CLI works from a root shell (`su root`):

```bash
# cscli decisions list            # every active ban, with the scenario that caused it
# cscli alerts list               # what triggered, when, from where
# cscli metrics                   # lines read per log, parsed, bucketed
```

## 4. Behind Cloudflare, with HTTP/3, with Zero Trust {#fits}

| Situation | What to know |
| --- | --- |
| **Cloudflare proxy** | Turn on the real IP first (above). CrowdSec then bans visitors by their own address; Cloudflare's WAF keeps filtering at the edge |
| **Zero Trust tunnel** | Traffic arrives through `cloudflared`; `sudo cipi zt enable` already configures the real IP. A server with 80/443 locked to Cloudflare sees much less noise, and CrowdSec still covers SSH |
| **HTTP/3 on** | CrowdSec's bans cover every protocol, 443/udp included; Fail2ban's are TCP only ([HTTP/2 and HTTP/3](/guides/http2-http3-nginx)) |
| **The web panel** | Enabled from the panel, the panel's own address is allowlisted; the RAM and real-IP checks always apply |

## 5. If you ban yourself: the rescue {#rescue}

Travelling, new network, and the server doesn't answer any more? Cipi prepared a way back — **set it up today**:

```bash
# print it now and store it OFF the server (your password manager)
$ sudo cipi crowdsec rescue token
```

```flow
You're banned | SSH and sites unreachable
> Your new IP triggered a ban (or a mistyped passphrase did, in Fail2ban).
Run the saved curl | from where you are
> It calls a small TLS listener on a high port that stays open even while you're banned.
Your IP is allowlisted | bans lifted
> It allowlists the IP the request comes from (never a header), and lifts its bans in CrowdSec and Fail2ban.
A new token is mailed | the old one dies
> Each token works once. A fresh one reaches you by e-mail, so store it again.
```

The rescue grants nothing but the ability to connect again; wrong tokens are throttled; using or rotating it sends a `crowdsec_rescue` security notification. `sudo cipi crowdsec rescue rotate` makes a new token at any time. It is deliberately **not** in the panel: it's break-glass for the server's owner. The provider's web console is always the last resort.

## 6. Remove it {#disable}

```bash
$ sudo cipi crowdsec disable
```

Firewall rules are flushed **before** the packages are removed, so nothing stays blocking.

## Your defence layers {#layers}

| Layer | Stops | On Cipi |
| --- | --- | --- |
| Firewall (UFW) | Everything except 22, 80, 443 | Always on |
| Fail2ban | SSH password guessing | Always on |
| CrowdSec | Scanners, probes, known attackers on the web and SSH | `sudo cipi crowdsec enable` |
| SSH off the internet | Every attack on port 22 | [SSH security guide](/guides/ssh-security-best-practices) |
| Cloudflare proxy / Zero Trust | Bad requests before they reach you; closed ports | [Zero Trust guide](/guides/cloudflare-zero-trust-laravel) |
| Patching | Known vulnerabilities in PHP and Nginx | Nightly ([CVE case study](/guides/php-nginx-cve-patching)) |
| Your code | App-level bugs | [Checkpoint](/guides/checkpoint-laravel-sast-ci), [Hackly](/guides/hackly-security-scanning) |

## Troubleshooting {#troubleshooting}

| Problem | Fix |
| --- | --- |
| `enable` refused: proxy without real IP | `sudo cipi nginx real-ip cloudflare` first (or `sudo cipi zt enable` with a tunnel) |
| `enable` refused: not enough RAM | Free memory, or keep Fail2ban only |
| A colleague is banned | `sudo cipi ban lift <ip>`, then `sudo cipi crowdsec allow <ip>` |
| The uptime monitor reports outages | Allowlist the monitor's IPs |
| Git pushes stopped deploying | `sudo cipi crowdsec refresh` updates the webhook ranges now (it runs every week); check `sudo cipi ban list` |
| You're locked out | The rescue curl (step 5), or the provider's web console |
