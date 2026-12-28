#!/usr/bin/env python3
"""Everything written for language models and AI agents (stdlib only).

    python3 scripts/llms.py        (run after build.py and content.py)

- A Markdown twin of every indexable page, next to its HTML, at the address llmstxt.org proposes:
  /docs/quickstart -> /docs/quickstart.md, /docs/ -> /docs/index.html.md, / -> /index.html.md.
  Each page links to its twin (<link rel="alternate" type="text/markdown">) and the edge function
  serves the twin when a client asks for text/markdown. Animated terminals become console blocks
  with the real commands and output; placeholders such as <app> or <domain> are kept as written.
- llms.txt: the index, in the llmstxt.org format (H1, summary, details, H2 file lists, "Optional").
- llms-full.txt: every docs page, guide, comparison and product page in one file.
"""
from __future__ import annotations

import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import academy  # noqa: E402
import badges  # noqa: E402
import build as B  # noqa: E402
import content as C  # noqa: E402
import htmlmd  # noqa: E402
import seo  # noqa: E402

SITE = B.SITE
ROOT = B.ROOT
TERMS = B.TERMS

SUMMARY = ("Cipi is a free, open-source (MIT) deploy platform that turns a fresh Ubuntu 24.04 or 26.04 VPS into a hardened "
           "hosting server for PHP. Laravel first — zero-downtime Git deploys, queues, Horizon, Reverb, Octane — and not "
           "Laravel only: WordPress, Symfony, any PHP app, Node frontends and static sites run beside it, each isolated. "
           "With an optional self-hosted web panel, a REST API and MCP servers for AI assistants. A self-hosted alternative "
           "to Laravel Forge, Ploi and Vito Deploy: no subscription, nothing leaves your server.")

