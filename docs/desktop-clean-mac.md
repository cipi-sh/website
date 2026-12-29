# Clean your Mac first

> Uninstall Laravel Herd, Valet, Yerd, Flock, Lerd or EnvKit from a Mac completely: databases saved first, then ports, .test resolver, certificates and PATH.

URL: https://cipi.sh/docs/desktop-clean-mac · Last updated: 2026-12-29 · Section: Cipi Desktop

Laravel Herd, Yerd, Flock, Valet, Lerd, EnvKit and Cipi Desktop all want the same three things on a Mac, and only one program can have each. Remove the old tool **before** you install Cipi Desktop and there is nothing to fight over.

| What they share | Where it is | What you see when two tools want it |
| --- | --- | --- |
| Ports 80 and 443 | One web server at a time | Sites open with `:8080` in the address, or the old tool's page answers |
| The `.test` domain | `/etc/resolver/test` | `shop.test` can't be found, or goes to the wrong tool |
| `php`, `composer`, `node` | Lines in `~/.zshrc` | The terminal runs another PHP than the site |

1. **Look** — who is there
2. **Save** — databases and sites
3. **Remove** — one tool at a time
4. **Sweep** — what was left behind
5. **Check** — nothing should answer

> [!TIP]
> Your projects are safe. These tools serve your folders, they don't own them. What does disappear with a tool is its **databases** and its **list of sites**, so save those first.

## 1. See what is on this Mac

These commands only read. They ask who answers on the web ports, who answers for `.test`, which PHP the terminal finds, and which of these apps are installed. Paste them in Terminal:

```bash
$ sudo lsof -nP -iTCP:80 -iTCP:443 -sTCP:LISTEN
$ cat /etc/resolver/test
$ which -a php composer node
$ ls /Applications | grep -Ei 'herd|yerd|flock|lerd|envkit|mamp|xampp|dbngin'
```

