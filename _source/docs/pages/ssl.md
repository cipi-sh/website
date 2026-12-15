@section cli-ssl

Free Let's Encrypt certificates for every app, renewed automatically. One command covers the primary domain and every alias. Have a certificate already? [Serve your own](#custom) instead. A server on a private network can [trust your company's CA and ask its ACME server](#private-network) for every certificate.

<cipi-term name="ssl"></cipi-term>

## Commands {#commands}

| Command | Does |
| --- | --- |
| `sudo cipi ssl install myapp` | Issue or reissue (all names in one certificate); forces HTTPS; sets `APP_URL` |
| `sudo cipi ssl install myapp --dns=cloudflare` | Issue through Cloudflare DNS: wildcards, proxy on, no port 80 needed |
| `sudo cipi ssl install myapp --http` | Back to HTTP validation |
| `sudo cipi ssl force myapp` | Re-apply the HTTP → HTTPS redirect without reissuing |
| `sudo cipi ssl custom myapp --cert=… --key=…` | Serve [a certificate of your own](#custom) instead of Let's Encrypt's |
| `sudo cipi ssl status` | Certificates, expiry, and per app the names not covered |
| `sudo cipi ssl trust add root-ca.pem` | [Trust your company's CA](#trust) on the server: curl, PHP, Git, Composer, certbot |
| `sudo cipi ssl acme set --server=…` | [Ask every new certificate of your own ACME CA](#acme) instead of Let's Encrypt |
| `sudo cipi ssl renew` | Force renewal of everything |

## Two ways to validate {#validation}

| | HTTP-01 (default) | DNS-01 via Cloudflare |
| --- | --- | --- |
| Needs | DNS pointing at the server, port 80 open | A Cloudflare API token (Zone → DNS → Edit) |
| Wildcards | No | Yes |
| Behind Cloudflare proxy | Depends on Cloudflare rules | Always works |
| Renewal | Automatic | Automatic, with the same token |

```bash
$ sudo cipi ssl dns set --token=CF_TOKEN
$ sudo cipi ssl install myapp --dns=cloudflare [--wildcard]
```

A certificate is always renewed the way it was issued, and Nginx reloads after each renewal (twice-daily timer plus a weekly safety cron). Cipi writes the HTTPS block itself, so aliases, redirects, Octane, Reverb, basic auth or suspension never drop HTTPS.

## Several Cloudflare accounts {#accounts}

Hosting clients with their own Cloudflare accounts? Give each token a name:

```bash
$ sudo cipi ssl dns set --name=client-a --token=TOKEN_A
$ sudo cipi ssl install shop --dns=cloudflare --account=client-a
$ sudo cipi ssl dns list      # accounts and what renews with each (tokens never shown)
$ sudo cipi ssl dns remove client-a
```

Tokens are root-only files in `/etc/cipi/cloudflare/`. Removing an account is refused while a certificate still renews with it, so nothing expires silently.

> [!warning] Behind the Cloudflare proxy set SSL/TLS to **Full (strict)**. *Flexible* creates a redirect loop with Cipi's HTTPS redirect. With [Zero Trust](/docs/zero-trust) tunnels, Cloudflare terminates HTTPS and Cipi adapts automatically.

## A certificate of your own {#custom}

A certificate bought from a certificate authority, issued by your company's, or made by hand can be served instead of the Let's Encrypt one.

```bash
$ sudo cipi ssl custom myapp --cert=fullchain.pem --key=privkey.pem
$ sudo cipi ssl custom myapp --cert=cert.pem --key=key.pem --chain=ca-bundle.pem
$ sudo cipi ssl custom myapp            # what is installed: names, issuer, expiry
$ sudo cipi ssl custom myapp --remove   # back to Let's Encrypt
```

| | |
| --- | --- |
| **The files** | PEM. `--cert` is the certificate, with its chain after it or in `--chain`; `--key` is its private key, without a passphrase. A `.p12` or `.pfx` is converted with openssl first |
| **Checked first** | The key belongs to the certificate, the dates are good, and the certificate is valid for the app's primary domain. Otherwise nothing changes |
| **Told, and installed anyway** | An alias it does not cover, an expiry within 30 days, a certificate that came without its chain |
| **If Nginx refuses it** | What was served before is back: the previous certificate of your own, Let's Encrypt's, or plain HTTP |
| **Let's Encrypt** | Its certificate stays on the server and keeps renewing: `--remove` goes back to it. `sudo cipi ssl install myapp` leaves an app served with its own certificate alone; with `--replace-custom` it issues Let's Encrypt's over it, and yours keeps serving until that is done |
| **Renewal** | None. `sudo cipi ssl status` shows the date, [the monitor](/docs/monitor) warns ahead, and the next certificate is installed the same way |

Cipi keeps its own copy, readable by root only: the files you passed can be deleted.

### The panels {#custom-panels}

The API and the web panel take a certificate of your own the same way, when they are set up or later. With one, Cipi does not check where the name points: an internal name only your DNS knows is fine.

```bash
$ sudo cipi api api.internal.example.com --cert=fullchain.pem --key=privkey.pem   # at setup
$ sudo cipi gui panel.internal.example.com --cert=fullchain.pem --key=privkey.pem
$ sudo cipi api ssl --cert=fullchain.pem --key=privkey.pem                        # later
$ sudo cipi gui ssl --cert=fullchain.pem --key=privkey.pem
$ sudo cipi api ssl --replace-custom    # from yours to Let's Encrypt (or your ACME CA)
```

### From the panel, the API, the SDK and cipi-cli {#custom-api}

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/app-ssl-custom-light.webp" width="571" height="468" alt="SSL certificate card of an app served with a certificate of your own: the names it is valid for, who issued it, when it expires, the length of its chain, Install the next one, Remove, and Replace with Let's Encrypt" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/app-ssl-custom.webp" width="571" height="468" alt="SSL certificate card of an app served with a certificate of your own: the names it is valid for, who issued it, when it expires, the length of its chain, Install the next one, Remove, and Replace with Let's Encrypt" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>An app's Domains &amp; SSL tab, served with a certificate of your own.</figcaption>
</figure>

| | |
| --- | --- |
| **Panel** | App → *Domains & SSL* → *Certificate of your own*: paste the certificate and its key, see when it expires, install the next one, remove it, or replace it with Let's Encrypt |
| **API** | `GET`, `PUT` and `DELETE /api/apps/{name}/ssl/custom`; `replace_custom` on `POST /api/apps/{name}/ssl` ([endpoints](/docs/api#endpoints-domains)) |
| **PHP SDK** | `$cipi->ssl()->installCustomFromFiles('myapp', 'fullchain.pem', 'privkey.pem')`, `custom()`, `removeCustom()` |
| **cipi-cli** | `cipi-cli ssl custom install myapp --cert fullchain.pem --key privkey.pem`, `show`, `remove` |

The private key travels once, in the request that installs the certificate, and reaches Cipi on standard input: it is never queued, logged or returned, and the panel does not keep it.

## A private network {#private-network}

A server the internet cannot reach — in a VPC, on premises, behind a VPN — gets no certificate from Let's Encrypt over HTTP, and its apps, panels and Git server often use certificates of a CA of your company's own. Two commands make Cipi at home there. The whole setup, from the installer on, is in the guide [Cipi on a private network](/guides/cipi-private-network).

### Your company's CA, trusted by the server {#trust}

```bash
$ sudo cipi ssl trust add root-ca.pem          # the name comes from its CN, or --name=acme-root
$ sudo cipi ssl trust                          # the CAs of your own it trusts, with SHA-256 and expiry
$ sudo cipi ssl trust remove acme-root
```

The CA goes into the system's store (`update-ca-certificates`), so everything on the server that verifies HTTPS trusts what it signs:

| Who | Why it matters |
| --- | --- |
| **The health check after a deploy** | An app served with a certificate of your CA answers it; without the CA, every check fails and a release with automatic rollback goes back |
| **PHP** (cURL, OpenSSL, Guzzle, Laravel's HTTP client) | Your apps call internal APIs without `verify => false` |
| **Git and Composer** | A Git server, a Satis or a Private Packagist behind your CA |
| **certbot** | Your [ACME CA](#acme) answers over HTTPS with a certificate of that CA |
| **The web panel** | It reaches the API of another server that has one: trust the CA on the panel's server too |

One CA certificate per name, its root as a rule: a server's certificate is refused (trust the CA that issued it), and so is an expired one. Every change is logged and sent as a Security notification. Node keeps its own list: give a Node process that calls such a service `NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt`.

### An ACME CA of your own {#acme}

```bash
$ sudo cipi ssl acme set --server=https://ca.internal:9000/acme/acme/directory
$ sudo cipi ssl acme               # the server, whether it answers, its certificates
$ sudo cipi ssl acme remove        # back to Let's Encrypt
```

A CA that asks for an external account binding gets it with `--eab-kid=ID --eab-hmac=KEY`; `--ca=root-ca.pem` trusts its root [first](#trust), in the same step.

Every certificate Cipi asks for from then on comes from that server — step-ca, HashiCorp Vault PKI, EJBCA or any ACME CA: apps over HTTP or [Cloudflare DNS](#validation), previews, the panel, the API, the [server's domain](/docs/server-domain). They are issued, installed and renewed exactly as Let's Encrypt's.

| | |
| --- | --- |
| **Checked first** | The server is asked for its ACME directory before anything is saved: one that does not answer, or whose certificate is not trusted here, is refused with the reason |
| **Validation** | HTTP-01: your CA must reach port 80 of the server on the name. DNS-01 works too, when the CA supports it |
| **Certificates issued before** | Each certificate renews where it was issued: ask for it again to move it — `sudo cipi ssl install myapp`, `sudo cipi api ssl`, `sudo cipi gui ssl` |
| **The account binding** | The HMAC key is kept in Cipi's encrypted vault, given to certbot only until it has an account on that server, and never shown |

### From the panel, the API, the SDK and cipi-cli {#private-network-api}

<figure class="gui-shot">
<div class="gui-shot-frame">
<div class="gui-shot-bar" aria-hidden="true"><i></i><i></i><i></i><span class="gui-shot-url">panel.example.com</span></div>
<img src="/img/gui/server-certificates-light.webp" width="1117" height="1144" alt="Server Certificates section: the ACME server of the company's CA, whether it answers and the certificates it issued, and the trusted certificate authorities with their subject, SHA-256 and expiry" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/server-certificates.webp" width="1117" height="1144" alt="Server Certificates section: the ACME server of the company's CA, whether it answers and the certificates it issued, and the trusted certificate authorities with their subject, SHA-256 and expiry" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Server → Certificates.</figcaption>
</figure>

| | |
| --- | --- |
| **Panel** | Server → *Certificates*: where certificates come from, and the trusted CAs |
| **API** | `GET`, `POST /api/ssl/trust`, `DELETE /api/ssl/trust/{name}`; `GET`, `PUT`, `DELETE /api/ssl/acme` ([endpoints](/docs/api#endpoints-domains)) |
| **PHP SDK** | `$cipi->ssl()->trustFromFile('root-ca.pem')`, `trusted()`, `untrust()`, `setAcme($server)`, `acme()`, `removeAcme()` |
| **cipi-cli** | `cipi-cli ssl trust add root-ca.pem`, `cipi-cli ssl acme set --server https://ca.internal/acme/directory` |

## Common problems {#problems}

| Problem | Fix |
| --- | --- |
| Certificate fails over HTTP | DNS not pointing at the server, or port 80 closed: check `dig` and the provider firewall |
| `ERR_TOO_MANY_REDIRECTS` behind Cloudflare | SSL/TLS mode is Flexible: set Full (strict) |
| A certificate of your own is refused | The message says why: the key is not the certificate's, it has expired, or it is not valid for the app's domain. Nothing was changed |
| Renewal failed alert | `sudo cipi ssl status`; a domain that moved away blocks renewal of the whole certificate: remove its alias |
| The health check fails after every deploy on an app with a certificate of your CA | The server does not trust the CA: `sudo cipi ssl trust add root-ca.pem` |
| `ssl acme set` refused: certificate not trusted | Trust the CA's root first, or in the same command: `--ca=root-ca.pem` |
| A wall of `!!` lines about `cloudflare 2.20` while a DNS-01 certificate is issued | A warning of the Cloudflare library some Ubuntu releases ship, nothing wrong: the certificate is issued. Cipi leaves it out of what it shows |

## Questions {#questions}

| Question | Answer |
| --- | --- |
| Do certificates renew by themselves? | Yes, twice daily checks, the same way they were issued. |
| Wildcards? | Yes, through Cloudflare DNS: `sudo cipi ssl install myapp --dns=cloudflare`. |
| Is it free? | Yes, Let's Encrypt. |
| Can I use my own certificate? | Yes: `sudo cipi ssl custom myapp --cert=… --key=…`. Nothing renews it: [a certificate of your own](#custom). |
| My company has its own CA. | Trust it on the server, and ask its ACME server for every certificate: [a private network](#private-network). |
