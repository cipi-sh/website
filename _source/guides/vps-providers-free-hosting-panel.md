---
title: "For VPS providers: a free Laravel & PHP hosting panel on every VPS"
seo_title: "Free hosting panel for VPS providers | Cipi"
description: "VPS customers pay a third-party panel or a cPanel or Plesk licence on top of the server, or configure it by hand. How a VPS provider can ship every Ubuntu VPS with Cipi, a free MIT-licensed hosting panel for Laravel and any PHP app, installed at first boot with cloud-init."
seo_description: "Ship every Ubuntu VPS with Cipi: a free, MIT-licensed hosting panel for Laravel, WordPress and any PHP app, installed at first boot with cloud-init."
lead: "Cipi lets a VPS provider ship every Ubuntu VPS with a complete PHP hosting panel, at no licence cost to the provider or to the customer."
category: strategy
order: 6
published: 2026-11-30
updated: 2026-11-30
howto: no
keywords: vps provider control panel, free cpanel alternative for vps, one-click laravel vps, cloud-init laravel, vps marketplace app, free hosting panel, plesk alternative vps
related:
  - hosting-providers-laravel-whmcs
  - white-label-laravel-hosting-cipi-api
  - cipi-hetzner
faq:
  - Can we ship Cipi with our VPS products? | Yes. Cipi is MIT licensed: commercial use, bundling and redistribution are allowed, with no per-server or per-account licence. Keep the copyright notice in copies of the code.
  - Does Cipi need an account or phone home? | No account, no telemetry. Cipi runs from the server itself; the customer's server keeps working whatever happens to any external service.
  - Can we pre-install Cipi in an image? | Install at first boot instead. The installer creates per-server secrets and keys, and a cloned image would share them across customers.
  - Which virtualisation works? | Full virtual machines (KVM, VMware, Hyper-V, Xen HVM) and bare metal with Ubuntu 24.04 or 26.04 LTS. The installer stops on LXC, OpenVZ and Docker.
  - Does the customer keep root? | Yes. After the install root login is disabled; the customer logs in as `cipi` and uses `sudo cipi …`, with full sudo rights.
  - Who supports the software? | You support the VM, network and the image that installs Cipi. The Cipi project supports the software through its docs, guides and GitHub issues.
  - Does Cipi send email or need port 25? | Only for alerts, and it can use an SMTP service on port 587, or Slack, Telegram and webhooks, if you block port 25.
docs:
  - installation
  - how-cipi-works
  - security-model
  - gui-overview
  - backups
---
Today a customer who buys an unmanaged VPS to run a Laravel or PHP app pays a hosted panel per server, buys a cPanel or Plesk licence, or configures the server by hand. Cipi is a fourth option that a VPS provider can ship with every server: one command turns a fresh VPS into a hardened, multi-app hosting platform, MIT licensed, with no account and no telemetry. This guide is for the VPS provider that wants to offer it.

```flow
Why | the panel problem | #why
Day one | what customers get | #features
Numbers | licence cost | #numbers
Offer it | cloud-init | #offer
Boundaries | who supports what | #support
Launch | go to market | #launch
```

## The panel problem VPS customers have today {#why}

| What the customer does | What it means for you |
| --- | --- |
| Pays a hosted panel per server (Forge, Ploi, RunCloud and similar) | The money and the relationship go to a third party, and the panel moves to another provider in minutes |
| Buys a cPanel or Plesk licence through you | A licence priced per server or per account, built for shared hosting, that doesn't fit Git deploys, queues or Laravel |
| Configures the server by hand | Support tickets about Nginx and PHP-FPM, or a customer who leaves for a managed platform |

Cipi turns that blank VPS into a ready server. You offer it as a one-click app or a checkbox at order time, and the customer reaches a live app in about 15 minutes.

> [!success] **Laravel & PHP? Consider it deployed.** That is the promise your VPS line can make with Cipi.

## What your customer gets on day one {#features}

A VPS with Cipi is a multi-app hosting platform, not a blank Ubuntu. Laravel gets the full treatment; WordPress, Symfony and any PHP app run beside it with the same isolation.

