# Server & runtime

> The runtime Cipi manages on your VPS: several PHP versions side by side, Node.js, MariaDB and PostgreSQL, Valkey, Meilisearch, services, packages and upgrades.

URL: https://cipi.sh/docs/infrastructure

PHP, Node, databases and the services that run on the server.

- [PHP versions & php.ini](https://cipi.sh/docs/php): Run several PHP versions side by side on one server, give each app its own, tune php.ini and keep every version patched from packages.sury.org.
- [Node.js](https://cipi.sh/docs/nodejs): Official, checksum-verified Node.js LTS builds for Node apps and Laravel asset builds: pick a version per app and upgrade every app on a major at once.
- [Databases](https://cipi.sh/docs/databases): Each app gets its own database and user. Create, back up, restore and rotate passwords on MariaDB (default), PostgreSQL or MySQL, per app or per database.
- [Point-in-time recovery](https://cipi.sh/docs/point-in-time-recovery): Recover a MariaDB or MySQL database to the minute before a bad migration or a DELETE without WHERE: nightly bases and the binary log, always into a new database.
- [Slow queries](https://cipi.sh/docs/slow-queries): Turn on the slow query log without a restart and read a digest of the queries that cost the most time, by database and app, with missing-index hints.
- [Valkey](https://cipi.sh/docs/valkey): Valkey, the open-source continuation of Redis, with one instance per app: move Laravel cache, sessions and queues to it, and give WordPress an object cache.
- [Search (Meilisearch)](https://cipi.sh/docs/search): Opt-in, self-hosted Meilisearch for Laravel Scout: localhost only, one key per app that touches only its own indexes, no Algolia account, no per-record billing.
- [Services](https://cipi.sh/docs/services): See, start, stop and restart every service Cipi runs on the server, such as Nginx, PHP-FPM, MariaDB, Valkey and Supervisor, from the CLI, the API or the panel.
- [Docker services](https://cipi.sh/docs/docker-services): Run auxiliary services in Docker beside PHP and Node apps — Mailpit, Gotenberg, RabbitMQ, MongoDB or any image — with limits and ports on 127.0.0.1 only.
- [Mailer (SMTP)](https://cipi.sh/docs/mailer): Cipi Mailer is a send-only SMTP service for your domains: DKIM signing, SPF, DMARC and reverse DNS checks, a custom port, daily limits, a relay when port 25 is blocked.
- [Storage (S3)](https://cipi.sh/docs/storage): Cipi Storage is S3 object storage on your own server: one bucket for several apps, each with its own key, quotas, lifecycle rules, CORS, public buckets and backups.
- [Swap](https://cipi.sh/docs/swap): See and resize the swap file of a Cipi server and set swappiness: how much swap a web and database server needs, and what it can and cannot do.
- [Packages](https://cipi.sh/docs/packages): Tools some Laravel packages need on the host, from a closed allowlist: Browsershot, ffmpeg, LibreOffice, OCR and security scanners, pinned and verified.
- [AWS: SES and S3](https://cipi.sh/docs/aws): Send an app's mail through Amazon SES and keep its files on an S3 bucket of its own: one IAM user per app, a boundary you own, no access keys to paste.
- [Lambda (serverless)](https://cipi.sh/docs/serverless): Run some routes of a Laravel app on AWS Lambda, or the whole app behind CloudFront, deployed with each release on your EC2 server: Bref, cutover, failback.
- [Stack upgrades](https://cipi.sh/docs/stack-upgrades): Security patches for the whole stack without surprise restarts: Cipi upgrades Nginx, MariaDB, PostgreSQL, Valkey and Node.js one at a time, at a quiet hour.
- [Server commands & updates](https://cipi.sh/docs/server-commands): Everyday commands for a Cipi server: cipi status, credentials export, the nightly self-update and shell completion, with every sensitive action logged.
- [Safer self-updates](https://cipi.sh/docs/self-update): Optional safeguards for Cipi's nightly self-update: a delay before a new release is installed, and signed-release checks, which are not available yet.
- [Uninstall](https://cipi.sh/docs/uninstall): Why there is no uninstall command, how to move apps to a fresh server with cipi sync or backups, and how to remove Cipi when you must keep the machine.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
