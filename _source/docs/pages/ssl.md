@section cli-ssl

Free Let's Encrypt certificates for every app, renewed automatically. One command covers the primary domain and every alias. Have a certificate already? [Serve your own](#custom) instead.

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

The API and the web panel take a certificate of your own the same way, when they are set up or later:

```bash
$ sudo cipi api ssl --cert=fullchain.pem --key=privkey.pem
$ sudo cipi gui ssl --cert=fullchain.pem --key=privkey.pem
$ sudo cipi api ssl --replace-custom    # from yours to Let's Encrypt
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

## Common problems {#problems}

| Problem | Fix |
| --- | --- |
| Certificate fails over HTTP | DNS not pointing at the server, or port 80 closed: check `dig` and the provider firewall |
| `ERR_TOO_MANY_REDIRECTS` behind Cloudflare | SSL/TLS mode is Flexible: set Full (strict) |
| A certificate of your own is refused | The message says why: the key is not the certificate's, it has expired, or it is not valid for the app's domain. Nothing was changed |
| Renewal failed alert | `sudo cipi ssl status`; a domain that moved away blocks renewal of the whole certificate: remove its alias |

## Questions {#questions}

| Question | Answer |
| --- | --- |
| Do certificates renew by themselves? | Yes, twice daily checks, the same way they were issued. |
| Wildcards? | Yes, through Cloudflare DNS: `sudo cipi ssl install myapp --dns=cloudflare`. |
| Is it free? | Yes, Let's Encrypt. |
| Can I use my own certificate? | Yes: `sudo cipi ssl custom myapp --cert=… --key=…`. Nothing renews it: [a certificate of your own](#custom). |