| Area | What Cipi sets up |
| --- | --- |
| Isolation | Every app has its own Linux user, PHP-FPM pool, database and Valkey. One hacked site can't read the others |
| Stack | Nginx, PHP 8.3 to 8.6 side by side, MariaDB or PostgreSQL, Valkey, Composer, Node, Supervisor |
| Laravel | Zero-downtime releases with instant rollback, push to deploy, queues, Horizon, Reverb, scheduler, Octane on FrankenPHP. Deployer and the built-in zero-downtime flow are for Laravel apps |
| Other PHP apps | WordPress, WooCommerce, Symfony, Drupal or plain PHP as [custom apps](/docs/custom-apps), with the PHP version and document root they need |
| Security | Key-only SSH, UFW, Fail2ban, optional [CrowdSec](/docs/crowdsec) and [Zero Trust](/docs/zero-trust) (Cloudflare Tunnel, Tailscale, NetBird), overnight PHP security patches |
| HTTPS | Let's Encrypt per domain, [wildcard certificates](/docs/wildcard-domains) through DNS-01 |
| Performance | Nginx [page cache](/docs/page-cache) per app, on disk or in memory, and an object cache for WordPress |
| Backups and alerts | Encrypted [backups](/docs/backups) to S3 or SFTP, alerts on Slack, Telegram, email, Discord and more |
| Operations | Per-app [metrics](/docs/metrics), health checks, [`cipi.yml`](/features/cipi-yml) settings in Git, server-to-server moves with [`sudo cipi sync`](/docs/sync) |
| Interfaces | The `cipi` CLI, an optional [web GUI](/docs/gui-overview) for many servers, a [REST API](/docs/api), a [PHP SDK](/docs/php-sdk) and an [MCP server](/docs/mcp) for AI agents |

The customer keeps root and the server stays theirs. Cipi runs from the server itself: there is no external service that can go down, change its prices or lock them in.

## The numbers: licence cost and business case {#numbers}

A commercial panel costs from about $30 to $70 a month per server at list price; Cipi costs nothing, whatever the number of apps. On a €5 to €20 VPS, a cPanel or Plesk licence often costs more than the server itself.

