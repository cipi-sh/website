# Custom PHP & static sites

> Custom apps host plain PHP, a WordPress run from its dashboard, other CMSs and static sites from Git or SFTP: how Cipi serves them and deploys into ~/htdocs.

URL: https://cipi.sh/docs/custom-apps · Last updated: 2026-12-31 · Section: Apps

Custom apps host anything that has no type of its own: plain PHP, static files, Drupal and other CMSs, a WordPress run from its dashboard. Code lives in `~/htdocs`, deployed from Git or uploaded over SFTP. It is the one app type that needs no Git repository.

> [!TIP]
> A WordPress or a Symfony project **kept in Git** has a type of its own, with zero-downtime releases: [WordPress apps](https://cipi.sh/docs/wordpress-apps), [Symfony apps](https://cipi.sh/docs/symfony-apps). A ready-made application, or a new WordPress already installed: [the marketplace](https://cipi.sh/docs/marketplace).

## Custom or a typed app?

| | Laravel, WordPress, Symfony apps | Custom app |
| --- | --- | --- |
| Deploy | Zero-downtime releases with rollback, built in | A pull into `htdocs`, in place — [releases of your own](https://cipi.sh/docs/custom-apps#deploys) if you want them |
| Database, `.env` | Created and written | A database on request: [`--db=NAME`](https://cipi.sh/docs/custom-apps#database) when creating, `sudo cipi db create` later |
| Workers, scheduler | Laravel: yes | No |
| Git | Required | Optional (SFTP-only works) |
| Deploy on push | Yes | Yes, on a server with [its own domain](https://cipi.sh/docs/custom-apps#push) |

## Create one

```bash
# From Git, serving the dist/ folder
$ sudo cipi app create --custom --user=mysite --domain=mysite.com \
    --repository=git@github.com:you/mysite.git --docroot=dist
# SFTP only: no repository, and a database made with it (e.g. for WordPress)
$ sudo cipi app create --custom --user=blog --domain=blog.example.com --db=blog
```

## A database with the app

`--db=NAME` creates a database with the app: the database, a user of the same name and a password, printed once in the summary on the line `Database`, next to the SSH password. The database is linked to the app, so `sudo cipi db list` and the panel show it as the app's own.

```bash
$ sudo cipi app create --custom --user=blog --domain=blog.example.com --db=blog
…
  Database    blog / kT4…  (MariaDB)
```

| | |
| --- | --- |
| `--db` with no value | The database is named like the app |
| `--engine=pgsql` | PostgreSQL instead of the server's default engine |
| At a terminal, without `--db` | The wizard asks *New database for this app*: a name, or Enter for none. `--no-db` never asks |
| The name exists already | Refused before the app is created. To show an existing database as this app's: `sudo cipi db link <database> <app>` |
| Later, or a second one | `sudo cipi db create --name=blog_stats --app=blog` ([Databases](https://cipi.sh/docs/databases)) |

The app is not told the credentials: put them in its own configuration (`wp-config.php` for WordPress: host `127.0.0.1`, the database, the user and the password above). Deleting the app leaves the database in place: `sudo cipi db delete blog` removes it.

## Settings

| Setting | Value |
| --- | --- |
| Document root | `htdocs/` or a folder in it (`--docroot=public`, `dist`, `www`, `web/public`): a folder name, created for you on an app without Git |
| Nginx | `index index.html index.php coming-soon.html`, `try_files $uri $uri/ /index.php?$args`, `404.html` |
| SFTP-only | A [Coming soon page](https://cipi.sh/docs/custom-apps#coming-soon) until your files are there; upload to `~/htdocs` as the app user (SFTP, SCP, rsync) |
| With Git | `sudo cipi deploy mysite` pulls the branch into `htdocs` |

> [!IMPORTANT]
> Every vhost refuses `/cipi.yml` and `/cipi-*.yml`, so a config file committed to the web root is never served.

## Deploys

Releases and the zero-downtime switch are built in for Laravel, [WordPress](https://cipi.sh/docs/wordpress-apps), [Symfony](https://cipi.sh/docs/symfony-apps), [Node](https://cipi.sh/docs/node-apps), [Laravel Rust](https://cipi.sh/docs/laravel-rust) and [Laravel Go](https://cipi.sh/docs/laravel-go) apps. A custom app is deployed in place:

| | |
| --- | --- |
| `sudo cipi deploy mysite` | `git fetch` and `git reset --hard origin/<branch>` in `~/htdocs`, as the app's user. The first time, a clone |
| After the pull | The commands of `deploy.post` in [cipi.yml](https://cipi.sh/docs/yml): `composer install`, a cache warm-up, migrations |
| While it runs | Visitors get the files as they change: for a moment, new code with the old `vendor/` or the old database |
| Rollback | None: `sudo cipi deploy mysite --rollback` is for apps with releases. Push a revert, or restore a [backup](https://cipi.sh/docs/backups) |
| Without Git | Nothing to deploy: upload over SFTP, SCP or rsync |

For a site that changes a few times a month this is fine: keep changes backward compatible and deploy at a quiet time. For an app that ships often, give it **atomic releases of its own** — the layout Laravel apps have, made by your own Deployer recipe or by a GitHub Actions or GitLab CI pipeline:

```text
/home/mysite/htdocs/
├── releases/41/ 42/ 43/     # one folder per deploy
├── shared/                  # what survives a deploy: .env, uploads, logs
└── current -> releases/43   # switched in one step
```

The app is created with the document root inside `current` (`--docroot=current/web` for Craft or Drupal, `--docroot=current` for a site served from its root), and Cipi's vhost follows the link at every request. Step by step, with recipes for Craft CMS, Drupal, CodeIgniter and plain PHP: [zero-downtime deploys for any PHP app](https://cipi.sh/guides/zero-downtime-php-deploys). WordPress and Symfony don't need it: their [app](https://cipi.sh/docs/wordpress-apps) [types](https://cipi.sh/docs/symfony-apps) have releases built in.

## Deploy on push

A custom app with a repository deploys on push when the server has [a domain of its own](https://cipi.sh/docs/server-domain). Cipi answers the webhook there; nothing in a plain PHP app could.

```bash
# once per server: a wildcard record that points at it, best on a domain no app uses
$ sudo cipi server domain set '*.example.net'
# then the app: its webhook is https://webhooks.example.net/mysite
$ sudo cipi app create --custom --user=mysite --domain=mysite.com \
    --repository=git@github.com:you/mysite.git
```

| | |
| --- | --- |
| With a [Git token](https://cipi.sh/docs/git) on the server | The webhook is registered on the repository when the app is created |
| Without one | The summary prints the URL and the secret to add by hand; `sudo cipi app webhook show mysite` prints them again |
| The app was there before the server's domain | It does not start to deploy by itself: `sudo cipi app webhook auto mysite on` |
| A site that came over SFTP | Its first repository gives it the webhook: `sudo cipi app edit mysite --repository=…` |
| What a push runs | `sudo cipi deploy mysite`: the pull into `htdocs`, then `deploy.post` |
| No server domain | No webhook. Deploy by hand, from the panel or from [CI](https://cipi.sh/docs/ci-pipelines) |

> [!WARNING]
> `https://mysite.com/cipi/webhook` is the address of [`cipi/agent`](https://cipi.sh/docs/agent-install), a Laravel package: in a custom app nothing answers there. If you added it to the repository of a custom app, remove it.

## The Coming soon page

An app created without a repository has no files yet: they come later, over SFTP. Until then its domain answers with a page of its own instead of an error.

![Coming soon page: a small smiling browser window, the words Coming soon, blog.example.com is getting ready, and a line saying good things take a little setup](https://cipi.sh/img/docs/coming-soon-light.webp)

*What `blog.example.com` shows right after `sudo cipi app create --custom` with no repository.*

| | |
| --- | --- |
| Where | `coming-soon.html` in the document root: `~/htdocs`, or `~/htdocs/www` with `--docroot=www` |
| One file | Nothing is fetched from anywhere: no web font (the visitor's system font), no image (the drawing and the favicon are inline SVG), no script or stylesheet of another site |
| For the visitor | In English, light or dark by their theme, still if they asked for less motion, fine on a phone. It shows the host it was asked for, so an alias shows its own name |
| For search engines | `noindex, nofollow` |
| Whose name | The site's only. Nothing on it says Cipi |

**It leaves by itself.** The page is the last choice of the vhost's `index`: Nginx serves it only while the folder has neither an `index.html` nor an `index.php`. Upload your site — WordPress's `index.php`, a static `index.html` — and it is what answers, with nothing to delete. The file stays in the folder: remove it, or edit it and keep it as your own holding page.

An app with a repository has no such page: its first `sudo cipi deploy` brings the site.

## Questions

| Question | Answer |
| --- | --- |
| Are custom deploys zero-downtime? | Not the built-in one: `sudo cipi deploy` pulls into `htdocs` in place. A WordPress or Symfony project in Git gets releases with [its own type](https://cipi.sh/docs/create-app#types); for anything else keep changes backward compatible — or give the app [releases of its own](https://cipi.sh/docs/custom-apps#deploys), with Deployer, GitHub Actions or GitLab CI ([the guide](https://cipi.sh/guides/zero-downtime-php-deploys)). |
| Can it deploy when I push? | Yes, on a server with [its own domain](https://cipi.sh/docs/custom-apps#push). |
| How do I run build steps after a pull? | List them in `deploy.post` of [cipi.yml](https://cipi.sh/docs/yml). |
| Can a custom app have cron jobs? | Yes, in the app user's crontab (`su - mysite`, `crontab -e`). |
| I uploaded my site and still see *Coming soon*. | The page answers only while the document root has no `index.html` or `index.php`. Check that the files went into the document root (`~/htdocs/www` with `--docroot=www`, not `~/htdocs`): `sudo cipi app show mysite` says which it is. |
| My app still shows a page saying it is being deployed. | That is the `index.html` placeholder of an app created with an older Cipi, and it comes before `index.php`: delete it (`rm ~/htdocs/index.html`). New apps don't need that. |
| Can a custom app use the page cache? | Yes: [`sudo cipi cache mysite on`](https://cipi.sh/docs/page-cache) has Nginx answer anonymous visitors without running PHP. For WordPress, see [the guide](https://cipi.sh/guides/nginx-page-cache-purge). |
| And an object cache for WordPress? | `sudo cipi cache mysite object on` gives it a Valkey of its own and writes its `WP_REDIS_*` lines in `wp-config.php`, or in the `.env` on [Bedrock and Radicle](https://cipi.sh/docs/page-cache#object-cache-bedrock); the plugin Redis Object Cache does the rest ([object cache](https://cipi.sh/docs/page-cache#object-cache)). Every layer, step by step: [caching WordPress with Cipi](https://cipi.sh/guides/wordpress-cache). |
| Step-by-step examples? | [WordPress over SFTP](https://cipi.sh/guides/deploy-wordpress-custom-app), [WordPress from Git](https://cipi.sh/guides/wordpress-git-zero-downtime), [WooCommerce](https://cipi.sh/guides/woocommerce-vps), [Symfony](https://cipi.sh/guides/deploy-symfony), and [plain PHP, static sites and other CMSs](https://cipi.sh/guides/custom-apps-php-static-cms). |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
