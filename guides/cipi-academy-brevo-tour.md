# Cipi Academy | The invoice that never arrived

> Follow an invoice that never arrived through Brevo in the Cipi panel: the domain, its DNS records, the log with the bounce, and the mailer of the app.

URL: https://cipi.sh/guides/cipi-academy-brevo-tour · Last updated: 2026-12-31 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

**Was it sent, and who refused it?** Open **Integrations → Brevo**. The panel in the video has demo data; the shell is a real server. It needs the panel of version 5.6.0 or later, and a Brevo account [connected to it](https://cipi.sh/docs/gui-connectors#brevo).

**Video: [Cipi Academy | The invoice that never arrived](https://cipi.sh/video/cipi-academy-brevo.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-brevo.vtt, Italian captions: https://cipi.sh/video/cipi-academy-brevo.it.vtt)

A customer has no invoice in the inbox. The shop sends its email through Brevo. Let's follow that message.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-brevo-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-brevo-tour#t=14) The domain
- [0:24](https://cipi.sh/guides/cipi-academy-brevo-tour#t=24) The DNS
- [0:34](https://cipi.sh/guides/cipi-academy-brevo-tour#t=34) The message
- [0:44](https://cipi.sh/guides/cipi-academy-brevo-tour#t=44) Check from the CLI
- [0:54](https://cipi.sh/guides/cipi-academy-brevo-tour#t=54) Make the call
- [1:04](https://cipi.sh/guides/cipi-academy-brevo-tour#t=64) What to remember

[0:00](https://cipi.sh/guides/cipi-academy-brevo-tour#t=0) **The case.** An invoice has three places to get lost in: the app that should send it, the domain it is sent from, and the server that should accept it. The panel shows the last two, and the shell the first.

## Read the panel

- [0:14](https://cipi.sh/guides/cipi-academy-brevo-tour#t=14) **Look for a no.** Under *Domains* one is authenticated and the other is not. Authenticate a domain before you send from it.
- [0:24](https://cipi.sh/guides/cipi-academy-brevo-tour#t=24) **Publish the three records.** *DNS records* lists the DKIM key, the Brevo code and the DMARC policy. With the zone on Cloudflare, *Publish DNS on Cloudflare* writes them. A DMARC policy the domain has already is kept.
- [0:34](https://cipi.sh/guides/cipi-academy-brevo-tour#t=34) **Find the bounce.** The *Log* has the last seven days, by event. The invoice is there as `hardBounces`: it was sent, and the other server refused the address for good.

## Check from the command line

[0:44](https://cipi.sh/guides/cipi-academy-brevo-tour#t=44) If the message is not in the log at all, it never left the app. `app status` warns when the mailer writes to a file. The lines to put in the `.env` are in the panel, under *.env of an app*.

```bash
$ sudo cipi app status shop
$ sudo cipi app env shop
```

[Read the full command reference](https://cipi.sh/docs/gui-connectors#brevo)

## Make the call

[0:54](https://cipi.sh/guides/cipi-academy-brevo-tour#t=54) **Would sending it again help?** Pause the video and decide which observation supports your answer.

[1:04](https://cipi.sh/guides/cipi-academy-brevo-tour#t=64) **No. Correct the address.** A hard bounce is a final no. Ask the customer for the right address, change it in the shop, and send the invoice there.

Try exercise 84 — [Will this domain's email be accepted?](https://cipi.sh/guides/cipi-academy-marketplace-practice#note-84) — or go back to [the learning paths](https://cipi.sh/academy#path).

## Reference docs

- [Connectors](https://cipi.sh/docs/gui-connectors)
- [Mailer (SMTP)](https://cipi.sh/docs/mailer)
- [Environment variables](https://cipi.sh/docs/environment)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
