---
title: Laravel uploads on an S3 bucket of the app's own
description: Move a Laravel app's uploads to an S3 bucket of its own from a Cipi server on EC2. Plan public and private folders, turn it on with sudo cipi aws storage, change the code that names the public disk, copy existing files without downtime, and handle Filament, Livewire and Spatie Media Library.
seo_description: Store Laravel uploads on S3 with a bucket per app on EC2. Public prefixes, temporary URLs, moving storage/app/public with no downtime, Filament and Media Library.
category: laravel
order: 22
published: 2026-12-10
updated: 2026-12-10
howto: yes
keywords: laravel s3 uploads, laravel filesystem s3, laravel move storage to s3, laravel s3 temporary url, laravel s3 public files, filament s3 upload, spatie media library s3, accesscontrollistnotsupported laravel
docs:
  - aws
  - environment
  - backups
related:
  - aws-ses-s3-ec2-setup
  - laravel-mail-amazon-ses
  - johnny-s3-storage
faq:
  - Why can't I upload with 'public' visibility? | Cipi's buckets have ACLs off, as AWS recommends, and S3 refuses a per-file `public-read` ACL with `AccessControlListNotSupported`. What anyone may read is decided by folder: the public prefixes you chose. Store files normally and put public ones under a public prefix.
  - Are the files still in Cipi's backups? | No: backups cover what is on the server. Files in the bucket are protected by versioning instead, which keeps an overwritten or deleted file for 30 days. For a copy outside AWS, sync the bucket elsewhere on a schedule.
  - Can I put CloudFront in front of the bucket? | Yes: create a distribution with the bucket as origin and set `AWS_URL` to its domain, so `Storage::url()` returns CloudFront URLs. Cipi doesn't set it up for you.
  - Does it slow the app down? | Each write and read goes over the network instead of the local disk, which adds a little time to each one. Public files are served by S3 directly, not by your server, so pages with many images usually get lighter on the server.
  - Can two apps share a bucket? | No, each app has its own and can't reach another's. To share files between apps, expose them through an API, or give both apps a key of your own on a bucket you manage.
  - What about the local and public disks? | They stay as they are. `FILESYSTEM_DISK=s3` changes only the default disk, so code that names `'public'` or `'local'` keeps writing on the server until you change it.
  - How big can a file be? | S3 takes very large objects. Uploads go through PHP, though, so the limits are `upload_max_filesize`, `post_max_size` and the request timeout, as before. For very large files, upload straight from the browser to S3 with a presigned URL.
---
A Laravel app keeps uploads in `storage/app/public` unless told otherwise. That's fine until the server is rebuilt, a second server needs the same files, or backups grow with every photo. On a Cipi server on EC2, `sudo cipi aws storage` gives the app an **S3 bucket of its own** and makes it the app's default disk. This guide covers the code to change and how to move existing files without losing an upload.

> [!note]
> The server must be set up for AWS once: [SES and S3 for your apps on EC2](/guides/aws-ses-s3-ec2-setup).

## When it's worth it {#use-cases}

| Your app stores | Why a bucket helps |
| --- | --- |
| **User uploads**: avatars, documents, attachments | They no longer depend on one server's disk, and survive a rebuild or a move |
| **Product photos, galleries, media** served on public pages | S3 serves them, not your PHP workers |
| **Generated files**: invoices, exports, reports | Private by default, handed out with links that expire |
| **Files that must not be lost by mistake** | Versioning keeps an overwritten or deleted file for 30 days |

Files the app only needs while it runs (cache, sessions, logs) stay on the server.

## Key ideas, in plain words {#ideas}

| Term | Meaning |
| --- | --- |
| **Default disk** | What `Storage::put()` and `$file->store()` use without a disk name: `FILESYSTEM_DISK` |
| **Public prefix** | A folder of the bucket anyone may read by URL, such as `avatars/`. Set on the bucket, not per file |
| **Private file** | Everything else: readable only by the app, or by whoever gets a temporary URL from it |
| **Temporary URL** | A signed link that works for a few minutes: `Storage::temporaryUrl()` |
| **Versioning** | S3 keeps the previous version of a file you overwrite or delete, here for 30 days |

## 1. Plan the folders {#plan}

Decide which folders the world may read. Everything else stays private.

| Folder | Example | Public? |
| --- | --- | --- |
| `avatars/` | Profile pictures shown on public pages | Yes |
| `products/` | Shop photos | Yes |
| `invoices/` | PDFs for one customer | **No**: temporary URL |
| `exports/` | CSVs a user downloads | **No**: temporary URL |

Public prefixes are relative, lower case and end with `/`. You can change them later: the ones you give each time replace the bucket's.

## 2. Add the S3 driver {#driver}

```bash
$ composer require league/flysystem-aws-s3-v3 "^3.0" --with-all-dependencies
$ git commit -am "S3 driver" && git push        # deploy as usual
```

Nothing changes yet: the default disk is still local.

## 3. Turn on the bucket {#on}

```bash
$ sudo cipi aws storage shop on --public=avatars/,products/
```

Cipi creates `cipi-shop-<random>` in the server's region. It has versioning (old versions kept 30 days), ACLs off, HTTPS only, and anyone may read `avatars/` and `products/`. It then writes into the app's `.env`:

| Variable | Value |
| --- | --- |
| `FILESYSTEM_DISK` | `s3` |
| `AWS_BUCKET` | The bucket's name |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION` | The app's own key and the region |

Laravel's default `config/filesystems.php` reads them all for the `s3` disk. Refresh the cached config:

