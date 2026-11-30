# Vault & encryption

> Every configuration file holding a secret (database passwords, API and Git tokens, SMTP and backup credentials) is encrypted at rest with AES-256.

URL: https://cipi.sh/docs/vault · Last updated: 2026-11-28 · Section: Security

Every configuration file holding a secret (database passwords, API tokens, Git tokens, SMTP credentials, backup settings) is **encrypted at rest with AES-256**. A copy of `/etc/cipi` alone is useless without the key.

## What is encrypted

| Piece | Detail |
| --- | --- |
| Master key | Generated at install, `/etc/cipi/.vault_key`, root-only (`400`) |
| Encrypted files | `server.json`, `apps.json`, `databases.json`, `backup.json`, `smtp.json`, `api.json`, alert channels, Git tokens |
| Cipher | `openssl enc -aes-256-cbc -salt -pbkdf2` |
| Public projection | `apps-public.json` holds only non-secret fields (domains, PHP, branch) for the panel API, so the key stays root-only |

## Moving servers

1. **Export (sync)** — decrypt with this server's key
   When you export apps with `sudo cipi sync`, their secrets are decrypted with this server's vault key.
2. **Archive** — encrypted with your passphrase
   The archive is encrypted with a passphrase you choose, so it's safe in transit and at rest.
3. **Import** — decrypt with the passphrase
   On the new server, the passphrase decrypts the archive.
4. **Store** — re-encrypted with the new server's key
   The secrets are encrypted again with the new server's own vault key. Keys never travel inside the data they protect.

Backups use their own key (`sudo cipi backup key show`); sync archives use your passphrase. Keys never travel inside the data they protect.

> [!WARNING]
> Lose the vault key and the encrypted configs can't be read. Back it up with your server credentials (`sudo cipi credentials export` lists the backup key; copy `.vault_key` to your password manager).

## Questions

| Question | Answer |
| --- | --- |
| Do I need to do anything? | No, encryption is automatic. Do back up `/etc/cipi/.vault_key` in your password manager. |
| Can the panel read the secrets? | No. It reads `apps-public.json`, which holds only non-secret fields; the key stays root-only. |
| Is this the same key as backups? | No. Backups have their own key (`sudo cipi backup key show`). |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
