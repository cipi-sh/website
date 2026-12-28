@section desktop-what

Cipi Desktop is one app for the whole life of a project: it runs your sites **on your computer** at `https://shop.test`, manages the **Cipi servers** they go live on, and keeps the **passwords, SSH connections and databases** in between. macOS and Linux, free, MIT, no account.

<figure class="gui-shot">
<div class="gui-shot-frame">
<img src="/img/gui/desktop-overview-light.webp" width="2624" height="1720" alt="Cipi Desktop, Local: the sites of this computer, their PHP versions and the services that run" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/desktop-overview.webp" width="2624" height="1720" alt="Cipi Desktop, Local: the sites of this computer, their PHP versions and the services that run" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Local: your sites, the PHP each one runs, and the services behind them.</figcaption>
</figure>

## Five areas, one window {#areas}

| Area | What you do there | Guide |
| --- | --- | --- |
| **Local** | Every project in a folder at its own `.test` address, each with its PHP and Node. Databases, mail capture, Xdebug, public links. No Docker | [Local sites](/docs/desktop-local), [Suite packages](/docs/desktop-suite) |
| **Servers** | Apps, deploys, domains, `.env`, databases and backups on every Cipi server, through its API | [Servers & Git](/docs/desktop-servers) |
| **Vault** | Passwords with their one-time codes, SSH terminal and files, a client for SQL and Redis. Encrypted on your computer | [Vault, SSH & databases](/docs/desktop-vault) |
| **Git** | Your repositories, what each one needs, and which server runs which branch | [Servers & Git](/docs/desktop-servers#git) |
| **Toolbox** | What is wrong with a page or a project, DNS and mail records, certificates, ports, and tools to convert, generate and try | [Toolbox](/docs/desktop-toolbox) |

Each area works without the others. If all you want is the vault, or your servers, you never have to install the local environment. `⌘K` (`Ctrl+K` on Linux) finds a page, a site, a server or a password from anywhere.

@section desktop-alone

## On its own, without a server {#standalone}

You don't need a Cipi server to use Cipi Desktop. On its own it is a local PHP environment, like Herd, Valet, Yerd or Lerd: install it, choose your projects folder, and stop there. The **Servers** area stays empty until you add one.

That side of the app has its own site, **[desktop.cipi.sh](https://desktop.cipi.sh/)**, with a guide for each part of it:

| You want | Read there |
| --- | --- |
| A first site at `.test`, from nothing | [Your first site](https://desktop.cipi.sh/docs/first-site/) |
| To come from Herd, Valet, Lerd or Flock | [Coming from another tool](https://desktop.cipi.sh/docs/coming-from/) |
| To see how it differs from them | [The comparison](https://desktop.cipi.sh/docs/compare/) |
| N+1 queries, dumps and jobs of a Laravel app | [Insights](https://desktop.cipi.sh/docs/insights/) |
| The same set-up for the whole team | [.cipi.toml](https://desktop.cipi.sh/docs/project-file/) |
| Every command of `cipi-local` | [The command line](https://desktop.cipi.sh/docs/cli/) |

These pages, on cipi.sh, are for people who also run Cipi on a server: they go from the project on your computer to the app that is live.

@section desktop-start

## Where to start {#start}

```flow
Clean the Mac | Herd, Yerd, Flock, Valet…
> Only if this Mac ran another local PHP tool. Two of them can't share ports 80 and 443 or the `.test` domain, so [remove the old one first](/docs/desktop-clean-mac). A new Mac skips this step.
Install | one app, one password prompt
> [Download and open Cipi Desktop](/docs/desktop-install). It installs a background service and the newest PHP, then asks for your password once, for HTTPS and the `.test` addresses.
First site | your projects folder
> Choose the folder you keep your projects in: [each one opens at its own address](/docs/desktop-local). Nothing is moved or changed.
Connect a server | address + API token
> On the server run `sudo cipi api token create --name=desktop --full-access`, then paste the token in [Servers](/docs/desktop-servers).
```

@section desktop-requirements

## Requirements {#requirements}

| Computer | Needs |
| --- | --- |
| **Mac** | Apple silicon, macOS 13 or later. There is no build for Intel Macs |
| **Linux** | x86-64 or arm64, glibc 2.35 or later: Ubuntu 22.04, Debian 12, Fedora 42, Arch and newer |
| **Windows** | Not supported |

Managing a server needs [the Cipi API](/docs/api) on it. Nothing else is installed there for the app.

@section desktop-choose

## Desktop, web panel or cipi-cli? {#compare}

All three end in the same `cipi` commands on the server, and you can use them together.

| | [Web panel](/docs/gui-overview) | Cipi Desktop | [cipi-cli](/docs/cli-client) |
| --- | --- | --- | --- |
| Runs on | A server of yours | Your computer | Your terminal |
| For | A team: users, roles, single sign-on | One person: you | Scripts and quick commands |
| Local sites | No | Yes | No |
| Passwords, SSH, SQL client | No | Yes | No |
| To host | Its own domain and updates | Nothing | Nothing |

Cipi Desktop can import the servers you already have in `cipi-cli`.

@section desktop-privacy

## What stays on your computer {#privacy}

- **No account and no telemetry.** The app talks to your servers, to the providers you connect, and to GitHub for updates and downloads. A tool of the Toolbox that asks another service names it.
- **Nothing runs as root in everyday use.** Your password is asked once, for the certificate, the `.test` addresses and ports 80 and 443.
- **API tokens** are in the macOS Keychain, or in the keyring of your Linux desktop.
- **The vault** is one encrypted file on this computer. Cipi sends it nowhere.

> [!info] The local environment is based on [Yerd](https://github.com/forjedio/yerd) by Forjed, under the MIT license, and downloads the builds of PHP and the services that Forjed publishes. The source of the app is on [GitHub](https://github.com/cipi-sh/desktop).
