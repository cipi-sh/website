# Cipi Academy | An application, ready to use

> Install Kimai from the Cipi marketplace. Read what it needs, keep the password that is shown once, and find the update and the new password later.

URL: https://cipi.sh/guides/cipi-academy-marketplace-tour · Last updated: 2026-12-31 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

**What does it add to the server?** Open **Apps → New app → Marketplace**. The panel in the video has demo data; the shell is a real server. It needs Cipi 6.3.0 and the panel of version 5.6.0 or later.

**Video: [Cipi Academy | An application, ready to use](https://cipi.sh/video/cipi-academy-marketplace.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-marketplace.vtt, Italian captions: https://cipi.sh/video/cipi-academy-marketplace.it.vtt)

A customer asks for time tracking. Kimai is in the marketplace. Let's read what it adds to the server, then install it.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=14) Before you install
- [0:24](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=24) After the job
- [0:34](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=34) In the months after
- [0:44](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=44) Check from the CLI
- [0:54](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=54) Make the call
- [1:04](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=64) What to remember

[0:00](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=0) **The case.** A customer wants to track hours by project. Kimai does that, and it is one of the [26 applications](https://cipi.sh/docs/marketplace#list) of the marketplace. Before the yes, read three things: what it is, what it adds to the server, and how you will sign in.

## Read the panel

- [0:14](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=14) **Read what it needs.** The box under the list has the description, the licence and the requirements. What the server has already has a check. What is missing is installed with the application, after you confirm.
- [0:24](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=24) **Copy the password now.** The job ends with the address, the administrator and a password made for this installation. The panel shows it once and does not keep it. Put it in your password manager before you press Done.
- [0:34](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=34) **Find the two buttons.** The app's Overview has a box, *From the marketplace*. **New password** changes the administrator's password. **Update** puts the current release in place and keeps the settings, the files and the data.

## Check from the command line

[0:44](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=44) The same answers come from the shell, before you install anything. Read the licence, the database, and the list under *On this server*.

```bash
$ sudo cipi marketplace show kimai
$ sudo cipi marketplace install kimai --domain=hours.example.com --user=hours
```

[Read the full command reference](https://cipi.sh/docs/marketplace)

## Make the call

[0:54](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=54) **The password is lost. Is the data lost too?** Pause the video and decide which observation supports your answer.

[1:04](https://cipi.sh/guides/cipi-academy-marketplace-tour#t=64) **No. Make a new password.** Use *New password* in the Overview, or `sudo cipi marketplace password hours`. The hours, the customers and the invoices stay where they are.

Try exercise 78 — [Which application fits the request?](https://cipi.sh/guides/cipi-academy-marketplace-practice#note-78) — or go back to [the learning paths](https://cipi.sh/academy#path).

## Reference docs

- [Marketplace](https://cipi.sh/docs/marketplace)
- [Panel overview](https://cipi.sh/docs/gui-overview)
- [Backups to S3 & SFTP](https://cipi.sh/docs/backups)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
