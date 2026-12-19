# Mailer (SMTP)

> Cipi Mailer is a send-only SMTP service for your domains: DKIM signing, SPF, DMARC and reverse DNS checks, a custom port, daily limits, a relay when port 25 is blocked.

URL: https://cipi.sh/docs/mailer · Last updated: 2026-12-19 · Section: Server & runtime

Cipi Mailer is **an SMTP service of your own to send mail through** — for the apps of this server and of any other, for as many domains as you like. It signs every message with the domain's DKIM key, tells you exactly which DNS records to publish and whether each one is there, and checks the things that decide whether mail arrives: reverse DNS, the certificate, the blocklists.

Cipi Mailer:

```console
$ sudo cipi mailer install --hostname=mail.example.com
✓ Cipi Mailer is ready: mail.example.com, port 587 — a user name, a password and TLS, always
$ sudo cipi mailer domain add example.com
✓ 'example.com' can send through this server — once these records are in its DNS:
    example.com.  TXT  v=spf1 ip4:203.0.113.5 ~all
    cipi._domainkey.example.com.  TXT  v=DKIM1; k=rsa; p=MIIBIjANBgkqh…
    _dmarc.example.com.  TXT  v=DMARC1; p=none; rua=mailto:postmaster@example.com
$ sudo cipi mailer test hello@example.com you@gmail.com
✓ Delivered to you@gmail.com's server: 250 2.0.0 OK
  Open it and look at its headers: dkim=pass, spf=pass, dmarc=pass is what a good setup shows.
```

```bash
$ sudo cipi mailer check                              # can this server deliver at all? ask this first
$ sudo cipi mailer install --hostname=mail.example.com
$ sudo cipi mailer tls                                # a Let's Encrypt certificate for that name
$ sudo cipi mailer domain add example.com   # a DKIM key, the user smtp@example.com, the DNS records
$ sudo cipi mailer check example.com                  # is each record published, and right?
$ sudo cipi mailer test hello@example.com you@gmail.com
$ sudo cipi mailer   # its port, its domains, today's messages   (--json)
```

It is **send-only**: no mailboxes, nothing received, port 25 never opened to the world. Without a user name, a password and TLS, nothing is accepted — it cannot be an open relay.

## Before anything: can this server send mail?

```bash
$ sudo cipi mailer check
```

| Check | Why it matters |
| --- | --- |
| **Port 25 out** | Mail reaches the recipients' servers on *their* port 25. Many cloud providers block it on new accounts — some open it on request, some never do. If it's blocked, nothing you configure here gets a message delivered directly: ask the provider, or use [a relay](https://cipi.sh/docs/mailer#relay) |
| **Its name** | `mail.example.com` must point to this server |
| **Reverse DNS** | The server's address must point *back* to that name (a PTR record, set in your provider's panel). Gmail, Outlook and many others refuse mail from an address with none |
| **Certificate** | Clients sign in over TLS; a real certificate (`sudo cipi mailer tls`) means no client has to be told to trust it |
| **Blocklists** | Whether the server's address is on Spamhaus, SpamCop or Barracuda. A recycled cloud address sometimes is, from a previous tenant |

Every line that fails says what to do about it. `check` is worth running **before** you install: if port 25 is closed and you have no relay, stop there.

## Two ports, and only one is yours to choose

This is the part that confuses everyone, so plainly:

| | Which port | Can you change it? |
| --- | --- | --- |
| **In** — your apps signing in to the Mailer | `587` by default; `465`, `2525`, **any port you like** | **Yes**: `sudo cipi mailer port 2525` |
| **Out** — the Mailer delivering to Gmail, Outlook, everyone | Always **their port 25** | **No.** It's the recipients' port, not yours |

```bash
$ sudo cipi mailer port 2525                  # clients sign in on 2525 (STARTTLS)
$ sudo cipi mailer port 587 --implicit=465    # and on 465 with TLS from the first byte
$ sudo cipi mailer access 203.0.113.10 198.51.100.0/24    # only these addresses reach the port
$ sudo cipi mailer access open                # anyone (a user, a password and TLS are still asked)
```

A custom port **solves the first problem**: an app on another network whose provider blocks 587 or 465 can still reach your Mailer on 2525 or 8025. It **cannot solve the second**: if *this* server's provider blocks outbound 25, changing the sign-in port does nothing — that's what the relay is for.

## Domains

```bash
$ sudo cipi mailer domain add example.com --limit=2000
```

