# Vault, SSH & databases

> An encrypted vault on your computer: passwords with TOTP codes, an SSH terminal and SFTP, a client for MySQL, PostgreSQL and Redis, projects, import, export.

URL: https://cipi.sh/docs/desktop-vault · Last updated: 2026-12-22 · Section: Cipi Desktop

The **Vault** keeps passwords, tokens, notes, one-time codes, SSH connections, databases and SSH keys, together by project. It's one encrypted file on your computer, and Cipi sends it nowhere.

![A password in the vault of Cipi Desktop, with two one-time codes](https://cipi.sh/img/gui/desktop-vault-light.webp)

*A password with two one-time codes, each with the time it has left.*

## The master password

Without one, the vault opens by itself for whoever uses your account on this computer. **Security → Set a master password** changes that: the app asks for it when it starts, and the vault locks when you're away, when the computer sleeps and when the screen locks.

> [!WARNING]
> If you forget the master password, everything in the vault is lost. Nobody can reset it. Keep a [backup](https://cipi.sh/docs/desktop-vault#backup) and its password somewhere else.

## Passwords and one-time codes

A password can also make the codes of its two-factor sign-in, so you don't need your phone. Under **One-time code**, paste the setup key the site shows with its QR code, or the `otpauth://` link.

- **Add another code** when there's more than one: a second account, the root user of a cloud, a spare key. Give each a name.
- `⌘⌥C` (`Ctrl+Alt+C` on Linux) copies the first code.
- The **generator** makes passwords and passphrases, and an old password stays in the item's history when you change it.
- What you copy leaves the clipboard after 30 seconds.

## SSH and files

![A terminal open on a production server in Cipi Desktop](https://cipi.sh/img/gui/desktop-terminal-light.webp)

*A terminal on a server marked Production: the red bar is there so you notice.*

**Vault → SSH → New connection.** Paste a whole command, such as `ssh -p 2222 deploy@web.example.com`, and the fields fill in. It signs in with your SSH agent, a password, a key in the vault or a key file, also through a jump host.

- **Terminal**: tabs that stay connected while you work elsewhere, split up to four ways, with **snippets** for the commands you repeat.
- **Files**: browse, upload by dropping, download, edit a file in place, change permissions.
- **Keys**: make one, and **Install on a server** adds it there, so that server stops asking for a password.

The first time, you see the fingerprint of the server before anything is sent. If a server you know shows another key, the app stops.

## Databases

![A table of a remote database in Cipi Desktop, open through SSH](https://cipi.sh/img/gui/desktop-database-light.webp)

*A table on a remote server, reached through SSH.*

A client for MySQL, MariaDB, PostgreSQL, SQLite and Redis or Valkey. The databases of [Local](https://cipi.sh/docs/desktop-local#services) are in the list already; for the others, **New connection** and paste a connection URL, or the `.env` of a Laravel project.

A Cipi server doesn't open its databases to the internet. Under **Way there**, choose the SSH connection of that server and leave the host at `127.0.0.1`.

- Edit cells like a spreadsheet: nothing is saved until **Review and save**, which shows the SQL first.
- **Read-only** and **Production** protect a connection: one refuses changes, the other asks each time.
- Write queries with completion, save them, export the results.

## Projects

A **project** holds what belongs to one job: the passwords, servers and databases of a client, with notes. You can export one project on its own, to hand it over.

## Bring things in

**Import & export**, then choose a file or drop it. The app recognises where it comes from, and shows what is new, changed or already there before it saves anything.

| From | Formats |
| --- | --- |
| Password managers | 1Password, Bitwarden, Vaultwarden, LastPass, KeePass, KeePassXC, Dashlane, Proton Pass, NordPass |
| Browsers | Chrome, Edge, Brave, Safari, Firefox |
| SSH | `~/.ssh/config` |
| Anything else | A CSV, where you say what each column is |

One-time codes come along. The exports of other password managers are plain text: delete the file once it's in.

## Back it up

There is no other copy of the vault, so make one. **Import & export → Export → Cipi backup** writes a file encrypted with a passphrase you choose for it. Keep it on another disk; on a new computer, import it from the same page.

CSV and JSON exports can be read by anyone who gets the file. Use them only to move to another program.

> [!IMPORTANT]
> The vault is encrypted with XChaCha20-Poly1305 and a random key, which a master password locks through Argon2id. The [code](https://github.com/cipi-sh/desktop/tree/main/crates/cipi-vault) is open.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
