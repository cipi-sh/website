# Backups & monitoring

> Keep Laravel and PHP apps safe in production: encrypted backups to S3 and SFTP, server-to-server sync, health checks, metrics, uptime history and alerts.

URL: https://cipi.sh/docs/operations

Backups to S3 and SFTP, server-to-server sync, health checks, metrics and alerts.

- [Backups to S3 & SFTP](https://cipi.sh/docs/backups): Scheduled, encrypted backups of databases and app files to local disk, any S3-compatible bucket or SFTP (e.g. a Hetzner Storage Box), with retention and alerts.
- [Server sync & migration](https://cipi.sh/docs/sync): Move, copy or replicate whole apps between Cipi servers: configuration, deploy keys, workers, crontab, database and storage, in AES-256 encrypted archives.
- [Health checks](https://cipi.sh/docs/health-checks): HTTP health checks per app, including right after every deploy: with automatic rollback, a bad Laravel release can undo itself within seconds.
- [Server monitor](https://cipi.sh/docs/monitor): The server checks itself every 5 minutes (disk, certificates, services, workers, 5xx errors) and alerts you on your notification channels. No agent, no SaaS.
- [Metrics & uptime history](https://cipi.sh/docs/metrics): CPU, memory, requests, 5xx and uptime per app, recorded every minute for 7 days and in rollups for 30 days, with heartbeats and OpenMetrics.
- [Traffic](https://cipi.sh/docs/traffic): See what is hitting each app from Nginx access logs: requests, bandwidth, top and heaviest URLs, 404s and 5xx, bots, client addresses and slow requests.
- [Analytics](https://cipi.sh/docs/analytics): Cipi Analytics counts visits per app on your own server for up to 24 months: visitors new and returning, countries, pages and referrers, with no cookie or script.
- [Disk usage](https://cipi.sh/docs/disk): Find out who is filling the disk: usage for the server, each app's files and each database, with soft per-app disk limits that alert before space runs out.
- [Notifications](https://cipi.sh/docs/notifications): Alerts for failed deploys and backups, health, monitor and security events by email, Resend, SES, Slack, Telegram or webhook, with a different mix per channel.
- [Log retention](https://cipi.sh/docs/log-retention): Security, admin, HTTP and app logs rotate and expire on their own, kept for the days you set per class, with rotated logs sealed in a hash chain every night.
- [Log forwarding](https://cipi.sh/docs/log-forwarding): Forward Nginx, app, deploy and system logs from a Cipi server to Graylog, Papertrail, Loki or a SIEM over syslog with TLS and a disk queue.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
