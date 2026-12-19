---
title: "Send every app's logs to your SIEM, over TLS, as they are written"
seo_title: "Forward Laravel and nginx logs to a SIEM or Graylog over syslog TLS | Cipi"
description: "Logs that only live on a server can be erased by whoever takes it over, and are scattered across every server you run. How to copy every app's logs — nginx, PHP, Laravel's and Symfony's own, workers, deploys — and the server's — logins, sudo, the firewall, Cipi's audit trail — to Graylog, Wazuh, Splunk, Elastic, Sentinel or Papertrail as they are written: over syslog with TLS, a queue on disk for when the collector is away, one program name per app to filter on, and a test line to prove it arrives."
seo_description: "Forward every app's and the server's logs to a SIEM over syslog with TLS: one program name per app, a disk queue, a test line. Graylog, Wazuh, Splunk."
lead: "The first thing an intruder does on a server is clean up after themselves. Logs that already left the server — line by line, over TLS — are the ones they can't clean."
category: ops
order: 15
published: 2026-12-19
updated: 2026-12-19
howto: yes
keywords: forward logs to siem syslog tls, laravel logs graylog, nginx logs wazuh, rsyslog tls forward ubuntu, centralized logging php servers, nis2 log retention siem, papertrail laravel, splunk syslog laravel
docs:
  - log-forwarding
  - log-retention
  - compliance
  - ssl
related:
  - nis2-cada-gdpr-hosting-compliance
  - server-monitoring-alerts
  - laravel-security-checklist
faq:
  - Does it slow the apps down? | No. rsyslog, already on the server, follows the log files and sends what is appended. The apps write their logs exactly as before; nothing is in the path of a request.
  - What happens when the SIEM is down? | Over TCP, the lines wait in a queue on disk (up to 256 MB) and are sent when the collector answers again. Over UDP they are lost without a word — use it only for a collector that takes nothing else.
  - Are the logs still kept on the server? | Yes. Forwarding is a copy; the server's own retention still applies.
  - Can I send them from the panel? | You can see where they go and send a test line. Where they go is set at the server's shell only: a stolen panel session must not be able to send your logs to someone else's server.
  - My collector only takes HTTP or its own agent. | Cipi sends syslog and only syslog. Put a small syslog-to-HTTP collector in between (Vector, Fluent Bit, the vendor's syslog input), or run the vendor's agent.
  - Is there personal data in them? | Yes: visitors' IP addresses and the paths they asked for. That is why TLS matters outside a private network, and why the SIEM's own retention is part of your GDPR records.
---
## What leaves, and how it looks {#what}

One command copies, as they are written:

| | |
| --- | --- |
| **Every app's logs** | nginx access and error, PHP's errors, workers, deploys — and the framework's own: Laravel's `storage/logs`, Symfony's `var/log`. All the apps, or the ones you name |
| **The server's own** | Logins and SSH keys used, `sudo`, the firewall's refusals, and [Cipi's audit trail](/docs/log-retention#audit-trail): who changed what, from where |

Each line arrives as **RFC 5424 syslog with the app's name as the program** — `cipi-shop`, `cipi-blog` — and the file it came from. On the SIEM you filter by app without writing a parser.

Nothing is installed: rsyslog is already on every Ubuntu server, and it follows the files. The apps don't change, and their logs stay on disk with [the retention you set](/docs/log-retention): this is a copy.

## On the SIEM's side {#collector}

Every log system takes syslog; ask yours for **a host and a port**, with TLS if it's not on a private network:

| Service | What to create | Usually |
| --- | --- | --- |
| **Graylog** | A *Syslog TCP* input, with TLS | the input's port |
| **Wazuh** | A `<remote>` block with `<connection>syslog</connection>`, `<protocol>tcp</protocol>` and `allowed-ips` set to the server — plain syslog: over a private network, or through a relay that takes TLS | 514 |
| **Splunk**, **Elastic**, **Microsoft Sentinel** | Their syslog collector (a heavy forwarder, Logstash or Elastic Agent's syslog input, the Azure Monitor agent) | 6514 with TLS |
| **Papertrail** | A log destination: `logsN.papertrailapp.com:PORT` | its port, TLS |
| **Grafana Loki** | A syslog receiver in Alloy | the receiver's |

Allow the server's address in the collector's firewall, and nothing else.

## Send them {#send}

```bash
$ sudo cipi logs forward syslog siem.example.com --port=6514 --tls
$ sudo cipi logs forward test
✓ Sent: look for "cipi-test-7f3a91c2" (program cipi-test) on siem.example.com:6514
```

Look for that line on the other side. Then the options:

| | |
| --- | --- |
| `--tls` | Encrypts, and checks the collector's certificate against the authorities the server trusts **and its name against the host you gave**. Always, outside a private network: what travels are visitors' addresses, paths and errors |
| `--protocol=tcp` (default) \| `udp` | Over TCP a **queue on disk** keeps what couldn't be sent while the collector was away (up to 256 MB) and sends it when it answers again. Over UDP lines are lost silently |
| `--apps=all` \| `shop,blog` | Which apps |
| `--system=on` \| `off` | The server's own syslog and the audit trail too (on, unless you say) |
| `--port=` | 514 plain, 6514 with TLS, or what the collector gives you |

A collector whose certificate comes from **your company's own CA**: trust the CA on the server first, and `--tls` accepts it.

```bash
$ sudo cipi ssl trust add acme-root-ca.pem
$ sudo cipi logs forward syslog siem.internal.acme.com --port=6514 --tls
```

On a [private network](/guides/cipi-private-network) — a mesh, a VPC — TLS is less pressing, but the same command works with it.

## Check it, day to day {#check}

```bash
$ sudo cipi logs forward              # where they go, what is followed   (--json)
$ sudo cipi logs forward test         # one line, to see it arrive
$ sudo cipi logs forward off          # stop; the queue and the server's own logs stay
```

In the panel, the *Log forwarding* card of **Server → Services** shows the same and sends the test line. The API (`GET /api/logs/forward`, `POST /api/logs/forward/test`), the PHP SDK and `cipi-cli log-forward` do too.

**Where they go is set at the shell only.** It's the server's logs — who visited, what they asked for, what failed. A panel session, an API token or an AI agent can look and test, but can't point them somewhere else: someone who steals a session must not be able to send your logs to their own server.

## On the SIEM, a few rules worth having {#rules}

Once the lines arrive, the useful alerts are short to write because every line says which app it is:

| Alert on | Where it comes from |
| --- | --- |
| A `sudo` or an SSH login outside working hours | The server's own (`--system=on`) |
| A change you didn't make — an app created, a firewall rule, a domain | The audit trail: programs `cipi-cli` (the shell), `cipi-api` (the panel and tokens), `cipi-deploy` |
| A burst of `403` from one address on one app | nginx access, program `cipi-shop` — Shield or the WAF refusing it |
| A `local.ERROR` that never appeared before | Laravel's log, program `cipi-shop` |
| Nothing at all from a server for 15 minutes | Any: a server that stopped sending is worth a look |

## Compliance {#compliance}

For NIS2 and the national rules that follow it, logs sent **off the server, as they are written** are what an auditor asks for when they ask how you'd reconstruct an incident on a compromised machine. `sudo cipi compliance` lists log forwarding among the measures it checks; the [compliance guide](/guides/nis2-cada-gdpr-hosting-compliance) has the rest. The logs hold personal data (addresses, paths): the SIEM's retention belongs in your records of processing, like the server's.