"No such file" and empty answers are good news. If all four find nothing, go straight to [Install](https://cipi.sh/docs/desktop-install).

## 2. Save what you want to keep

### Databases

The tools that run MySQL or PostgreSQL for you keep the data in their own folder, and remove it with everything else. Export each database while the old tool is still running, with the port and user in the project's `.env`. For MySQL and MariaDB, where `-p` at the end asks for a password if there is one:

```bash
$ mysqldump -h 127.0.0.1 -P 3306 -u root shop > ~/Desktop/shop.sql
```

For PostgreSQL:

```bash
$ pg_dump -h 127.0.0.1 -p 5432 -U postgres shop > ~/Desktop/shop.sql
```

Open the file and check it isn't empty before going on. Later, in Cipi Desktop, **Local → Services → Import** loads it, or in the terminal:

```bash
$ cipi-local db import mysql shop ~/Desktop/shop.sql
```

### Sites and their settings

Cipi Desktop can read the sites of **Herd, Valet, Lerd and Flock**: parked folders, linked sites, the PHP version of each, HTTPS and proxies. It reads them from the old tool's files, so they have to be there. If you have many sites, change the order:

1. **Stop** the old tool without removing it: `herd stop` and then quit Herd, or `valet stop`, `lerd stop`, `flock stop`.
2. [Install Cipi Desktop](https://cipi.sh/docs/desktop-install).
3. **Local → Sites → Add existing → Import from another tool**, or `cipi-local migrate herd` (`valet`, `lerd`, `flock`). You see the plan before anything is written.
4. Come back here and remove the old tool.

With a few sites it's quicker to remove the old tool now, and choose your projects folder in Cipi Desktop. From **EnvKit**, settings come in one project at a time, from its `envkit.json`. **Yerd** has no import: note the PHP version of each site with `yerd sites`.

## 3. Remove the old tool

Go to yours. If you tried several, do them all.

> [!WARNING]
> Don't use CleanMyMac, AppCleaner and the like for this. Herd's own documentation warns that they delete the data of its services, and may even remove your projects.

### Laravel Herd

Quit Herd from its icon in the menu bar, then run the uninstaller that comes inside the app. It deletes Herd's settings and the data of its services, databases included:

```bash
$ /Applications/Herd.app/Contents/Resources/uninstall
```

Then drag **Herd** from Applications to the Trash.

If you had already deleted the app, take away by hand what it left: its folder, with settings, PHP versions and service data; its preferences; and a rule that only older versions made.

```bash
$ rm -rf ~/Library/Application\ Support/Herd
$ defaults delete de.beyondco.herd
$ sudo rm -f /etc/sudoers.d/herd
```

[Herd's own page](https://herd.laravel.com/docs/macos/troubleshooting/uninstalling) has the current steps, should they change.

### Yerd

Uninstall **before** you move the app to the Trash. The certificate, the `.test` resolver and the ports can only be taken back by a program inside it, and need `sudo`:

```bash
$ sudo yerd uninstall
```

It asks for confirmation, then removes the service, the settings, PHP and the databases. Drag **Yerd** to the Trash afterwards.

If the app is already gone:

```bash
$ launchctl bootout gui/$(id -u)/dev.yerd.daemon
$ rm -f ~/Library/LaunchAgents/dev.yerd.daemon.plist
$ for job in forward.http forward.https lan.forward.http lan.forward.https; do sudo launchctl bootout system/dev.yerd.$job; sudo rm -f /Library/LaunchDaemons/dev.yerd.$job.plist; done
$ rm -rf ~/Library/Application\ Support/io.yerd.Yerd ~/Library/Caches/io.yerd.Yerd
```

"No such process" means that part wasn't there. The certificate and the resolver are in [the sweep](https://cipi.sh/docs/desktop-clean-mac#sweep).

### Flock

```bash
$ flock uninstall --purge
```

`--purge` deletes the databases too. Without it, Flock keeps your site settings and databases in `~/Library/Application Support/Flock`, for a later reinstall. Either way it removes the service, the PATH line, the resolver, the certificate and the app itself.

### Laravel Valet

```bash
$ valet uninstall --force
$ composer global remove laravel/valet
$ rm -f "$(brew --prefix)/bin/valet"
```

> [!WARNING]
> `--force` also uninstalls Homebrew's `php`, `nginx` and `dnsmasq`, with their settings. If you use them for something else, run `valet uninstall` without it: it stops the services and prints the steps to follow by hand.

### Lerd

```bash
$ lerd uninstall
```

For a full removal, answer yes when it asks about data, certificate and images. If it came from Homebrew, finish with `brew uninstall lerd`. If nothing else of yours uses Podman, `podman machine rm` gives back the disk space of its virtual machine.

### EnvKit

Remove the helper and the `.test` resolver **in the app first**, under Settings: its uninstaller doesn't touch them. Then:

```bash
$ curl -fsSL https://raw.githubusercontent.com/Env-Kit/envkit-releases/main/install.sh | bash -s -- --uninstall
```

If you installed it with Homebrew, `brew uninstall --cask envkit`.

### MAMP, XAMPP, DBngin, Docker, Homebrew

These can stay, as long as they leave ports 80 and 443 alone.

| You have | Do this |
| --- | --- |
| MAMP or XAMPP | Stop its servers, and turn off their start at login |
| DBngin, or a database from Homebrew | Nothing, if you keep using it. Cipi Desktop picks a free port for a database of its own |
| Docker, OrbStack | Stop the containers that publish 80 or 443, or publish them on other ports |
| Homebrew's `nginx`, `httpd`, `dnsmasq` | `brew services list` shows them; `sudo brew services stop nginx` stops one for good |
| The Apache that comes with macOS | `sudo apachectl stop` |

## 4. Sweep up what was left

An uninstaller that was interrupted, or an app dragged straight to the Trash, leaves things behind. Look at each before you delete it.

### The .test resolver

```bash
$ cat /etc/resolver/test
```

It should say "No such file or directory". If the file is there and points to `127.0.0.1`, remove it:

```bash
$ sudo rm /etc/resolver/test
```

If you had chosen another ending than `.test`, look for its name in `/etc/resolver`. A file you don't recognise may belong to a VPN: leave it.

### Background services

```bash
$ ls ~/Library/LaunchAgents /Library/LaunchDaemons /Library/PrivilegedHelperTools | grep -Ei 'herd|yerd|flock|lerd|envkit|valet'
```

If it prints nothing, there's nothing to do. Otherwise stop each one by its name, which is the file name without `.plist`, and delete the file. For one in `/Library/LaunchDaemons`:

```bash
$ sudo launchctl bootout system/<name>
$ sudo rm /Library/LaunchDaemons/<name>.plist
```

For one in `~/Library/LaunchAgents`:

```bash
$ launchctl bootout gui/$(id -u)/<name>
$ rm ~/Library/LaunchAgents/<name>.plist
```

What is left in `PrivilegedHelperTools` is the program they ran: `sudo rm` it by name. Then look in **System Settings → General → Login Items** for anything with the old tool's name.

### Certificates

Each tool made a certificate authority and told macOS to trust it. Cipi Desktop works with an old one still there, but a root certificate you no longer use has no reason to stay trusted. Open **Keychain Access**, search each keychain for `valet`, `herd`, `yerd`, `flock`, `lerd` and `envkit`, and delete what you find. One named `mkcert` can go too, unless you use mkcert yourself.

### The terminal

```bash
$ grep -nEi 'herd|yerd|flock|lerd|envkit|valet' ~/.zshrc ~/.zprofile ~/.bash_profile ~/.bashrc ~/.profile
```

Open the files it names and delete those lines. Herd marks its own with `# Herd`, Flock with `# Flock`.

## 5. Check that the Mac is clean

Restart the Mac, so that nothing old is still in memory, and open a new terminal:

```bash
$ sudo lsof -nP -iTCP:80 -iTCP:443 -sTCP:LISTEN
$ cat /etc/resolver/test
$ which -a php composer
```

The first prints nothing, the second says "No such file or directory", and the third has nothing from the old tool.

If you'd rather not restart, `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder` makes macOS forget the old `.test` addresses.

| Still there | What it means |
| --- | --- |
| `nginx` or `caddy` on 80 or 443 | The old tool, or Homebrew's, is still running: back to [step 3](https://cipi.sh/docs/desktop-clean-mac#remove) |
| `httpd` | The Apache of macOS: `sudo apachectl stop` |
| `com.docke` or `OrbStack` | A container publishes that port |
| `launchd` | A background service holds the port: see [Background services](https://cipi.sh/docs/desktop-clean-mac#sweep-services) |

All clear? [Install Cipi Desktop](https://cipi.sh/docs/desktop-install).

## Already installed Cipi Desktop?

Nothing is broken. Remove the old tool with the steps above, then open **Local → Doctor**: it says what is still in the way, and **Set up all** or **Fix** gives Cipi the ports, the resolver and the certificate again. In the terminal, `cipi-local doctor` says the same and `sudo cipi-local elevate` fixes it.

Coming from **Cipi for Mac 2**? Don't uninstall it: [version 3 goes in its place](https://cipi.sh/docs/desktop-maintenance#from-cipi-2).

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
