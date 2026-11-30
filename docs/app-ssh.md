# SSH as the app user

> Each app is its own Linux user. Give SSH or SFTP access per app to inspect files, run scripts or upload code, with exactly that app's permissions.

URL: https://cipi.sh/docs/app-ssh · Last updated: 2026-11-28 · Section: Apps

Each app is its own Linux user. Log in as that user to inspect files, run scripts or connect an SFTP client, with exactly the app's permissions.

## Log in as the app

| Path | Use |
| --- | --- |
| `ssh myapp@server` | SFTP, IDE remote sessions, terminal. Password from the creation summary |
| `ssh cipi@server` → `su root` → `su - myapp` | Admin path, when app logins are disabled |

```bash
$ ssh myapp@your-server-ip
myapp@server:~$ cd ~/current
myapp@server:~$ php artisan about
myapp@server:~$ tail -f ~/logs/*.log
myapp@server:~$ ll ~/releases/
```

The app's shell has `ll`, `deploy` and `composer` shortcuts.

In the [web panel](https://cipi.sh/docs/gui-overview), the app page shows the user, the server's IP and this `ssh` command, each copied with a click.

## Control access

```bash
$ sudo cipi app reset-password myapp      # new password, shown once
$ sudo cipi ssh apps disable myapp        # no password logins for this app
$ sudo cipi ssh apps disable --all        # for every app, present and future
```

Disabling app logins does not affect deploys or the admin path. See [SSH keys](https://cipi.sh/docs/ssh-keys#cli-ssh-apps).

> [!NOTE]
> `open_basedir` confines the app's PHP to `/home/myapp`. Your shell session follows normal file permissions instead.

## Common problems

| Problem | Fix |
| --- | --- |
| `Permission denied` with the password | App logins may be disabled: `sudo cipi ssh apps` shows it; enable with `sudo cipi ssh apps enable myapp` |
| Lost the app password | `sudo cipi app reset-password myapp` prints a new one, once |
| Can't read files of another app | Expected: each app is isolated |
| `php` is the wrong version in the shell | Use `php8.6` (the app's version) or the `deploy`/`composer` shortcuts, which already use it |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
