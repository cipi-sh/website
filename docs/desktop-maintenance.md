# Update & uninstall

> Update Cipi Desktop, find out what is wrong with Doctor, move from Cipi for Mac 2 with its sites and databases, or uninstall it with nothing left behind.

URL: https://cipi.sh/docs/desktop-maintenance · Last updated: 2026-12-29 · Section: Cipi Desktop

## Updates

The app tells you when there's a new version, and installs it when you say so. Every update is signed, and one that doesn't check out is refused. On Linux, the package of your distribution is updated the same way.

PHP, Node, the services and the tools have updates of their own, shown next to each. In the terminal:

| Command | Does |
| --- | --- |
| `cipi-local update` | Says if there is a new version |
| `cipi-local update --yes` | Installs it |
| `cipi-local update php` | Brings every PHP to its newest patch |

## When something doesn't work

**Local → Doctor** runs every check and puts the fix next to what is wrong. **System permissions**, on the same page, shows the certificate, the `.test` addresses and the ports, with a button to grant or take back each one. In the terminal:

| Command | Does |
| --- | --- |
| `cipi-local doctor` | Runs every check |
| `cipi-local doctor fix` | Makes the repairs that need no password |
| `sudo cipi-local elevate` | Sets up the certificate, the `.test` addresses and the ports again |

Another program on ports 80 and 443 is the usual reason, often an older PHP tool: [Clean your Mac](https://cipi.sh/docs/desktop-clean-mac).

Still stuck? Open an [issue on GitHub](https://github.com/cipi-sh/desktop/issues) with what `cipi-local doctor` prints. Read it first: it has the names of your sites.

## Coming from Cipi for Mac 2

Version 2 can't update itself to version 3, even if it offers to: updates are signed with a new key, which it doesn't know. Install version 3 over it:

1. Export your local databases, if you want to keep them: they don't move by themselves.
2. Quit Cipi, but don't uninstall it.
3. [Download version 3](https://cipi.sh/docs/desktop-install#install), drag **Cipi** to Applications and choose **Replace**.

The first time it opens:

- **Servers** are there already, with their tokens.
- **Local sites** are offered in the *Projects* step: **Bring them over** adds the same folders, with their PHP versions and HTTPS.
- **The old service is stopped**, and your password is asked once for the new one.

Then import the databases in **Local → Services**. If you didn't export them first, they are intact on your Mac: the [guide](https://github.com/cipi-sh/desktop/blob/main/docs/guide/upgrading-from-cipi-2.md) says how to get them out.

## Uninstall

Export the databases and [back up the vault](https://cipi.sh/docs/desktop-vault#backup) first, if you want to keep them. Then, **before** you delete the app:

```bash
$ sudo cipi-local uninstall
```

It stops the service, takes back the certificate, the `.test` addresses and the ports, and removes PHP, the services and their databases. It asks before it starts. Your projects and your servers are never touched.

Then remove the app itself:

| Computer | How |
| --- | --- |
| Mac | Drag **Cipi** from Applications to the Trash |
| Debian, Ubuntu | `sudo apt purge cipi` |
| Fedora | `sudo dnf remove cipi` |
| Arch | `sudo pacman -R cipi` |

On a server, delete the token the app used: `sudo cipi api token list`, then `sudo cipi api token revoke <id>`.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
