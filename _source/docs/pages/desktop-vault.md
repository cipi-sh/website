@section vault-what

The **Vault** keeps passwords, tokens, notes, one-time codes, SSH connections, databases and SSH keys, together by project. It's one encrypted file on your computer, and Cipi sends it nowhere.

<figure class="gui-shot">
<div class="gui-shot-frame">
<img src="/img/gui/desktop-vault-light.webp" width="2624" height="1720" alt="A password in the vault of Cipi Desktop, with two one-time codes" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/desktop-vault.webp" width="2624" height="1720" alt="A password in the vault of Cipi Desktop, with two one-time codes" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>A password with two one-time codes, each with the time it has left.</figcaption>
</figure>

## The master password {#master-password}

Without one, the vault opens by itself for whoever uses your account on this computer. **Security → Set a master password** changes that: the app asks for it when it starts, and the vault locks when you're away, when the computer sleeps and when the screen locks.

> [!warning] If you forget the master password, everything in the vault is lost. Nobody can reset it. Keep a [backup](#backup) and its password somewhere else.

@section vault-totp

## Passwords and one-time codes {#totp}

A password can also make the codes of its two-factor sign-in, so you don't need your phone. Under **One-time code**, paste the setup key the site shows with its QR code, or the `otpauth://` link.

- **Add another code** when there's more than one: a second account, the root user of a cloud, a spare key. Give each a name.
- `⌘⌥C` (`Ctrl+Alt+C` on Linux) copies the first code.
- The **generator** makes passwords and passphrases, and an old password stays in the item's history when you change it.
- What you copy leaves the clipboard after 30 seconds.

@section vault-ssh

## SSH and files {#ssh}

<figure class="gui-shot">
<div class="gui-shot-frame">
<img src="/img/gui/desktop-terminal-light.webp" width="2624" height="1720" alt="A terminal open on a production server in Cipi Desktop" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/desktop-terminal.webp" width="2624" height="1720" alt="A terminal open on a production server in Cipi Desktop" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>A terminal on a server marked Production: the red bar is there so you notice.</figcaption>
</figure>

**Vault → SSH → New connection.** Paste a whole command, such as `ssh -p 2222 deploy@web.example.com`, and the fields fill in. It signs in with your SSH agent, a password, a key in the vault or a key file, also through a jump host.

- **Terminal**: tabs that stay connected while you work elsewhere, split up to four ways, with **snippets** for the commands you repeat.
- **Files**: browse, upload by dropping, download, edit a file in place, change permissions.
- **Keys**: make one, and **Install on a server** adds it there, so that server stops asking for a password.

The first time, you see the fingerprint of the server before anything is sent. If a server you know shows another key, the app stops.

@section vault-databases

## Databases {#databases}

<figure class="gui-shot">
<div class="gui-shot-frame">
<img src="/img/gui/desktop-database-light.webp" width="2624" height="1720" alt="A table of a remote database in Cipi Desktop, open through SSH" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/desktop-database.webp" width="2624" height="1720" alt="A table of a remote database in Cipi Desktop, open through SSH" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>A table on a remote server, reached through SSH.</figcaption>
</figure>

A client for MySQL, MariaDB, PostgreSQL, SQLite and Redis or Valkey. The databases of [Local](/docs/desktop-local#services) are in the list already; for the others, **New connection** and paste a connection URL, or the `.env` of a Laravel project.

A Cipi server doesn't open its databases to the internet. Under **Way there**, choose the SSH connection of that server and leave the host at `127.0.0.1`.

- Edit cells like a spreadsheet: nothing is saved until **Review and save**, which shows the SQL first.
- **Read-only** and **Production** protect a connection: one refuses changes, the other asks each time.
- Write queries with completion, save them, export the results.

@section vault-projects

## Projects {#projects}

A **project** holds what belongs to one job: the passwords, servers and databases of a client, with notes. You can export one project on its own, to hand it over.

## Bring things in {#import}

**Import & export**, then choose a file or drop it. The app recognises where it comes from, and shows what is new, changed or already there before it saves anything.

| From | Formats |
| --- | --- |
| Password managers | 1Password, Bitwarden, Vaultwarden, LastPass, KeePass, KeePassXC, Dashlane, Proton Pass, NordPass |
| Browsers | Chrome, Edge, Brave, Safari, Firefox |
| SSH | `~/.ssh/config` |
| Anything else | A CSV, where you say what each column is |

One-time codes come along. The exports of other password managers are plain text: delete the file once it's in.

## Back it up {#backup}

There is no other copy of the vault, so make one. **Import & export → Export → Cipi backup** writes a file encrypted with a passphrase you choose for it. Keep it on another disk; on a new computer, import it from the same page.

CSV and JSON exports can be read by anyone who gets the file. Use them only to move to another program.

> [!security] The vault is encrypted with XChaCha20-Poly1305 and a random key, which a master password locks through Argon2id. The [code](https://github.com/cipi-sh/desktop/tree/main/crates/cipi-vault) is open.
