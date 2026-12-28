---
title: "Cipi Academy | One upload, two releases"
seo_title: "Cipi Academy | One upload, two releases (video)"
description: The product photo arrived after the last deploy. It has never been in Git. Inspect the folder, share uploads and check the next release.
seo_description: The product photo arrived after the last deploy. It has never been in Git. Inspect the folder, share uploads and check the next release.
lead: The product photo arrived after the last deploy. It has never been in Git. Back up the shared folder too.
category: academy
order: 13
published: 2026-12-27
updated: 2026-12-27
video: uploads
keywords: Cipi Academy, Shared directories, Cipi 6.1, Inspect the folder, Share uploads, Check the next release
related:
  - cipi-academy-backup-tour
  - cipi-academy-preview-tour
  - cipi-academy-shell-tour
docs:
  - shared-directories
  - deploying
faq:
  - Is Laravel storage already shared? | Yes. This example covers a package that writes outside it, in `public/uploads`.
  - What if I remove a directory from the list? | The shared files remain on disk. Subsequent releases stop linking the directory.
  - Can I follow along without sound? | Yes. Choose English or Italian captions and use the chapter links to replay a step.
---
A shop owner uploads a product photo. The next deploy starts with a fresh copy of the code. Where will the photo go? This tour follows [the shared directories guide](/docs/shared-directories) through one example.

<cipi-academy video="uploads"></cipi-academy>

This is course 13 of the [Cipi Academy](/academy#uploads). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](#t=0) **Before you start.** Use a Git app with a sample photo in public/uploads, outside Laravel storage. Check its current settings first.

## 2. Inspect the folder

- [0:14](#t=14) **Locate the upload.** In this app a package writes directly to a public uploads folder. That folder sits outside the storage directory Laravel already shares.  Default → `storage/` · Package → `public/uploads` · File → `photo.jpg`.
- [0:24](#t=24) **Read the list.** Read the app settings first. The list you supply replaces all the extra directories, so keep any that are already there. `sudo cipi app show shop`  App → `shop` · Extra folders → `None` · New list → `Replaces old list`.

## 3. Share uploads

- [0:34](#t=34) **Add the folder.** On this test app the list is empty. Add the uploads folder, then deploy a release with a sample photo in place. `sudo cipi app edit shop --shared-dirs=public/uploads`  Folder → `public/uploads` · Applies → `Next deploy` · Current photo → `Keep a backup`.
- [0:44](#t=44) **Copy on first deploy.** On the first deploy, the existing files move into shared storage by way of a copy. The new release links to that folder. `sudo cipi deploy shop`  Source → `Serving release` · Copy to → `shared/public/uploads` · New release → `Link to shared`.

## 4. Check the next release

- [0:54](#t=54) **Check a second deploy.** Deploy once more. Open the same photo and check the link again. Include the shared folder when you test your backups. `sudo cipi deploy shop`  Release 42 → `photo.jpg` · Release 43 → `photo.jpg` · File location → `Same shared folder`.
- [1:04](#t=64) **What to check.** Back up the shared folder too. Open the original URL again and compare the file.

## Try it on your own app

Check `sudo cipi app show shop` before editing the list. Keep the existing extra paths. Add a test photo outside Git, note its checksum and make two staging deploys. As the app user, compare `readlink -f ~/current/public/uploads` and the checksum after each deploy.

Next in the series · [A safe checkout preview](/guides/cipi-academy-preview-tour).
