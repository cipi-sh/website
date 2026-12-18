# S3 storage on your own server, shared between Laravel apps

> How to run S3-compatible object storage next to your apps on a single VPS and share one bucket between several of them — a shop, its back office, a worker, every tenant of a multi-tenant project — each with a key of its own. With quotas, lifecycle rules for temporary files, uploads straight from the browser with CORS and signed URLs, a public media domain behind a CDN, nightly backups of the buckets, and an honest account of what a one-node store is and isn't.

URL: https://cipi.sh/guides/self-hosted-s3-storage-laravel · Last updated: 2026-12-18 · By Andrea Pollastri · 3 min read · Category: Laravel

A Laravel app's uploads usually start on its own disk, in `storage/app`. That works until the project grows a second app: a back office that needs the same invoices, a worker that generates exports, a second tenant. Then the files are on the wrong side of a wall — because on a Cipi server every app is its own Linux user and can't read another's home.

Object storage is the door in that wall, with a lock per app.

## 1. Install the storage

```bash
$ sudo cipi storage install
$ sudo cipi storage
```

One S3 server, on the same machine, listening on `127.0.0.1:3900`. Your apps reach it without leaving the server; nobody else reaches it at all.

## 2. A bucket, and the apps that use it

```bash
$ sudo cipi storage bucket create media --quota=20G
$ sudo cipi storage link media shop                   # read-write
$ sudo cipi storage link media backoffice --scope=read
$ sudo cipi storage link media worker --scope=write
```

Each `link` makes **a key for that app** and writes the connection into its `.env`:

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

Three apps, one bucket, three keys. The back office can read invoices but not replace them; the worker can drop exports in but not read what's there.

## 3. Use it from Laravel

In each app:

```bash
$ composer require league/flysystem-aws-s3-v3 "^3.0"
```

```ini
FILESYSTEM_DISK=s3
```

Deploy. Laravel's `s3` disk reads the `AWS_*` values — nothing else to configure:

```php
// in the shop
$path = $request->file('invoice')->store("invoices/{$order->id}");

// in the back office — the same file
return Storage::download($path);

// a link that works for ten minutes
$url = Storage::temporaryUrl($path, now()->addMinutes(10));
```

Already have files on disk? Copy them once:

```php
// php artisan tinker
foreach (Storage::disk('local')->allFiles('invoices') as $f) {
    Storage::disk('s3')->put($f, Storage::disk('local')->get($f));
}
```

## 4. Multi-tenant: one bucket or many?

| | One bucket, a prefix per tenant | A bucket per tenant |
| --- | --- | --- |
| Layout | `tenants/acme/…`, `tenants/globex/…` | `tenant-acme`, `tenant-globex` |
| Who separates tenants | Your code (there are no per-prefix permissions) | The keys |
| Quota per tenant | No | Yes: `--quota=10G` each |
| Lifecycle, public or not, per tenant | No | Yes |
| Backups | One line | A pattern: `--buckets='tenant-*'` |
| Good for | One app serving all tenants | An app (or a database) per tenant |

One app with many tenants: a prefix per tenant, and a scope in your code so a query can never leave it.

```php
// every path goes through the tenant
Storage::put(tenant()->id."/documents/{$name}", $contents);
```

