# Symfony Mailer and Flysystem on Amazon SES and S3

> Send a Symfony app's mail through Amazon SES and keep its uploads on an S3 bucket of its own, from a Cipi server on EC2. symfony/amazon-mailer, the MAILER_DSN Cipi writes, Messenger, and a Flysystem storage on the bucket with public folders and temporary URLs.

URL: https://cipi.sh/guides/symfony-ses-s3 · Last updated: 2026-12-10 · By Andrea Pollastri · 3 min read · Category: PHP, WordPress & e-commerce

On a Cipi server on EC2, `sudo cipi aws` gives a Symfony app Amazon SES for its mail and an S3 bucket of its own for its files. Cipi creates the AWS resources and the app's own IAM user, and writes the variables the app reads. You add two packages and a few lines of configuration.

> [!NOTE]
>  The server must be set up for AWS once: [SES and S3 for your apps on EC2](https://cipi.sh/guides/aws-ses-s3-ec2-setup).

## What Cipi writes

Into `~/shared/.env`, which each release reads as **`.env.local`**:

| Variable | When | Value |
| --- | --- | --- |
| `MAILER_DSN` | Mail on | `ses+api://KEY:SECRET@default?region=…`, the secret URL-encoded |
| `AWS_BUCKET` | Storage on | The app's bucket |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION` | Either | The app's own key and the server's region |

The previous values are kept, and `off` puts them back. If the app already sets AWS keys of its own, Cipi refuses without `--force`.

> [!WARNING]
>  If your deploy runs `composer dump-env prod`, the values are compiled at deploy time: changes reach the app at the **next deploy**. A `.env.local.php` committed to the repository would hide them altogether: remove it from Git ([why](https://cipi.sh/docs/symfony-apps)).

## Part 1: Mailer through SES

### 1. Add the SES transport

```bash
$ composer require symfony/amazon-mailer
```

Commit and deploy.

### 2. Turn on SES

```bash
$ sudo cipi aws mail api on --domain=example.com
$ sudo cipi aws mail api            # the three DKIM records to add at your DNS
```

The domain must be one of the app's, or a parent of one. Add the three **CNAME** records. On Cloudflare, set them to **DNS only**. SES verifies the domain by itself.

### 3. Set the sender

Mail must come from an address at the verified domain. Set it once in `config/packages/mailer.yaml`:

```yaml
framework:
    mailer:
        dsn: '%env(MAILER_DSN)%'
        envelope:
            sender: 'hello@example.com'
        headers:
            From: 'Example <hello@example.com>'
```

### 4. Test

```bash
$ sudo cipi app run api php bin/console mailer:test you@example.com
```

While the AWS account is in the **SES sandbox**, the recipient must be verified in the SES console. To send to anyone, ask for production access in the server's region: [what to write](https://cipi.sh/guides/laravel-mail-amazon-ses#production). DMARC and bounces work as for any app: [the details](https://cipi.sh/guides/laravel-mail-amazon-ses#reputation).

### 5. Send from Messenger (optional)

```yaml
# config/packages/messenger.yaml
framework:
    messenger:
        routing:
            Symfony\Component\Mailer\Messenger\SendEmailMessage: async
```

The worker sends the mail and retries if SES is busy, so a request never waits for it.

## Part 2: uploads on S3

### 6. Add Flysystem for S3

```bash
$ composer require league/flysystem-bundle league/flysystem-aws-s3-v3
```

### 7. Turn on the bucket

Choose the folders anyone may read, such as `avatars/`. Everything else stays private:

```bash
$ sudo cipi aws storage api on --public=avatars/
```

### 8. Define the storage

```yaml
# config/services.yaml
services:
    app.s3_client:
        class: Aws\S3\S3Client
        arguments:
            - version: 'latest'
              region: '%env(AWS_DEFAULT_REGION)%'
              credentials:
                  key: '%env(AWS_ACCESS_KEY_ID)%'
                  secret: '%env(AWS_SECRET_ACCESS_KEY)%'
```

```yaml
# config/packages/flysystem.yaml
flysystem:
    storages:
        uploads.storage:
            adapter: 'aws'
            options:
                client: 'app.s3_client'
                bucket: '%env(AWS_BUCKET)%'
```

Inject it by name:

```php
use League\Flysystem\FilesystemOperator;

public function __construct(private FilesystemOperator $uploadsStorage) {}

// A public file, readable by URL because it is under avatars/
$this->uploadsStorage->write('avatars/'.$name, $contents);

// A private file, handed out with a link that expires
$this->uploadsStorage->write('invoices/0042.pdf', $pdf);
$url = $this->uploadsStorage->temporaryUrl('invoices/0042.pdf', new \DateTimeImmutable('+10 minutes'));
```

> [!WARNING]
>  Don't write with `'visibility' => 'public'`. The bucket has ACLs off, and S3 refuses a per-file public ACL with `AccessControlListNotSupported`. Public means "under a public prefix".

A public file's address is `https://<bucket>.s3.<region>.amazonaws.com/avatars/…`. To have the storage build it, set `public_url` on the storage, or put CloudFront in front.

### 9. Existing files

Uploads that must survive a deploy live in a folder shared between releases, declared with [`--shared-dirs`](https://cipi.sh/docs/shared-directories), such as `public/uploads`. Copy it to the bucket:

```bash
$ sudo cipi aws storage api sync --from=public/uploads --to=avatars/
```

`--from` is relative to `~/shared`. A folder that lives only inside a release can't be copied this way.

Nothing is deleted on either side, and a copy that stops resumes when run again. Run it once more after deploying the code that writes to the bucket, to catch what was uploaded in between.

## Check it: doctor

```bash
$ sudo cipi aws doctor api
```

It checks `symfony/amazon-mailer` and `league/flysystem-aws-s3-v3` in `composer.lock`, the metadata guard and the domain in SES, and reminds you how to point the Flysystem adapter at the variables.

## In cipi.yml, or from the panel

```yaml
aws:
  mail:
    domain: example.com
  storage:
    public: [avatars/]
```

The web panel's **App → AWS** does the same, with the DKIM records to copy.

## Troubleshooting

| Message or symptom | Fix |
| --- | --- |
| `The "ses+api" scheme is not supported` | `composer require symfony/amazon-mailer`, then deploy |
| `Email address is not verified` | Sandbox, or the From address is not at the verified domain: [step 3](https://cipi.sh/guides/symfony-ses-s3#mail) |
| The app still uses the old DSN | `composer dump-env` compiled it: deploy again |
| `AccessControlListNotSupported` | A write asks for public visibility: [step 8](https://cipi.sh/guides/symfony-ses-s3#storage) |
| A public file gives `AccessDenied` | Its folder is not a public prefix: `sudo cipi aws storage api on --public=…` with every folder |
| `… already sets AWS_ACCESS_KEY_ID` | The app has AWS keys of its own: `--force` replaces them (they come back with `off`) |

## Reference docs

- [AWS: SES and S3](https://cipi.sh/docs/aws)
- [Symfony apps](https://cipi.sh/docs/symfony-apps)
- [Environment variables](https://cipi.sh/docs/environment)

## Questions

### Where does Cipi write the values?

In `~/shared/.env`, which every release of a Symfony app reads as `.env.local`. The `.env` in your repository keeps its defaults, and the server's values win.

### Is the secret safe in the DSN?

It is written URL-encoded in `MAILER_DSN`, in the app's own `.env.local`, readable only by the app's user. It is not in your repository or in any answer of the panel or the API.

### Does Messenger send the mail?

If your Mailer routes `SendEmailMessage` to an async transport, yes: the worker sends it, and retries if SES refuses for a moment. Nothing changes for SES.

### Can I use the SMTP transport instead?

Cipi writes the API transport (`ses+api`), which needs no SMTP password. SES SMTP needs separate SMTP credentials, which Cipi doesn't create.

### Do I need flysystem-bundle?

Not strictly: any code that builds an `S3Client` from the same variables works. The bundle is the usual way to get a storage service you can inject.

### What about VichUploaderBundle or LiipImagine?

Both work on Flysystem storages: point them at the storage you define here.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
