---
title: "Mailpit on staging and PDFs with Gotenberg: Docker services next to a Laravel app"
seo_title: "Mailpit and Gotenberg with Laravel on a VPS, safely in Docker | Cipi"
description: "Some things an app needs only ship as a Docker image: a mail catcher so staging never emails a real customer, an engine that turns a Blade view into a PDF, a message broker. How to run them next to native PHP apps without the classic Docker-on-a-web-server mistakes — ports that bypass the firewall, containers that eat the server's memory — with the Laravel configuration and code for Mailpit and Gotenberg."
seo_description: "Run Mailpit and Gotenberg next to a Laravel app on your VPS: Docker services on 127.0.0.1 only, with limits, plus the Laravel config and code."
lead: "Your apps don't need Docker. But staging needs a mailbox that isn't your customers', and invoices need a PDF engine that isn't a twelve-year-old binary. Both ship as images. Here is how to run them next to your apps without opening a hole in the server."
category: laravel
order: 30
published: 2026-12-18
updated: 2026-12-19
howto: yes
keywords: mailpit laravel staging, gotenberg laravel pdf, laravel pdf from blade chromium, docker on web server ufw bypass, mailhog alternative, docker published ports firewall, laravel staging email catch, rabbitmq laravel vps
docs:
  - docker-services
  - environment
  - preview-environments
  - redirects-proxies
  - basic-auth
related:
  - docker-compose-projects-beside-laravel
  - laravel-preview-environments
  - laravel-horizon-queues
  - self-hosted-smtp-dkim-spf-dmarc
faq:
  - Why not run the whole app in Docker then? | For PHP and Node apps on one server it adds a layer without adding isolation you don't already have — each Cipi app is its own Linux user with its own PHP pool and database. Docker here is for the tools that only exist as images.
  - Is it true that Docker ignores the firewall? | Published ports are opened by Docker's own rules, which are evaluated before UFW's. A port published on every address is reachable from the internet whatever UFW says. Cipi only ever publishes on 127.0.0.1, so the firewall keeps meaning what it says.
  - How do I open Mailpit's inbox in my browser? | Through an SSH tunnel, or behind an app's domain with a reverse proxy and basic auth. Never by opening its port.
  - Can I use an image that isn't a preset? | Yes: `--image=vendor/name:tag --port=…`, from the shell, the panel or the API — a private registry's too, after `cipi docker login`. A whole Compose project works as well, from Git or a file: see [the guide to your own Compose projects](/guides/docker-compose-projects-beside-laravel).
  - Is the service's data backed up? | Not by Cipi's backups. Treat a containerised database as yours to dump — and prefer the databases Cipi runs natively for anything that matters.
  - What happens when the server reboots? | Services start again by themselves, as they do after a crash.
---
## The mistake to avoid {#mistake}

The usual way Docker lands on a web server is a `docker run -p 8025:8025` from a tutorial. Two things just happened:

1. **The port is open to the internet.** Docker writes its own firewall rules, and they come before UFW's. `ufw status` still says "deny" — and the inbox with your staging emails is public.
2. **The container has no limits.** A PDF engine that gets a huge document can take the memory your database needed.

`cipi docker` exists to make those two impossible: every port on `127.0.0.1` only, a memory, CPU and process limit on every service, never privileged.

```bash
$ sudo cipi docker install
$ sudo cipi docker presets
```

## Mailpit: staging that can't email a customer {#mailpit}

Staging copied production's database, a queue ran, and three hundred customers got "Your order has shipped" for orders from last year. Everyone does it once.

```bash
$ sudo cipi docker add mail --preset=mailpit --app=staging
  ✓ 'mail' is running: 127.0.0.1:20100 (its 8025), 127.0.0.1:20101 (its 1025) — reachable from this server only
  For the app's .env (cipi app env staging):
    MAIL_MAILER=smtp
    MAIL_HOST=127.0.0.1
    MAIL_PORT=20101
```

Paste those into staging's `.env` (`sudo cipi app env staging`), deploy. From now on every mail staging sends **lands in Mailpit's inbox and goes nowhere else**.

