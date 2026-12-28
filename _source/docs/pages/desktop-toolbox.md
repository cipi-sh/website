@section toolbox-what

The **Toolbox** holds the small tools you would otherwise look for on the web: checks of a site and of a project, DNS and mail records, certificates, and things to convert, generate and try. They run on your computer. Under its title each tool says what it sends and to whom, and most send nothing.

<figure class="gui-shot">
<div class="gui-shot-frame">
<img src="/img/gui/desktop-toolbox-light.webp" width="2624" height="1720" alt="The check of a page in Cipi Desktop: points for security, speed, search, accessibility and privacy, and what to fix" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/desktop-toolbox.webp" width="2624" height="1720" alt="The check of a page in Cipi Desktop: points for security, speed, search, accessibility and privacy, and what to fix" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Site check: points for each part of a page, and what to fix first.</figcaption>
</figure>

`⌘K` (`Ctrl+K` on Linux) opens a tool by its name, or by a word such as `base64` or `whois`.

@section toolbox-site

## Check a site {#site}

**Site check** reads a page as a browser would and says what to fix, the most urgent first:

- **Security**: the headers, the cookies, the certificate, and files that should not be public, such as `.env` and `.git`.
- **Speed**: the first byte, compression, caching, what the page loads before it shows.
- **Search and sharing**: title, description, headings, `robots.txt`, the picture of a shared link.
- **Accessibility**: images without a text, fields without a label, the language of the page.
- **Privacy**: who else the page talks to, and what it sets before it asks.

It works on a public address and on your `.test` sites, where it leaves out what only a published server adds. **Copy the report** gives it as Markdown, for an issue or for a colleague.

> [!info] The check reads the HTML the server sends. It does not run the page's JavaScript.

@section toolbox-project

## Check a project {#project}

**Project check** looks at a folder:

- **Packages**: those of `composer.lock` and `package-lock.json` with a known vulnerability, and the version that fixes it.
- **Versions**: until when your PHP, Laravel, Symfony, Vue and the others are supported.
- **Environment file**: names that are in `.env.example` and not in `.env`, and the other way round; and whether Git would publish your `.env`.

Only the names in your `.env` are read, never what they hold. The names and versions of public packages go to [osv.dev](https://osv.dev), and the names of the frameworks to [endoflife.date](https://endoflife.date). Packages from a private place are left out.

From a site in **Local**, **⋯** opens both checks on it.

@section toolbox-network

## Domains, certificates, requests, ports {#network}

| Tool | What it does |
| --- | --- |
| **Domain and mail** | The DNS records, whether SPF, DKIM and DMARC protect your mail, who registered the name and until when |
| **Certificate** | Who signed it, for which names, until when, and whether a browser accepts it |
| **Request** | Any method, headers and body, with the redirects and the times. Paste a `curl` command and it fills the form |
| **Ports** | Which program holds a port of this computer, and whether a port of another one is open |

@section toolbox-convert

## Convert, generate, try {#convert}

- **Convert**: Base64, URL and HTML; JSON, and JSON as a PHP array; a `curl` command as Laravel's `Http` facade; dates and timestamps; cases and slugs; two texts compared line by line.
- **Generate**: `APP_KEY`, secrets, passwords, UUID and ULID; hashes and the HMAC of a webhook; what `Hash::make()` stores; QR codes.
- **Try and read**: a line of cron and when it runs next, a regular expression, a JWT, the parts of an address, the permissions of a file.
