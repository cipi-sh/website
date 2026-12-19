@section wordpress-updates

`cipi wp` looks after the WordPress sites of a server: **what is installed and what has an update**, updates that take a snapshot first and **undo themselves if the site stops answering**, and a link that signs an administrator in without a password.

<cipi-term name="wp"></cipi-term>

```bash
$ sudo cipi package install wp-cli           # once per server
$ sudo cipi wp                                # every WordPress app: version, updates waiting   (--json)
$ sudo cipi wp blog                           # WordPress, plugins, themes: versions, what has an update
$ sudo cipi wp blog update   # snapshot, update, check — and back if the site no longer stands
$ sudo cipi wp blog update plugins --only=woocommerce,wordpress-seo
$ sudo cipi wp blog snapshots
$ sudo cipi wp blog rollback                  # the last snapshot back
$ sudo cipi wp blog login                     # a one-time link into wp-admin
```

It works through WP-CLI, always **as the app's own user** — never as root, so a plugin's code runs with the same rights it has when a visitor loads a page, and no more.

## Updates with a way back {#update}

```bash
$ sudo cipi wp blog update              # everything: core, plugins, themes
$ sudo cipi wp blog update core
$ sudo cipi wp blog update plugins --only=woocommerce
```

An update is three steps, and the third is the one WordPress' own updater doesn't have:

1. **A snapshot** — the database, and the files about to change: WordPress' own, the plugins, the themes. Never the uploads: they don't change in an update, and they're the large part.
2. **The update**, through WP-CLI.
3. **A check** — WordPress still loads with every plugin active, and the home page still answers.

If the check fails, **the snapshot is put back** — files and database — and the command says which update broke the site. You find out from the terminal, not from a customer.

```bash
$ sudo cipi wp blog snapshots           # the last five are kept
$ sudo cipi wp blog rollback            # the last one
$ sudo cipi wp blog rollback 20261218-031204
```

`rollback` is also there for the update that passed the check and broke something a check can't see — a layout, a checkout step. A snapshot is the site's code and database at that moment: orders taken since then go back with it, so look before you roll back a busy shop, or take what you need from [point-in-time recovery](/docs/point-in-time-recovery).

## Where it updates, and where it won't {#git}

`update` changes files on the server. That is right for a site whose files **are** the site — a classic WordPress in a [custom app](/docs/custom-apps).

It is wrong for a site whose code **comes from Git**: a [`--wordpress` app](/docs/wordpress-apps) with releases, Bedrock, Radicle. There the next deploy would bring back the old versions and undo the update. So for those apps `update` is refused, with the reason, and the update belongs in the repository (`composer update`, commit, deploy). What still works on them:

| | A site whose files are its own | A site deployed from Git |
| --- | --- | --- |
| `cipi wp <app>` (status) | ✓ | ✓ |
| `update` core, plugins, themes | ✓ | In the repository |
| `update --db` | ✓ | ✓ — after a deploy that brought a new WordPress |
| `snapshots`, `rollback` | ✓ | Releases are the way back: [`cipi deploy <app> --rollback`](/docs/deploying) |
| `login` | ✓ | ✓ |

```bash
$ sudo cipi wp blog update --db         # bring the database to its code's version
```

## Into wp-admin without a password {#login}

```bash
$ sudo cipi wp blog login

  https://blog.example.com/?cipi-login=4f1c…

  Signs in as admin, once, within a minute. No password was read or changed.
$ sudo cipi wp blog login --user=anna
```

A link that signs one administrator in, **once, within a minute**. For the agency that keeps forty sites and none of their passwords; for the customer who lost theirs.

No password is read, changed or shown. The link carries a random value; WordPress keeps only its hash, for 60 seconds, and gives it up at first use. A small must-use plugin — which does nothing without that value — trades it for the session. A link that leaked a minute later is a link to nothing — and every link made raises [a notification](/docs/notifications), so nobody makes one unnoticed.

## Every site on the server {#list}

```bash
$ sudo cipi wp
  APP              VERSION    UPDATES   CODE     DOMAIN
  blog             6.7.1      4         files    blog.example.com
  shop             6.7.1      0         git      shop.example.com
```

One line per WordPress app: its version, how many updates are waiting, and where its code comes from — `files` (updated here) or `git` (updated in the repository). For the security side — vulnerable plugins by name and version, `xmlrpc.php`, users that can be listed — turn on [the Security Scanner](/docs/security-scanner) for the app.

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/app-wordpress-light.webp" width="768" height="917" alt="The WordPress tab of a site in the panel: WordPress 6.7.1 installed and 6.7.2 out, five updates waiting, six plugins of which four active, two snapshots to go back to; Sign in to wp-admin and Update everything; plugins with their state and the version each would update to — woocommerce 9.4.2 to 9.5.1, wordpress-seo 23.9 to 24.0, classic-editor 1.6.5 to 1.6.7" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/app-wordpress.webp" width="768" height="917" alt="The WordPress tab of a site in the panel: WordPress 6.7.1 installed and 6.7.2 out, five updates waiting, six plugins of which four active, two snapshots to go back to; Sign in to wp-admin and Update everything; plugins with their state and the version each would update to — woocommerce 9.4.2 to 9.5.1, wordpress-seo 23.9 to 24.0, classic-editor 1.6.5 to 1.6.7" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>A site's <strong>WordPress</strong> tab: the core, the plugins and the themes with what is waiting — an update takes a snapshot first, and puts it back by itself if the site doesn't answer.</figcaption>
</figure>

## From the API, the SDK and cipi-cli {#api}

| | |
| --- | --- |
| **[REST API](/docs/api)** | `GET /api/wordpress`; `GET /api/apps/{name}/wordpress`; `POST …/wordpress/update` `{what, only, no_snapshot}`, `POST …/wordpress/update-db`; `GET …/wordpress/snapshots`, `POST …/wordpress/rollback` `{snapshot}`; `POST …/wordpress/login` `{user}`. Abilities `wordpress-view`, `wordpress-manage` |
| **[PHP SDK](/docs/php-sdk)** | `$cipi->wordpress()->all()`, `->status('blog')`, `->update('blog', 'plugins', ['woocommerce'])`, `->rollback('blog')`, `->login('blog')` |
| **[cipi-cli](/docs/cli-client)** | `cipi-cli wp list`, `wp status blog`, `wp update blog`, `wp rollback blog`, `wp login blog` |
| **[MCP](/docs/mcp)** | An agent can list the sites, read a status, update and roll back. It is given no tool that makes a login link |
