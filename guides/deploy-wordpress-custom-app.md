# Host WordPress on your own VPS, updated from its dashboard

> Run a classic WordPress — uploaded over SFTP, plugins and updates from wp-admin — as an isolated custom app with its own PHP pool, database, HTTPS and backups, next to your Laravel apps.

URL: https://cipi.sh/guides/deploy-wordpress-custom-app · Last updated: 2026-12-01 · By Andrea Pollastri · 5 min read · Category: PHP, WordPress & e-commerce

Cipi hosts WordPress in two ways. Pick by how the site is maintained:

| | A custom app — this guide | [A WordPress app, from Git](https://cipi.sh/guides/wordpress-git-zero-downtime) |
| --- | --- | --- |
| Files | Uploaded over SFTP, no repository needed | A Git repository, required |
| Plugins and updates | From wp-admin, as usual | In Git or Composer, then a deploy |
| Deploys | In place | Zero-downtime releases with rollback |
| For | A site run from its dashboard | A site built and reviewed by developers |

Here WordPress is a **custom app**: its own user, PHP pool, Nginx vhost and certificate, isolated from everything else on the server.

| | Laravel app | Custom app (WordPress) |
| --- | --- | --- |
| Code | Zero-downtime releases, built in | `~/htdocs`, from Git or SFTP ([releases of your own](https://cipi.sh/guides/zero-downtime-php-deploys) for a WordPress in Git) |
| Database | Created | `--db` when creating it |
| Workers, scheduler | Yes | Use the app user's crontab |

## 1. Create the app and its database

```bash
$ sudo cipi app create --custom --user=blog --domain=blog.example.com --db=blog
```

`--db=blog` makes its database with the app: save the password from the summary — it is shown once. On an app that already exists, `sudo cipi db create --name=blog --app=blog` does the same. The [web panel](https://cipi.sh/docs/gui-overview) has the same choice (*New database*) in its create form. For a site in Git (a theme or Bedrock), add `--repository=git@github.com:acme/blog.git` and, with Bedrock, `--docroot=web`.

## 2. Upload WordPress

SFTP as the app user to `~/htdocs` (the credentials are in the create summary), or from SSH:

```bash
$ ssh blog@203.0.113.10
$ cd ~/htdocs
$ curl -sO https://wordpress.org/latest.tar.gz && tar xzf latest.tar.gz --strip-components=1 && rm latest.tar.gz
```

Until then the domain shows a [Coming soon page](https://cipi.sh/docs/custom-apps#coming-soon); WordPress takes its place as soon as its `index.php` is there. On an app created with an older Cipi, remove its placeholder first: `rm -f ~/htdocs/index.html`.

Open `https://blog.example.com` (after step 3) and run the installer with database `blog`, user `blog` and the saved password, host `127.0.0.1`.

## 3. HTTPS

```bash
$ sudo cipi ssl install blog
$ sudo cipi ssl force blog
```

Set both URLs to `https://` in **Settings → General**.

## 4. Real cron instead of WP-Cron

In `wp-config.php`: `define('DISABLE_WP_CRON', true);` then, as the app user (`crontab -e`):

```text
*/5 * * * * php ~/htdocs/wp-cron.php >/dev/null 2>&1
```

## 5. PHP settings and limits

```yaml
# cipi.yml in htdocs (vhosts never serve it)
version: 1
app:
  php: "8.4"
  ini: { upload_max_filesize: 64M, post_max_size: 64M, memory_limit: 256M }
```

Or from the CLI: `sudo cipi app edit blog --php=8.4`. Check plugin compatibility before moving to a newer PHP.

## 6. Make it fast: the page cache

OPcache is already on, so PHP doesn't parse its files at every request — but WordPress still boots, loads its plugins and asks the database for every visitor. Turn on Nginx's page cache and public pages are answered **without running PHP at all**:

```bash
$ sudo cipi cache blog on                # pages kept 10 minutes
$ sudo cipi cache blog on --ttl=1h       # or longer
$ curl -sI https://blog.example.com/ | grep -i x-cache-status    # MISS, then HIT
```

Signed-in users, `/wp-admin`, previews, searches, comments being posted and carts are never cached, so the dashboard works as before and no cache plugin is needed. A post you edit shows up when its page expires — or at once, with the plugin below. A deploy run by Cipi empties the cache by itself; `sudo cipi cache blog clear` and the panel's button empty it by hand.

A page of your own that must never be kept — one a plugin makes different for each visitor without a cookie, a feed — is a path you add: `sudo cipi cache blog exclude add '/wishlist*' '/feed'` ([paths of your own](https://cipi.sh/docs/page-cache#exclude)).

What the page cache is next to OPcache, what it never caches and how to check a page: [Page cache](https://cipi.sh/docs/page-cache).

## 7. Purge only what changed: the Cipi Cache plugin

The [Cipi Cache](https://github.com/cipi-sh/cache-wp) plugin tells Nginx which pages to drop when something changes in WordPress: a post you update takes its own page, its categories and tags, its author, the home page, the feeds and the sitemaps along — and nothing else. The rest of the site stays cached.

> [!NOTE]
> `wp` is [WP-CLI](https://wp-cli.org/), which Cipi doesn't install. Once, as the app user: `mkdir -p ~/bin && curl -sSLo ~/bin/wp https://raw.githubusercontent.com/wp-cli/builds/gh-pages/phar/wp-cli.phar && chmod +x ~/bin/wp`, then call it as `~/bin/wp …` (or simply `wp` after logging in again). No WP-CLI? Upload the zip under **Plugins → Add New → Upload Plugin** instead.

```bash
$ ssh blog@203.0.113.10
$ cd ~/htdocs
$ wp plugin install https://github.com/cipi-sh/cache-wp/releases/latest/download/cipi-cache.zip --activate
$ wp cipi-cache status
```

Or upload [`cipi-cache.zip`](https://github.com/cipi-sh/cache-wp/releases/latest/download/cipi-cache.zip) under **Plugins → Add New → Upload Plugin**. There is nothing to configure: **Tools → Cipi Cache → Check the connection** says whether it reaches Cipi. The toolbar gets *Purge this page*, and the list of posts *Purge from cache*.

Now pages can be kept far longer, since an edit no longer waits for them to expire:

```bash
$ sudo cipi cache blog ttl 8h
```

To purge some pages by hand, from the server or the panel's **Purge some pages**: `sudo cipi cache blog purge /hello-world/ '/category/news/*'` ([purge some pages](https://cipi.sh/docs/page-cache#purge)). Everything the plugin purges, and when: [the WordPress plugin](https://cipi.sh/docs/page-cache#wordpress).

> [!TIP]
> What the page cache never answers — `/wp-admin`, signed-in users, carts — still runs WordPress and its queries. `sudo cipi cache blog object on` gives it an **object cache** on a Valkey of its own, with its lines written in `wp-config.php`; the plugin Redis Object Cache does the rest. Step by step, with the page cache in memory and campaign links: [cache WordPress with Cipi](https://cipi.sh/guides/wordpress-cache).

## 8. Back it up

```bash
$ sudo cipi backup profile add blog-nightly --scope=all --cron='0 3 * * *' --keep-days=14 --dest=s3 --encrypt
```

`all` covers the database and the files. More in [backups to S3](https://cipi.sh/guides/backup-vps-s3) — or to a [Hetzner Storage Box over SFTP](https://cipi.sh/guides/sftp-backups-hetzner-storage-box), often the cheapest place to keep them. Running a shop? See [WooCommerce on a VPS](https://cipi.sh/guides/woocommerce-vps).

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "Error establishing a database connection" | Credentials in `wp-config.php` don't match `sudo cipi db create` output |
| Upload size limit | `sudo cipi ini set upload_max_filesize=64M --app=blog` and `post_max_size` |
| Permalinks 404 | Cipi's vhost already routes to `index.php`; resave permalinks |
| Mixed content after HTTPS | Update `siteurl`/`home` to `https://` |
| An edit doesn't show up | `curl -sI <page> \| grep -i x-cache-status` says `HIT`: install the [Cipi Cache plugin](https://cipi.sh/guides/deploy-wordpress-custom-app#plugin), or `sudo cipi cache blog purge <path>` |
| The plugin says `sudo: a password is required` | The app predates purging by page: `sudo cipi self-update` adds the rule |

## Reference docs

- [Custom PHP & static sites](https://cipi.sh/docs/custom-apps)
- [Page cache](https://cipi.sh/docs/page-cache)
- [Databases](https://cipi.sh/docs/databases)
- [SSL certificates](https://cipi.sh/docs/ssl)
- [Backups to S3 & SFTP](https://cipi.sh/docs/backups)

## Questions

### Can WordPress affect my Laravel apps?

Each app runs as its own Linux user with its own PHP pool and `open_basedir`, so a compromised plugin can't read another app's files.

### Git or SFTP?

This guide is the SFTP way: a classic WordPress where plugins update from the dashboard. A site kept in Git has an app type of its own, with zero-downtime releases and rollback: [WordPress from Git](https://cipi.sh/guides/wordpress-git-zero-downtime).

### Can WordPress update itself?

Yes, files in `~/htdocs` belong to the app user, so core, plugin and theme updates work from the dashboard.

### Does WordPress get isolation like Laravel apps?

Yes: own Linux user, PHP pool and database. A compromised plugin can't read other apps.

### Which caching?

OPcache is on by default; add Cipi's own page cache with `sudo cipi cache blog on`: Nginx answers public pages without running PHP. The Cipi Cache plugin purges the pages each change touches, so pages can be kept for hours. For the pages that still reach PHP — the admin, signed-in users, a shop's cart — `sudo cipi cache blog object on` gives WordPress an object cache on a Valkey of its own. Every layer: [caching WordPress with Cipi](https://cipi.sh/guides/wordpress-cache).

### Do I need a cache plugin like WP Rocket or W3 Total Cache?

Not for page caching: Nginx does it before PHP starts. The only plugin worth adding is Cipi Cache, which tells Nginx which pages to drop when you edit something.

### What if a step fails?

Read the troubleshooting table above first. Then check the matching [docs](https://cipi.sh/docs/) page, open a GitHub issue, or ask in the community. Most commands print the fix when they refuse something.

### Do I need the web panel for this?

No. Every step works from the CLI. The optional [web panel](https://cipi.sh/web-panel) shows the same things in a browser.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
