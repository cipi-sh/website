@section cli-firewall

UFW allows only SSH, HTTP and HTTPS; everything else is closed. Fail2ban bans addresses that keep failing SSH logins, longer each time. The [web panel](#panel) shows all of it, CrowdSec included, and changes what is safe to change from a browser.

<cipi-term name="firewall"></cipi-term>

## Ports {#ports}

```bash
$ sudo cipi firewall status [--json]               # UFW, fail2ban and CrowdSec at a glance
$ sudo cipi firewall list [--json]
$ sudo cipi firewall allow 3306 --from=10.0.0.5    # one address
$ sudo cipi firewall allow 3306 --from=10.0.0.0/24  # a private subnet
$ sudo cipi firewall allow 8000:8100 --proto=udp   # a range, UDP
$ sudo cipi firewall remove 3306 --from=10.0.0.5   # drop what allow made
$ sudo cipi firewall deny 8080                     # ahead of every allow
$ sudo cipi firewall attempts [5|default]          # failed logins before a ban
```

| Protection | Default |
| --- | --- |
| Open ports | 22, 80, 443 |
| Failed SSH logins before a ban | 3 (counted over 1 hour) |
| Ban | 24 hours, doubling on each repeat, up to 7 days |
| Repeat offenders (`recidive`) | 3 bans in 24 h → 7 days |

The threshold is written to a drop-in that updates never reset, validated with `fail2ban-client -t` before reload (a rejected value changes nothing). Need a database port? Open it **to specific addresses only**, or better, connect over SSH with the `mariadb+ssh://` URL.

To close a port you opened, `remove` it: the rule goes and the port is closed again by the default policy. `deny` is for refusing what an allow would let in (a port to one address, say). It goes **ahead of every allow** (`ufw prepend`): UFW stops at the first rule that matches, so a deny placed after an allow of the same port would change nothing.

> [!tip] Zero Trust closes what UFW keeps open: behind Cloudflare, [cipi zt](/docs/zero-trust) can close 80/443 to everyone but Cloudflare and close 22 entirely; on a [Tailscale or NetBird network](/docs/mesh-network), `sudo cipi zt tailscale|netbird lock` leaves 22 and 80/443 open on the mesh only.

> [!note] The firewall decides for **the server**: a port, an address. To decide for **one app** — a rate limit on its login form, `/admin` only from your office, crawlers refused, a WAF — that's [Shield](/docs/shield). Behind a CDN or a load balancer, tell Nginx [where the visitor's real address is](/docs/real-ip) first, or every ban lands on the proxy.

## Blocked addresses {#block}

```bash
$ sudo cipi firewall block 198.51.100.23   # every port refused to it
$ sudo cipi firewall block 198.51.100.0/24  # a range
$ sudo cipi firewall unblock 198.51.100.23
```

