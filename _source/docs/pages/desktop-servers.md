@section servers-connect

**Servers** manages every server that runs Cipi, as the [web panel](/docs/gui-overview) does, without a panel to host. It talks to the [Cipi API](/docs/api) of each server, straight from your computer.

<figure class="gui-shot">
<div class="gui-shot-frame">
<img src="/img/gui/desktop-server-app-light.webp" width="2624" height="1720" alt="The deploys of an app on a production server, seen from Cipi Desktop" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/desktop-server-app.webp" width="2624" height="1720" alt="The deploys of an app on a production server, seen from Cipi Desktop" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>An app on a server: its deploys, who started each one, and the way back.</figcaption>
</figure>

## Connect a server {#connect}

1. On the server, turn the API on, if it isn't: `sudo cipi api api.example.com`.
2. Make a token, which is shown once: `sudo cipi api token create --name=desktop --full-access`.
3. In the app, **Servers → Connect a server**: paste the address and the token, and give it a name.

The app asks the server how it is before saving, so a wrong address or token shows up right there. Repeat for each server.

- **Production** marks the server wherever it appears, so you notice before you change it.
- **Already using `cipi-cli`?** **Import from cipi-cli** brings its servers in.
- **A narrower [token](/docs/api)** works too. What it may not do answers *Forbidden*.
- **Behind Cloudflare Access?** The form takes a service token.

> [!security] A full-access token can do on the server what you can. Make one per computer, and revoke it when you change computer: `sudo cipi api token list`, then `sudo cipi api token revoke <id>`.

@section servers-use

## What you can do {#use}

| Where | What |
| --- | --- |
| **Fleet** | Every server at a glance: which answer, how full they are, what needs you |
| **A server** | Apps, databases, health, web, PHP and Node, security, backups, updates |
| **An app** | Deploy and roll back, previews, `.env`, domains and SSL, logs live, Artisan, databases, backups |

A deploy or an update runs on the server as a job. **Jobs** follows it wherever you go in the app, and tells you how it ended.

### Save the passwords a server shows once {#save-to-vault}

When you create an app or a database, the server shows its passwords once. **Save to the vault** keeps them as connections that open: the app's SSH user, and its database through that same SSH connection. From then on, **Access** on the app opens a terminal or its files.

### What stays in the server's terminal {#terminal-only}

Some things the API leaves out on purpose. The app then shows you the command to run over SSH.

@section servers-git

## Git: from commit to deploy {#git}

**Git** shows your repositories with what each one needs: files to commit, commits to push, conflicts to solve. It uses the `git` on your computer, with your credentials and your hooks.

<figure class="gui-shot">
<div class="gui-shot-frame">
<img src="/img/gui/desktop-git-light.webp" width="2624" height="1720" alt="The Git area of Cipi Desktop, with the list of repositories and what each one needs" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/desktop-git.webp" width="2624" height="1720" alt="The Git area of Cipi Desktop, with the list of repositories and what each one needs" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Git: which repositories have something to commit, push or pull.</figcaption>
</figure>

- **Commit** whole files, parts of them, or single lines. You are stopped before you commit a `.env` file or something that looks like a key.
- **Branches, history, stashes** are there, and conflicts are solved side by side.
- The **Servers** tab of a repository says which app runs it, on which server, and whether it's behind. **Deploy** shows the commits it would bring before it starts.

@section servers-providers

## DNS, clouds and storage {#providers}

**Servers → Providers** connects 29 services around your servers, among them Cloudflare, Hetzner, DigitalOcean and AWS: change a DNS record or create a machine without opening another dashboard. They are the [connectors of the web panel](/docs/gui-connectors), all but Hub, and run on your computer. They need PHP 8.3 or newer in **Local**; the app offers to install it.

@section servers-trouble

## If a server doesn't answer {#trouble}

| The app says | What to do |
| --- | --- |
| The token is refused | It was revoked, or belongs to another server. Make a new one and **Edit** the server |
| The certificate isn't valid | Renew it on the server. The app won't ignore it |
| The page needs a newer Cipi | `sudo cipi self-update` on the server |
| *Forbidden* | The token doesn't have that ability: [abilities](/docs/api) |