DETAILS = """Install: `wget -O - https://cipi.sh/setup.sh | bash` (as root on a fresh server). Then log in as `cipi` and run `sudo cipi …` (from a root shell, leave out `sudo`).

Key facts:

- **Free and self-hosted.** MIT licence. No account, no SaaS control plane, no telemetry. The only cost is the VPS.
- **Isolated apps.** Each app gets its own Linux user, PHP-FPM pool (`open_basedir`), database user, Nginx vhost, certificate and deploy key.
- **App types.** Laravel (PHP-FPM or Octane with FrankenPHP), WordPress from Git (classic or Bedrock) and Symfony with zero-downtime releases, Laravel Rust (beta, compiled on deploy, blue/green), Node apps (SPA, static, SSR with Next.js, Nuxt, SvelteKit, Astro, Remix, Vite), and custom PHP apps (a WordPress run from its dashboard, WooCommerce, Drupal, Craft, plain PHP, static sites) from Git or SFTP.
- **Zero-downtime deploys.** Built in for Laravel, WordPress, Symfony, Node and Laravel Rust apps: releases with one atomic switch, `cipi deploy <app> --rollback`, pre-deploy DB snapshots, health-checked automatic rollback, a hash-chained deploy audit trail. Push-to-deploy from GitHub, GitLab, Bitbucket, Azure DevOps (automatic setup with a token), Gitea or Forgejo: with the server's own domain (`cipi server domain set '*.example.com'`) Cipi answers every app's webhook itself, no package in the app; `cipi app webhook auto <app> off` hands deploys to CI. Previews of a branch: `cipi preview create <app> <branch>` gives any branch its own URL, database and HTTPS, removed when the branch is deleted. A custom PHP app deploys in place (a Git pull into `~/htdocs`, or SFTP) and gets atomic releases with a recipe of its own: https://cipi.sh/guides/zero-downtime-php-deploys
- **cipi.yml.** An app's server settings in its repository: PHP version and ini, aliases, www/apex, workers, Horizon, Reverb, scheduler, Meilisearch, health check, deploy options and post-deploy steps, extra databases, crons, backup profiles, redirects, proxies, Node settings. `cipi yml plan` shows every change; `apply` is all-or-nothing; `auto on` applies after every deploy. `cipi-<env>.yml` per environment (the server chooses the file). Fail-closed: namespaced resources, allowlisted runners, no secrets.
- **Runtime.** Several PHP versions side by side (8.3–8.6; new servers default to 8.6), MariaDB (default), optional PostgreSQL or MySQL, one Valkey instance per app, optional Meilisearch, Node runtimes, Supervisor workers, Horizon, Reverb behind the app's own domain, Octane with pinned FrankenPHP builds, per-app JIT, per-app Nginx page cache.
- **Security.** SSH keys only, UFW, fail2ban (configurable attempts), optional CrowdSec, Cloudflare Zero Trust (tunnel, Access, close ports) or a Tailscale / NetBird mesh, encrypted vault (AES-256) for credentials, nightly PHP patching from packages.sury.org with alerts while a version is vulnerable, nginx from nginx.org mainline with `cipi autoupdate`, HTTP/2 and HTTP/3 off until you turn them on, hardened PHP-FPM admin flags, malware scans, compliance reports. Per app, on request: Shield (`cipi shield <app>`: rate limits, IP rules, blocked paths, bots, and a WAF — OWASP Coraza with the Core Rule Set, detect then block) and the Security Scanner (`cipi secscan <app>`: scheduled scans that reach this server only, a grade, a register of issues, JSON/HTML reports). Per server, on request: encryption at rest of apps, databases and logs on a LUKS2 volume (`cipi encryption`, shell only), the visitor's real address behind any proxy, CDN or tunnel (`cipi nginx real-ip <source>`), the SSH port moved in two steps (`cipi ssh port <n>`, `SSH_PORT=` at install).
- **Operations.** Backup profiles to local disk, S3-compatible buckets and SFTP servers (encrypted, retention, verification), `cipi sync` to move or replicate apps between servers, server monitor, metrics and uptime history, health checks, disk usage per app and database, notifications by e-mail, Slack, Discord, Telegram, Mattermost, Google Chat, ntfy, Pushover or webhook. Since Cipi 6: a load balancer in front of several servers (`cipi balancer`, HTTP and TCP, health checks, sticky, canary, rolling deploys with `cipi-cli balancer deploy`); traffic per app from the access log (`cipi traffic`) and cookieless analytics kept up to 24 months (`cipi analytics <app> on`); point-in-time recovery and a slow query digest for MariaDB/MySQL (`cipi db pitr`, `cipi db slowlog`); log forwarding to syslog (`cipi logs forward`); swap (`cipi swap`).
- **Beside the apps (Cipi 6).** Cipi Mailer (`cipi mailer`): a send-only SMTP service for any number of domains, with DKIM, DNS checks, a custom port and a relay. Cipi Storage (`cipi storage`): S3 object storage (Garage) shared between apps, a key per app, quotas, lifecycle, CORS, public buckets, buckets in backup profiles. Docker services (`cipi docker`): presets on 127.0.0.1 only, with limits. Cipi Optimizer (`cipi optimizer <app>`): rules in `optimizer.json` that change what an app answers — redirects, titles and meta tags, elements by CSS selector, translations, performance — with preview, versions and rollback. WordPress (`cipi wp <app>`): updates with a snapshot and automatic rollback, a one-time login link.
- **Interfaces.** CLI first. Optional web panel (`cipi gui <domain>`): fleet view of many servers, roles and per-app permissions, invite links, TOTP 2FA, OpenID Connect SSO. REST API (`cipi api <domain>`) with Sanctum tokens and abilities, IP allowlist, Swagger. Cipi Desktop (app for macOS on Apple silicon and Linux: local PHP sites on `.test` with HTTPS, Cipi servers through their API, an encrypted vault with TOTP codes, SSH, SFTP and a database client; it also works without a server, as a local PHP environment, with its own docs at https://desktop.cipi.sh/). cipi-cli (Go binary for your laptop), PHP SDK (`cipi/sdk`), WHMCS module.
- **AI.** Two MCP servers: the Cipi Agent's per-app MCP (`composer require cipi/agent`, `/cipi/mcp`: health, logs, DB schema and capped queries, Artisan, deploy, cipi.yml validation; SQL and Artisan guards, secret redaction) and the server MCP of the API (`/mcp`). Plus a GDPR-safe database anonymizer.
- **Requirements.** Full VM or bare metal (KVM, VMware, Hyper-V, Xen HVM), Ubuntu 24.04 or 26.04 LTS, public IPv4, ports 22, 80, 443. Not for local Docker, WSL or LXC.

Site: English only, unprefixed URLs. Every page has a Markdown copy: add `.md` to its URL (`https://cipi.sh/docs/quickstart.md`; for a URL ending in `/`, add `index.html.md`), or request the page with `Accept: text/markdown`. Source: https://github.com/cipi-sh — News: https://t.me/cipicloud"""

