---
title: "Cipi on a private network: a VPC, your own data centre, your company's CA"
seo_title: "Cipi on a private network: VPC, internal CA, ACME | Cipi"
description: "Run Cipi on a server the internet cannot reach — in a VPC, on premises, behind a VPN: install it on an internal address with the SSH policy you already have, trust your company's certificate authority, get every certificate from your own ACME server or install the ones you have, run the web panel and the API on internal names, and deploy without a webhook from the internet."
seo_description: "Cipi on a server with no public address: internal IP, your SSH policy, your company's CA trusted, certificates from your own ACME server, panel and API on internal names."
lead: "Not every server should face the internet. Cipi runs just as well on one that only your network reaches: the same zero-downtime deploys, isolation and backups, with your addresses, your SSH rules and your certificate authority."
category: security
order: 4
published: 2026-12-15
updated: 2026-12-15
howto: yes
keywords: cipi private network, laravel server vpc, internal certificate authority, private acme server, step-ca laravel, vault pki certbot, on premises php hosting, no public ip server, internal ca update-ca-certificates, self-hosted panel intranet
docs:
  - installation
  - ssl
  - ssh-keys
  - gui-install
  - api
  - mesh-network
  - server-domain
  - firewall
related:
  - tailscale-netbird-private-server-access
  - ssh-security-best-practices
  - cloudflare-zero-trust-laravel
  - nis2-cada-gdpr-hosting-compliance
faq:
  - Does Cipi need a public IP address? | No. The installer takes the server's own internal address when no public one is found, and you can name it: `SERVER_IP=10.0.0.5` at install, `sudo cipi server ip` later. What changes is how certificates are issued, and how pushes reach the server: both are in this guide.
  - Does the server need the internet at all? | It needs to reach out, not to be reached: Ubuntu's mirrors and its security updates, GitHub for Cipi itself and its updates, Packagist and npm for your apps' builds, your Git server. Through a NAT gateway is fine. A server with no way out at all is not supported.
  - Which certificate authorities work? | Any CA with an ACME server — step-ca, HashiCorp Vault PKI, EJBCA, and the ACME services of commercial CAs — for certificates issued and renewed by themselves. Any CA at all for a certificate you install yourself.
  - What about certificates that already exist? | Each certificate renews where it was issued. After `sudo cipi ssl acme set`, ask for one again to move it to your CA: `sudo cipi ssl install <app>`, `sudo cipi api ssl`, `sudo cipi gui ssl`.
  - Does this weaken SSH? | Only if you choose to. The default is what Cipi always does: the `cipi` user alone, with a key. `SSH_HARDENING=low` leaves who may log in, and how, to the policy you already have — a bastion, your directory, your configuration tool — and adds what Cipi needs. `sudo cipi ssh hardening high` raises it later.
  - Can I manage several private servers from one panel? | Yes. Each server's API is reached from the panel's server: if their certificates come from your CA, trust the CA on the panel's server too.
  - Is my data kept inside? | Cipi is open source and runs on your servers: apps, databases, backups, logs and the panel's own data stay where you put them. Nothing is sent to Cipi's authors. Backups go to the destinations you choose — local, an S3 bucket in your region, an SFTP server of your own.
  - What if a step fails? | Read the troubleshooting table below first. Every command says why it refused something; the [docs](/docs/) have each one in full, and the community is on GitHub.