A block refuses **every port** to an address or a range, ahead of every allow, until you unblock it: a scanner, an abuser, a range that keeps knocking. Unlike a [ban](#ban) it never expires. Ranges wider than `/8` (IPv4) or `/16` (IPv6) are refused.

## What stays open {#protected}

The firewall commands refuse what would cut the server off:

| Refused | Why |
| --- | --- |
| `deny` of the SSH port, 80 or 443 to everyone; `remove` of the rule that opens them | They are how the server is reached. The SSH ports are read from `sshd -T`, so a custom port counts. One address can still be denied with `--from=` |
| `block` of a range that takes in the address of your SSH session | You would cut yourself off. The same holds for `deny --from=` on the SSH port |
| `allow` to everyone of what a Zero Trust lock keeps closed | `sudo cipi zt lock http` keeps 80/443 to Cloudflare, `sudo cipi zt lock ssh` keeps SSH closed, and a [mesh network's lock](/docs/mesh-network#lock) keeps a port to the mesh: the message names who holds it and which command reopens it. `sudo cipi firewall status` says it too |
| `remove` of 443/udp while HTTP/3 is on | It is [HTTP/3's port](/docs/nginx#protocols): `sudo cipi nginx http3 on` opens it and `off` closes it, with the rest of HTTP/3. A lock that keeps 80/443 closed keeps it closed too |

`--force` gets past these at the server's shell, when you know why. **From the panel it is ignored**, whatever the panel sends.

Every change is written to `cipi.log`, and says when the rule was already there, when it did not exist, or when UFW is inactive.

@section cli-ban

## Bans {#ban}

```bash
$ sudo cipi ban list                                  # who is banned, by jail, with what is left
$ sudo cipi ban check 203.0.113.42                    # where one address is banned, and until when
$ sudo cipi ban lift 203.0.113.42                     # every ban of the address
$ sudo cipi ban lift 203.0.113.42 --from=recidive     # that ban only
$ sudo cipi ban lift 203.0.113.0/24 --from=crowdsec   # a CrowdSec range decision
```

A ban comes from a **source**:

| Source | Bans | For |
| --- | --- | --- |
| `sshd` | An address after [failed SSH logins](#ports) within an hour (`sudo cipi firewall attempts`, 3 by default) | 24 hours, doubling on each repeat, up to 7 days |
| `recidive` | The **repeat offenders**: an address fail2ban banned 3 times within a day | 7 days |
| `crowdsec` | What CrowdSec's scenarios decided, when [CrowdSec](/docs/crowdsec) runs | Its decision's duration |

`sudo cipi ban check` lists each source that holds an address. For fail2ban it shows when the ban began, when it ends, and what is left ("6d 23h left", or "for good"); for CrowdSec, the scenario. `--json` gives the same for scripts. `sudo cipi ban list` shows every banned address that way, by jail. `--from=recidive` narrows it to one source.

`sudo cipi ban lift` takes away **every** ban of the address: each jail that holds it, and CrowdSec. `--from` lifts **one source only**, for instance the week of `recidive` while `sshd`'s shorter ban runs out by itself. `--from=recidive` is what `fail2ban-client set recidive unbanip <IP>` does. Afterwards the command says where the address is still banned, and for how long. `sudo cipi ban unban` is the same command as `lift`.

- Lifting a ban in a jail also clears the address's record in that jail: in `sshd`, its next ban starts at 24 hours again, not doubled.
- The address is matched whole (`lift 1.2.3.4` never lifts a ban on `11.2.3.45`). `check` takes nothing but an address; `lift`, an address or, for CrowdSec, a CIDR range.
- An unknown jail is refused with the list of jails. A range goes with `--from=crowdsec` only, since fail2ban bans addresses.
- When fail2ban refuses to lift a ban, the command says so and ends with an error. It never claims a ban was lifted when it wasn't.

Locked out a colleague or a CI runner by mistake? Lift the ban from another session, the provider's console or the [panel](#panel). For CI, use a dedicated key: key logins don't fail.

@section firewall-panel

## From the panel {#panel}

The server page of the [web panel](/docs/gui-overview) has a **Firewall** tab (over the [API](/docs/api#endpoints-firewall)):

| Section | What it shows and does |
| --- | --- |
| At a glance | UFW and its default policy, the ports always kept open, fail2ban and its threshold, CrowdSec, how many addresses are banned; the Zero Trust locks, when there are — who holds each (Cloudflare, the Tailscale or NetBird network), with a link to the Zero Trust tab for the ones reopened there |
| Rules | UFW's rules in its order (port or range, protocol, action, source, IPv4/IPv6), *Kept open* on SSH, 80 and 443, the Cipi feature that owns a rule (Zero Trust, HTTP/3, Metrics, CrowdSec rescue); **Remove** on what may be removed; **Open a port** or a range, TCP or UDP, to everyone or to one address or range |
| Blocked addresses | [Blocks](#block): **Block**, **Unblock** |
| Banned now | Fail2ban's jails and CrowdSec's decisions in one list, an address once, each of its bans with what is left of it (`recidive`, the repeat offenders, in amber); **×** lifts one ban only, **Lift** or **Lift all** every ban of the address |
| SSH login attempts | The threshold, back to the default, and a warning when fail2ban still runs an older value or isn't running |
| CrowdSec | [Enable](/docs/crowdsec) (a job of a few minutes; what would stop it is said before trying), [with or without the rescue listener](/docs/crowdsec#no-rescue), with the ways back after a ban the server finds; bouncer and rescue listener, **Turn the rescue off / on**; the addresses it never bans, disable |
| Cloudflare real IP | [The visitor's address behind Cloudflare](/docs/nginx#real-ip-panel): on, the ranges fetched again, off — what Fail2ban and CrowdSec ban depends on it |
| HTTP/2 and HTTP/3 | [Each on or off for the whole server](/docs/nginx#protocols-panel), off until turned on. HTTP/3 opens 443/udp here, and the card says where the port stands |

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/server-firewall-light.webp" width="1440" height="2101" alt="Firewall tab: UFW active, the ports kept open, fail2ban and CrowdSec; a notice that Zero Trust keeps 80/443 to Cloudflare and SSH to the Tailscale network; the rules with the feature that owns each; open a port, block an address, banned addresses, SSH login attempts, Cloudflare real IP, HTTP/2 and HTTP/3, CrowdSec" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/server-firewall.webp" width="1440" height="2101" alt="Firewall tab: UFW active, the ports kept open, fail2ban and CrowdSec; a notice that Zero Trust keeps 80/443 to Cloudflare and SSH to the Tailscale network; the rules with the feature that owns each; open a port, block an address, banned addresses, SSH login attempts, Cloudflare real IP, HTTP/2 and HTTP/3, CrowdSec" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>The Firewall tab of a server behind Zero Trust: 80/443 answer Cloudflare only and SSH answers the tailnet only, so the notice names who holds each lock and where it is reopened.</figcaption>
</figure>

Reading needs a level on the server, changing needs **Manage**. The panel takes only what the page lists, and the server refuses [what keeps it reachable](#protected) whatever is sent: the Firewall tab can't close SSH, 80 or 443, undo a Zero Trust lock or block the panel's own address. Closing those three ports to the world is Zero Trust's job: the mesh network's locks have their own buttons in the [Zero Trust tab](/docs/mesh-network#panel), with [their own guards](/docs/mesh-network#panel-guards). It doesn't deny ports either (it opens ports and blocks addresses), and the [CrowdSec rescue](/docs/crowdsec#rescue) stays at the server.

The server's API token needs `firewall-view` and `firewall-manage` (a `--full-access` token has them). On an older server the tab says what to update: `sudo cipi self-update`, then `sudo cipi api update`.

## Questions {#questions}

| Question | Answer |
| --- | --- |
| I locked myself out. | Use the provider's web console to log in, then `sudo cipi ban lift <your IP>` (or Lift in the panel, from another network). Key logins never count as failures, only passwords. |
| An address is banned for a week: why? | It is in `recidive`: fail2ban banned it three times within a day. `sudo cipi ban check <IP>` shows each of its bans; `sudo cipi ban lift <IP> --from=recidive` lifts the week only, `sudo cipi ban lift <IP>` every ban. |
| Should I open the database port? | Avoid it. Connect over SSH (TablePlus, DBeaver support it). If you must, allow one address with `--from`. |
| How do I close a port I opened? | `sudo cipi firewall remove <port>` with the same `--from` and `--proto` you opened it with, or Remove in the panel. |
| Deny, block or ban? | `deny` refuses a port; `block` refuses every port to an address until you unblock it; a ban is Fail2ban's or CrowdSec's, and expires. |
| Does the provider's firewall conflict? | No. Keep 22, 80 and 443 open in both. |