FOOTER = (f"\n---\n\nIndex of every page: {SITE}/llms.txt · Everything in one file: {SITE}/llms-full.txt · "
          f"Source: https://github.com/cipi-sh/cipi (MIT)\n")

ALERT = {"note": "NOTE", "info": "NOTE", "tip": "TIP", "warning": "WARNING", "security": "IMPORTANT"}


# --------------------------------------------------------------------------- docmd → Markdown

def term_md(name: str) -> str:
    t = TERMS.get(name)
    if not t:
        return ""
    out = []
    for st in t["script"]:
        if "c" in st:
            out.append("$ " + st["c"])
        if "o" in st:
            o = st["o"]
            out.extend((o if isinstance(o, str) else "".join(seg[0] for seg in o)).split("\n"))
        if "bar" in st:
            out.append(st["bar"].rstrip() + " … done")
    return f"{t['title']}:\n\n```console\n" + "\n".join(out) + "\n```"


def links_abs(text: str, base: str) -> str:
    text = re.sub(r"\]\((/[^)\s]*)\)", lambda m: f"]({SITE}{m.group(1)})", text)
    return re.sub(r"\]\((#[^)\s]*)\)", lambda m: f"]({base}{m.group(1)})", text)


def palette_md(group: str | None = None) -> str:
    pal = json.loads(B.read(B.SRC, "brand", "palette.json"))
    groups = [group] if group else list(pal)
    rows = [f"| {c['name']} | `{c['hex']}` | `--cipi-{c['id']}` | {c['role']} |" for g in groups for c in pal[g]]
    return "| Colour | Hex | CSS variable | Use |\n| --- | --- | --- | --- |\n" + "\n".join(rows)


def xv_md(vid: str) -> str:
    v = B.explainers.VIDEOS[vid]
    return f"[Video: {v['title']} ({B.explainers.dur(v.get('seconds', 0))})]({SITE}/video/explainers/{vid}.mp4). {v['transcript']}"