| Panel and edition | List price per server | Limit |
| --- | --- | --- |
| [cPanel Solo](https://support.cpanel.net/hc/en-us/articles/30117774089879-2026-cPanel-Store-License-Pricing) | $29.99 / month | 1 account |
| [cPanel Admin](https://support.cpanel.net/hc/en-us/articles/30117774089879-2026-cPanel-Store-License-Pricing) | $35.99 / month | 5 accounts |
| [cPanel Pro](https://support.cpanel.net/hc/en-us/articles/30117774089879-2026-cPanel-Store-License-Pricing) | $53.99 / month | 30 accounts |
| [Plesk Web Admin](https://hostadvice.com/blog/web-hosting/vps/cpanel-vs-plesk-costs-in-europe/) | €14.29 / month | 10 domains |
| [Plesk Web Pro](https://hostadvice.com/blog/web-hosting/vps/cpanel-vs-plesk-costs-in-europe/) | €25.49 / month | 30 domains |
| **Cipi** | **€0** | No licence limit: the VPS size is the limit |

cPanel store prices apply from 16 December 2025, Plesk prices from 1 January 2026. Partner (NOC) prices are lower, but both vendors raise their prices every year.

**What you gain as a provider**

- **A better product at the same price.** "Ubuntu VPS" and "Ubuntu VPS with a Laravel and PHP hosting panel" cost you the same to run.
- **No licence to resell.** Nothing to buy, track, renew or pass through, and no vendor price rise eating your margin.
- **Fewer support tickets.** Hardening, PHP versions, certificates and deploy pipelines are handled by Cipi, not by your support desk.
- **Bigger and longer-lived servers.** Customers who host several apps on one VPS move to larger plans instead of more providers.
- **Paid add-ons that fit.** Object storage for Cipi's backups, extra IPs, snapshots, a managed tier, migrations with `sudo cipi sync`.
- **A reason to choose you.** Developers compare VPS offers by price and by how fast they reach a live app. Cipi shortens the second to about 15 minutes.

## How to offer it: install Cipi at first boot {#offer}

The simplest offer is a one-click "Cipi" choice at order time that installs Cipi on first boot with cloud-init. Without a terminal, the installer asks nothing: it only needs the customer's SSH public key in `SSH_PUBKEY` (several keys, one per line, are accepted). The `package_` lines bring the image up to date first, and restart it if the update needs it; the installer runs after:

```yaml
#cloud-config
package_update: true
package_upgrade: true
package_reboot_if_required: true
runcmd:
  - [bash, -c, 'wget -O - https://cipi.sh/setup.sh | SSH_PUBKEY="ssh-ed25519 AAAA… customer@laptop" bash > /var/log/cipi-install.log 2>&1']
```

```flow
Base image | Ubuntu LTS on KVM
> Plain Ubuntu 24.04 LTS or 26.04 LTS, nothing pre-installed, on full virtualisation (KVM, VMware, Hyper-V, Xen HVM). The installer stops on LXC, OpenVZ and Docker.
One-click app | marketplace
> Add Cipi to your marketplace or one-click apps with a plain name, for example *Cipi — Laravel & PHP hosting panel*, and the cloud-init above as its user data. In Virtualizor, SolusVM, Proxmox or VirtFusion, use the post-install script hook with the same command.
Customer's key | SSH_PUBKEY
> Take it from the order form or the account's saved keys and put it into `SSH_PUBKEY`. After the install, root login is disabled and the customer logs in as `cipi`.
Ports | 22, 80, 443
> Your default cloud firewall must allow TCP 22, 80 and 443 on IPv4 and IPv6, and the server needs a public IPv4 for Let's Encrypt.
Ready email | about ten minutes
> The install takes about ten minutes and logs to `/var/log/cipi-install.log`. Send a welcome email that says to log in with `ssh cipi@<ip>` and run `sudo cipi app create`.
Docs | yours and Cipi's
> Point to [the Cipi docs](/docs/) and to a provider page of your own, like the guides Cipi has for [Hetzner](/guides/cipi-hetzner) and [DigitalOcean](/guides/cipi-digitalocean).
```

> [!warning] Install on first boot instead of snapshotting a server where Cipi is already installed. The installer creates per-server secrets and keys, and a cloned image would share them across customers.

**Optional extras**

- An order-form option "Install Cipi" on your normal Ubuntu plans, mapped to the same cloud-init.
- An S3-compatible bucket from your object storage, pre-filled in the welcome email, so off-site backups take one command.
- A connector for the optional [web GUI](/docs/gui-connectors), like the one Hetzner already has, so customers create and manage your servers from the panel. [Talk to the Cipi project](/docs/community) if you want one.

## Requirements and support boundaries {#support}

Cipi needs a real VM with Ubuntu LTS, a public IPv4 and three open ports; everything else it sets up itself.

| Requirement | Value |
| --- | --- |
| Operating system | Ubuntu 24.04 LTS or 26.04 LTS, freshly installed |
| Virtualisation | KVM, VMware, Hyper-V, Xen HVM or bare metal (not OpenVZ, LXC or Docker) |
| Network | Public IPv4 (IPv6 welcome); TCP 22, 80, 443 open |
| Memory | 2 GB for one small app; 4 GB is comfortable for a few Laravel apps |
| Outgoing mail | If you block port 25, say so: Cipi's alerts work through an SMTP service on 587, or through Slack, Telegram and webhooks |

**What Cipi hardens by itself:** key-only SSH with root login disabled, UFW, Fail2ban, unattended security updates and overnight PHP patches. CrowdSec and Zero Trust access are one command away. Cipi [updates itself](/docs/self-update); customers can delay updates after each release.

| You (the provider) | Cipi (open source project) | The customer |
| --- | --- | --- |
| The VM, network, IPs, provider firewall, snapshots, the base image and the cloud-init that installs Cipi | The software, its docs and guides, bug fixes through [GitHub issues](https://github.com/cipi-sh/cipi/issues) | Their apps, domains, DNS and backup policy; they keep root |

Keep your own agents off the web stack: don't install another panel, web server or PHP build on a Cipi server, because Cipi manages Nginx, PHP-FPM and the databases. A monitoring or backup agent that only reads is fine.

To sell a managed tier, your staff work on customer servers with the same `sudo cipi …` commands, or through the optional [web GUI](/docs/gui-overview) with one login for many servers. To sell isolated apps on your own servers instead of whole VPSs, see [Cipi and WHMCS for hosting providers](/guides/hosting-providers-laravel-whmcs) and [white-label hosting with the Cipi API](/guides/white-label-laravel-hosting-cipi-api).

## Going to market {#launch}

Sell the outcome, not the tool: a VPS that is ready for Laravel and PHP apps in about 15 minutes, with no panel licence on the bill.

| Element | What to say |
| --- | --- |
| Product name | "Laravel & PHP VPS", or your usual VPS plans with a "Cipi" one-click app |
| Headline | "Laravel & PHP? Consider it deployed." Then three facts: free panel, every app isolated, zero-downtime Git deploys for Laravel |
| Comparison | The panel licence next to the plan price: "No cPanel or Plesk licence: included at €0" |
| Not only Laravel | WordPress, Symfony and any PHP app run too, so agencies with mixed portfolios see themselves in it |
| Proof | Links to [cipi.sh](https://cipi.sh), the [open source repository](https://github.com/cipi-sh/cipi) and a provider guide of your own |

Reach developers where they are: the Laravel and PHP communities, newsletters and podcasts, local meetups and conferences, and the Cipi channel on Telegram ([t.me/cipicloud](https://t.me/cipicloud)).

**Launch checklist**

1. Ubuntu 24.04 and 26.04 LTS images on KVM in every region.
2. A "Cipi" one-click app with the cloud-init and the customer's SSH key.
3. A default firewall that allows 22, 80 and 443 on IPv4 and IPv6.
4. A test order end to end: install, first app, HTTPS, backup to your object storage.
5. A welcome email with the login, the first three commands and the docs.
6. A product page and pricing with the licence comparison.
7. A support team briefed on who supports what.
8. A note to the Cipi project, so your provider can be listed and get a guide.
