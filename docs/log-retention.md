# Log retention

> Security, admin, HTTP and app logs rotate and expire on their own, kept for the days you set per class, with rotated logs sealed in a hash chain every night.

URL: https://cipi.sh/docs/log-retention · Last updated: 2026-12-18 · Section: Backups & monitoring

Logs rotate and expire automatically. Each class of logs is kept for a fixed number of days, chosen for GDPR's storage-limitation principle on one side and for audits and incident investigations on the other. No manual cleanup, no disk filling up with years of access logs, and no evidence gone before anyone could look at it.

## Retention periods

| Class | Logs | Kept by default |
| --- | --- | --- |
| Security | Authentication (`auth.log`: SSH, `sudo`), Fail2ban, firewall | 12 months |
| Admin | `/var/log/cipi`: what Cipi did, its events, the [audit trail](https://cipi.sh/docs/log-retention#audit-trail) of the panel and of deploys | 12 months |
| HTTP | Nginx access and error logs (contain IP addresses) | 90 days |
| Apps | Laravel, PHP-FPM, workers, deploys | 12 months |

Logs are rotated daily and compressed from the second day. Laravel apps write a single `storage/logs/laravel.log` (`LOG_CHANNEL=single`) that follows the same policy. An app that sets `LOG_CHANNEL=daily` on purpose is pruned by Laravel itself (`LOG_DAILY_DAYS`).

> [!TIP]
> Access logs hold IP addresses, which are personal data. 90 days is enough for debugging and incident analysis while keeping exposure low; security and admin logs stay a year because that is how far back incident investigations and audits look.

## Change the periods

```bash
$ sudo cipi compliance retention                       # the days of each class
$ sudo cipi compliance retention set --http=30         # IP addresses for 30 days only
$ sudo cipi compliance retention set --apps=180 --security=730
$ sudo cipi compliance retention --json
```

| Class | Allowed |
| --- | --- |
| `--security`, `--admin` | 180 to 3650 days; 30 to 179 with `--force` |
| `--http`, `--apps` | 7 to 3650 days |

`set` rewrites Cipi's logrotate rules (`/etc/logrotate.d/cipi-security-logs`, `cipi-admin-logs`, `cipi-http-logs`, `cipi-app-logs`) and the rule of every app, and keeps the policy in the [vault](https://cipi.sh/docs/vault) so new apps get it too. **A shorter period deletes the older files at the next nightly rotation**: the command reminds you when it saves the new period.

> [!WARNING]
> Six months is the floor for security and admin logs on purpose. In Italy the data protection authority (Garante, 27 November 2008) asks that the access logs of system administrators be kept for **at least six months**, complete and unalterable; NIS2 incident reports and audits need history too. Lower it only if your own policy says so, and write down why.

The [compliance report](https://cipi.sh/docs/compliance) checks the periods (`retention`): it lists the days each class is really kept, and security or admin logs kept less than six months fail.

## Sealed, so nobody can quietly edit them

Every night, after the rotation, each rotated log (`auth.log`, `/var/log/cipi`, Fail2ban, UFW, each app's `deploy.log`) is hashed into a chained ledger, `/var/log/cipi/log-seal.jsonl`. `sudo cipi compliance seal verify` hashes them again: a file that was changed, or deleted before its retention ran out, breaks the seal. Files deleted *by* the retention are reported as expired, which is what should happen. See [log seal](https://cipi.sh/docs/compliance#seal).

## The audit trail

`/var/log/cipi/audit.log` gathers, through rsyslog, what the [panel's API records](https://cipi.sh/docs/api#audit-trail) (every change, every read of a secret, every refused request), every change made through cipi on the server — over SSH, by cron, by the panel, with who and from where ([`sudo cipi audit`](https://cipi.sh/docs/compliance#audit), whose own ledger is `/var/log/cipi/actions.jsonl`) — every deploy and every seal. It belongs to root, where the web server user can't write, and is kept like the admin logs. These records still go to syslog as before, so [forwarding syslog](https://cipi.sh/docs/log-retention#forwarding) sends them off the server.

## Forwarding

Logs that stay on the server can be erased by whoever takes it over. One command copies them to a log server or a SIEM as they are written — every app's logs and the server's own, over syslog, with TLS:

```bash
$ sudo cipi logs forward syslog logs.example.com --port=6514 --tls
$ sudo cipi logs forward test
```

[Log forwarding](https://cipi.sh/docs/log-forwarding) has the options and the usual services. A service that takes logs only through its own agent still needs that agent. The `logging` control of the compliance report checks that forwarding is configured.

## Where logs are

| Log | Command |
| --- | --- |
| Laravel | `sudo cipi app logs myapp --type=laravel` |
| Nginx | `sudo cipi app logs myapp --type=nginx` |
| PHP-FPM | `sudo cipi app logs myapp --type=php` |
| Workers | `sudo cipi app logs myapp --type=worker` |
| Deploys | `sudo cipi app logs myapp --type=deploy` |
| Everything, in order, for an incident | `sudo cipi compliance timeline --from=<time>` ([timeline](https://cipi.sh/docs/compliance#timeline)) |

## Common problems

| Problem | Fix |
| --- | --- |
| `sudo cipi pending` says *logrotate reports a problem with a Cipi rule: skipping "/var/log/auth.log" because parent directory has insecure permissions* (also `fail2ban.log`, `ufw.log`) | A false alarm of an old Cipi release: `/var/log` belongs to group `syslog` on Ubuntu, and logrotate wants a `su` line for it. The nightly rotation always had one (from `/etc/logrotate.conf`), but the check ran each rule on its own, where it was missing. **`sudo cipi self-update`** writes `su root adm` into Cipi's rules and the message goes; `sudo cipi app fix-permissions` does the same on demand. Logs were rotated all along |
| `cipi-app-logs` was edited by hand and still has `/var/log/cipi/*.log` | Cipi leaves an edited rule alone. Move that line out yourself: `/var/log/cipi` has its own rule, `cipi-admin-logs` |
| What does logrotate itself say? | `logrotate -d /etc/logrotate.d/cipi-*` prints what it would do, without doing it |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
