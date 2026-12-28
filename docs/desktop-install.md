# Install

> Install Cipi Desktop on an Apple silicon Mac, Ubuntu, Debian, Fedora or Arch: the download, the three first-run steps, what the password is for, the checks.

URL: https://cipi.sh/docs/desktop-install · Last updated: 2026-12-28 · Section: Cipi Desktop

## Before you install

- **A Mac that ran Herd, Yerd, Flock, Valet or another local PHP tool?** [Clean it first](https://cipi.sh/docs/desktop-clean-mac): two of them can't share ports 80 and 443 and the `.test` domain.
- **Cipi for Mac 2?** Leave it where it is. Version 3 arrives as an update and [brings your sites over](https://cipi.sh/docs/desktop-maintenance#from-cipi-2).
- **Only here for servers or the vault?** Install the app and skip the local set-up. You can add it any day.

## Install the app

Get the file for your computer from the [latest release](https://github.com/cipi-sh/desktop/releases/latest):

| Computer | File |
| --- | --- |
| Mac, Apple silicon | `Cipi_MacOS_AppleSilicon_v….dmg` |
| Debian, Ubuntu | `Cipi_Linux_x86_64_v….deb` or `Cipi_Linux_Arm64_v….deb` |
| Fedora | `Cipi_Linux_x86_64_v….rpm` or `Cipi_Linux_Arm64_v….rpm` |
| Arch | `Cipi_Linux_x86_64_v….pkg.tar.zst` |

A version can come out for the Mac alone. If the latest release has no file for your computer, take the newest one that has it from [all the releases](https://github.com/cipi-sh/desktop/releases).

**On a Mac**, open the `.dmg`, drag **Cipi** to Applications, then open it from there.

**On Linux**, install the package with your package manager, so that it brings what it needs:

| On | Run |
| --- | --- |
| Debian, Ubuntu | `sudo apt install ./Cipi_Linux_x86_64_v*.deb` |
| Fedora | `sudo dnf install ./Cipi_Linux_x86_64_v*.rpm` |
| Arch | `sudo pacman -U ./Cipi_Linux_x86_64_v*.pkg.tar.zst` |

### Without a screen

For a Linux VM, or a Mac you only reach over SSH, install just the service and the `cipi-local` command, as your normal user:

```bash
$ curl -fsSL https://raw.githubusercontent.com/cipi-sh/desktop/main/scripts/install.sh | sh
```

The [headless guide](https://github.com/cipi-sh/desktop/blob/main/docs/guide/headless.md) has its options.

## The first time

Cipi asks what you came for: set up this computer, connect a Cipi server, or open the vault. The other two stay one click away. Setting up the computer takes three steps:

1. **Install** — about a minute
   The background service, the newest PHP and the terminal commands, from one click. The service runs as you, never as root. macOS may ask you to allow it in **System Settings → General → Login Items**.
2. **Projects** — choose a folder
   Every project inside opens at its own address: `~/Sites/shop` becomes `shop.test`. Nothing is moved or changed. If you have sites in Herd, Valet, Lerd or Flock, you can bring them over.
3. **HTTPS and addresses** — your password, once
   Press **Set up all**. See below what the password is for.

### What the password is for

| Cipi asks to | So that |
| --- | --- |
| Trust its certificate authority | `https://shop.test` opens without a browser warning. The authority is made on this computer, for this computer |
| Send `.test` names to itself | `shop.test` works without editing `/etc/hosts` |
| Answer on ports 80 and 443 | Addresses have no `:8080` in them |

Nothing else needs administrator rights, and each of the three can be undone from **Doctor**. If you can't give a password on this computer, skip the step: every site still opens at `http://localhost:8080`, where you pick it from a list.

## Check that it works

Open a new terminal, so that it finds the commands:

```bash
$ cipi-local doctor
$ php -v
```

`doctor` runs every check and puts the fix next to what is wrong; `php -v` answers with the PHP that Cipi installed. Then open one of your projects in the browser.

| If | Then |
| --- | --- |
| The address needs `:8080` | Something else holds ports 80 and 443. **Doctor** names it; on a Mac, see [Clean your Mac first](https://cipi.sh/docs/desktop-clean-mac#check) |
| `shop.test` can't be found | **Doctor → .test domains → Fix**. A VPN or a browser with its own secure DNS can also get in the way |
| The browser warns about the certificate | **Doctor → Certificates → Fix**, then restart the browser |
| `php` is another version than you expect | An older tool comes first in your PATH: `which -a php` shows the order |

Next: [your local sites](https://cipi.sh/docs/desktop-local), or [connect a server](https://cipi.sh/docs/desktop-servers).

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
