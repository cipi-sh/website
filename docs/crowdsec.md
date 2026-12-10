# CrowdSec

> Opt-in CrowdSec: read Nginx logs, recognise scanners, credential stuffing and exploit probes, share a community blocklist and drop bad IPs at the firewall.

URL: https://cipi.sh/docs/crowdsec · Last updated: 2026-12-10 · Section: Security

CrowdSec reads your Nginx logs, recognises attack patterns (scanners, credential stuffing, exploit probes), shares and receives a community blocklist, and a firewall bouncer drops the offending IPs. It complements Fail2ban; it is not a WAF. Off until you enable it.

```bash
$ sudo cipi crowdsec enable            # engine + firewall bouncer
$ sudo cipi crowdsec enable --allow=203.0.113.7  # and never ban this address
$ sudo cipi crowdsec status            # engine, bouncer, rescue listener, decisions
$ sudo cipi crowdsec allow 203.0.113.42  # never ban this address
$ sudo cipi crowdsec unallow 203.0.113.42
$ sudo cipi crowdsec disable           # flush rules first, then remove
```

The [web panel](https://cipi.sh/docs/firewall#panel) does the same from a server's Firewall tab: enable and disable run as jobs, the allowlist is edited in place, and CrowdSec's decisions sit next to Fail2ban's bans, each with *Lift*. What would stop `enable` (too little RAM, a reverse proxy without real-IP config) is shown before you try.

## Safe by construction

| Risk | Guard |
| --- | --- |
| Banning yourself | Your current SSH session is allowlisted before banning starts |
| Banning the panel | Enabled from the [panel](https://cipi.sh/docs/firewall#panel), the panel's own address is allowlisted (`--allow`); there is no SSH session to allowlist, and the RAM and real-IP checks always apply (`--force` is ignored from the panel) |
| Banning your CDN | Refused behind a proxy without real-IP config. Behind Cloudflare, [`sudo cipi nginx real-ip cloudflare`](https://cipi.sh/docs/nginx#real-ip) writes it — or the panel's Firewall tab, [Cloudflare real IP](https://cipi.sh/docs/nginx#real-ip-panel), or `sudo cipi zt enable`, with a tunnel |
| Banning your Git provider | GitHub and Bitbucket webhook ranges allowlisted (refreshed, fail-open); GitLab ranges included |
| Breaking renewals | Let's Encrypt validation, localhost and private ranges allowlisted |
| Too little RAM | Refused below 512 MB available |
| Orphan DROP rules after removal | `disable` flushes chains before purging packages |

It reads `/home/*/logs/nginx-*.log`, where every app's traffic is actually logged.

## Break-glass rescue

Banned from your own server? `enable` starts a small TLS listener on a high port. One request with a one-shot token allowlists **your connecting IP** (never a header), lifts its bans in CrowdSec and Fail2ban, mails you a new token, and the old one dies.

```bash
$ sudo cipi crowdsec rescue token  # print the curl command (keep it off the server)
$ sudo cipi crowdsec rescue rotate  # new token, mailed to you
```

It grants nothing but the ability to connect again. The port is kept open ahead of CrowdSec's own rules; wrong tokens are throttled. `sudo cipi ban list`, `sudo cipi ban check` and `sudo cipi ban lift` cover CrowdSec too (CrowdSec's decision only: `--from=crowdsec`; a range decision: `sudo cipi ban lift 203.0.113.0/24 --from=crowdsec`). The rescue is break-glass for the server's owner, so it is deliberately **not** in the panel.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
