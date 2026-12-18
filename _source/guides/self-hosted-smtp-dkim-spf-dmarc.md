---
title: "Send your apps' email from your own server: SMTP with DKIM, SPF and DMARC done right"
seo_title: "Self-hosted SMTP with DKIM, SPF and DMARC for Laravel and WordPress | Cipi"
description: "A practical guide to sending transactional email from your own VPS: how to find out in one command whether the server can deliver at all (outbound port 25, reverse DNS, blocklists), install a send-only SMTP service, add a domain with its DKIM key, publish and verify SPF, DKIM and DMARC, connect Laravel, WordPress, Symfony and Node, choose a custom port when a provider blocks 587, fall back to a relay, and warm up a new address without landing in spam."
seo_description: "Run your own SMTP for Laravel and WordPress: check port 25 and reverse DNS, add DKIM, SPF and DMARC, pick a custom port, and warm up the address."
lead: "Sending mail from your own server is easy to set up and easy to get wrong. The setup is four commands. Getting it right is knowing, before you start, whether your server is allowed to send at all — and what an inbox provider checks before it believes you."
category: ops
order: 11
published: 2026-12-18
updated: 2026-12-18
howto: yes
keywords: self hosted smtp server, postfix dkim spf dmarc setup, laravel smtp own server, send email from vps, port 25 blocked vps, smtp custom port 2525, reverse dns ptr email, wordpress smtp own server, dmarc p=none
docs:
  - mailer
  - notifications
  - firewall
related:
  - laravel-mail-amazon-ses
  - wordpress-ses-s3-offload
  - notifications-alerts
faq:
  - Is it worth running my own SMTP instead of a mail service? | For transactional mail at modest volume — order confirmations, password resets, notifications from a handful of apps — yes: no per-message cost, no third party reading your customers' addresses, every domain you host on one service. For newsletters to tens of thousands, a specialised provider's reputation is worth its price; you can still send through one as a relay.
  - My provider blocks port 25. Does a custom port fix that? | No, and this is the most common misunderstanding. The custom port is the one your apps use to reach your SMTP service. Delivering to Gmail or Outlook always uses their port 25. If your server's provider blocks outbound 25, ask them to open it, or send through a relay.
  - Then what is the custom port for? | For the other direction: an app on another network whose provider blocks the usual ports, 587 and 465. Put your service on 2525 or any free port and that app can reach it.
  - Can someone use my server to send spam? | Not without a user name and a password over TLS: nothing else is accepted, port 25 is never opened to the world, and a user can only send from its own domain. Daily limits per domain and per user cap the damage of a leaked password.
  - Why does my mail go to spam although SPF, DKIM and DMARC pass? | Authentication proves who you are; it doesn't make you trusted. A new address has no reputation: start with small volumes, send only what people expect, keep bounces and complaints low.
  - Do I need a dedicated IP? | Your VPS already has one. What matters is that it isn't on a blocklist from a previous tenant — `sudo cipi mailer check` looks — and that its reverse DNS points to your mail host name.
---
There are two ways this goes. In the first you install a mail server, send a test, it arrives, and three weeks later you learn that half of your customers never got their invoices. In the second you spend ten minutes checking the four things that decide deliverability, *then* install. This guide is the second.

## 1. Can this server send mail at all? {#check}

```bash
$ sudo cipi mailer check
```

Run this before installing anything.