A domain gets a **DKIM key**, a first user — `smtp@example.com`, with a password shown once — and an optional limit of messages a day. The command ends with the DNS records to publish:

| Record | Name | Value |
| --- | --- | --- |
| **SPF** (TXT) | `example.com` | `v=spf1 ip4:203.0.113.5 ~all` — "this server may send for the domain". If the domain already has an SPF record, **add `ip4:…` to it**: a domain has one SPF record, not two |
| **DKIM** (TXT) | `cipi._domainkey.example.com` | `v=DKIM1; k=rsa; p=MIIBIjANBg…` — the public half of the key that signs every message |
| **DMARC** (TXT) | `_dmarc.example.com` | `v=DMARC1; p=none; rua=mailto:postmaster@example.com` — what receivers should do with mail that fails, and where to send reports |

```bash
$ sudo cipi mailer domain show example.com    # the records, and for each: there, wrong, or missing
$ sudo cipi mailer check example.com
```

`show` and `check` look the records up and tell you, one by one, whether what is published is what is needed — including a DKIM record that holds *another* key, which is the mistake that takes longest to find by hand.

Start DMARC at `p=none`: it only reports. When the reports are clean, move to `quarantine`, then `reject`.

A user sends **from addresses of its own domain and no other**: `smtp@example.com` can send as `orders@example.com`, never as `someone@another.com`. One compromised app can't forge the other domains.

```bash
$ sudo cipi mailer domain limit example.com 5000
$ sudo cipi mailer domain rotate example.com   # a new DKIM key, with a new selector: publish it, then the old one can go
$ sudo cipi mailer domain remove example.com
```

## Users

```bash
$ sudo cipi mailer user add newsletter@example.com --limit=1000
$ sudo cipi mailer user password newsletter@example.com     # a new password, shown once
$ sudo cipi mailer user remove newsletter@example.com
$ sudo cipi mailer user list
```

One user per app is the useful habit: each has its own password and its own daily limit, and taking one away breaks nothing else. A limit is a brake on a bug or a breach — a contact form that a bot discovers, a loop in a job — before it burns the domain's reputation.

## Sending from your apps

Every app signs in the same way: host, port, user, password, TLS.

**Laravel** — in the app's `.env` (`sudo cipi app env shop`):

```ini
MAIL_MAILER=smtp
MAIL_HOST=mail.example.com
MAIL_PORT=587
MAIL_USERNAME=smtp@example.com
MAIL_PASSWORD=the-password-shown-once
MAIL_FROM_ADDRESS=orders@example.com
MAIL_FROM_NAME="Example Shop"
```

Laravel picks STARTTLS on 587 by itself. On the implicit port, use `MAIL_PORT=465` and `MAIL_SCHEME=smtps` (`MAIL_ENCRYPTION=ssl` on older Laravel versions).

**Symfony** — `MAILER_DSN=smtp://smtp%40example.com:PASSWORD@mail.example.com:587`

**WordPress** — WordPress sends through PHP's `mail()` unless told otherwise. Any SMTP plugin (WP Mail SMTP, FluentSMTP, Post SMTP) with "Other SMTP": host `mail.example.com`, port `587`, encryption TLS, authentication on, the user and the password. Or with no plugin, as a must-use plugin of a few lines — `wp-content/mu-plugins/smtp.php`:

```php
<?php
add_action('phpmailer_init', function ($m) {
    $m->isSMTP();
    $m->Host = 'mail.example.com';  $m->Port = 587;  $m->SMTPSecure = 'tls';
    $m->SMTPAuth = true;  $m->Username = 'smtp@example.com';  $m->Password = getenv('SMTP_PASSWORD');
    $m->setFrom('hello@example.com', 'Example');
});
```

**Node** (nodemailer):

```js
const transport = nodemailer.createTransport({
  host: 'mail.example.com', port: 587, secure: false, requireTLS: true,
  auth: { user: 'smtp@example.com', pass: process.env.SMTP_PASSWORD },
});
```

An app **on the same server** uses the same host name, port, user and password: the certificate is for that name, and nothing is accepted without signing in, even locally.

## When the provider blocks port 25

```bash
$ echo 'the-relay-password' | sudo cipi mailer relay smtp.provider.example --port=587 --user=apikey --password-stdin
$ sudo cipi mailer relay off
```

