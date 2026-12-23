# Install the panel

> Install Cipi's web panel on its own domain: requirements, the installer, SSL, domain changes and two-factor login. It talks to servers only through the API.

URL: https://cipi.sh/docs/gui-install · Last updated: 2026-12-23 · Section: Web panel

Install the panel:

```console
$ sudo cipi api api.example.com
✓ DNS: api.example.com → 203.0.113.10
✓ REST API + MCP   ✓ Certificate   ✓ Token with full access
$ sudo cipi gui panel.example.com
✓ DNS: panel.example.com → 203.0.113.10
Admin name: Alice Admin   Email: alice@example.com
Laravel + cipi/gui … done
✓ Certificate   ✓ Admin account
Open https://panel.example.com and turn on two-factor login in Settings.
```

**Cipi Academy:** [Cipi Academy: the GUI tour](https://cipi.sh/guides/cipi-academy-gui-tour), 29:53. The optional web panel, screen by screen: the fleet, apps across servers, deploys and their audit, domains, environment, logs, metrics, cache, databases, backups, the firewall, Zero Trust, integrations and your team.

## Requirements

The panel talks to servers **only through the Cipi API**. Before installing it:

| You need | Details |
| --- | --- |
| A Cipi server to host it | One of the servers you manage, or a small dedicated box |
| A hostname of its own | e.g. `panel.example.com`, with an `A`/`AAAA` record pointing at that server. It can't share a hostname with an app or with the API (`api.example.com`); Cipi refuses a taken domain |
| `sudo cipi api` on every managed server | With a full-access token, see [API setup](https://cipi.sh/docs/api) |

```bash
$ sudo cipi api token create --name=gui --full-access  # every ability, including future ones — add --abilities=dbs-download to download dumps
```

PHP, the FPM pool, the Nginx vhost and the scheduler are provisioned by the installer: no Laravel setup by hand.

> [!NOTE]
> Adding an SSH key, moving apps to another server, joining a mesh network and adding a backup destination are off for the panel on a new install: it shows the command to run at the server's shell. To do them from the panel, run `sudo cipi api access-commands on` on that server ([why, and what they are](https://cipi.sh/docs/api#access-commands)).

## Install: `sudo cipi gui <domain>`

```bash
$ sudo cipi gui panel.example.com
```

1. **DNS check** — domain must point here
   The panel's domain (e.g. `panel.example.com`) must already point at this server, or the certificate can't be issued. The installer checks it first.
2. **Provision** — FPM pool, vhost, cron
   Cipi creates the panel's own PHP-FPM pool, Nginx vhost and cron, isolated from your apps.
3. **First admin** — e-mail + password
   You choose the first administrator's e-mail and password. More users and roles come later, from the panel.
4. **Certificate** — Let's Encrypt, HTTPS on
   A Let's Encrypt certificate is issued and HTTPS is enforced. Open the URL and log in.

The app is bundled at `/opt/cipi/gui`; settings go to `/etc/cipi/gui.json`. The admin password needs **12+ characters** with upper and lower case, a digit and a symbol, and no more than 4 identical characters in a row.

| Flag | Use it when |
| --- | --- |
| `--skip-dns-check` | Behind a NAT or proxy the check can't see through |
| `--no-ssl` | You'll issue the certificate later with `sudo cipi gui ssl` |
| `--cert=… --key=… [--chain=…]` | You have a certificate already — your company's CA, an internal name: no DNS check, no Let's Encrypt ([a certificate of your own](https://cipi.sh/docs/ssl#custom-panels)) |

## SSL: `sudo cipi gui ssl`

Issues (or re-issues) the Let's Encrypt certificate and switches the panel to HTTPS, for a certificate skipped with `--no-ssl` or one that failed. It checks DNS first, exits 1 if certbot fails, and renews with the same automation as app domains. With [an ACME CA of your own](https://cipi.sh/docs/ssl#acme) set, the certificate comes from it; `sudo cipi gui ssl --cert=… --key=…` installs one you have.

```bash
$ sudo cipi gui ssl
```

## Change domain: `sudo cipi gui move`

```bash
$ sudo cipi gui move panel.newdomain.com      # move and issue the new certificate
$ sudo cipi gui move panel.newdomain.com --no-ssl  # certificate later
```

| What happens | Detail |
| --- | --- |
| Kept | Accounts, 2FA enrolments, server connections (admins sign in again) |
| Vhost | Rewritten; if `nginx -t` rejects it, the old one comes back and nothing changes |
| Config | `/etc/cipi/gui.json` and `APP_URL` updated |
| SSL | Old certificate deleted, new one issued; on failure the panel stays on HTTP until `sudo cipi gui ssl` |

Managed servers need no change: the panel calls their API URLs, and their allowlists are by IP. To move a server's API, use [`sudo cipi api move`](https://cipi.sh/docs/api) there and update its URL under Connections.

> [!NOTE]
> With [Cloudflare Zero Trust](https://cipi.sh/docs/zero-trust): run `sudo cipi zt hostname remove --gui` before the move, then `sudo cipi zt hostname add --gui` and `sudo cipi zt access enable --gui`. The move refuses to run while the hostname is on the tunnel.

## Two-factor authentication

Session login with **TOTP** (Google Authenticator, 1Password, Aegis…) or a [passkey](https://cipi.sh/docs/gui-install#passkeys), enrolled from Settings: optional per user by default, or required for every account. With [single sign-on](https://cipi.sh/docs/gui-sso), MFA is the identity provider's job and the TOTP step is skipped for SSO sign-ins.

### Required for every account

For policies that ask it of every account (ISO 27001, NIS2), an admin turns on **Team → Two-factor authentication** (setting `enforce_2fa`, off by default). Nothing changes on the servers.

| Who | What happens |
| --- | --- |
| An account without 2FA signing in with its password | Taken to the setup (`/2fa/setup`: QR code, setup key, the first code to confirm) before anything else, then to the page it asked for |
| A session already open when it's turned on | Taken there at its next page; an action from a page left open is refused the same way |
| A new user | The invite link opens on the setup |
| SSO sign-ins | Left to the identity provider's MFA, as always. The same account signing in with its password is asked |
| Accounts with 2FA | Can't turn it off while it's required; they can **move it to a new device** (the old one works until a code of the new one checks out) |

An admin can turn it on only once their own session passes it (2FA set up, or signed in through SSO). Team then shows who still has to set it up (*Setup pending*; *Via SSO* for linked accounts). [`sudo cipi compliance`](https://cipi.sh/docs/compliance#controls), control `gui_2fa`, reads the policy: required with everyone enrolled is a pass.

### Passkeys

Face ID, Touch ID, Windows Hello, a phone or a security key. A passkey is two factors in one — the device, and the face, finger or PIN that unlocks it — so it is used two ways:

- **alone**, from the login page: *Sign in with a passkey*, also offered by the browser as the email field is filled. No password, no code after it;
- **as the second step** after the password, instead of the authenticator's code. An account with both is offered both.

Each person adds, renames and removes their own in **Settings → Passkeys**, named after the device; synced passkeys (iCloud Keychain, Google Password Manager, 1Password) say so. Where an admin [requires 2FA](https://cipi.sh/docs/gui-install#two-factor-required), a passkey can be set up instead of an authenticator app and counts as 2FA: on Team, for the policy and for [`sudo cipi compliance`](https://cipi.sh/docs/compliance#controls). The last one can't be removed while it is the account's only second factor under that policy.

![Settings, Passkeys: a MacBook Pro and an iPhone, both synced, with Rename and Remove, and Add a passkey](https://cipi.sh/img/gui/passkeys-light.webp)

*Settings → Passkeys: two devices, both synced.*

![Login page with the Sign in with a passkey button](https://cipi.sh/img/gui/login-passkey-light.webp)

*The login page, with a passkey alone.*

The panel checks WebAuthn itself, with no library: a challenge used once and valid for five minutes, the origin, the relying party, user presence and verification, the signature and its counter; ES256 and RS256, no attestation asked. The private key never leaves the device; the panel keeps the public one.

| Setting (the panel's `.env`, `/opt/cipi/gui/.env`) | Effect |
| --- | --- |
| `CIPI_GUI_PASSKEYS=false` | Passkeys off: the button, Settings → Passkeys and the second step. On by default; off anyway where [SSO is the only way in](https://cipi.sh/docs/gui-sso) |
| `CIPI_GUI_PASSKEYS_RP_ID=example.com` | The relying party: by default the panel's host. A parent domain shares passkeys with its subdomains |

> [!NOTE]
> A passkey belongs to the panel's domain. After [`sudo cipi gui move`](https://cipi.sh/docs/gui-install#move) to another one, each person signs in with the password (and the authenticator's code) and adds a passkey again — unless `CIPI_GUI_PASSKEYS_RP_ID` names a parent domain of both. After changing the `.env`: `sudo -u www-data php /opt/cipi/gui/artisan config:clear`.

### Lost a second factor

An admin clicks **Reset 2FA** on the account in Team (not for your own account): it removes the authenticator and the account's passkeys. From the server, [`sudo cipi gui reset-user`](https://cipi.sh/docs/gui-maintenance) rewrites an account and removes the enrolment, passkeys included. With 2FA required, the account sets it up again at its next sign-in.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
