@section gui-overview

Cipi is **CLI-first**, and always will be. The web panel is an **optional** layer for people who prefer a browser: your team, a client, or you on a phone. It's a self-hosted Laravel app that drives one or many Cipi servers through the same [REST API](/docs/api) as the CLI client and WHMCS. No proprietary control plane, no SaaS, no extra cost.

<cipi-panel></cipi-panel>

Real screens of the panel, in motion. Pick a clip, or let them play. Every screen is in the [tour below](#gui-tour).

<cipi-academy-cta video="gui"></cipi-academy-cta>

The [Academy learning paths](/academy#path) pair screens from the React panel with commands over SSH. Follow a [missing deploy](/guides/cipi-academy-paneldeploy-tour) or a [degraded balancer](/guides/cipi-academy-panelbalancers-tour). On panel builds with **Academy** in the top bar, opening it from the relevant section brings up the matching example. The example uses demo names. Opening a video takes you to cipi.sh in a new tab.

<figure class="gui-shot" style="max-width:448px">
<div class="gui-shot-frame">
<img src="/img/gui/academy-light.webp" width="448" height="780" alt="Academy showing which branch deploys and how to check the commit in the shell" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/academy.webp" width="448" height="780" alt="Academy showing which branch deploys and how to check the commit in the shell" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Academy on Deploy. The command is an example to read, and never runs from the panel.</figcaption>
</figure>

> [!tip] **Skip it and nothing changes.** Without the panel Cipi stays a lean CLI: no daemon, no web surface, nothing extra listening. Anything done in the browser can be done in the terminal, and the other way round. Working alone? [Cipi Desktop](/docs/desktop-overview#compare) drives the same servers from your computer, with nothing to host.

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/dashboard-light.webp" width="936" height="760" alt="Cipi control panel dashboard with three connected servers, CPU, memory and disk" class="shot-light" fetchpriority="high" decoding="async">
<img src="/img/gui/dashboard.webp" width="936" height="760" alt="Cipi control panel dashboard with three connected servers, CPU, memory and disk" class="shot-dark" fetchpriority="high" decoding="async">
</div>
<figcaption>The dashboard queries every connected server at once — status, resources, services and Cipi version.</figcaption>
</figure>

```stack
Browser | panel.example.com
cipi/gui | Laravel app on one Cipi server
Cipi API | api.<server>, one per managed server
cipi CLI | does the work, as on SSH
```

## What you can do {#features}

| Area | From the panel |
| --- | --- |
| Apps | Create, edit, suspend, delete Laravel (FPM or Octane), WordPress (classic, Bedrock or Radicle), Symfony (with its Messenger worker and Scheduler), Laravel Rust and Laravel Go (with Inertia SSR), with their database on the server, in SQLite or [elsewhere](/docs/create-app#database-elsewhere), Node (SPA, static, SSR with framework presets) and custom apps; ready-made applications from [the marketplace](/docs/marketplace); environment label; [shared directories](/docs/shared-directories) and the [deploy switch](/docs/node-apps#recreate); *Clone app* for a Laravel or a custom app, with its databases; aliases, www ↔ apex, SSL, basic auth, [PHP functions disabled](/docs/php#disable-functions) |
| Sections | A server's sections in nine groups — General, Monitoring, Web, Stack, Add-ons, Security, Access, Operations, Cloud — and an app's in eight — General, Monitoring, Web, Deploy, Configuration, Security, Cloud, Tools. A section you click shows at once while the server is asked; one still being read lets go when you click another, and the answers a section needs are asked together |
| Health | An app's **Health** section: [how it is doing inside](/docs/health-checks#app-status) — what is wrong in its `.env` and setup first, then when the scheduler last ran, the processes beside it, the size of its databases and of its Valkey; *Check again* |
| Deploy | Deploy, roll back, unlock, with [Deployer's verbosity](/docs/deploying#verbose) when you need it; the app's [deploy key](/docs/git#deploy-key), with *Regenerate* (and by hand when the Git provider refuses the token); a deploy in progress, whoever started it, with its live log; a [paused commit](/docs/deploying#paused) with *Deploy now* and *Resume automatic deploys*; the hash-chained [deploy audit](/docs/deploy-audit) with durations and each commit's title; a log per deploy; in the list of apps, the title of the commit each app last deployed |
| SBOM | An app's **SBOM** section: every component of the live release by ecosystem — Composer, Cargo, Go, npm, WordPress — with versions and licences, development dependencies on request, and the [CycloneDX or SPDX](/docs/sbom) document to download for a scanner, a customer or an auditor |
| Git webhook | For every type of app: who answers a push, the payload URL, the secret (shown on request), [automatic deploys on or off](/docs/auto-deploy#auto), a new secret with one click, and whether your Git provider has it. A [public repository that is not yours](/docs/auto-deploy#public) is a checkbox in the create and edit forms |
| Previews | An app's **Previews** section: the [preview of a branch](/docs/preview-environments#builtin) with its own address and database — create (empty database, or a copy), keep, delete. Removed by itself when the branch is deleted |
| Server domain | **Server → Domain**: the [wildcard record of the server](/docs/server-domain), set as a job that checks the DNS and issues the certificate; the webhook address, the apps that answer there, the previews |
| By type of app | Each type has its own: [one-click commands](/docs/artisan-logs#run) (WP-CLI for WordPress, the console for Symfony, npm for Node), [logs](/docs/artisan-logs#logs) (the app's own log first), the `.env` editor and the deploy options of WordPress, Symfony, Node, Laravel Rust and Laravel Go apps |
| `cipi.yml` | The file of the live release, whether it's valid, what applying would change, apply as a job, toggle auto-apply |
| Routing | Whole-app and path redirects, prefix reverse proxies; for server managers, the app's [own Nginx directives](/docs/nginx#custom) — headers, caching, limits, `location` blocks — tested with `nginx -t` before the reload |
| Cache | An app's [Nginx page cache](/docs/page-cache#panel): on and off, how long a page is kept, how much room, [on disk or in memory](/docs/page-cache#memory) with the RAM it takes, the [paths that are never cached](/docs/page-cache#exclude) and the [cookies that skip it](/docs/page-cache#cookies), **Empty the cache now**, [**Purge some pages**](/docs/page-cache#purge) — only those, the rest stays warm — with what it is next to OPcache (which is on already), what it gives WordPress and content sites, what is never cached, the command for a deploy recipe of your own, and how to install the [WordPress plugin](/docs/page-cache#wordpress) and the [PHP package](/docs/page-cache#php) that purge what a change touches. Next to it, a WordPress app's [object cache](/docs/page-cache#object-cache) — on with its memory, emptied, off, and the step left in WordPress — and a Laravel app's [Valkey](/docs/valkey#panel): its own instance or the shared one, isolated, restarted or shared again |
| PHP settings | [php.ini from the panel](/docs/php#ini-panel): **Server → PHP → PHP settings** for the server, the **PHP** tab of an app for its own — upload size, memory, timeouts and the time zone first, errors, sessions and OPcache under them, each with who set it. Only what changed is saved, as one job; only the settings Cipi lets anyone write |
| Octane | For an Octane app: the PHP that answers the requests next to the PHP that runs Composer, artisan, cron and the workers, a warning when they are two versions, [**Switch PHP** by its number](/docs/octane#octane-panel), restart, update the FrankenPHP build |
| App tooling | `.env` editor with masked secrets and [drag-and-drop ordering](/docs/environment#order), a block of variables pasted or [edited as text](/docs/environment#in-the-panel), Composer `auth.json`, Artisan, allowlisted app commands, saved one-click commands |
| Databases | MariaDB (or [MySQL](/docs/databases#mysql), shown as such in the list, the engine filter and its card) or PostgreSQL per app; **Uninstall…** on an engine shows the plan first, then [switches the server on 3306 or removes the local database server](/docs/databases#uninstall); create, link to apps, back up, restore (also by uploading a `.sql`/`.sql.gz` from your computer, chunked), rotate passwords |
| Backups | **[Set up](/docs/backups#setup)** on a server without backups — on the server first. A matrix of apps and databases against [backup profiles](/docs/backups): schedule, destination, retention, [paths left out](/docs/backups#exclude-paths), last run; run now, verify, test destinations; **S3 buckets** and **[SFTP servers](/docs/backups#sftp)** on a par — added, tested, changed and removed the same way, the profiles to send there chosen as each is added; a bucket's secret sent once and never kept, an SFTP server's key shown with how to install it; the **encryption key** shown and rotated; the **retention** previewed and applied |
| Transfer | [Move apps to another server](/docs/sync#panel) as a wizard: which apps, with databases and files or not, the target from the panel's servers or by address, the connection checked first, the transfer as a job with its output — encryption handled by the servers, no passphrase to type; *Bring apps here* from the other side |
| Updates | [How the server updates Cipi](/docs/self-update#panel): only releases signed by a trusted key (the first time, with the fingerprint you compared — signed releases are not available at the moment), a delay before a new release is installed; the keys trusted, the release waiting, why the last one wasn't installed. Starting an update stays the server's |
| Metrics | Live charts of CPU, memory, load, network and, per app, requests, 5xx, response time, PHP-FPM and workers, from 1 hour to 30 days, with deploys and incidents marked; uptime bars per day; events; retention and heartbeat ([metrics](/docs/metrics)) |
| Notifications | Every channel — SMTP, Resend, SES, Slack, Discord, Mattermost, Google Chat, Telegram, ntfy, Pushover, webhooks — added, edited (secrets kept), paused, tested, removed; what each channel [receives](/docs/notifications#events) — everything, or *Urgent* and the categories you choose; every trigger on or off by category ([notifications](/docs/notifications#panel)); *Written as* — the [server's name and the time zone](/docs/notifications#written) of every notification, the panel's own name in one click |
| Server | Status, public IPv4 and IPv6, CPU, memory, disk, services, PHP versions, Node runtimes, the [Rust toolchain](/docs/laravel-rust#toolchain) of Laravel Rust apps (update, remove unused toolchains, clean an app's build cache), the [Go](/docs/laravel-go#toolchain) of Laravel Go apps (update, the Go each app runs on, clean an app's build caches), SSH keys, health checks, IP allowlist, [disk usage](/docs/disk), monitor; [Valkey per app](/docs/valkey#panel) — who shares the server's instance, *Isolate* one app or all, empty the shared one; the machine's **hostname** next to the name the server has in the panel, in Connections, the dashboard and the switcher: it is what a notification calls it |
| Zero Trust | The server's [Cloudflare Tunnel](/docs/zero-trust#panel) in full, read-only: the tunnel as Cloudflare sees it and its connectors (this server and its replicas), what is closed, every hostname with its Access paths and people, service tokens, previews and cache purge, the panel and the API, TCP services, SSH and its short-lived certificates, what is not on the tunnel yet. And the [mesh network](/docs/mesh-network#panel) — Tailscale or NetBird — **managed**: join with a key, close SSH and 80/443 to the world and reopen them, Tailscale SSH, leave; what the server would refuse is greyed out with its reason |
| Packages | The [optional packages](/docs/packages#panel) of the server — Browsershot, ffmpeg, LibreOffice, OCR, image optimisers, the [security scanners](/docs/packages#sec) Hackly runs and the rest of the catalog — with what each brings; **Install**, **Update** and **Remove** as jobs |
| Firewall | UFW rules in order, open a port or a range, remove what may be removed, block and unblock addresses, Fail2ban and CrowdSec bans with what is left of each, lifted one at a time (×) or all at once (*Lift all*), the SSH login threshold, CrowdSec on or off — [with or without its rescue listener](/docs/crowdsec#no-rescue) — and its allowlist, [Cloudflare real IP](/docs/nginx#real-ip-panel) on, refreshed or off; [HTTP/2 and HTTP/3](/docs/nginx#protocols-panel), each on or off for the whole server; the [names held under another app's wildcard](/docs/wildcard-domains#exact-names), each with a link to the app whose certificate ends it; SSH, 80 and 443 always stay open ([firewall](/docs/firewall#panel)) |
| AWS | On a server on EC2, **Server → AWS** (Cloud) shows the account, the role and whether only root may use it. Before the set-up it gives the steps and the IAM policies to copy (the third for Lambda, the fourth for RDS, ElastiCache and SQS), and **Set up AWS** runs the set-up. It lists the RDS and ElastiCache instances with the apps on each. **App → AWS** (Laravel, Symfony, WordPress) turns [mail through SES and files on S3](/docs/aws#panel) on and off, shows the DKIM records to copy and the SES sandbox, sets the public prefixes of the bucket, copies existing files, runs the checks of the app's code and rotates its key. It also moves [the database to RDS](/docs/aws#rds), on the server's shared instance or one of the app's own, copied or not, and back. For Laravel and Symfony it does the same for [the cache on ElastiCache](/docs/aws#elasticache), with the sessions, and [the jobs on SQS](/docs/aws#sqs), showing the jobs waiting on each queue. It never deletes |
| Lambda | **Server → Lambda** (Cloud) shows what the server set up for [Lambda](/docs/serverless#panel): the functions' subnet, their way out to the internet, the proxy, the ports open to the functions alone and the apps on Lambda; **Set up Lambda** runs the set-up. **App → Lambda** (Laravel) turns Lambda on, in offload mode (the prefixes nginx sends to the function) or primary mode (the whole app behind CloudFront), and changes its settings, each field checked as the server checks it. It shows the version live, a release that did not reach Lambda, the certificate's DNS records and the CloudFront address to try. **Cutover** and **Failback** give the DNS records to change. It also deploys on Lambda, syncs the environment, runs the doctor's checks, reads the function's logs, shows the `serverless.yml` for plain Bref, and turns Lambda off |
| Shield and the scanner | An app's **Shield** tab: [rate limits, IP rules, blocked paths, bots and the WAF](/docs/shield) in detect or block, its events; **Security scanner**: [scans, reports, the register of issues](/docs/security-scanner), the app's errors. **Server → Shield**, **Security scanner**, **Encryption** (its state — a disk's key stays at the shell), **SSH** (the port moved in two steps), **Firewall** (the visitor's [real address](/docs/real-ip) behind any proxy) |
| Traffic | An app's **Traffic**, **Analytics** and **Optimizer** tabs — rules edited in the page, a preview, versions, translations; **Server → Balancers**: HTTP and TCP, backends, drain, canary |
| Data and services | **Server → Databases**: [point-in-time recovery](/docs/point-in-time-recovery) and the slow log; an app's **WordPress** tab: updates with a snapshot, rollback. **Server → Docker**: [presets, any image, a Compose project](/docs/docker-services#panel) from Git or a compose file the server checks first (*Check*), a private repository's deploy key, private registries. **Server → Mailer**, **Storage**; **Services**: swap and log forwarding (its state and a test line) |
| Audit trail | **Server → Audit trail** (Access): [what was changed, read or refused](/docs/api#audit-trail) through the panel, the API and MCP — when, by which token, for which signed-in person and from their address, on which app — and what was [changed on the server itself](/docs/compliance#audit) with `sudo cipi` over SSH, by cron or by a timer: the user who logged in, the SSH key and address of the session, the command. Filtered by days, app, where and kind; who opened the page only on request; both hash chains checked with one click. Every call the panel makes carries the e-mail and the browser's address of who is signed in |
| Logs and jobs | App and server logs with filters and live refresh; async jobs in an overlay that follows the command's output while it runs, colour-coded; one-time credentials with copy buttons |
| Fleet | Many servers under one login, all apps and databases in one list, narrowed to one server — or one type of app, one engine — from a menu that takes any number of them |
| Infrastructure | [34 connectors](/docs/gui-connectors) for the providers around your servers (admins): clouds and VPS — DigitalOcean, Hetzner, AWS, Google Cloud, Azure, OVHcloud, Vultr, Akamai, Scaleway, Contabo, UpCloud, Webdock, and [Mario](/docs/gui-connectors#mario), your own MariaDB — Cloudflare and the registrars, with DNS records [pointed at a server by its name](/docs/gui-connectors#servers); S3, R2, Spaces, B2, Wasabi and Johnny with [keys for one bucket](/docs/gui-connectors#bucket-keys); Postmark, Mailgun, Resend, Brevo and SES with their DNS [published on Cloudflare](/docs/gui-connectors#publish-dns), and Newsletter; Sentry, Oh Dear, Better Stack, Datadog, CloudWatch, Boogle, IndieStats; Aikido and Hackly; [Hub](/docs/gui-connectors#hub), your own Git host |
| Team | Admins and users; per-server View/Manage and per-app View, Deploy, Edit, Environment, Logs, Commands, Delete; invite links (nothing is e-mailed); who still has to set up 2FA, and *Reset 2FA* after a lost phone |
| Sign-in | Password with TOTP, optional or [required for every account](/docs/gui-install#two-factor-required); [passkeys](/docs/gui-install#passkeys) — Face ID, Touch ID, Windows Hello, a phone or a security key — alone or as the second step; or [single sign-on](/docs/gui-sso) over OpenID Connect |

Light and dark themes, a time zone and a language per account, and a layout that follows the window: under 1024px the sidebar is a drawer, a table gives up its less important columns as its room shrinks, and on a phone it is a stack of rows with each value named. A server with an older API or a narrower token keeps working for everything it supports; where it lacks something, the panel says to update Cipi on it (`sudo cipi self-update && sudo cipi api update`) and which abilities the token needs.

> [!security] Permissions are checked on every request, server-side, against the app, server and job the page works on. Installing software outside the [closed package catalog](/docs/design-decisions#packages), monitor thresholds, changes to the Cloudflare tunnel, downloading a backup run, starting a self-update and the CrowdSec rescue stay on the CLI by design, and the server refuses to close its own SSH, 80 and 443 to the panel.

@section gui-tour

## Screenshot tour {#tour}

Real screenshots of the panel against its demo environment: three fictional servers, documentation-range domains and IPs (`./dev/demo.sh` in the package).

### Apps

Every app of every server in one list, with search and a deploy button per row. Two menus narrow it: **Server** — any number of them, each with its host and how many apps it has, and a field to find one when they are many — and **Type**, each on its own: Laravel, Laravel Rust, Laravel Go, Symfony, WordPress, Node, Custom PHP. The table fits the window it has: it gives up *Database* and *Branch* first, then *Runtime* and *Last deploy*, then *Server* and *Type*, which move under the app's name; on a phone it is a list of cards.

The [previews of a branch](/docs/preview-environments#builtin) are rows of the app they come from, called by their branch, on a line that comes down from the app — a card under its app's on a phone. The menus and the counts are about apps (*12 of 12 apps · 3 previews of a branch*); a search finds a preview by its branch and shows it under its app.

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/apps-light.webp" width="856" height="1454" alt="Apps of three servers in one list: Laravel, Symfony, WordPress, Node and custom PHP apps, with the previews feature/new-cart and fix/checkout-tax under shop" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/apps.webp" width="856" height="1454" alt="Apps of three servers in one list: Laravel, Symfony, WordPress, Node and custom PHP apps, with the previews feature/new-cart and fix/checkout-tax under shop" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Apps: previews sit under the app they come from.</figcaption>
</figure>

Creating an app starts with its type. Node presets (Next.js, Nuxt, SvelteKit, Astro, Remix, Vite) fill the same defaults as `sudo cipi app create --node`. A Laravel Rust app starts from PostgreSQL where the server has it, and on another engine the form says what the deploy does about it: [the database driver is compiled in](/docs/laravel-rust#database), and added to the build when the repository does not name it. A Laravel Go app is made the same way, with [its main package](/docs/laravel-go#main) when the program is not in the repository's root. **Database** asks where the app's data is: *On this server*, *SQLite* or *Elsewhere*, with the address and the login of [a database of yours](/docs/create-app#database-elsewhere), which the server tries before it creates the app (Cipi 6.3.0+). **Marketplace** installs [a ready-made application](/docs/marketplace): choose one and the form says what it is for, its licence and what it needs on the server, there already or to install (Cipi 6.3.0+). The job shows its address and the administrator's password, once; *New password* and *Update* are then in the app's *Overview*. The branch is optional: left empty, the server deploys `main` when the repository has it and [its default branch](/docs/create-app#branch) otherwise.

<div class="gui-shot-grid">
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/create-app-light.webp" width="672" height="1350" alt="Create app dialog: the server, the app type — Laravel, WordPress, Symfony, Laravel Rust, Laravel Go, Node, Custom PHP or Marketplace — the name, domain, repository, branch and environment" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/create-app.webp" width="672" height="1350" alt="Create app dialog: the server, the app type — Laravel, WordPress, Symfony, Laravel Rust, Laravel Go, Node, Custom PHP or Marketplace — the name, domain, repository, branch and environment" loading="lazy" decoding="async">
</div>
<figcaption>Create an app: with several servers connected, pick where it goes, then the type, the name, the domain and the repository.</figcaption>
</figure>
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/job-credentials-light.webp" width="768" height="1009" alt="Job overlay with one-time credentials after creating an app" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/job-credentials.webp" width="768" height="1009" alt="Job overlay with one-time credentials after creating an app" loading="lazy" decoding="async">
</div>
<figcaption>Credentials returned by the job, with reveal and copy.</figcaption>
</figure>
</div>

The last type is **Marketplace**: [26 applications](/docs/marketplace) installed and configured, with their administrator.

<div class="gui-shot-grid">
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/marketplace-list-light.webp" width="672" height="1021" alt="New app with Marketplace chosen: the applications in two columns, Kimai selected with its description, licence and what it needs" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/marketplace-list.webp" width="672" height="1021" alt="New app with Marketplace chosen: the applications in two columns, Kimai selected with its description, licence and what it needs" loading="lazy" decoding="async">
</div>
<figcaption>The list, and what the chosen one needs on that server.</figcaption>
</figure>
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/create-app-database-elsewhere-light.webp" width="670" height="472" alt="Create app dialog with Database set to Elsewhere: engine, host, port, name, user, password and the test of the connection" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/create-app-database-elsewhere.webp" width="670" height="472" alt="Create app dialog with Database set to Elsewhere: engine, host, port, name, user, password and the test of the connection" loading="lazy" decoding="async">
</div>
<figcaption>A Laravel app whose [database is elsewhere](/docs/create-app#database-elsewhere): the server tries the connection first.</figcaption>
</figure>
</div>

### App detail

A header with status, type, runtime, the server and its IP, and actions, then one tab per area. Tabs live in the URL (`?tab=deploy`), so they can be bookmarked.

The Overview's details say where to connect and as whom: the app's Linux **user** — the one that signs in over [SSH and SFTP](/docs/app-ssh), named after the app — the **server's IP** and the `ssh shop@203.0.113.24` command made of the two. A click copies each. The IP is the one the panel keeps for the server, typed on Connections or read from its status, so this works with any Cipi version; the command uses the default SSH port.

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/app-overview-light.webp" width="768" height="1233" alt="App overview: details — type, runtime, database, repository, domains, user, server IP and SSH — and the configuration" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/app-overview.webp" width="768" height="1233" alt="App overview: details — type, runtime, database, repository, domains, user, server IP and SSH — and the configuration" loading="lazy" decoding="async">
</div>
<figcaption>Overview: details (user, server IP and SSH command included) and configuration (PHP, Node pin, repository, branch, domain); the HTTP healthcheck and Meilisearch follow.</figcaption>
</figure>

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/app-deploy-light.webp" width="768" height="1222" alt="Deploy tab: Deploy now, Roll back and Unlock a stuck deploy, the output level, how long the last deploy took, the Git webhook and the deploy key" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/app-deploy.webp" width="768" height="1222" alt="Deploy tab: Deploy now, Roll back and Unlock a stuck deploy, the output level, how long the last deploy took, the Git webhook and the deploy key" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Deploy: actions, how long the last deploys took, the Git webhook and the deploy key; below them, the hash-chained deploy audit with a Took column and the structured deploy.php pipeline.</figcaption>
</figure>

<div class="gui-shot-grid">
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/app-routing-light.webp" width="768" height="980" alt="Routing tab with whole-app redirect, path redirects and reverse proxies" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/app-routing.webp" width="768" height="980" alt="Routing tab with whole-app redirect, path redirects and reverse proxies" loading="lazy" decoding="async">
</div>
<figcaption>Routing: whole-app and path redirects, prefix proxies.</figcaption>
</figure>
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/app-domains-light.webp" width="768" height="668" alt="Domains and SSL tab" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/app-domains.webp" width="768" height="668" alt="Domains and SSL tab" loading="lazy" decoding="async">
</div>
<figcaption>Domains, Let&rsquo;s Encrypt or a certificate of your own, and www &harr; apex.</figcaption>
</figure>
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/app-env-light.webp" width="768" height="860" alt="Environment editor with masked secrets" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/app-env.webp" width="768" height="860" alt="Environment editor with masked secrets" loading="lazy" decoding="async">
</div>
<figcaption>.env editing with masked secrets, change tracking and drag-and-drop ordering.</figcaption>
</figure>
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/app-logs-light.webp" width="752" height="820" alt="Logs of an app, every log at once: the nginx access log and the PHP-FPM error log, with live refresh and pages" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/app-logs.webp" width="752" height="820" alt="Logs of an app, every log at once: the nginx access log and the PHP-FPM error log, with live refresh and pages" loading="lazy" decoding="async">
</div>
<figcaption>Logs by type, paginated, with live refresh.</figcaption>
</figure>
</div>

### Jobs

Deploys, SSL and database operations run as async jobs. The overlay polls `GET /api/jobs/{id}`, shows elapsed time and colour-codes the output; closing it leaves the job running.

A job that fails says why in one line above its output, and a failed deploy adds what to check. A deploy stopped because a step ran out of time — the front-end build has [30 minutes, every other step 5](/docs/deploying#time-limits) — names the step and how long it ran. The panel follows a deploy for as long as it runs: the API gives one two hours.

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/job-deploy-light.webp" width="768" height="623" alt="Completed deploy job with Deployer output" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/job-deploy.webp" width="768" height="623" alt="Completed deploy job with Deployer output" loading="lazy" decoding="async">
</div>
</figure>

### Databases and server

A server [without a database server](/docs/installation#database) has no databases to list: the page says so, where its apps keep their data and how to install one.

<div class="gui-shot-grid">
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/databases-light.webp" width="856" height="760" alt="Databases page with backup, restore and password actions" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/databases.webp" width="856" height="760" alt="Databases page with backup, restore and password actions" loading="lazy" decoding="async">
</div>
<figcaption>Databases: create, back up, restore, rotate passwords.</figcaption>
</figure>
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/server-monitor-light.webp" width="768" height="618" alt="System monitor checks with states and thresholds" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/server-monitor.webp" width="768" height="618" alt="System monitor checks with states and thresholds" loading="lazy" decoding="async">
</div>
<figcaption>Monitor checks with thresholds and last alert.</figcaption>
</figure>
</div>

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/server-overview-light.webp" width="768" height="1078" alt="Server overview: system, resources and the attention list" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/server-overview.webp" width="768" height="1078" alt="Server overview: system, resources and the attention list" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Server overview: system, resources, monitor and healthcheck alerts; services with restart and PHP-FPM pools follow.</figcaption>
</figure>

### Backups, transfers and updates

**Backups** starts here on a server without them: *Set up backups* — a nightly profile takes every app and every database and keeps them on the server. Then S3 buckets and SFTP servers are added on a par. See [set up](/docs/backups#setup).

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/server-backups-setup-light.webp" width="752" height="420" alt="Backups not set up on the staging server: one button, Set up backups, and Check again" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/server-backups-setup.webp" width="752" height="420" alt="Backups not set up on the staging server: one button, Set up backups, and Check again" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>A server without backups: one button, on the server first.</figcaption>
</figure>

Then: what each profile takes, against every app and database; the destinations — the server's disk, and S3 buckets and SFTP servers on a par. While backups are only on the server, the tab says so. *Add an S3 bucket*: a provider fills in the endpoint and the region; the server reaches the bucket with the keys **before it saves anything**, and the secret key goes to it once, on its standard input — the panel keeps nothing. Adding a bucket or an SFTP server lists the profiles to send there too, the ones that keep their runs on the server only ticked. *Edit* leaves a key or a secret empty to keep the one the server has.

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/server-backups-s3-light.webp" width="752" height="880" alt="Backups destinations: only local, with the warning that a copy on the server alone is lost with it; below, a new S3 bucket named s3, the nightly profile ticked to send its runs there too" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/server-backups-s3.webp" width="752" height="880" alt="Backups destinations: only local, with the warning that a copy on the server alone is lost with it; below, a new S3 bucket named s3, the nightly profile ticked to send its runs there too" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Right after the setup: backups only on the server, so a bucket named s3 — the nightly profile ticked, to send its runs there too.</figcaption>
</figure>

*Add an SFTP server* makes the key on the server and shows its public half with the command that installs it on the remote — `ssh-copy-id -s` for a Hetzner Storage Box, whose preset fills in port 23 — then *Test* writes a file there and removes it. See [SFTP destinations](/docs/backups#sftp). **Encryption key**: *Show the key* (logged and notified on the server) and *Rotate*. **Stored runs**: *Preview the retention* and *Apply the retention*.

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/server-backups-sftp-light.webp" width="752" height="384" alt="Backups destinations: local, the S3 bucket s3 and the SFTP destination storagebox on a Hetzner Storage Box, with Key, Test, Edit and remove" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/server-backups-sftp.webp" width="752" height="384" alt="Backups destinations: local, the S3 bucket s3 and the SFTP destination storagebox on a Hetzner Storage Box, with Key, Test, Edit and remove" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>An SFTP destination on a Storage Box: <em>Key</em> shows the key to install on it, then <em>Test</em>.</figcaption>
</figure>

**Transfer** sends the apps of the server to another one — [server sync](/docs/sync#panel) as a wizard, the connection checked before anything moves, the archive encrypted with a passphrase the servers make and keep to themselves.

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/server-transfer-light.webp" width="768" height="1225" alt="Transfer tab: what to send — every app and the databases — and where: a server that is not in this panel, with the key it has to trust and Check the connection" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/server-transfer.webp" width="768" height="1225" alt="Transfer tab: what to send — every app and the databases — and where: a server that is not in this panel, with the key it has to trust and Check the connection" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Transfer: production&rsquo;s apps to a server outside the panel, told to trust this one first.</figcaption>
</figure>

**Updates** has the optional safeguards of [self-update](/docs/self-update#panel): a delay — here 12 hours, with a release waiting for it — and *Install only signed releases*, which says it is not available yet: Cipi releases are not signed at the moment.

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/server-updates-light.webp" width="768" height="1078" alt="Updates tab: Install only signed releases greyed out — not available yet — Wait before installing a new release set to 12 hours; beside it the state — signature not checked, delay 12 hours, no trusted keys yet, a release waiting and why it was held" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/server-updates.webp" width="768" height="1078" alt="Updates tab: Install only signed releases greyed out — not available yet — Wait before installing a new release set to 12 hours; beside it the state — signature not checked, delay 12 hours, no trusted keys yet, a release waiting and why it was held" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Updates: a 12-hour delay, and the release it is holding.</figcaption>
</figure>

### Metrics

The Metrics tab of a server and of each app: charts from 1 hour to 30 days with releases and incidents marked, uptime per day and the events timeline, refreshed every 30 seconds while open. See [metrics](/docs/metrics).

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/server-metrics-light.webp" width="752" height="900" alt="Server metrics: tiles, CPU, memory, load and network charts with deploy and incident markers" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/server-metrics.webp" width="752" height="900" alt="Server metrics: tiles, CPU, memory, load and network charts with deploy and incident markers" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Server metrics, with every app's health, requests and uptime below the charts.</figcaption>
</figure>

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/app-metrics-light.webp" width="752" height="900" alt="App metrics: uptime, response time, requests and 5xx, CPU, memory, PHP-FPM and workers" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/app-metrics.webp" width="752" height="900" alt="App metrics: uptime, response time, requests and 5xx, CPU, memory, PHP-FPM and workers" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>App metrics: requests and 5xx, response time, PHP-FPM against max_children, queue workers.</figcaption>
</figure>

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/metrics-hover-light.webp" width="540" height="314" alt="CPU chart with the tooltip on a point and event markers" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/metrics-hover.webp" width="540" height="314" alt="CPU chart with the tooltip on a point and event markers" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Hover any point for its time, average and peak.</figcaption>
</figure>

### Notifications

Every channel of the server and which events reach it. Secrets never come back to the panel; an empty secret field keeps the stored one. See [notifications](/docs/notifications#panel).

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/notifications-light.webp" width="768" height="1897" alt="Notifications tab with four channels and the triggers by category" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/notifications.webp" width="768" height="1897" alt="Notifications tab with four channels and the triggers by category" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Channels with the last test result; triggers switched by category and saved together.</figcaption>
</figure>

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/notifications-add-light.webp" width="672" height="1084" alt="Add channel dialog with the type picker" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/notifications-add.webp" width="672" height="1084" alt="Add channel dialog with the type picker" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Adding a channel shows only the fields of its type.</figcaption>
</figure>

### Firewall

UFW, Fail2ban and CrowdSec of the server on one tab: the rules in UFW's order with *Kept open* on SSH, 80 and 443 and the Cipi feature that owns each one, blocked addresses, everything banned right now with what is left of each ban, *×* to lift one and *Lift all* for every ban of an address, the SSH login threshold and CrowdSec with its allowlist, and its rescue listener off or on with the ways back after a ban. Viewing needs a level on the server, changing needs Manage. See [firewall](/docs/firewall#panel).

### Zero Trust

Both sides of Zero Trust on one tab. On top, the server's Cloudflare Tunnel as the CLI set it up: healthy, degraded or down, every connector with its addresses, the locks, and each hostname with who may open it — read-only, every change to the tunnel stays on `sudo cipi zt`. See [Cloudflare Zero Trust](/docs/zero-trust#panel).

Under it, the **mesh network** — Tailscale or NetBird — is managed from the page: join a network with its key, see the server's address on it and the last SSH login that came over it, close SSH and 80/443 to the world, turn Tailscale SSH on, leave. A button the server would refuse — nobody has signed in over the mesh yet, the panel would lose the server — is greyed out, with the server's reason beside it. See [Tailscale & NetBird](/docs/mesh-network#panel).

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/server-zero-trust-light.webp" width="768" height="1814" alt="Zero Trust tab: the Cloudflare tunnel healthy with 80/443 to Cloudflare only; the mesh network card, Tailscale connected, SSH closed to the world with Reopen, Close for 80/443, Tailscale SSH and Leave the network; the hostnames the tunnel serves, with Access and service tokens" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/server-zero-trust.webp" width="768" height="1814" alt="Zero Trust tab: the Cloudflare tunnel healthy with 80/443 to Cloudflare only; the mesh network card, Tailscale connected, SSH closed to the world with Reopen, Close for 80/443, Tailscale SSH and Leave the network; the hostnames the tunnel serves, with Access and service tokens" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Zero Trust: the sites through a Cloudflare tunnel — Access on <code>/admin</code> and <code>/horizon</code> only, a preview of a branch, the API for service tokens only, MySQL for one person — and, beside it, a tailnet: SSH closed to the world, each lock with its button.</figcaption>
</figure>

### Infrastructure

The providers around your servers, from the same panel: [34 connectors](/docs/gui-connectors), with any number of accounts each. They are added on **Integrations**, reached from **Connections** in the sidebar (its section column has *Servers* and, under *Integrations*, every provider); one with an account gets an entry of its own, under Infrastructure. Every address that is a server of the panel says which one; a DNS record takes a server's name and is saved with its IP.

<div class="gui-shot-grid">
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/infra-cloudflare-dns-light.webp" width="768" height="1168" alt="Cloudflare DNS records with addresses shown as servers of the panel" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/infra-cloudflare-dns.webp" width="768" height="1168" alt="Cloudflare DNS records with addresses shown as servers of the panel" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Cloudflare: a zone&rsquo;s records, <code>203.0.113.24 → production</code>.</figcaption>
</figure>
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/infra-digitalocean-light.webp" width="768" height="698" alt="DigitalOcean Droplets with the servers of the panel named" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/infra-digitalocean.webp" width="768" height="698" alt="DigitalOcean Droplets with the servers of the panel named" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>DigitalOcean: Droplets, power, snapshots, resize, a new one.</figcaption>
</figure>
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/infra-aws-ec2-light.webp" width="768" height="622" alt="AWS EC2 instances in Frankfurt" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/infra-aws-ec2.webp" width="768" height="622" alt="AWS EC2 instances in Frankfurt" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>AWS: EC2 by region, and Lightsail, RDS, S3, Route 53, SES, CloudWatch.</figcaption>
</figure>
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/infra-sentry-light.webp" width="768" height="778" alt="Sentry unresolved issues" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/infra-sentry.webp" width="768" height="778" alt="Sentry unresolved issues" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Sentry: issues to resolve, ignore or reopen.</figcaption>
</figure>
</div>

### Connections and security

<div class="gui-shot-grid">
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/connections-light.webp" width="752" height="831" alt="Connections page with the three servers and the token command" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/connections.webp" width="752" height="831" alt="Connections page with the three servers and the token command" loading="lazy" decoding="async">
</div>
<figcaption>Connections (admins) — IPs copy on click — and token rotation.</figcaption>
</figure>
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/settings-2fa-light.webp" width="804" height="248" alt="Settings, Two-factor authentication: on, turned off only with the password" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/settings-2fa.webp" width="804" height="248" alt="Settings, Two-factor authentication: on, turned off only with the password" loading="lazy" decoding="async">
</div>
<figcaption>Two-factor authentication in Settings: on, and turned off only with the password. Above it, the panel settings (admins) and the profile with its language and time zone.</figcaption>
</figure>
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/passkeys-light.webp" width="804" height="436" alt="Settings, Passkeys: a MacBook Pro and an iPhone, both synced, with Rename and Remove, and Add a passkey" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/passkeys.webp" width="804" height="436" alt="Settings, Passkeys: a MacBook Pro and an iPhone, both synced, with Rename and Remove, and Add a passkey" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Passkeys: added, renamed, removed; synced ones say so.</figcaption>
</figure>
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/login-passkey-light.webp" width="1024" height="720" alt="Login page with Sign in with a passkey" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/login-passkey.webp" width="1024" height="720" alt="Login page with Sign in with a passkey" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>The login page: a passkey alone, no password and no code.</figcaption>
</figure>
</div>

### Team and roles

Admins see and do everything. A user gets what an admin grants and is invited with a copyable link that works once and expires after seven days. An admin can [require two-factor authentication](/docs/gui-install#two-factor-required) for every account: the list then shows who still has to set it up.

<div class="gui-shot-grid">
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/team-light.webp" width="804" height="588" alt="Team: four accounts with their role, 2FA and access, and a pending invite" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/team.webp" width="804" height="588" alt="Team: four accounts with their role, 2FA and access, and a pending invite" loading="lazy" decoding="async">
</div>
<figcaption>Team: accounts, roles, access and pending invite links.</figcaption>
</figure>
<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img class="shot-light" src="/img/gui/team-invite-light.webp" width="896" height="1350" alt="Invite dialog with a level per server and abilities per app" loading="lazy" decoding="async">
<img class="shot-dark" src="/img/gui/team-invite.webp" width="896" height="1350" alt="Invite dialog with a level per server and abilities per app" loading="lazy" decoding="async">
</div>
<figcaption>Inviting a user: a level per server, abilities per app, then a link to copy.</figcaption>
</figure>
</div>
