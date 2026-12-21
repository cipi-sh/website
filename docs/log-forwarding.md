# Log forwarding

> Forward Nginx, app, deploy and system logs from a Cipi server to Graylog, Papertrail, Loki or a SIEM over syslog with TLS and a disk queue.

URL: https://cipi.sh/docs/log-forwarding · Last updated: 2026-12-18 · Section: Backups & monitoring

Logs that stay on a server can be erased by whoever takes it over, and are scattered across every server you run. `cipi logs forward` copies them **to a log server as they are written** — Graylog, Papertrail, Loki, Datadog, a SIEM — over syslog.

```bash
$ sudo cipi logs forward syslog logs.example.com --port=6514 --tls   # every app's logs and the server's own
$ sudo cipi logs forward syslog 10.0.0.9 --apps=shop,blog --system=off
$ sudo cipi logs forward test          # send one line, to see it arrive
$ sudo cipi logs forward               # where they go, what is followed   (--json)
$ sudo cipi logs forward off
```

## What is sent

| | |
| --- | --- |
| **Every app's logs** | Nginx access and error, workers, deploys (`/var/log/cipi-apps/<app>`) and the framework's own — Laravel's `storage/logs`, Symfony's `var/log`. All the apps, or the ones named with `--apps=` |
| **The server's own** (`--system=on`, the default) | Logins, sudo, the firewall, and [Cipi's audit trail](https://cipi.sh/docs/log-retention#audit-trail): who changed what, from where |

Each line arrives as RFC 5424 syslog, with **the app's name as the program** (`cipi-shop`) and the file it came from — so on the log server you filter by app without parsing anything.

Nothing new is installed: rsyslog is already on the server and follows the files. Your apps and their logs on disk are untouched — this is a copy, and [the retention on the server](https://cipi.sh/docs/log-retention) still applies.

## Options

| Option | |
| --- | --- |
| `--port=` | `514` plain, `6514` with TLS, or what your log service gives you |
| `--protocol=tcp\|udp` | TCP by default. Over TCP **a queue on disk** keeps what couldn't be sent while the log server was away, and sends it when it's back. UDP loses lines silently — only for a log server that takes nothing else |
| `--tls` | Encrypts, and checks the log server's certificate against the server's certificate authorities and its name against the host you gave |
| `--apps=all\|a,b` | Which apps |
| `--system=on\|off` | The server's own syslog too |

Use `--tls` whenever the log server isn't on a private network: what travels are visitors' addresses, paths and errors.

## With the usual log services

Every one of them gives you a host and a port for syslog:

| Service | What to ask it for | Command |
| --- | --- | --- |
| **Graylog** | A *Syslog TCP* input | `syslog graylog.example.com --port=<the input's>` |
| **Papertrail** | A log destination (`logsN.papertrailapp.com:PORT`) | `syslog logsN.papertrailapp.com --port=<PORT> --tls` |
| **Grafana Loki** | A syslog receiver in Alloy or Promtail | `syslog loki.example.com --port=<the receiver's>` |
| **A SIEM** (Splunk, Elastic, Sentinel, Wazuh) | Its syslog collector | `syslog siem.example.com --port=6514 --tls` |

Then `sudo cipi logs forward test`, and look for the line on the other side.

It is syslog and only syslog. A service that only takes logs through its own agent or an HTTP API (some do) needs that agent — or a small syslog-to-HTTP collector of its own in between.

## Why it is the shell's

What leaves the server are its logs: who visited, what they asked for, what failed. So **pointing them somewhere is root's, at the shell** — `syslog` and `off` are not in the panel, not in the API, not given to an AI agent. A stolen panel session must not be able to send your logs to someone else's server.

The others can look, and check that it works:

| | |
| --- | --- |
| **[REST API](https://cipi.sh/docs/api)** | `GET /api/logs/forward` (where, what is followed); `POST /api/logs/forward/test` (one test line). Abilities `status-view`, `services-manage` |
| **[PHP SDK](https://cipi.sh/docs/php-sdk)** | `$cipi->logForwarding()->status()`, `->test()` |
| **[cipi-cli](https://cipi.sh/docs/cli-client)** | `cipi-cli log-forward status`, `log-forward test` |

Forwarding is also what the `logging` control of [the compliance report](https://cipi.sh/docs/compliance) looks for.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