def html_block(block: str, base: str) -> str:
    block = academy.md_components(block, base)
    block = re.sub(r'<cipi-xv(?:-demo)? name="([\w-]+)"[^>]*></cipi-xv(?:-demo)?>', lambda m: "\x02" + xv_md(m.group(1)) + "\x02", block)
    block = re.sub(r'<cipi-shot name="([\w-]+)" alt="([^"]*)"[^>]*></cipi-shot>', lambda m: "\x02" + f"![{m.group(2)}]({SITE}/img/gui/{m.group(1)}.webp)" + "\x02", block)
    block = re.sub(r'<cipi-palette group="(\w+)"></cipi-palette>', lambda m: "\x02" + palette_md(m.group(1)) + "\x02", block)
    block = block.replace("<cipi-badges></cipi-badges>", "\x02" + badges.picker_md() + "\x02") if "<cipi-badges>" in block else block
    block = block.replace("<cipi-badge-gallery></cipi-badge-gallery>", "\x02" + badges.gallery_md() + "\x02") if "<cipi-badge-gallery>" in block else block
    if "<cipi-contrast></cipi-contrast>" in block:
        pairs = []
        c = {x["id"]: x for g in json.loads(B.read(B.SRC, "brand", "palette.json")).values() for x in g}
        for fg, bg in B.CONTRAST_PAIRS:
            pairs.append(f"| {c[fg]['name']} on {c[bg]['name']} | {B.contrast(c[fg]['hex'], c[bg]['hex']):.1f}:1 |")
        block = block.replace("<cipi-contrast></cipi-contrast>", "\x02| Text on background | Contrast |\n| --- | --- |\n" + "\n".join(pairs) + "\x02")
    if "\x02" in block:
        out = []
        for i, part in enumerate(block.split("\x02")):
            out.append(part if i % 2 else html_block(part, base) if part.strip() else "")
        return "\n\n".join(x for x in out if x.strip())
    parts = []
    pos = 0
    for m in re.finditer(r'<cipi-term name="([^"]+)"></cipi-term>|<cipi-(?:clips|panel)[^>]*></cipi-(?:clips|panel)>', block):
        parts.append(block[pos:m.start()])
        parts.append(f"\n\x01{m.group(1)}\x01\n" if m.group(1) else "")
        pos = m.end()
    parts.append(block[pos:])
    out = []
    for chunk in re.split(r"\n?\x01([^\x01]+)\x01\n?", "".join(parts)):
        if chunk in TERMS:
            out.append(term_md(chunk))
        elif chunk.strip():
            md = htmlmd.convert(chunk, site=SITE, base=base).strip()
            if md:
                out.append(md)
    return "\n\n".join(out)


def flow_md(lines: list[str], ordered: bool) -> str:
    items = []
    for ln in lines:
        st = ln.strip()
        if not st:
            continue
        if st.startswith(">") and items:
            items[-1][1].append(st[1:].strip())
            continue
        p = [x.strip() for x in st.split("|")]
        items.append([f"**{p[0]}**" + (f" — {p[1]}" if len(p) > 1 and p[1] and not p[1].startswith("#") else ""), []])
    out = []
    for i, (head, ex) in enumerate(items):
        out.append((f"{i + 1}. " if ordered else "- ") + head + "".join(f"\n   {x}" for x in ex))
    return "\n".join(out)


def docmd_to_md(src: str, base: str) -> str:
    lines = src.replace("\r\n", "\n").split("\n")
    out: list[str] = []
    i, n = 0, len(lines)
    while i < n:
        ln = lines[i]
        s = ln.strip()
        if s.startswith("@section "):
            i += 1
            continue
        if s.startswith("```"):
            lang = s[3:].strip()
            block = []
            i += 1
            while i < n and not lines[i].strip().startswith("```"):
                block.append(lines[i])
                i += 1
            i += 1
            if lang in ("flow", "stack"):
                out.append(flow_md(block, lang == "flow"))
            else:
                label = {"tree": "text", "": "bash", "sh": "bash", "yml": "yaml"}.get(lang, lang)
                out.append(f"```{label}\n" + "\n".join(block) + "\n```")
            out.append("")
            continue
        if s.startswith(">"):
            body = []
            while i < n and lines[i].strip().startswith(">"):
                body.append(lines[i].strip()[1:].strip())
                i += 1
            m = re.match(r"^\[!(\w+)\]\s*(.*)$", body[0])
            head = []
            if m:
                head = [f"> [!{ALERT.get(m.group(1).lower(), 'NOTE')}]"]
                body[0] = m.group(2)
            paras = " ".join(body).split(" \\\\ ")
            out.append("\n".join(head + [("> " + links_abs(p, base)) if p else ">" for p in "\n\n".join(paras).split("\n")]))
            out.append("")
            continue
        if s.startswith("<"):
            block = []
            while i < n and lines[i].strip():
                block.append(lines[i])
                i += 1
            md = html_block("\n".join(block), base)
            if md:
                out.append(md)
                out.append("")
            continue
        m = re.match(r"^(#{2,6}\s+.*?)\s*\{#[\w-]+\}\s*$", ln)
        if m:
            ln = m.group(1)
        out.append(links_abs(ln, base))
        i += 1
    md = "\n".join(out)
    return re.sub(r"\n{3,}", "\n\n", md).strip()