```bash
$ sudo cipi app artisan shop config:cache
```

From now on, `Storage::put()` and `$file->store('avatars')` write to the bucket. Code that names `'public'` still writes on the server, so the next step is safe to do in your own time.

## 4. Change the code {#code}

Store without naming the public disk, and build URLs with `Storage`:

```php
// Before: on the server, URL through the storage symlink
$path = $request->file('avatar')->store('avatars', 'public');
$url  = Storage::disk('public')->url($path);   // or asset('storage/'.$path)

// After: on the default disk, the bucket
$path = $request->file('avatar')->store('avatars');
$url  = Storage::url($path);                   // https://cipi-shop-….s3.eu-south-1.amazonaws.com/avatars/…

// A private file: a link that expires
$url = Storage::temporaryUrl('invoices/2026/0042.pdf', now()->addMinutes(10));
```

> [!warning]
> **Don't ask for `public` visibility** (`storePublicly()`, `->put($path, $data, 'public')`, `'visibility' => 'public'` on the disk). S3 refuses it with `AccessControlListNotSupported`, because ACLs are off. A file is public because of the folder it is in.

Search the code for `'public'`, `asset('storage/` and `storePublicly`, change them, and deploy.

### Filament {#filament}

Point Filament at the bucket:

```bash
$ sudo cipi app env shop --set=FILAMENT_FILESYSTEM_DISK=s3
```

Current Filament uploads with **private** visibility to any disk not named `public`, and previews private files with temporary URLs, so it works as is. On **Filament 3**, add `->visibility('private')` to each `FileUpload`. To show the files on public pages, give the field a public folder: `->directory('avatars')`.

### Livewire {#livewire}

Livewire keeps temporary uploads on the default disk, which is now the bucket. Its S3 cleanup command needs a bucket permission the app's user doesn't have, so keep temporary uploads on the server in `config/livewire.php`:

```php
'temporary_file_upload' => [
    'disk' => 'local',
    // …
],
```

### Spatie Media Library {#medialibrary}

Media Library stores each item under its own numbered folder. Put them all under one prefix, so it can be public:

```bash
$ sudo cipi app env shop --set=MEDIA_DISK=s3
$ sudo cipi app env shop --set=MEDIA_PREFIX=media
$ sudo cipi aws storage shop on --public=avatars/,products/,media/
```

Leave the `s3` disk without `'visibility' => 'public'`. `$media->getUrl()` then returns a URL in the bucket, and `getTemporaryUrl()` one that expires.

## 5. Copy the existing files {#copy}

Copy what is already on the server, keeping the same paths, so the paths in your database stay valid:

```bash
$ sudo cipi aws storage shop sync --from=storage/app/public
```

It copies `~/shared/storage/app/public` to the root of the bucket: `avatars/abc.jpg` stays `avatars/abc.jpg`. Nothing is deleted on either side. A copy that stops resumes when run again. A large folder can take a while.

Run the same command **again after deploying the new code**. It copies only what was uploaded in between, so no file is lost in the switch.

## 6. Check, then clean up {#check}

- Open a page with images: their URLs point at `…amazonaws.com`.
- Open a public file's URL in a private window: it loads. A private one gives `AccessDenied`, as it should.
- `sudo cipi aws doctor shop` checks the S3 driver and whether a cached config still holds the old values.

Keep the old files on the server for a while. Once you're sure, remove them from `~/shared/storage/app/public` to shrink the backups.

## Backups and recovery {#backups}

[Cipi's backups](/docs/backups) cover the database and the files **on the server**, so files in the bucket are no longer part of them. What protects them instead:

- **Versioning**: an overwritten or deleted file can be restored for 30 days from the S3 console (**Show versions**).
- **A copy elsewhere**, if you need one outside AWS: replicate the bucket, or sync it on a schedule to other storage, such as [Johnny](/guides/johnny-s3-storage).

## In cipi.yml, or from the panel {#yml}

```yaml
aws:
  storage:
    public: [avatars/, products/, media/]
```

`storage: true` is a private bucket. `sudo cipi yml plan shop` shows the change, and the next deploy applies it. In the web panel, **App → AWS → Files on S3** turns it on, edits the public prefixes and copies existing files.

## Turning it off {#off}

```bash
$ sudo cipi aws storage shop off
```

`FILESYSTEM_DISK` and the rest go back to what they were. The bucket and its files stay, so files uploaded meanwhile are still there to copy back. Deleting the bucket (`sudo cipi aws storage shop destroy --confirm=shop`) works only when it is empty, from the server's shell.

## Troubleshooting {#troubleshooting}

| Message or symptom | Fix |
| --- | --- |
| `AccessControlListNotSupported: The bucket does not allow ACLs` | Something asks for `public` visibility: [step 4](#code), [Filament](#filament) |
| A public image gives `AccessDenied` | Its folder is not a public prefix: add it with `sudo cipi aws storage shop on --public=…` (list all of them) |
| `Class "League\Flysystem\AwsS3V3\…" not found` | [Step 2](#driver), then deploy |
| Files still land in `storage/app/public` | The code names `'public'`, or the config is cached: `sudo cipi app artisan shop config:cache` |
| Old images are broken after the switch | They weren't copied, or were copied under another prefix: run [step 5](#copy) without `--to` |
| `Storage::url()` returns `/storage/…` | That call names the `public` disk: use `Storage::url()` on the default disk |
| `--from: … not found` | The folder is relative to `~/shared`: `storage/app/public`, not `/home/shop/…` |
| Livewire uploads fail or pile up in the bucket | [Keep temporary uploads local](#livewire) |