With a relay, the Mailer still takes mail from your apps, still signs it with your DKIM keys, still applies your limits — and hands it to another SMTP server (a transactional mail provider, your company's mail server) instead of delivering it itself. Your apps' settings don't change.

The password is read from standard input, never from the command line: it doesn't end up in the shell's history or in a process list.

## Test, queue, log

```bash
$ sudo cipi mailer test hello@example.com you@gmail.com
  ✓ Delivered to you@gmail.com's server: 250 2.0.0 OK
  Open it and look at its headers: dkim=pass, spf=pass, dmarc=pass is what a good setup shows.
$ sudo cipi mailer queue                       # what waits to be delivered, and why
$ sudo cipi mailer queue flush                 # try again now
$ sudo cipi mailer queue delete <id>           # or --all
$ sudo cipi mailer log --domain=example.com --hours=24
```

`test` sends a real message through the same signing and the same delivery as your apps', and says how its delivery ended. The log is **who sent to whom and how it ended** — delivered, deferred, bounced, with the receiving server's answer. Never a subject, never a body.

## Reputation is not installed

Everything above makes a message *correct*. Whether it lands in the inbox also depends on the **reputation of the server's address and of the domain**, and that is earned:

- **A new address starts from nothing.** Send a few hundred messages a day at first and grow over weeks. A new server that sends ten thousand on its first day looks exactly like a spammer.
- **Send what people asked for.** Complaints and bounces to dead addresses hurt more than any DNS record helps. Clean your lists; honour unsubscribes.
- **Transactional and bulk are different trades.** Order confirmations and password resets from your own server are a good fit. A newsletter to fifty thousand people is where a specialised provider — or a relay — earns its price.

This is the honest limit of running your own SMTP: Cipi gives you a correct, authenticated, monitored sender. It can't give you a sender that Gmail already trusts.

## Turning it off

```bash
$ sudo cipi mailer off       # its ports closed; domains, keys and users kept
$ sudo cipi mailer on
```

Removing it altogether (`sudo cipi mailer uninstall`) is the server's shell only.

`cipi smtp` is something else: it's where **Cipi's own notifications** are sent ([notifications](https://cipi.sh/docs/notifications)).

![Server Mailer in the panel: on for mail.shop-example.com, 449 messages sent today for two domains and three users, one waiting to be tried again, sign-in on port 587 open to everyone with a password; the lines for a Laravel app's .env; domains shop-example.com and example.org with their DKIM selector and today's count against their limit; users orders, news and hello with what each sent today](https://cipi.sh/img/gui/server-mailer-light.webp)

***Server → Mailer**: the domains mail is signed for, the users apps sign in as, and the lines a Laravel app needs — a password is shown once, when it is made.*

## From the API, the SDK and cipi-cli

| | |
| --- | --- |
| **[REST API](https://cipi.sh/docs/api)** | `GET /api/mailer`, `GET /api/mailer/check?domain=`; `POST /api/mailer/install`; `PUT /api/mailer/port`, `PUT|DELETE /api/mailer/access`, `PUT /api/mailer/enabled`, `POST /api/mailer/tls`; `GET|POST /api/mailer/domains`, `GET|DELETE /api/mailer/domains/{domain}`, `PUT …/limit`, `POST …/rotate`; `GET|POST /api/mailer/users`, `POST /api/mailer/users/{user}/password`, `DELETE /api/mailer/users/{user}`; `PUT|DELETE /api/mailer/relay`; `POST /api/mailer/test`; `GET /api/mailer/queue`, `POST /api/mailer/queue/flush`, `DELETE /api/mailer/queue/{id}`; `GET /api/mailer/log`. Abilities `mailer-view`, `mailer-manage` |
| **[PHP SDK](https://cipi.sh/docs/php-sdk)** | `$cipi->mailer()->addDomain('example.com', limit: 2000)`, `->check('example.com')`, `->addUser('newsletter@example.com')`, `->test('hello@example.com', 'you@gmail.com')`, `->log(domain: 'example.com')` |
| **[cipi-cli](https://cipi.sh/docs/cli-client)** | `cipi-cli mailer check`, `mailer domain add example.com`, `mailer domain show example.com`, `mailer user add newsletter@example.com`, `mailer test`, `mailer log` |
| **[MCP](https://cipi.sh/docs/mcp)** | An agent can read the status, the checks, the domains, the queue and the log. It is given no tool that sends mail or makes a password |

A password — a new user's, a reset one — is in the answer that made it, **once**, and nowhere else: not in a job, not in a log. A relay's password travels on standard input all the way down.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