# --------------------------------------------------------------------------- twin pages

def twin(title: str, desc: str, url: str, body: str, updated: str | None = None, extra: str = "") -> str:
    meta = [f"URL: {url}"]
    if updated:
        meta.append(f"Last updated: {updated}")
    if extra:
        meta.append(extra)
    return f"# {title}\n\n> {desc}\n\n" + " · ".join(meta) + "\n\n" + body.strip() + "\n" + FOOTER


def faq_md(faq: list[str], base: str) -> str:
    qa = [x.split(" | ", 1) for x in (faq or []) if " | " in x]
    if not qa:
        return ""
    return "\n\n## Questions\n\n" + "\n\n".join(f"### {q}\n\n{links_abs(a, base)}" for q, a in qa)


def demote(md: str) -> str:
    """Shift headings one level down (for HTML pages whose own <h1> sits under the twin's title)."""
    out, fence = [], False
    for ln in md.split("\n"):
        if ln.startswith("```"):
            fence = not fence
        out.append("#" + ln if not fence and re.match(r"^#{1,5} ", ln) else ln)
    return "\n".join(out)


class Writer:
    def __init__(self) -> None:
        self.written: list[str] = []

    def put(self, path: str, text: str) -> None:
        rel = seo.md_path(path).lstrip("/")
        B.write(os.path.join(ROOT, rel), text)
        self.written.append(rel)

    def prune(self) -> int:
        """Remove twins of pages that no longer exist (only files that sit next to a page or index)."""
        keep, gone = set(self.written), 0
        for d in ("", "docs", "guides"):
            folder = os.path.join(ROOT, d)
            for f in os.listdir(folder):
                rel = os.path.join(d, f).replace(os.sep, "/")
                if not f.endswith(".md") or rel in keep or f == "README.md":
                    continue
                base = f[:-3]
                if base.endswith(".html") or os.path.exists(os.path.join(folder, base + ".html")) or d:
                    os.remove(os.path.join(folder, f))
                    gone += 1
        return gone


def nav() -> dict:
    return json.loads(B.read(B.SRC, "docs", "nav.json"))