| It checks | If it fails |
| --- | --- |
| **Port 25 out** — can the server reach other mail servers? | Mail between servers travels on port 25 and nothing else. Most cloud providers block it on new servers or new accounts — [AWS](https://aws.amazon.com/premiumsupport/knowledge-center/ec2-port-25-throttle), [Vultr](https://docs.vultr.com/support/products/compute/instances/why-is-smtp-blocked) and IONOS say so in their own documentation, and each has a request to lift it. Policies differ and change: test, don't assume |
| **Reverse DNS** — does the server's address point back to a name? | Set a PTR record for the server's address in your provider's panel: `203.0.113.5 → mail.example.com`. Without one, the big inbox providers refuse the mail |
| **Blocklists** — is the address already listed? | A cloud address had a life before you. Ask each list for removal (their sites say how), or ask your provider for another address |

If port 25 is closed and your provider won't open it, you can still run the service and send [through a relay](#relay) — or stop here and use a mail service. Both are fine answers. Knowing which one before you build is the point.

## 2. Install {#install}

Pick a host name for the service — `mail.example.com` — and point it at the server (an A record). Then:

```bash
$ sudo cipi mailer install --hostname=mail.example.com
$ sudo cipi mailer tls                  # a Let's Encrypt certificate for that name
$ sudo cipi mailer check                # host name, reverse DNS, certificate: all green?
```

What you get is **send-only**: Postfix signs and delivers, OpenDKIM holds the keys. No mailboxes, nothing received, port 25 closed to the world. Clients sign in on port 587 with a user name, a password and TLS — and without all three nothing is accepted.

## 3. Add a domain {#domain}

```bash
$ sudo cipi mailer domain add example.com --limit=2000
```

This makes the domain's DKIM key, a first user (`smtp@example.com`, its password **shown once** — save it), and prints three DNS records:

```
example.com.                  TXT  v=spf1 ip4:203.0.113.5 ~all
cipi._domainkey.example.com.  TXT  v=DKIM1; k=rsa; p=MIIBIjANBgkqh…
_dmarc.example.com.           TXT  v=DMARC1; p=none; rua=mailto:postmaster@example.com
```

| Record | What it tells a receiver |
| --- | --- |
| **SPF** | "This server is allowed to send for `example.com`" |
| **DKIM** | "Here is the public key: check the signature on each message" |
| **DMARC** | "If a message fails both, here is what to do with it — and where to send me reports" |

**SPF: one record per domain.** If `example.com` already has `v=spf1 include:_spf.google.com ~all` because the company's mailboxes are at Google, don't add a second record — merge: `v=spf1 include:_spf.google.com ip4:203.0.113.5 ~all`. Two SPF records is an error, and receivers treat it as no SPF at all.

Publish them, wait for DNS, then:

```bash
$ sudo cipi mailer check example.com
```

Each record is looked up and compared with what it should be: there, missing, or — the one that takes hours to find by hand — there with *another* key in it.

Gmail's [sender guidelines](https://support.google.com/a/answer/81126) ask every sender for SPF or DKIM, valid forward and reverse DNS and TLS, and anyone sending more than 5,000 messages a day to Gmail for SPF, DKIM *and* DMARC. You now have all of it.

## 4. Connect an app {#app}

**Laravel** (`sudo cipi app env shop`):

```ini
MAIL_MAILER=smtp
MAIL_HOST=mail.example.com
MAIL_PORT=587
MAIL_USERNAME=smtp@example.com
MAIL_PASSWORD=the-password-shown-once
MAIL_FROM_ADDRESS=orders@example.com
MAIL_FROM_NAME="Example Shop"
```

The `From` must be an address of the domain the user belongs to: `smtp@example.com` may send as `orders@example.com`, `no-reply@example.com`, anything `@example.com` — and nothing else.

**WordPress** — any SMTP plugin with "Other SMTP" (host, port 587, TLS, the user and password), or a must-use plugin of a few lines: [see the docs](/docs/mailer#apps).

**Symfony** — `MAILER_DSN=smtp://smtp%40example.com:PASSWORD@mail.example.com:587`

Then send a real message through the same path:

```bash
$ sudo cipi mailer test orders@example.com you@gmail.com
```

Open it in Gmail, *Show original*, and look for three lines: `SPF: PASS`, `DKIM: PASS`, `DMARC: PASS`. That is a correct sender.

## 5. One user per app {#users}

```bash
$ sudo cipi mailer user add shop@example.com --limit=1000
$ sudo cipi mailer user add newsletter@example.com --limit=300
```

Give each app its own user and its own daily limit. When a contact form gets discovered by a bot, or a queue job loops, the limit stops it at a thousand messages instead of fifty thousand — and you can take that one password back without touching the others.

## 6. When an app can't reach port 587 {#port}

Some providers block the usual mail ports **outbound from their servers** — not only 25, sometimes 587 and 465 too. An app hosted there can't reach your service on 587.

```bash
$ sudo cipi mailer port 2525
$ sudo cipi mailer port 587 --implicit=465      # or keep 587 and add TLS-from-the-first-byte on 465
```

Then `MAIL_PORT=2525` in that app. Any free port works.

If only your own servers use the service, close it to everyone else:

```bash
$ sudo cipi mailer access 203.0.113.10 198.51.100.0/24
```

## 7. When port 25 is closed: a relay {#relay}

```bash
$ echo 'RELAY_PASSWORD' | sudo cipi mailer relay smtp.provider.example --port=587 --user=apikey --password-stdin
```

Now the service hands every message to another SMTP server instead of delivering it itself. Your apps change nothing; your DKIM signature and your limits still apply. You keep one place where every app and every domain is configured, and the provider does the last mile.

## 8. Warm up, and watch {#warmup}

A new address has no history, and inbox providers are suspicious of strangers who suddenly send a lot.

| Week | A sensible ceiling per day |
| --- | --- |
| 1 | A few hundred |
| 2 | About a thousand |
| 3–4 | Double each week, if bounces and complaints stay low |

Use the domain's limit as the brake: `sudo cipi mailer domain limit example.com 500`, and raise it as you go.

```bash
$ sudo cipi mailer log --domain=example.com --hours=24     # delivered, deferred, bounced — and the receiver's answer
$ sudo cipi mailer queue                                   # what is waiting, and why
```

Read the log in the first days. A `550` from one provider with a link to its postmaster page is that provider telling you exactly what it wants. Bounces to addresses that don't exist are the fastest way to lose a reputation: remove them.

Then tighten DMARC: `p=none` for a few weeks while you read the reports, `p=quarantine`, then `p=reject` — at which point nobody else can send mail that claims to be from your domain.

## What you have {#summary}

```flow
Your apps | Laravel, WordPress, Node — on this server or elsewhere
> They sign in with a user of their domain, over TLS, on the port you chose.
Cipi Mailer | Postfix + OpenDKIM, send-only
> Checks the user, the domain and the daily limit, signs with the domain's DKIM key.
Delivery | the recipients' port 25, or your relay
> SPF, DKIM and DMARC pass; reverse DNS matches.
The inbox | reputation decides the rest
> Volume grown slowly, bounces removed, complaints near zero.
```
