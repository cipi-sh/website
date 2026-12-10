# Send Laravel mail through Amazon SES

> Send a Laravel app's password resets, receipts and notifications through Amazon SES from a Cipi server on EC2. The SDK, sudo cipi aws mail, the DKIM records, the sender, a first test, leaving the SES sandbox, queues, bounces and DMARC.

URL: https://cipi.sh/guides/laravel-mail-amazon-ses · Last updated: 2026-12-10 · By Andrea Pollastri · 6 min read · Category: Laravel

Amazon SES sends a Laravel app's mail through AWS's API, signed with DKIM for your domain, billed per message, with no SMTP password to keep. On a Cipi server on EC2, one command creates the identity, gives the app an IAM user of its own and points Laravel at it. You add three DNS records and the sender address.

> [!NOTE]
>  The server must be set up for AWS once, which takes about ten minutes: [SES and S3 for your apps on EC2](https://cipi.sh/guides/aws-ses-s3-ec2-setup). This guide starts after that.

## Good uses, and less good ones

| Mail | Fit |
| --- | --- |
| Password resets, e-mail verification, two-factor codes | **Very good.** They must arrive fast and land in the inbox: DKIM on your domain helps |
| Order confirmations, invoices, receipts with PDF attachments | **Very good.** Attachments up to SES's message size limit |
| Notifications: a comment, a mention, a job finished | **Very good**, sent from the queue |
| Many apps or client sites, each from its own domain | **Very good.** One identity and one IAM user per app |
| Newsletters to thousands of people | **Possible**, but you handle unsubscribes, bounces and complaints yourself. A newsletter tool is often simpler |
| Receiving mail | **Not covered.** Your mailboxes stay where they are |

## Before you start

- The server is [set up for AWS](https://cipi.sh/guides/aws-ses-s3-ec2-setup): `sudo cipi aws status` shows the account and "root only".
- The Laravel app is deployed on Cipi, and the domain you will send from is one of its domains, or a parent of one: `shop.example.com` may send as `example.com`.
- You can edit that domain's DNS.

1. **SDK** — composer require aws/aws-sdk-php
2. **Turn on** — sudo cipi aws mail
3. **DKIM** — 3 CNAME records
4. **Sender** — MAIL_FROM_ADDRESS
5. **Test, then production** — sandbox → production access

## 1. Add the AWS SDK

Laravel's `ses` mailer uses the AWS SDK for PHP:

```bash
$ composer require aws/aws-sdk-php
$ git commit -am "AWS SDK for SES" && git push
$ sudo cipi deploy shop          # or let the push deploy it
```

## 2. Turn on SES for the app

```bash
$ sudo cipi aws mail shop on --domain=example.com
```

Cipi creates the SES identity for `example.com` with Easy DKIM in the server's region, or reuses one that already exists. It creates the IAM user `cipi-shop` with a key, and writes into the app's `.env`:

| Variable | Value |
| --- | --- |
| `MAIL_MAILER` | `ses` |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | The key of `cipi-shop` |
| `AWS_DEFAULT_REGION` | The server's region, which Laravel's `services.ses.region` reads |

Laravel's default `config/services.php` already reads these three `AWS_*` variables for SES, so there is nothing to change in the config.

If the app already has `AWS_ACCESS_KEY_ID` of its own, Cipi refuses rather than overwrite it. Run it with `--force` to replace it: the old values are kept and come back with `off`.

## 3. Add the DKIM records

```bash
$ sudo cipi aws mail shop
  Mail (SES): example.com attached
    Verified for sending: not yet   DKIM: PENDING
  DNS records (DKIM) — add them where example.com is hosted:
    CNAME  abc123…._domainkey.example.com    → abc123….dkim.amazonses.com
    CNAME  def456…._domainkey.example.com    → def456….dkim.amazonses.com
    CNAME  ghi789…._domainkey.example.com    → ghi789….dkim.amazonses.com
    SES sandbox in eu-south-1: 200 messages a day, only to verified addresses
```

Add the three **CNAME** records at your DNS exactly as shown. The panel's **App → AWS** lists them with a copy button.

> [!WARNING]
>  **On Cloudflare, set the three records to DNS only** (grey cloud). A proxied CNAME hides the value SES checks, and the domain never gets verified. If your DNS provider adds the domain to every name by itself, enter only the part before `.example.com`.

SES checks by itself. Most domains are verified within minutes, though AWS allows up to 72 hours. Run `sudo cipi aws mail shop` again: **Verified for sending: yes**.

## 4. Set the sender

Laravel sends from `MAIL_FROM_ADDRESS`, and that address must be at the verified domain:

```bash
$ sudo cipi app env shop --set=MAIL_FROM_ADDRESS=hello@example.com
$ sudo cipi app env shop --set="MAIL_FROM_NAME=Example Shop"
$ sudo cipi app artisan shop config:cache
```

The last line makes the cached config pick up the new `.env` at once. The next deploy would do the same.

## 5. Send a test

While the account is in the **SES sandbox**, SES delivers only to addresses you have verified. Verify your own: **SES console → Identities → Create identity → Email address**, then click the link AWS sends you. Then:

```bash
$ sudo cipi app tinker shop
> Mail::raw('SES works.', fn ($m) => $m->to('you@example.com')->subject('SES test'));
```

The message arrives within seconds. In Gmail, **Show original** shows `DKIM: 'PASS' with domain example.com`.

## 6. Leave the sandbox

A new AWS account starts in the sandbox **in every region**: 200 messages a day, one per second, only to verified addresses. To send to your users:

1. **SES console** (in the server's region) **→ Account dashboard → Request production access**.
2. Choose **Transactional**. Describe what the app sends and why people expect it, and how you handle bounces and complaints: for example, that SES's suppression list stops mail to addresses that bounced and that users can turn notifications off in their settings.
3. AWS usually answers within a day.

`sudo cipi aws mail shop` then shows **Production access: yes**, with the daily quota. The panel removes its sandbox warning.

## 7. Send from the queue

A request that sends mail waits for SES's answer, so a slow moment or the sending-rate limit turns into a slow page. Queue the mail and the worker sends it, retrying if SES refuses for a moment:

```php
class OrderShipped extends Mailable implements ShouldQueue
{
    // …
}
```

Notifications implement `ShouldQueue` the same way. On Cipi the app's queue worker is already running. For more workers, separate queues or Horizon, see [Laravel queues with Horizon](https://cipi.sh/guides/laravel-horizon-queues).

## Bounces, complaints and DMARC

- **Bounces and complaints.** SES keeps a suppression list of addresses that hard-bounced or marked your mail as spam, and stops sending to them. Look there in the SES console when a user says they get nothing. AWS reviews accounts whose bounce or complaint rate gets high: send only to people who asked for the mail, and remove addresses that bounce.
- **DMARC.** DKIM signs your mail with your domain, which is what DMARC checks. Add a DMARC record to say so and to receive reports. Start with monitoring only:

```text
  _dmarc.example.com  TXT  "v=DMARC1; p=none; rua=mailto:dmarc@example.com"
```

  Move to `p=quarantine` once the reports show only your own senders. Gmail and Yahoo require DMARC from anyone who sends to them in bulk.
- **Custom MAIL FROM** (optional). By default the envelope sender is an `amazonses.com` address, so SPF passes for Amazon's domain rather than yours. DMARC still passes through DKIM. To align SPF too, set a custom MAIL FROM domain on the identity in the SES console, such as `bounce.example.com`, and add the MX and TXT records it shows.

## In cipi.yml, or from the panel

The same, kept with the code:

```yaml
aws:
  mail:
    domain: example.com
```

`sudo cipi yml plan shop` shows what would change, and the next deploy applies it. Removing `mail:` turns it off, without deleting anything. In the web panel, **App → AWS → Mail through SES** does the same, shows the DKIM records to copy and warns while the account is in the sandbox. Who may edit the app may turn it on.

## Turning it off

```bash
$ sudo cipi aws mail shop off
```

`MAIL_MAILER` and the AWS values go back to what they were before. The identity stays in SES, so turning it on again needs no new DNS records. To delete the identity: `sudo cipi aws mail shop destroy --confirm=shop`, at the server's shell only.

## Troubleshooting

| Message or symptom | Fix |
| --- | --- |
| `Email address is not verified. The following identities failed the check…` | Still in the sandbox and the recipient isn't verified, or `MAIL_FROM_ADDRESS` is not at the verified domain: [step 4](https://cipi.sh/guides/laravel-mail-amazon-ses#from), [step 6](https://cipi.sh/guides/laravel-mail-amazon-ses#production) |
| `AccessDenied … ses:SendRawEmail` | The From address is at another domain than the app's identity: each app may only send as its own |
| `Class "Aws\…" not found` | The SDK is missing: [step 1](https://cipi.sh/guides/laravel-mail-amazon-ses#sdk), then deploy |
| Mail still goes through the old SMTP | The config is cached: `sudo cipi app artisan shop config:cache` |
| DKIM stays `PENDING` for hours | The record names are wrong (the domain written twice), or Cloudflare is proxying them: [step 3](https://cipi.sh/guides/laravel-mail-amazon-ses#dkim) |
| `… already sets AWS_ACCESS_KEY_ID` | The app has AWS keys of its own: add `--force` to replace them (they come back with `off`) |
| `'example.com' is not a domain of 'shop' nor a parent of one` | Add the domain to the app first, or use the domain it already has |
| Mail arrives in spam | Check that DKIM passes (Show original), add [DMARC](https://cipi.sh/guides/laravel-mail-amazon-ses#reputation), and avoid sending from a brand-new domain at high volume on day one |
| `Maximum sending rate exceeded` | Send from the [queue](https://cipi.sh/guides/laravel-mail-amazon-ses#queue): the worker retries. Ask AWS for a higher rate if it keeps happening |

`sudo cipi aws doctor shop` checks the SDK, the identity and a cached config in one go.

## Reference docs

- [AWS: SES and S3](https://cipi.sh/docs/aws)
- [Environment variables](https://cipi.sh/docs/environment)
- [cipi.yml](https://cipi.sh/docs/yml)

## Questions

### Do I need SMTP credentials?

No. Laravel's `ses` mailer calls the SES API with the app's own IAM key, which Cipi writes into the `.env`. There is no SMTP user or password.

### Which From address can I use?

Any address at the domain you turned on, such as `hello@example.com` or `no-reply@example.com`. The app's IAM user may only send as that identity.

### Do notifications and queued mail work?

Yes. Mail notifications, mailables and `Mail::raw()` all go through the default mailer, which is now `ses`, whether sent at once or from a queue.

### Can I keep another provider for some mail?

Yes. Keep its mailer in `config/mail.php` and pick it where needed with `Mail::mailer('postmark')`. Only the default changes.

### Can two apps send from the same domain?

Yes, when the domain belongs to both, for example `shop.example.com` and `blog.example.com` both sending as `example.com`. The identity is created once and kept while an app still uses it.

### What does it cost?

SES charges per message sent, plus data for large attachments, on your AWS bill. There is no monthly minimum.

### Can SES receive mail for my domain?

Cipi sets up sending only. Your mailboxes stay where they are, and the DKIM records don't touch your MX records.

### What happens to my old mail settings?

Cipi keeps the previous `MAIL_MAILER` and AWS values and puts them back when you run `sudo cipi aws mail shop off`.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