To read the inbox, tunnel to its web port from your laptop:

```bash
$ ssh -L 8025:127.0.0.1:20100 cipi@your-server
# then open http://localhost:8025
```

For the whole team, put it behind staging's domain instead — with a password. Mailpit has to know it lives under a path, so add it with its web root set:

```bash
$ sudo cipi docker add mail --preset=mailpit --app=staging --env=MP_WEBROOT=_mail
$ sudo cipi proxy add staging /_mail http://127.0.0.1:20100
$ sudo cipi basicauth enable staging          # the whole staging site behind a user and a password
```

The inbox is then at `https://staging.example.com/_mail/`.

Use it for [preview environments](/guides/laravel-preview-environments) too: one Mailpit, every preview's `.env` pointing at it, no preview can ever send real mail.

## Gotenberg: PDFs from a Blade view {#gotenberg}

Invoices, contracts, reports. Gotenberg is a small HTTP service that wraps headless Chromium and LibreOffice: you post HTML, it answers a PDF that looks like the page — your CSS, your fonts, page breaks where you put them.

```bash
$ sudo cipi docker add pdf --preset=gotenberg --memory=1g --app=shop
  For the app's .env (cipi app env shop):
    GOTENBERG_URL=http://127.0.0.1:20102
```

```php
// config/services.php
'gotenberg' => ['url' => env('GOTENBERG_URL')],
```

```php
// app/Services/Pdf.php
use Illuminate\Support\Facades\Http;

class Pdf
{
    public static function fromView(string $view, array $data = []): string
    {
        $html = view($view, $data)->render();

        return Http::timeout(60)
            ->attach('files', $html, 'index.html')
            ->post(config('services.gotenberg.url').'/forms/chromium/convert/html', [
                'paperWidth' => '8.27', 'paperHeight' => '11.7',      // A4, in inches
                'marginTop' => '0.4', 'marginBottom' => '0.4',
                'printBackground' => 'true',
            ])
            ->throw()
            ->body();
    }
}
```

```php
// in a controller
return response(Pdf::fromView('invoices.show', ['invoice' => $invoice]))
    ->header('Content-Type', 'application/pdf')
    ->header('Content-Disposition', 'inline; filename="invoice-'.$invoice->number.'.pdf"');
```

Three things that save an afternoon:

- **Inline the CSS**, or attach it as a second file and link it by name: Gotenberg renders the HTML it's given and can't reach your app's private assets.
- **Generate in a queue** for anything larger than a page or two, and store the result — in [a bucket](/guides/self-hosted-s3-storage-laravel), so every app can read it.
- **Give it memory.** Chromium is hungry: `--memory=1g` is a sane floor. The limit is also what stops one enormous document from hurting the sites.

## RabbitMQ and MongoDB {#others}

```bash
$ sudo cipi docker add broker --preset=rabbitmq --app=shop
$ sudo cipi docker add docs --preset=mongodb --tag=8 --app=shop
```

Each prints its connection lines with the password it made. Two notes:

- **Pin a version** (`--tag=`) for anything that holds data, so a `pull` never jumps a major version.
- **Its data isn't in Cipi's backups.** For queues, Laravel's own drivers on [Valkey](/guides/laravel-valkey-cache-sessions) or the database are backed up and monitored with the server: reach for RabbitMQ when something else in your system speaks AMQP, not by default.

## Anything else that ships as an image {#image}

```bash
$ sudo cipi docker add thumbs --image=vendor/thumbnailer:1.4.2 --port=8080 --memory=512m --env=MAX_SIZE=4000
```

The same rules apply to any image: localhost only, limits, no privileges, one data folder. This form is for the server's shell — from the panel and the API, services are presets.

## Day to day {#daily}

```bash
$ sudo cipi docker                   # every service and its state
$ sudo cipi docker logs pdf --lines=100
$ sudo cipi docker restart pdf
$ sudo cipi docker pull pdf          # a newer image
$ sudo cipi docker remove mail       # its data stays; --purge removes that too
```
