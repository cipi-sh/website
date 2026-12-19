# Storage (S3)

> Cipi Storage is S3 object storage on your own server: one bucket for several apps, each with its own key, quotas, lifecycle rules, CORS, public buckets and backups.

URL: https://cipi.sh/docs/storage · Last updated: 2026-12-19 · Section: Server & runtime

Cipi Storage is **S3 object storage on your own server**, beside the apps and shared between them. Several apps — a shop, its back office, its workers, every tenant of a multi-tenant project — read and write the same bucket, each with a key of its own. Buckets have quotas and lifecycles, can be opened to the browser or to the world when you say so, and go into your backups like the files and the databases do.

Cipi Storage:

```console
$ sudo cipi storage install
✓ Cipi Storage is ready: S3 on http://127.0.0.1:3900, for the apps of this server
$ sudo cipi storage bucket create media --quota=20G
✓ Bucket 'media' is there, 20G at most — private: no key reaches it yet
$ sudo cipi storage link media shop
✓ 'shop' reaches bucket 'media' (read-write) with a key of its own
  Written between two marker lines of its .env. Laravel: FILESYSTEM_DISK=s3, then php artisan config:clear (or a deploy).
$ sudo cipi storage link media backoffice --scope=read
✓ 'backoffice' reaches bucket 'media' (read) with a key of its own
$ sudo cipi storage lifecycle media --expire-days=7 --prefix=tmp/
✓ 'media': objects under tmp/ are deleted 7 days after they were written
  Deleted is deleted: Garage keeps no earlier version of an object.
```

```bash
$ sudo cipi storage install                         # once per server
$ sudo cipi storage bucket create media --quota=20G
$ sudo cipi storage link media shop   # 'shop' gets a key of its own, and AWS_* in its .env
$ sudo cipi storage link media backoffice --scope=read
$ sudo cipi storage lifecycle media --expire-days=7 --prefix=tmp/
$ sudo cipi storage public media on --domain=media.example.com
$ sudo cipi storage bucket show media   # its size, quota, keys, apps, lifecycle, CORS   (--json)
$ sudo cipi storage                                 # the storage, its buckets, the totals
```

