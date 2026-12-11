# CrowdSec

> Opt-in CrowdSec: read Nginx logs, recognise scanners, credential stuffing and exploit probes, share a community blocklist and drop bad IPs at the firewall.

URL: https://cipi.sh/docs/crowdsec · Last updated: 2026-12-10 · Section: Security

CrowdSec reads your Nginx logs, recognises attack patterns (scanners, credential stuffing, exploit probes), shares and receives a community blocklist, and a firewall bouncer drops the offending IPs. It complements Fail2ban; it is not a WAF. Off until you enable it.

```bash
$ sudo cipi crowdsec enable            # engine + firewall bouncer
$ sudo cipi crowdsec enable --allow=203.0.113.7  # and never ban this address
$ sudo cipi crowdsec enable --no-rescue  # without the rescue listener (below)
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
| Locking yourself out without the rescue | `--no-rescue` and `rescue off` are refused unless there is [another way back](https://cipi.sh/docs/crowdsec#no-rescue) |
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

It grants nothing but the ability to connect again. The port is kept open ahead of CrowdSec's own rules; wrong tokens are throttled. `sudo cipi ban list`, `sudo cipi ban check` and `sudo cipi ban lift` cover CrowdSec too (CrowdSec's decision only: `--from=crowdsec`; a range decision: `sudo cipi ban lift 203.0.113.0/24 --from=crowdsec`). The token is break-glass for the server's owner, so reading and rotating it are deliberately **not** in the panel.

## Without the rescue

The rescue is a root service on a public port, with a working token in your mailbox. If you already have another way back after a ban, you can do without it: no extra port, no exception in the bouncer's rules, no token to protect. Fail2ban works this way too.

```bash
$ sudo cipi crowdsec enable --no-rescue                    # from the start
$ sudo cipi crowdsec rescue off                            # where CrowdSec already runs
$ sudo cipi crowdsec rescue off --console-access           # the provider's console is your way back
$ sudo cipi crowdsec rescue on                             # back, with a new token (mailed)
```

A CrowdSec ban drops every packet from an address, the panel's included, so Cipi refuses to turn the rescue off unless it finds another way back:

| Way back | Set up with |
| --- | --- |
| The devices of your mesh network | [`sudo cipi zt tailscale\|netbird enable`](https://cipi.sh/docs/mesh-network#join) |
| SSH through the Cloudflare Tunnel | [`sudo cipi zt ssh enable`](https://cipi.sh/docs/zero-trust) |
| An address CrowdSec never bans: an office, a VPN, the panel's server (which can then lift a ban) | `sudo cipi crowdsec allow <address>` |

The address of the SSH session that `enable` allowlists on its own doesn't count: it is where you happen to be today. When none of these applies, `--console-access` says that your provider's web console is the way back, as it is for a Fail2ban ban.

What it does:

- **Off**: the listener stops, its UFW rule and its hole in the bouncer's chain go (the bouncer restarts to rebuild its table), and the token and certificate are deleted. The rescue link in earlier mails stops working, and a mail says so.
- **The choice is kept**: a later `enable` without a flag, and `self-update`, leave it off. `rescue token` and `rescue rotate` refuse while it is off. `enable --rescue` or `rescue on` brings it back.
- **`sudo cipi crowdsec status`** shows `Rescue off (by the operator, since …)` and the ways back, or warns when there is none.
- **From the [panel](https://cipi.sh/docs/firewall#panel)**: *Without the rescue listener* when enabling, and *Turn the rescue off / on* where CrowdSec runs. The panel's own address is on the allowlist, so from another server the panel is a way back.

The cost: getting back in after a ban takes the other way, not one link. CrowdSec, its bouncer and the rescue helpers are [patched every night](https://cipi.sh/docs/stack-upgrades#security-tools) either way.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