An app per tenant: a bucket per tenant, made when the tenant is — from your provisioning code, with [the SDK](https://cipi.sh/docs/php-sdk):

```php
$cipi->storage()->createBucket("tenant-{$slug}", '10G');
$cipi->storage()->link("tenant-{$slug}", $appName);
```

## 5. Temporary files that clean themselves up

```bash
$ sudo cipi storage lifecycle media --expire-days=7 --prefix=tmp/
$ sudo cipi storage lifecycle media --abort-days=2
```

Anything under `tmp/` is deleted a week after it was written; uploads that were started and never finished are cleaned after two days. Put half-finished imports, generated previews and export files there and stop writing cleanup jobs.

## 6. Uploads straight from the browser

A 2 GB video shouldn't pass through PHP. The app signs a URL; the browser sends the file directly to the storage.

The browser has to reach the storage, so give the S3 API a domain, and say which sites may upload:

```bash
$ sudo cipi storage endpoint s3.example.com
$ sudo cipi storage cors media https://shop.example.com
```

A second disk signs URLs with the public address, while the app itself keeps talking to `127.0.0.1`:

```php
// config/filesystems.php
's3-browser' => [
    'driver' => 's3',
    'key' => env('AWS_ACCESS_KEY_ID'),
    'secret' => env('AWS_SECRET_ACCESS_KEY'),
    'region' => env('AWS_DEFAULT_REGION'),
    'bucket' => env('AWS_BUCKET'),
    'endpoint' => env('AWS_BROWSER_ENDPOINT'),     // https://s3.example.com
    'use_path_style_endpoint' => true,
],
```

```php
// the controller
$key = 'tmp/'.Str::uuid();
['url' => $url, 'headers' => $headers] = Storage::disk('s3-browser')->temporaryUploadUrl($key, now()->addMinutes(15));
return compact('key', 'url', 'headers');
```

```js
// the page
const { key, url, headers } = await (await fetch('/uploads/sign', { method: 'POST' })).json();
await fetch(url, { method: 'PUT', headers, body: file });
await fetch('/uploads/confirm', { method: 'POST', body: JSON.stringify({ key }) });   // the app moves it out of tmp/
```

Uploads nobody confirmed sit in `tmp/` and disappear in a week.

## 7. A public media domain

Product photos don't need signed URLs. Make a second bucket that anyone can read, as a site:

```bash
$ sudo cipi storage bucket create public-media --quota=20G
$ sudo cipi storage public public-media on --domain=media.example.com
$ sudo cipi storage link public-media shop
```

The shop's `.env` already has `AWS_*` for `media`, so Cipi doesn't choose between the two: it leaves the file alone and **prints the second bucket's values**. Give them names of their own (`sudo cipi app env shop`):

```ini
MEDIA_ACCESS_KEY_ID=GK9a…
MEDIA_SECRET_ACCESS_KEY=…
MEDIA_BUCKET=public-media
MEDIA_URL=https://media.example.com
```

```php
// config/filesystems.php
'media' => [
    'driver' => 's3',
    'key' => env('MEDIA_ACCESS_KEY_ID'),
    'secret' => env('MEDIA_SECRET_ACCESS_KEY'),
    'region' => env('AWS_DEFAULT_REGION'),
    'bucket' => env('MEDIA_BUCKET'),
    'endpoint' => env('AWS_ENDPOINT'),
    'use_path_style_endpoint' => true,
    'url' => env('MEDIA_URL'),
],
```

```php
Storage::disk('media')->put('products/shoe.jpg', $image);
Storage::disk('media')->url('products/shoe.jpg');     // https://media.example.com/products/shoe.jpg
```

Reading needs no key; writing still does; there is no listing. **Public is per bucket, not per file**: this store has no per-object permissions, so don't call `setVisibility()` — keep private files in the private bucket and public ones in this one.

Point a CDN at `media.example.com` and the storage serves each image once.

## 8. Back the buckets up

Object storage on one server is exactly as safe as that server. And an object that is overwritten or deleted is gone — there are no versions.

```bash
$ sudo cipi backup profile add media-nightly --scope=storage --buckets='media,public-media,tenant-*' \
    --cron='0 3 * * *' --keep-days=14 --dest=offsite --encrypt
```

No bucket is in a backup until you name it. Each is archived with its settings, encrypted, and sent to [the profile's destinations](https://cipi.sh/docs/backups) like files and databases are.

## What you've built, and its edges

1. **Several apps** — each its own Linux user
   None can read another's files.
2. **One key per app** — read, write, or both
   Written into each app's .env by `link`; taken back by `unlink`.
3. **One bucket** — quota, lifecycle, CORS, public or not
   The S3 API on 127.0.0.1 — or on a domain, when asked.
4. **A backup line** — --scope=storage --buckets=…
   The buckets leave the server every night, encrypted.

It is **one node on one server**, and deliberately small: no IAM policies, no per-object permissions, no versions. For a handful of apps that need to share files, that is enough and costs no extra machine. When the project needs storage that outlives a server on its own, move the bucket to a storage service: change four lines of `.env`, and not one line of code.

## Reference docs

- [Storage (S3)](https://cipi.sh/docs/storage)
- [Backups to S3 & SFTP](https://cipi.sh/docs/backups)
- [Load balancer](https://cipi.sh/docs/balancer)
- [Environment variables](https://cipi.sh/docs/environment)

## Questions

### Why not just use a shared folder between the apps?

Each Cipi app is its own Linux user, on purpose: one app can't read another's files. A shared folder punches a hole in that. A bucket gives each app a key with exactly the access it needs — read, write, or both — and you can take one back without touching the rest.

### Is it really S3?

It speaks the S3 API: Laravel's s3 disk, the AWS SDKs, rclone and `aws s3` work with it. The engine is Garage, an open-source S3 server. It doesn't have everything AWS S3 has — no IAM policies, no versions of an object, no object lock.

### What happens if the server's disk dies?

The buckets die with it, like everything else on a single server. That's why buckets go into a backup profile. If the storage must survive the loss of a machine by itself, use a storage service — the app's code doesn't change, only its AWS_* values.

### Can the apps be on different servers?

Yes: put the S3 API on a domain with `sudo cipi storage endpoint s3.example.com` and use that as the endpoint on the other servers. A key is always asked.

### How is this different from Johnny?

Johnny is a storage product of its own, with a web file browser, sharing links and scheduled transfers. Cipi Storage is the small version for apps: buckets, keys, and the commands to connect them.

### Can I move to AWS S3 later?

Yes. Copy the objects with rclone or `aws s3 sync`, change the app's AWS_* values, remove the endpoint line. The code that calls Storage:: doesn't change.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