def build_twins() -> dict[str, list[tuple[str, str, str]]]:
    """Write every twin; return {section: [(title, md url, description)]} for llms.txt, plus full-text parts."""
    w = Writer()
    full: list[str] = []
    index: dict[str, list[tuple[str, str, str]]] = {}
    nv = nav()

    # docs pages and group landings
    full.append("# Documentation\n")
    for g in nv["groups"]:
        sec = index.setdefault(f"Docs: {g['title']}", [])
        for p in g["pages"]:
            path = f"/docs/{p['slug']}"
            url = SITE + path
            src = os.path.join(B.SRC, "docs", "pages", p["slug"] + ".md")
            desc = p.get("seo_desc") or p["desc"]
            body = docmd_to_md(B.read(src), url)
            text = twin(p["title"], desc, url, body, seo.modified(src), f"Section: {g['title']}")
            w.put(path, text)
            full.append(text.replace(FOOTER, "\n"))
            sec.append((p["title"], seo.md_url(path), desc))
        items = "\n".join(f"- [{p['title']}]({SITE}/docs/{p['slug']}): {p.get('seo_desc') or p['desc']}" for p in g["pages"])
        w.put(f"/docs/{g['landing']}", twin(g["title"], g.get("seo_desc") or g["intro"], f"{SITE}/docs/{g['landing']}",
                                            g["intro"] + "\n\n" + items))
    home = []
    for g in nv["groups"]:
        home.append(f"## [{g['title']}]({SITE}/docs/{g['landing']})\n\n{g['intro']}\n\n" + "\n".join(
            f"- [{p['title']}]({SITE}/docs/{p['slug']}): {p.get('seo_desc') or p['desc']}" for p in g["pages"]))
    w.put("/docs/", twin("Cipi documentation", "Install Cipi, create and deploy apps, and run them in production.",
                         f"{SITE}/docs/", "Commands are written the way the cipi user types them, `sudo cipi …`; "
                         "from a root shell, leave out `sudo`.\n\n" + "\n\n".join(home)))

    # guides
    guides = C.load_guides()
    titles = {p["slug"]: p["title"] for g in nv["groups"] for p in g["pages"]}
    full.append("\n---\n\n# Guides\n")
    gi = []
    for key, name, blurb in C.GUIDE_CATS:
        items = sorted([x for x in guides if x.get("category") == key],
                       key=lambda x: (int(x["order"]) if str(x.get("order", "")).isdigit() else 99, x["title"]))
        if not items:
            continue
        sec = index.setdefault(f"Guides: {name}", [])
        gi.append(f"## {name}\n\n{blurb}\n\n" + "\n".join(f"- [{x['title']}]({SITE}/guides/{x['slug']}): {x['description']}" for x in items))
        for x in items:
            path = f"/guides/{x['slug']}"
            url = SITE + path
            body = docmd_to_md(x["md"], url)
            refs = [d for d in (x.get("docs") or []) if d in titles]
            if refs:
                body += "\n\n## Reference docs\n\n" + "\n".join(f"- [{titles[d]}]({SITE}/docs/{d})" for d in refs)
            body += faq_md(x.get("faq") or [], url)
            text = twin(x["title"], x["description"], url, body, x["updated"],
                        f"By Andrea Pollastri · {x['minutes']} min read · Category: {name}")
            w.put(path, text)
            full.append(text.replace(FOOTER, "\n"))
            sec.append((x["title"], seo.md_url(path), x["description"]))
    w.put("/guides/", twin("Cipi guides", "Practical guides for Laravel, WordPress and any PHP app on your own server.",
                           f"{SITE}/guides/", "\n\n".join(gi) + f"\n\nRSS: {SITE}/guides/feed.xml"))

    # comparisons
    comps = C.load_compare()
    full.append("\n---\n\n# Comparisons\n")
    sec = index.setdefault("Comparisons", [])
    for c in comps:
        path = c["path"]
        url = SITE + path
        body = ""
        if c.get("choose_cipi"):
            body += "## Choose Cipi if\n\n" + "\n".join(f"- {links_abs(x, url)}" for x in c["choose_cipi"]) + "\n\n"
            body += f"## Choose {c['name']} if\n\n" + "\n".join(f"- {links_abs(x, url)}" for x in c.get("choose_them") or []) + "\n\n"
        body += docmd_to_md(c["md"], url) + faq_md(c.get("faq") or [], url)
        extra = f"{c['name']}: {c.get('kind', '')}{' · ' + c['price'] if c.get('price') else ''}" if c.get("name") else ""
        extra += (" · " if extra else "") + "Prices and features from public pages; check them before deciding"
        text = twin(c["title"], c["description"], url, body, c["updated"], extra)
        w.put(path, text)
        full.append(text.replace(FOOTER, "\n"))
        sec.append((c["title"], seo.md_url(path), c["description"]))
    intro_p = os.path.join(B.SRC, "compare", "_index.md")
    intro = docmd_to_md(B.read(intro_p), f"{SITE}/alternatives") if os.path.exists(intro_p) else ""
    fams = []
    for key, name, blurb in C.COMPARE_FAMILIES:
        items = [x for x in comps if x.get("family") == key]
        if items:
            fams.append(f"## {name}\n\n{blurb}\n\n" + "\n".join(f"- [Cipi vs {x['name']}]({SITE}{x['path']}): {x['description']}" for x in items))
    lists = [x for x in comps if x.get("family") == "list"]
    if lists:
        fams.append("## Round-ups\n\n" + "\n".join(f"- [{x['title']}]({SITE}{x['path']}): {x['description']}" for x in lists))
    w.put("/alternatives", twin("Cipi compared", "How Cipi compares with Laravel Forge, Ploi, Vito Deploy, Laravel Cloud, Coolify and more.",
                                f"{SITE}/alternatives", (intro + "\n\n" if intro else "") + "\n\n".join(fams)))

    # standalone pages (cipi.yml)
    product = index.setdefault("Product", [])
    d = os.path.join(B.SRC, "pages")
    for f in sorted(os.listdir(d)):
        if not f.endswith(".md"):
            continue
        meta, md = C.parse(os.path.join(d, f))
        path = meta.get("path") or "/" + f[:-3]
        url = SITE + path
        text = twin(meta["title"], meta["description"], url, docmd_to_md(md, url) + faq_md(meta.get("faq") or [], url),
                    meta.get("updated") or seo.modified(os.path.join(d, f)))
        w.put(path, text)
        full.append("\n---\n\n" + text.replace(FOOTER, "\n"))
        product.append((meta["title"], seo.md_url(path), meta["description"]))

    # the Quickstart: guided paths, from their data
    qs_src = os.path.join(B.SRC, "quickstart", "paths.json")
    if os.path.exists(qs_src):
        q = json.loads(B.read(qs_src))
        url = SITE + "/quickstart"
        d = q["dummies"]
        where = {"laptop": "on your laptop", "server": "on the server", "browser": "in the browser", "panel": "in the web panel", "repo": "in your repository"}
        parts = [f"## {d['title']}\n\n{d['intro']}\n\n" + "\n".join(f"{i + 1}. **{it['title']}.** {it['text']}" for i, it in enumerate(d["items"])),
                 "How it fits: " + " → ".join(f"{n['label']} ({n['sub']})" for n in d["flow"]) + ".",
                 "Your first hour: " + " → ".join(f"[{j['label']}]({url}#{j['path']})" for j in d["journey"]) + ".",
                 (lambda v: f"[Video: {v['title']} ({B.explainers.dur(v.get('seconds', 0))})]({SITE}/video/explainers/demo-first-app.mp4). {v['transcript']}")(B.explainers.VIDEOS["demo-first-app"]),
                 "## Paths\n\n" + "\n".join(f"- [{p['title']}]({url}#{p['id']}): {p['summary']} ({p['time']}, {p['level'].lower()})" for p in q["paths"])]
        for p in q["paths"]:
            out = [f"## {p['title']}", p["summary"], f"Time: {p['time']} · Level: {p['level']}",
                   "**You need:**\n\n" + "\n".join(f"- {x}" for x in p["need"])]
            for i, st in enumerate(p["steps"]):
                block = f"### {i + 1}. {st['title']} ({where.get(st.get('where', 'server'), '')})\n\n{st['text']}"
                if st.get("cmd"):
                    lang = {"crontab": "text"}.get(st.get("lang", "bash"), st.get("lang", "bash"))
                    block += f"\n\n```{lang}\n{st['cmd']}\n```"
                out.append(block)
            out.append(f"**What you'll have:** {p['done']}")
            out.append("**Docs:** " + ", ".join(f"[{t}]({SITE}{h})" for t, h in p["docs"]) +
                       "\n\n**Guides:** " + ", ".join(f"[{t}]({SITE}{h})" for t, h in p["guides"]))
            parts.append("\n\n".join(out))
        text = twin("Cipi Quickstart: guided paths", q["description"], url, q["lead"] + "\n\n" + "\n\n".join(parts), seo.modified(qs_src))
        w.put("/quickstart", text)
        full.append("\n---\n\n" + text.replace(FOOTER, "\n"))
        qs_entry = ("Quickstart", seo.md_url("/quickstart"), q["description"])

    # hand-built pages: product landings and the home page, converted from their HTML
    ld = os.path.join(B.SRC, "landings")
    for f in sorted(os.listdir(ld)):
        if not f.endswith(".html"):
            continue
        meta = json.loads(re.match(r"<!--META (\{.*?\})-->\n", B.read(ld, f), re.S).group(1))
        path = meta["path"]
        url = SITE + path
        page = B.read(ROOT, path.strip("/") + ".html")
        body = demote(htmlmd.convert(B.explainers.md(htmlmd.main_of(page)), site=SITE, base=url))
        text = twin(meta["og_title"], meta["description"], url, body, seo.modified(os.path.join(ld, f)))
        w.put(path, text)
        if meta.get("kind") == "game":  # /game has its Markdown copy, but it is not part of the product summary
            continue
        full.append("\n---\n\n" + text.replace(FOOTER, "\n"))
        product.insert(0, (meta["crumb"], seo.md_url(path), meta["description"]))
    if os.path.exists(qs_src):
        product.insert(0, qs_entry)
    page = B.read(ROOT, "index.html")
    body = demote(htmlmd.convert(B.explainers.md(htmlmd.main_of(page)), site=SITE, base=SITE + "/"))
    w.put("/", twin("Cipi — Laravel & PHP? Consider it deployed.", SUMMARY, SITE + "/", body,
                    seo.modified(os.path.join(B.SRC, "pages", "index.html"), os.path.join(B.SRC, "pages", "home.jsonld.json"))))
    product.insert(0, ("Home", seo.md_url("/"), "What Cipi is, who it is for, and how it compares, in one page."))

    gone = w.prune()
    print(f"llms: {len(w.written)} Markdown twins" + (f", {gone} stale removed" if gone else ""))
    return {"index": index, "full": full}