The engine is [Garage](https://garagehq.deuxfleurs.fr), an open-source S3 server, as a single node. The S3 API listens on `127.0.0.1:3900`: your apps reach it **without leaving the server**, and nothing of it is reached from outside until you ask.

## One bucket, several apps

```bash
$ sudo cipi storage link media shop                  # read-write
$ sudo cipi storage link media backoffice --scope=read
$ sudo cipi storage link media worker --scope=write
$ sudo cipi storage unlink media backoffice
```

`link` does two things: it makes **a key for that app alone** on the bucket, and writes the app's `.env`, between two marker lines so they can be found and removed again:

```ini
# >>> cipi storage: media >>>
AWS_ACCESS_KEY_ID=GK3f…
AWS_SECRET_ACCESS_KEY=…
AWS_DEFAULT_REGION=garage
AWS_BUCKET=media
AWS_ENDPOINT=http://127.0.0.1:3900
AWS_USE_PATH_STYLE_ENDPOINT=true
# <<< cipi storage: media <<<
```

The apps **share the storage, not the credentials**. `unlink` takes one app's key back and the others are untouched; an app that is deleted loses its key, and the bucket stays.

If an app's `.env` already sets `AWS_*` of its own — a bucket on AWS, say — Cipi doesn't choose between the two: it leaves the file alone and prints the values, for you to put under other names. `--no-env` does that on purpose.

### In a Laravel app

```bash
$ composer require league/flysystem-aws-s3-v3 "^3.0"
```

```ini
FILESYSTEM_DISK=s3
```

That's all: Laravel's `s3` disk reads the `AWS_*` variables Cipi wrote. After a deploy (or `php artisan config:clear`):

```php
Storage::put('invoices/2026/0042.pdf', $pdf);
$url = Storage::temporaryUrl('invoices/2026/0042.pdf', now()->addMinutes(10));
```

### A multi-tenant project

Three apps on one server — the customer site, the back office, a queue worker app — and one place for files:

```bash
$ sudo cipi storage bucket create tenants --quota=100G
$ sudo cipi storage link tenants site --scope=read          # shows documents, never changes them
$ sudo cipi storage link tenants backoffice                 # staff upload and replace
$ sudo cipi storage link tenants worker --scope=write   # generated exports go in; it never reads others'
```

Keep each tenant under its own prefix (`tenants/<id>/…`) in your code: Garage has no per-prefix permissions, so the separation *between tenants* is your app's, and the separation *between apps* is the keys'.

For tenants that must not share anything, give each its own bucket — a bucket and a key are cheap:

```bash
$ sudo cipi storage bucket create tenant-acme --quota=10G && sudo cipi storage link tenant-acme acme
```

## Keys for what isn't an app

```bash
$ sudo cipi storage key create ci-uploads          # the secret is shown once
$ sudo cipi storage allow media ci-uploads --scope=write
$ sudo cipi storage deny media ci-uploads
$ sudo cipi storage key list
```

For another server, a CI job, a desktop client (rclone, Cyberduck, `aws s3`). A new key reaches **no bucket** until allowed.

| Scope | May |
| --- | --- |
| `read` | List and download |
| `write` | Upload and delete |
| `read-write` | Both |
| `full` | Both, and the bucket's own settings through the S3 API |

`allow` sets a scope **exactly**: allowing again with a narrower scope takes away what isn't in it.

## Quotas

```bash
$ sudo cipi storage bucket create uploads --quota=5G --max-objects=200000
$ sudo cipi storage bucket quota uploads 20G
$ sudo cipi storage bucket quota uploads none
```

A bucket that reaches its quota refuses new uploads; nothing is deleted. A quota is what keeps one app's runaway export from filling the disk every app shares.

## Lifecycle

```bash
$ sudo cipi storage lifecycle exports --expire-days=30   # every object, 30 days after it was written
$ sudo cipi storage lifecycle media --expire-days=7 --prefix=tmp/      # only what is under tmp/
$ sudo cipi storage lifecycle media --abort-days=2                     # uploads left unfinished
$ sudo cipi storage lifecycle media off
```

| Rule | Deletes |
| --- | --- |
| `--expire-days=N` | Objects — all, or those under `--prefix` — N days after they were written |
| `--abort-days=N` | Multipart uploads that were started and never finished: they take room and show nowhere |

Typical: temporary uploads under `tmp/` for a week, generated exports for a month, and `--abort-days=2` on every bucket that takes large files.

## Uploads straight from the browser

```bash
$ sudo cipi storage cors media https://shop.example.com https://admin.example.com
$ sudo cipi storage cors media off
```

A large file shouldn't travel through PHP. The app signs a URL, the browser uploads to the storage directly, and CORS says **which sites' pages may do that**. The browser has to reach the storage, so this goes with [the S3 API on a domain](https://cipi.sh/docs/storage#endpoint):

```php
// config/filesystems.php — a second disk: the same bucket and key, signed with the address browsers can reach
's3-browser' => [
    'driver' => 's3',
    'key' => env('AWS_ACCESS_KEY_ID'),
    'secret' => env('AWS_SECRET_ACCESS_KEY'),
    'region' => env('AWS_DEFAULT_REGION'),
    'bucket' => env('AWS_BUCKET'),
    'endpoint' => env('AWS_BROWSER_ENDPOINT'),   // https://s3.example.com
    'use_path_style_endpoint' => true,
],
```

```php
['url' => $url, 'headers' => $headers] = Storage::disk('s3-browser')
    ->temporaryUploadUrl("tmp/{$uuid}", now()->addMinutes(10));
// the browser PUTs the file to $url; the app then moves tmp/<uuid> where it belongs
```

With a lifecycle on `tmp/`, uploads nobody confirmed clean themselves up.

## From outside: two separate things

Neither is on until asked, each gets its own site in Nginx and a Let's Encrypt certificate, and a domain that is already an app's is refused.

### A bucket anyone can read

```bash
$ sudo cipi storage public media on --domain=media.example.com
$ sudo cipi storage public media off
```

The bucket's objects are served **as a site**: `https://media.example.com/products/shoe.jpg`. Reading needs no key; **writing still does**. There's no listing — a visitor gets what they know the name of.

In Laravel, so that `Storage::url()` gives public addresses, set the disk's `url` — `AWS_URL=https://media.example.com` for the default `s3` disk. An app that uses a private bucket *and* a public one needs a second disk: [the guide](https://cipi.sh/guides/self-hosted-s3-storage-laravel#public) has it whole.

Public is **per bucket**. There are no per-object permissions, so Laravel's `setVisibility()` and `getVisibility()` have nothing to talk to: don't call them.

Put a CDN in front of that domain and the storage serves each file once.

### The S3 API on a domain

```bash
$ sudo cipi storage endpoint s3.example.com
$ sudo cipi storage endpoint off
```

The S3 API over HTTPS, for **other servers**, a CI job or browser uploads. A key is asked, as always. This is how the backends behind [a balancer](https://cipi.sh/docs/balancer) share their uploads: the storage on one server, its endpoint open, the same bucket in every backend's `.env`:

```ini
AWS_ENDPOINT=https://s3.example.com
AWS_USE_PATH_STYLE_ENDPOINT=true
```

The admin API is never put anywhere.

## Backups

An object written over or deleted is **gone** — Garage keeps no versions. Buckets go into [a backup profile](https://cipi.sh/docs/backups) with a line of their own, like the files and the databases:

```bash
$ sudo cipi backup profile add media-nightly --scope=storage --buckets=media,tenant-* \
    --cron='0 3 * * *' --keep-days=14 --dest=offsite --encrypt
$ sudo cipi backup profile edit nightly --buckets=media   # or add buckets to a profile that already keeps files and databases
```

No bucket is backed up until named — a bucket can be many times the size of everything else on the server. Each one is archived **with its settings** (quota, lifecycle, CORS) beside its objects, encrypted and sent to the profile's destinations like the rest.

To bring one back, or move it to another server:

```bash
$ sudo cipi storage export media /root/media.tar.gz
$ sudo cipi storage import media /root/media.tar.gz
```

## What it is, and what it isn't

Garage is deliberately small. It does **not** have: IAM policies, ACLs on single objects, versions of an object, object lock. Access is a key's scope on a bucket, public or not, and CORS — and that's all.

It's also **one node on one server**: the storage is as durable as that server's disk and your backups. For a few apps that need to share files, that is exactly enough, and it costs no extra machine. For storage that must survive the loss of a server, or many terabytes, use a storage service — every command of your app stays the same, only the `AWS_*` values change.

A storage server of its own, with a web file browser, sharing and scheduled transfers, is [Johnny](https://cipi.sh/guides/johnny-s3-storage).

![Server Storage in the panel: two buckets and two keys, 18,754 objects, 25.3 GB stored in /var/lib/cipi/storage, Garage v2.1.0 healthy; the bucket media, public on media.shop-example.com with CORS, shared by shop and console, 23.4 GB of a 53.7 GB quota; exports for console, expiring after 30 days; keys uploads, writing to media, and partner-acme, reaching no bucket yet](https://cipi.sh/img/gui/server-storage-light.webp)

***Server → Storage**: buckets with the apps that share them, quota, lifecycle and public address, and keys for what is not an app of this server.*

## From the API, the SDK and cipi-cli

| | |
| --- | --- |
| **[REST API](https://cipi.sh/docs/api)** | `GET /api/storage`, `POST /api/storage/install`; `GET|POST /api/storage/buckets`, `GET|DELETE /api/storage/buckets/{bucket}`, `PUT …/quota`; `PUT|DELETE …/apps/{name}` (link, unlink), `PUT|DELETE …/keys/{key}` (allow, deny); `PUT|DELETE …/lifecycle`, `…/cors`, `…/public`; `GET|POST /api/storage/keys`, `GET|DELETE /api/storage/keys/{key}`; `PUT|DELETE /api/storage/endpoint`. Abilities `storage-view`, `storage-manage` |
| **[PHP SDK](https://cipi.sh/docs/php-sdk)** | `$cipi->storage()->createBucket('media', '20G')`, `->link('media', 'shop', 'read-write')`, `->lifecycle('media', expireDays: 7, prefix: 'tmp/')`, `->makePublic('media', 'media.example.com')`, `->bucket('media')` |
| **[cipi-cli](https://cipi.sh/docs/cli-client)** | `cipi-cli storage bucket create media --quota 20G`, `storage link media shop`, `storage lifecycle media --expire-days 7 --prefix tmp/`, `storage public media --domain media.example.com`, `storage status` |
| **[MCP](https://cipi.sh/docs/mcp)** | An agent can read the storage and a bucket, create a bucket and link it to an app |

A key's secret is in the answer that made it, **once**. Reading it again (`key show --secret`), `export`, `import`, `uninstall` and choosing the folder the data lives in are the server's shell only.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
