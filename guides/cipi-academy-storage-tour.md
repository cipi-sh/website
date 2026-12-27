# Cipi Academy | One bucket, two apps

> The shop uploads photos. The back office only needs to read them. Check the bucket, link each app and read one photo.

URL: https://cipi.sh/guides/cipi-academy-storage-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

Two apps need the same product photos. The shop uploads them. The back office only has to display them. Should they share a key? This tour follows [the Cipi Storage guide](https://cipi.sh/docs/storage) through one example.

**Video: [Cipi Academy | One bucket, two apps](https://cipi.sh/video/cipi-academy-storage.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-storage.vtt, Italian captions: https://cipi.sh/video/cipi-academy-storage.it.vtt)

The shop uploads photos. The back office only needs to read them. Keep a separate key for each app.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-storage-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-storage-tour#t=14) Check the bucket
- [0:24](https://cipi.sh/guides/cipi-academy-storage-tour#t=24) Give the shop access
- [0:34](https://cipi.sh/guides/cipi-academy-storage-tour#t=34) Add a reader
- [0:44](https://cipi.sh/guides/cipi-academy-storage-tour#t=44) Open the same photo
- [0:54](https://cipi.sh/guides/cipi-academy-storage-tour#t=54) Check both links
- [1:04](https://cipi.sh/guides/cipi-academy-storage-tour#t=64) What to check

This is course 21 of the [Cipi Academy](https://cipi.sh/academy#storage). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](https://cipi.sh/guides/cipi-academy-storage-tour#t=0) **Before you start.** Use a private bucket on a test Cipi Storage server and two apps without existing AWS settings.

## 2. Check the bucket

- [0:14](https://cipi.sh/guides/cipi-academy-storage-tour#t=14) **Check the bucket.** On a test server with object storage ready, choose a private bucket. First check whether either app already has storage settings. `sudo cipi storage bucket show media`  Bucket → `media` · Visibility → `Private` · Existing AWS_* → `Check both apps`.
- [0:24](https://cipi.sh/guides/cipi-academy-storage-tour#t=24) **Give the shop access.** Link the shop to the media bucket. It gets its own key and can read and write objects. Keep the credentials off screen. `sudo cipi storage link media shop`  App → `shop` · Read → `Yes` · Write → `Yes`.

## 3. Link each app

- [0:34](https://cipi.sh/guides/cipi-academy-storage-tour#t=34) **Add a reader.** Link the back office with read access only. It gets a different key, so the two apps can have different permissions. `sudo cipi storage link media backoffice --scope=read`  App → `backoffice` · Read → `Yes` · Write → `No`.
- [0:44](https://cipi.sh/guides/cipi-academy-storage-tour#t=44) **Open the same photo.** Refresh the application settings. Upload a test photo through the shop, then open the same object from the back office.  Upload via → `shop` · Object → `products/one.jpg` · Open via → `backoffice`.

## 4. Read one photo

- [0:54](https://cipi.sh/guides/cipi-academy-storage-tour#t=54) **Check both links.** Check the object name and the photo. Both apps see one file, and the back office has no reason to write to the bucket. `sudo cipi storage bucket show media`  Bucket → `media` · shop → `Read and write` · backoffice → `Read only`.
- [1:04](https://cipi.sh/guides/cipi-academy-storage-tour#t=64) **What to check.** Keep a separate key for each app. Compare the object in each app and review the scopes.

## Try it on your own app

Use an empty test bucket and a fresh object name. Upload a small test photo through the shop. Read the same object from the back office and compare its checksum. Review the granted scopes without copying either key into a ticket or recording.

Next in the series · [Take one backend out for a deploy](https://cipi.sh/guides/cipi-academy-drain-tour).

## Reference docs

- [Storage (S3)](https://cipi.sh/docs/storage)
- [Backups to S3 & SFTP](https://cipi.sh/docs/backups)

## Questions

### What happens to existing AWS settings?

When an app already has its own AWS settings, Cipi leaves them alone and can print sensitive values for manual setup. Keep the terminal private.

### Do both apps need a public bucket?

Each app has its own credentials. A private bucket is enough for this example.

### Can I follow along without sound?

Yes. Choose English or Italian captions and use the chapter links to replay a step.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