def main() -> None:
    res = build_twins()
    index, full = res["index"], res["full"]
    order = ["Product"] + [k for k in index if k.startswith("Docs: ")] + [k for k in index if k.startswith("Guides: ")] + ["Comparisons"]
    out = [f"# Cipi\n\n> {SUMMARY}\n\n{DETAILS}\n"]
    for k in order:
        out.append(f"## {k}\n\n" + "\n".join(f"- [{t}]({u}): {d}" for t, u, d in index[k]) + "\n")
    out.append("## Optional\n\n" + "\n".join([
        f"- [Everything in one file]({SITE}/llms-full.txt): every docs page, guide, comparison and product page as Markdown",
        f"- [Docs home]({seo.md_url('/docs/')}): the documentation grouped by topic",
        f"- [All guides]({seo.md_url('/guides/')}): guides by category, with an RSS feed at {SITE}/guides/feed.xml",
        f"- [All comparisons]({seo.md_url('/alternatives')}): Cipi next to Forge, Ploi, Vito Deploy, Coolify and more",
        "- [Source code](https://github.com/cipi-sh/cipi): the Cipi CLI and installer (MIT); changelog in CHANGELOG.md",
        "- [Cipi on Telegram](https://t.me/cipicloud): releases, security notes and new guides",
    ]) + "\n")
    B.write(os.path.join(ROOT, "llms.txt"), "\n".join(out))
    B.write(os.path.join(ROOT, "llms-full.txt"), f"# Cipi\n\n> {SUMMARY}\n\n{DETAILS}\n\n---\n\n" + "\n".join(full).strip() + "\n" + FOOTER)
    print("llms: llms.txt, llms-full.txt")


if __name__ == "__main__":
    main()
