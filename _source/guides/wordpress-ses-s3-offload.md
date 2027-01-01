---
title: WordPress mail and media on Amazon SES and S3
description: Send a WordPress site's mail through Amazon SES with WP Offload SES, and serve its media library from an S3 bucket of its own with WP Offload Media, on a Cipi server on EC2. Classic, Bedrock and Radicle, with no keys typed into wp-admin.
seo_description: WordPress on EC2 with Cipi. Mail through Amazon SES with WP Offload SES and media on S3 with WP Offload Media, with keys written for you. Classic, Bedrock, Radicle.
category: php
order: 5
published: 2026-12-10
updated: 2026-12-10
howto: yes
keywords: wordpress amazon ses, wp offload ses, wp offload media s3, wordpress media s3 ec2, wordpress smtp ec2 port 25, bedrock s3 media, wordpress ses dkim
docs:
  - aws
  - wordpress-apps
  - custom-apps
related:
  - aws-ses-s3-ec2-setup
  - deploy-wordpress-custom-app
  - wordpress-git-zero-downtime
faq:
  - Why not just use PHP's mail()? | On EC2, outgoing port 25 is restricted by default, so `wp_mail()` through the server's own mail usually never arrives. Even where it does, mail sent from a server IP with no DKIM tends to land in spam.
  - Do I type the AWS keys into the plugins? | No. Cipi writes them where each plugin reads them: constants in Cipi's block of `wp-config.php`, or the `.env` for Bedrock and Radicle. The plugins see them as set and skip that step.
  - Do I need the paid versions of the plugins? | Not for this. WP Offload SES Lite sends through SES and WP Offload Media Lite offloads new uploads. The paid WP Offload Media adds moving the existing library and private media.
  - Will my existing images break? | No. Images uploaded before stay on the server and keep their URLs. New uploads go to S3.
  - Does Cipi's page cache still work? | Yes. Empty it once after turning on media offload, so cached pages pick up the new image URLs.
  - Can several WordPress sites share an identity? | Sites whose domains share a parent can all send as it, like `blog.example.com` and `shop.example.com` as `example.com`. Each still has its own IAM user and its own bucket.
  - Does this work for WooCommerce? | Yes: order e-mails go through `wp_mail()` and product images through the media library, so both plugins cover them.
---
WordPress sends mail with `wp_mail()` and keeps every upload in `wp-content/uploads`. On EC2 the first rarely reaches an inbox, and the second grows with every image. Two plugins fix both: **WP Offload SES** sends through Amazon SES, and **WP Offload Media** puts new uploads on S3 and serves them from there. On a Cipi server on EC2, `sudo cipi aws` creates the AWS side and writes the plugins' settings, so you never paste a key into wp-admin.

> [!note]
> The server must be set up for AWS once: [SES and S3 for your apps on EC2](/guides/aws-ses-s3-ec2-setup).

## When it's worth it {#use-cases}

| You have | What changes |
| --- | --- |
| Contact forms, WooCommerce orders or password resets that never arrive | Mail leaves through SES, signed with DKIM for your domain |
| A media library of many GB, in every backup | New uploads go to S3; backups stop growing with them |
| Several client sites on one server | Each sends from its own domain and has its own bucket; one hacked site can't use another's |
| Sites moved from [shared hosting](/guides/move-wordpress-from-shared-hosting) | The same SMTP-free sending they had there, without an SMTP password in the database |

## Which WordPress do you have? {#layouts}

Cipi writes the plugins' settings where your layout reads them:

| Your site | Where Cipi writes | What you add |
| --- | --- | --- |
| [WordPress app](/docs/wordpress-apps) from Git, classic layout | Its block in `~/shared/wp-config.php` | Nothing |
| WordPress app with **Bedrock** or **Radicle** | `AWS_*` in `~/shared/.env` | Three lines in `config/application.php`. [`doctor`](#doctor) prints them |
| [Custom app](/guides/deploy-wordpress-custom-app) uploaded over SFTP | Its block in `wp-config.php` | Nothing |

`sudo cipi aws status blog --json` says which (`target`), and so does the panel's **App → AWS**.

## Part 1: mail through SES {#mail}

### 1. Install WP Offload SES {#ses-plugin}

The free **WP Offload SES Lite** is enough:

| Your site | Install |
| --- | --- |
| From Git, classic | Commit the plugin to `wp-content/plugins/wp-ses`, or `composer require wp-plugin/wp-ses` if the repository has a `composer.json` with [WP Packages](https://wp-packages.org) |
| Bedrock, Radicle | `composer require wp-plugin/wp-ses` (`wpackagist-plugin/wp-ses` in a project still on WPackagist) |
| SFTP | `sudo cipi app run blog wp plugin install wp-ses --activate`, or from the dashboard |

Deploy, then activate it in **Plugins**.

### 2. Turn on SES {#ses-on}

```bash
$ sudo cipi aws mail blog on --domain=example.com
```

The domain must be one of the site's, or a parent of one. Cipi creates the SES identity with DKIM and the IAM user `cipi-blog`. For a classic site it writes, in its block of `wp-config.php`:

```php
define( 'WPOSES_AWS_ACCESS_KEY_ID', '…' );
define( 'WPOSES_AWS_SECRET_ACCESS_KEY', '…' );
```

### 3. Add the DKIM records {#ses-dkim}

`sudo cipi aws mail blog` lists three CNAME records. The panel's **App → AWS** has a copy button for each. Add them at your DNS. On **Cloudflare, set them to DNS only**: a proxied record is never verified. SES verifies the domain by itself, usually within minutes.

### 4. Set up the plugin {#ses-settings}

In **Settings → WP Offload SES**:

- The access keys show as **defined in wp-config.php**: nothing to enter.
- **Region**: the server's region, which `sudo cipi aws doctor blog` names.
- **Send site emails via Amazon SES**: on.
- **Default sender**: an address at the verified domain, such as `hello@example.com`, and the site's name.

Send yourself the plugin's **test e-mail**. While the AWS account is in the **SES sandbox**, it delivers only to addresses verified in the SES console: verify yours there first. To mail your visitors, ask for production access in the SES console (**Account dashboard → Request production access**), in the server's region. [What to write](/guides/laravel-mail-amazon-ses#production).

## Part 2: media on S3 {#media}

### 5. Install WP Offload Media {#media-plugin}

The free **WP Offload Media Lite** (`amazon-s3-and-cloudfront`) is installed the same way as WP Offload SES: commit it, `composer require wp-plugin/amazon-s3-and-cloudfront` (`wpackagist-plugin/amazon-s3-and-cloudfront` in a project still on WPackagist), or `wp plugin install amazon-s3-and-cloudfront --activate`.

### 6. Turn on the bucket {#media-on}

WordPress media must be readable by visitors, so make the uploads folder a public prefix:

```bash
$ sudo cipi aws storage blog on --public=wp-content/uploads/
```

Cipi creates `cipi-blog-<random>` with versioning, ACLs off and HTTPS only, and anyone may read `wp-content/uploads/`. For a classic site it writes `AS3CF_SETTINGS` (provider, keys, bucket, region) in its block of `wp-config.php`. The plugin opens with the bucket already chosen.

> [!tip]
> `wp-content/uploads/` is the plugin's default path on a classic site. On Bedrock and Radicle, use the path that **WP Offload Media → Storage** shows, and run the command again with it.

### 7. Set up the plugin {#media-settings}

In **WP Offload Media → Settings**:

- **Offload Media**: on, so new uploads are copied to the bucket.
- **Deliver Offloaded Media**: on, with **Amazon S3** as delivery provider. Images are served from the bucket's URL.
- **Remove Local Media**: off at first. Turn it on once you've seen everything works, if you want the server's disk and backups to stop holding new uploads.

The plugin may show a notice that **Object Ownership is enforced**, or one about public access. That is expected: Cipi's bucket gives read access to `wp-content/uploads/` through its bucket policy, and WP Offload Media supports that. Leave the plugin's **Bucket Security** settings alone: the site's key may not change them, by design.

Upload an image and open it: its URL is now `https://cipi-blog-….s3.<region>.amazonaws.com/wp-content/uploads/…`. Then empty Cipi's page cache so cached pages use the new URLs:

```bash
$ sudo cipi cache blog clear
```

### 8. The images you already have {#existing}

WP Offload Media **Lite offloads new uploads only**. Images uploaded before stay on the server and keep working, with their old URLs. You have two options:

- **Leave them**: nothing breaks, and the bucket fills from now on.
- **Move them** with the paid WP Offload Media's **Offload Existing Media**. It copies each item and records it, so the plugin serves it from S3.

`sudo cipi aws storage blog sync` would copy the files to the bucket, but the plugin serves from S3 only the media it has recorded itself. Use the plugin's own tool.

## Bedrock and Radicle {#bedrock}

Cipi writes `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION` and, with storage on, `AWS_BUCKET` into `~/shared/.env`. Your `config/application.php` turns them into the plugins' constants. `doctor` prints the exact lines:

```bash
$ sudo cipi aws doctor blog
```

```php
Config::define('WPOSES_AWS_ACCESS_KEY_ID', env('AWS_ACCESS_KEY_ID'));
Config::define('WPOSES_AWS_SECRET_ACCESS_KEY', env('AWS_SECRET_ACCESS_KEY'));
Config::define('AS3CF_SETTINGS', serialize(['provider' => 'aws', 'access-key-id' => env('AWS_ACCESS_KEY_ID'), 'secret-access-key' => env('AWS_SECRET_ACCESS_KEY'), 'bucket' => env('AWS_BUCKET'), 'region' => env('AWS_DEFAULT_REGION')]));
```

Add the lines for what you use (mail, media or both) before `Config::apply()`, commit and deploy. On Radicle the file is `bedrock/application.php`.

## What the site still needs: doctor {#doctor}

```bash
$ sudo cipi aws doctor blog
```

It checks that the plugins are in the site (`wp-content/plugins`, `web/app/plugins` or `public/content/plugins`), the metadata guard, whether the domain is verified in SES and which region to choose in WP Offload SES. On Bedrock and Radicle it also prints the lines for `config/application.php`. The panel's **App → AWS → What the app's code needs** shows the same.

## In cipi.yml, or from the panel {#yml}

```yaml
aws:
  mail:
    domain: example.com
  storage:
    public: [wp-content/uploads/]
```

In the web panel, **App → AWS** turns mail and media on and off, lists the DKIM records to copy and warns while SES is in the sandbox. Who may edit the site may change them.

## Turning it off {#off}

- `sudo cipi aws mail blog off` removes Cipi's mail constants. Deactivate WP Offload SES too, so WordPress goes back to sending mail its own way.
- `sudo cipi aws storage blog off` removes the media settings, so the plugin no longer has its bucket and keys. Images already offloaded **stay in the bucket**, which still serves them, but the site needs the plugin to point at them. With the paid plugin, copy them back to the server before turning storage off. Otherwise, a site with offloaded images is best left on.

Deleting the identity or the bucket is `sudo cipi aws mail|storage blog destroy --confirm=blog`, at the server's shell only. A bucket with files in it is refused.

## Troubleshooting {#troubleshooting}

| Message or symptom | Fix |
| --- | --- |
| The test e-mail fails: `Email address is not verified` | Sandbox: verify the recipient in the SES console, or ask for production access. Check that the sender is at the verified domain |
| WP Offload SES asks for access keys | The constants aren't read: on Bedrock and Radicle add the [`Config::define` lines](#bedrock). Otherwise check that Cipi's block is in `wp-config.php` with `sudo cipi aws doctor blog` |
| Mail is sent through the wrong region | Choose the server's region in the plugin's settings |
| New images are still on the server | **Offload Media** is off in the plugin, or the plugin isn't active |
| Offloaded images give `AccessDenied` | The public prefix doesn't match the plugin's path: [step 6](#media-on) |
| Pages show the old image URLs | Empty the page cache: `sudo cipi cache blog clear` |
| `… already sets AWS_ACCESS_KEY_ID` (Bedrock) | The `.env` has AWS keys of your own: add `--force` to replace them (they come back with `off`) |
| `'example.com' is not a domain of 'blog' nor a parent of one` | Add the domain to the site first, or use one it has |