---
A server in a **VPC with no public address**, a machine in **your own data centre**, a staging box that only the office and the VPN reach: for many teams that is the norm, not the exception — for security, for compliance (NIS2, GDPR, a customer's contract), or simply because the apps are internal. Cipi is built for it. Everything it does on a public VPS it does here, with three differences you set once: the address, the certificates, and how a `git push` reaches the server.

**Who this is for**: IT administrators who keep business applications inside, agencies hosting for customers with their own networks, and hosting providers running Cipi in a private cloud.

## Key ideas, in plain words {#ideas}

| Term | Meaning |
| --- | --- |
| **Private network** | Addresses like `10.x`, `172.16–31.x`, `192.168.x`: your machines reach them, the internet does not |
| **Certificate authority (CA)** | Who signs certificates. Let's Encrypt for the public internet; many companies run their own |
| **Trust a CA** | Tell a machine that what this CA signs is genuine. Browsers in a company get the company's CA from IT; a server gets it with `sudo cipi ssl trust add` |
| **ACME** | The protocol Let's Encrypt speaks. step-ca, Vault PKI and EJBCA speak it too: Cipi can ask them instead |
| **SSH hardening level** | How far the installer locks SSH: *high* (Cipi's default) or *low* (your own policy stays) |

## What the server still needs to reach {#outbound}

A private server is reached by nobody outside, but it reaches out — directly or through a NAT gateway:

| What | Why |
| --- | --- |
| Ubuntu's mirrors | Packages and the nightly security patches |
| GitHub (`github.com`, `codeload.github.com`) | Cipi's installer and its updates |
| Packagist, npm, the PHP repository | Your apps' builds, PHP versions |
| Your Git server | The code of each app, with a deploy key over SSH |
| Your CA's ACME server, if you use one | Certificates |

## 1. Install on an internal address {#install}

First bring Ubuntu up to date, from your own mirror if the network has one, and restart ([why](/docs/installation#update-first)):

```bash
$ apt update && apt full-upgrade -y        # Ubuntu up to date first
$ reboot
$ wget -O - https://cipi.sh/setup.sh | SERVER_IP=10.0.0.5 bash   # logged in again
```

With no public address to find, the installer takes the one of the server's own interface; `SERVER_IP` says it outright. Cipi shows it in its summaries and checks your DNS records against it before it asks for a certificate. Change it later with `sudo cipi server ip 10.0.0.5` ([the server's address](/docs/installation#address)).

### SSH: Cipi's level, or yours {#ssh}

By default the installer hardens SSH as it always has: the `cipi` user alone, with a key, no root login, no passwords. Where SSH is already governed somewhere else — a bastion host, users from your directory, a configuration tool, a team that logs in as root — install with the **low** level:

```bash
$ wget -O - https://cipi.sh/setup.sh | SERVER_IP=10.0.0.5 SSH_HARDENING=low bash
```

| | High (default) | Low |
| --- | --- | --- |
| Who logs in | `cipi`, with a key | As the image has it: root, other users, passwords |
| What Cipi adds | Its user and key | Its user; a key for it is optional |
| Firewall, Fail2ban, patches, encrypted secrets | Yes | Yes, the same |

`sudo cipi ssh hardening` shows the level and what `sshd` actually applies; `sudo cipi ssh hardening high` raises a server installed low once `cipi` has a key ([the hardening level](/docs/ssh-keys#hardening)).

## 2. Trust your company's CA {#trust}

If your apps, your Git server or your other services have certificates signed by a CA of your own, the server has to trust that CA — exactly as your colleagues' laptops do:

```bash
$ sudo cipi ssl trust add root-ca.pem
✓ Trusted: acme-root-ca-2026 — CN=Acme Root CA 2026,O=Acme Corp
$ sudo cipi ssl trust
```

It goes into the system's store, so everything on the server that checks HTTPS trusts it: **the health check after every deploy** (without it, an app served with such a certificate fails every check, and a release with automatic rollback goes back), **PHP** (Laravel's HTTP client, Guzzle, cURL), **Git and Composer**, **certbot**. A server's certificate is refused — trust the CA that issued it — and so is an expired one. Every change is logged and sent as a Security notification.

> [!tip] A Node process that calls a service of your CA reads its own list: give it `NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt`.

## 3. Certificates: three ways {#certificates}

| Your situation | The way | Renewal |
| --- | --- | --- |
| Your CA has an ACME server (step-ca, Vault PKI, EJBCA…) | **Ask it for every certificate** | Automatic |
| You get certificates from IT or a CA, as files | **Install your own**, per app and for the panels | By you, before it expires |
| The domain is public, on Cloudflare, even if the server is not | **Let's Encrypt over Cloudflare DNS** | Automatic |

### Your ACME server {#acme}

```bash
$ sudo cipi ssl acme set --server=https://ca.internal:9000/acme/acme/directory
✓ Certificates are asked of https://ca.internal:9000/acme/acme/directory from now on
$ sudo cipi ssl install shop
```

From then on every certificate the server asks for — apps, previews, the web panel, the API — comes from your CA, and certbot renews it as it renews Let's Encrypt's. Before saving, Cipi asks the server for its directory: one that does not answer, or whose certificate is not trusted, is refused with the reason (`--ca=root-ca.pem` trusts the root in the same step). A CA that asks for an external account binding gets it with `--eab-kid=… --eab-hmac=…`: the key is kept in Cipi's encrypted vault and never shown. Your CA validates over HTTP, so it must reach port 80 of the server on the app's name — inside your network, that is usually a given.

`sudo cipi ssl acme` says which server it is, whether it answers, and which certificates renew from it; `sudo cipi ssl acme remove` goes back to Let's Encrypt ([an ACME CA of your own](/docs/ssl#acme)).

### A certificate you already have {#own}

```bash
$ sudo cipi ssl custom shop --cert=fullchain.pem --key=privkey.pem
$ sudo cipi ssl custom shop --cert=cert.pem --key=key.pem --chain=ca-bundle.pem
```

Checked before it is installed — the key is the certificate's, the dates, the app's domain — and served instead of Let's Encrypt's. Nothing renews it: `sudo cipi ssl status` shows the date and [the monitor](/docs/monitor) warns ahead ([a certificate of your own](/docs/ssl#custom)).

### Let's Encrypt over Cloudflare DNS {#dns}

When the name is public — `shop.example.com` on Cloudflare — but the server is not, Let's Encrypt can validate through DNS, with nothing reaching the server:

```bash
$ sudo cipi ssl dns set --token=CF_TOKEN
$ sudo cipi ssl install shop --dns=cloudflare
```

## 4. The web panel and the API on internal names {#panels}

The panel and the API go on names your DNS knows, with a certificate of your CA. With your ACME server set (step 3), it is the usual command:

```bash
$ sudo cipi gui panel.internal.example.com
$ sudo cipi api api.internal.example.com
```

With certificate files, at setup — no DNS check, no Let's Encrypt:

```bash
$ sudo cipi gui panel.internal.example.com --cert=fullchain.pem --key=privkey.pem
$ sudo cipi api api.internal.example.com --cert=fullchain.pem --key=privkey.pem
```

Later, `sudo cipi gui ssl --cert=… --key=…` and `sudo cipi api ssl --cert=… --key=…` install the next one ([the panels](/docs/ssl#custom-panels)). On top of the network itself: [single sign-on](/docs/gui-sso) with your identity provider, [basic auth](/docs/gui-install) in front of the panel, and the API's [IP allowlist](/docs/api).

From the panel, **Server → Certificates** shows where certificates come from and the CAs the server trusts, and changes both.

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.internal.example.com</span></div>
<img src="/img/gui/server-certificates-light.webp" width="1117" height="1144" alt="Server Certificates section: the ACME server of the company's CA, whether it answers and the certificates it issued, and the trusted certificate authorities with their subject, SHA-256 and expiry" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/server-certificates.webp" width="1117" height="1144" alt="Server Certificates section: the ACME server of the company's CA, whether it answers and the certificates it issued, and the trusted certificate authorities with their subject, SHA-256 and expiry" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Server → Certificates: your ACME CA and the CAs the server trusts.</figcaption>
</figure>

> [!note] One panel can manage many servers. It reaches each one's API from the server it runs on: if their certificates come from your CA, trust the CA on the panel's server too.

## 5. Deploy without a webhook from the internet {#deploys}

GitHub and GitLab.com cannot call a server they cannot reach. Pick what fits your team:

| Your Git | How a push deploys |
| --- | --- |
| A Git server inside the network (GitLab, Gitea, Forgejo, Bitbucket Data Center) | Its webhooks reach the server as usual: give the server [a domain of its own](/docs/server-domain) for them. If its certificate is from your CA, your Git server must trust the CA too |
| A cloud Git with a runner inside the network | The pipeline deploys over SSH (`sudo cipi deploy shop`) or through the API (`cipi-cli deploy shop`) — see [CI pipelines](/docs/ci-pipelines) |
| A cloud Git and nothing inside | Deploy by hand or from the panel; or let the webhook in through a [Cloudflare Tunnel](/guides/cloudflare-zero-trust-laravel) |

The code itself is pulled over SSH with each app's deploy key: your Git server's HTTPS certificate does not come into it.

## 6. Reach it from anywhere {#reach}

A private server is still yours to reach from home or on the road:

| Need | Use |
| --- | --- |
| SSH and the panel from any device of the team | A [mesh network](/guides/tailscale-netbird-private-server-access): Tailscale or NetBird, self-hosted if you prefer |
| One or two apps public, the rest private | A [Cloudflare Tunnel](/guides/cloudflare-zero-trust-laravel) for those apps only |
| The database from your desktop client | An SSH tunnel to `127.0.0.1:3306`: nothing to open |

## Checklist {#checklist}

| Step | Command |
| --- | --- |
| Install on the internal address, with your SSH policy if you have one | `SERVER_IP=10.0.0.5 [SSH_HARDENING=low] bash` |
| Trust your CA | `sudo cipi ssl trust add root-ca.pem` |
| Certificates from your ACME server | `sudo cipi ssl acme set --server=…` |
| …or your own certificate files | `sudo cipi ssl custom <app> --cert=… --key=…` |
| Panel and API on internal names | `sudo cipi gui <name>`, `sudo cipi api <name>` (with `--cert=… --key=…` if you have files) |
| Webhooks from your Git server | `sudo cipi server domain set *.cipi.internal.example.com` |
| Notifications that reach you | `sudo cipi notification` — an SMTP relay or a webhook inside the network works |
| Backups somewhere else | `sudo cipi backup` — an SFTP server or an S3-compatible store of your own |

## Troubleshooting {#troubleshooting}

| Problem | Fix |
| --- | --- |
| Every deploy fails its health check, and rolls back | The app's certificate is from your CA and the server does not trust it: `sudo cipi ssl trust add root-ca.pem` |
| `ssl acme set` refused: the certificate is not trusted | Trust the CA's root first, or in the same command: `--ca=root-ca.pem` |
| `ssl acme set` refused: not an ACME directory | The URL ends in the directory: step-ca's is `https://<host>:<port>/acme/<provisioner>/directory` |
| `ssl install` fails with your ACME server | Your CA could not reach port 80 of the server on the app's name: its DNS, a firewall in between |
| `sudo cipi gui <name>` stops at the DNS check | The name must resolve, from the server, to one of its addresses: check your internal DNS — or give the certificate with `--cert=… --key=…` |
| The panel cannot reach another server's API | Trust your CA on the panel's server too |
| Composer or Git over HTTPS fails on an internal host | Trust the CA that signed that host's certificate |
| A Node app cannot call an internal service | `NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt` for its process |
