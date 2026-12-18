# Backups you can restore. Alerts that reach someone.

> Encrypted backups of every app to S3 or SFTP, migrations between servers, per-app metrics and uptime history, health checks, a server monitor and alerts by e-mail, Slack, Telegram or webhook. Built into Cipi, on your own servers.

URL: https://cipi.sh/features/operations · Last updated: 2026-12-18

Backups & monitoring

## Backups you can restore. Alerts that reach someone.

The boring parts of production, done properly: encrypted backups of every app, migrations between servers, metrics and uptime history, health checks and alerts on the channels your team already reads.

[Set up backups](https://cipi.sh/docs/backups) [Metrics & uptime](https://cipi.sh/docs/metrics)

- S3 and SFTP, encrypted
- One app at a time, or all
- No SaaS needed

![Server metrics with deploys and incidents marked, in the Cipi web panel](https://cipi.sh/img/gui/server-metrics-light.webp)

- **30 min** The shortest backup schedule, databases only
- **7 days** Of per-minute metrics per app, 30 days in rollups
- **6** Alert channels: e-mail, Resend, SES, Slack, Telegram, webhook
- **1** Command to move an app to another server

Backups

#### Scheduled, encrypted, verified

Backup profiles decide what is saved, how often, where and for how long. Each database is dumped and each app's files archived on their own, so one app can come back without touching the others. Verify the newest run any time, and fetch any run back.

- Any S3-compatible bucket or an SFTP server, like a Hetzner Storage Box
- Encrypted before they leave the server
- Big folders left out on purpose, and recorded
- From the CLI, the panel, the API or `cipi.yml`

[Backups](https://cipi.sh/docs/backups) [Hetzner Storage Box](https://cipi.sh/guides/sftp-backups-hetzner-storage-box)

```
$ sudo cipi backup configure
$ sudo cipi backup profile add nightly --scope=all --cron='0 2 * * *' --keep-days=14 --dest=s3
$ sudo cipi backup run --profile=nightly
```

Product demo

### Backups, metrics and alerts, live

The same work from the shell and from the panel: an encrypted backup, the metrics of every app, the alert channels and the firewall.

[All videos](https://cipi.sh/help#videos)

Demo · Terminal · 0:50

#### Operate and secure

Backups to S3, per-minute metrics, alert channels and the firewall, from the shell.

1. Backups to S3
2. Metrics
3. Notifications
4. Firewall

[Video: Operate and secure (0:50)](https://cipi.sh/video/explainers/demo-operations.mp4). Setting up an encrypted backup to S3 and running it; reading the per-minute metrics of the server and its apps; adding a notification channel and testing it; and checking the firewall with its open ports and banned addresses.

Demo · Web panel · 1:11

#### Watch your servers in the panel

Fleet health, per-minute metrics with deploys marked, and alerts per channel, in the browser.

1. Server health
2. Metrics & uptime
3. Notifications

[Video: Watch your servers in the panel (1:11)](https://cipi.sh/video/explainers/demo-panel-ops.mp4). The dashboard of every server; a server with its resources, services and PHP-FPM pools; metrics from the last hour to 30 days with deploys and incidents marked; per-app requests, errors and uptime; and notification channels that each take everything or only some events.

Metrics & uptime

#### The numbers, with the deploys on them

CPU, memory, requests, 5xx and uptime per app, every minute for seven days and in rollups for thirty, with each deploy and incident marked on the chart. A heartbeat and an OpenMetrics endpoint plug into the monitoring you already have.

- Health checks per app, and after every deploy
- A server monitor for disk, certificates, services, workers and 5xx
- Retention you set from the CLI

[Metrics](https://cipi.sh/docs/metrics) [Server monitor](https://cipi.sh/docs/monitor)

![Per-app metrics and uptime in the Cipi web panel](https://cipi.sh/img/gui/app-metrics-light.webp)

Alerts

#### On the channels your team already reads

Failed deploys, a disk filling up, a certificate that won't renew, an SSH login, an app returning 5xx. Route each kind of alert to the channel that fits: one channel for everything, another just for security.

- E-mail through SMTP, Resend or SES
- Slack, Telegram and signed webhooks
- Security events: logins, sudo, key changes

[Notifications](https://cipi.sh/docs/notifications) [Guide](https://cipi.sh/guides/server-monitoring-alerts)

![Notification channels in the Cipi web panel](https://cipi.sh/img/gui/notifications-light.webp)

Sync & migration

#### Move to a new server without a weekend

Server sync moves or replicates apps between Cipi servers: code, databases and settings, in encrypted archives. Point the DNS at the new server when you are ready, and it issues the certificates there. Use it to upgrade hardware, change provider or keep a warm standby.

[Server sync](https://cipi.sh/docs/sync) [Migrate a server](https://cipi.sh/guides/migrate-server-cipi-sync)

```
$ sudo cipi sync push --host=203.0.113.20 --with-db --with-storage --import
```

Load balancing

#### Several servers behind one name

A balancer is Nginx in front of the same app on several Cipi servers: health checks that take a failing server out, sticky sessions, weights, a canary for a tenth of your visitors. One command from your laptop deploys on every server, one at a time, and stops at the first that fails — the name never stops answering. It balances plain TCP too, for a database’s replicas or a broker.

[Load balancer](https://cipi.sh/docs/balancer) [Laravel on two servers](https://cipi.sh/guides/load-balance-laravel-two-servers)

```
$ sudo cipi balancer create shop --domain=shop.example.com --backends=10.0.0.11,10.0.0.12 --health=/up
$ sudo cipi balancer ssl shop
$ sudo cipi balancer drain shop 10.0.0.11
$ sudo cipi balancer undrain shop 10.0.0.11
```

Traffic & analytics

#### Your visitors’ numbers, on your own disk

Visits, visitors new and returning, countries, pages and referrers for every app, for up to two years — read from the log Nginx already writes. No script in your pages, no cookie, no third party, and nothing a busy site can slow down. For the last hour, `cipi traffic` shows what is hitting an app right now: the 404s, the 5xx, the slowest pages.

[Analytics](https://cipi.sh/docs/analytics) [Analytics without cookies](https://cipi.sh/guides/cookieless-analytics-nginx-logs)

```
$ sudo cipi analytics shop on --retention=12 --ip-days=0
$ sudo cipi analytics shop --range=30d --top=3
```

Databases

#### Back to the minute before the mistake

A nightly backup means you can lose a day. Point-in-time recovery brings a MariaDB or MySQL database back to a minute — the one before the migration that went wrong — always into a new database beside the live one, so nothing that happened since is lost. And when a page is slow, the slow query digest says which query, how often, and where an index is probably missing.

[Point-in-time recovery](https://cipi.sh/docs/point-in-time-recovery) [Slow queries](https://cipi.sh/docs/slow-queries)

```
$ sudo cipi db pitr on --days=7 --yes
$ sudo cipi db pitr recover shop --to='2026-12-18 11:41:00'
```

Docs & guides

### Go deeper

[Docs **Traffic** What is hitting an app, from its access log.](https://cipi.sh/docs/traffic) [Docs **Log forwarding** Every log to your syslog server or SIEM.](https://cipi.sh/docs/log-forwarding) [Guide **Undo a bad migration** And find the queries that cost the time.](https://cipi.sh/guides/mysql-point-in-time-recovery-slow-queries) [Docs **Backups to S3 & SFTP** Profiles, destinations, encryption, restore.](https://cipi.sh/docs/backups) [Docs **Health checks** HTTP checks per app, after every deploy.](https://cipi.sh/docs/health-checks) [Docs **Log retention** Per class of log, sealed every night.](https://cipi.sh/docs/log-retention) [Guide **Back up a VPS to S3** Step by step, with a restore test.](https://cipi.sh/guides/backup-vps-s3) [Guide **Exclude files from backups** Leave big folders out, on purpose.](https://cipi.sh/guides/exclude-files-from-backups) [Guide **Notifications and alerts** Who hears about what, and where.](https://cipi.sh/guides/notifications-alerts)

FAQ

### Questions about operations

#### Where can backups go?

To any S3-compatible bucket (AWS, Hetzner, Cloudflare R2, DigitalOcean, Backblaze, Scaleway, MinIO…) or an SFTP server such as a Hetzner Storage Box, and on the server itself. They are destinations on a par: retention, listing, fetching and verifying work the same.

#### Are backups encrypted?

Yes, with `--encrypt` the archives are encrypted before they leave the server. Keep the key safe: without it, nobody can restore an encrypted backup.

#### Can I restore a single app?

Yes. Each database is dumped and each app's files are archived separately, so you can restore one app without touching the others.

#### Do I need an external monitoring service?

No. Cipi keeps per-app metrics every minute for 7 days and in rollups for 30, checks health, disk, certificates, services and 5xx, and alerts you. It also exposes a heartbeat and OpenMetrics if you already have a monitoring stack.

#### How do I move apps to a new server?

With [server sync](https://cipi.sh/docs/sync): encrypted archives of apps, databases and settings, moved or replicated between Cipi servers.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
