#!/usr/bin/env python3
"""Build the static site from _source/.

    python3 scripts/build.py

- Home:        _source/pages/index.html            -> index.html
- Docs:        _source/docs/nav.json + pages/*.html -> docs/<slug>.html, docs/index.html,
               group landings, docs/search-index.json, assets/js/docs-anchors.js
- Chrome:      _source/partials/{nav,footer}.html are synced into every other page between
               <!-- site:nav --> … <!-- /site:nav --> and <!-- site:footer --> … <!-- /site:footer -->

Fragments may contain <cipi-term name="…"></cipi-term> (scripts in _source/docs/terms.json)
and <cipi-panel></cipi-panel> (the animated web-panel tour).
No dependencies beyond the Python standard library. Output is committed; Netlify serves it as is.
"""
from __future__ import annotations

import glob
import html
import json
import os
import re
import sys
from datetime import date

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import academy  # noqa: E402
import badges  # noqa: E402
import docmd  # noqa: E402
import explainers  # noqa: E402
import seo  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "_source")
SITE = "https://cipi.sh"
TODAY = date.today().isoformat()
REPO_EDIT = "https://github.com/cipi-sh/website/edit/main/_source/docs/pages/"


def src_ext(slug: str) -> str:
    return ".md" if os.path.exists(os.path.join(SRC, "docs", "pages", f"{slug}.md")) else ".html"


def read(*p: str) -> str:
    with open(os.path.join(*p), encoding="utf-8") as fh:
        return fh.read()


def write(path: str, text: str) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(text)


def esc(s: str) -> str:
    return html.escape(s, quote=True)


def strip_tags(s: str) -> str:
    s = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def nice_date(iso: str) -> str:
    try:
        from datetime import datetime
        return datetime.strptime(iso, "%Y-%m-%d").strftime("%B %-d, %Y")
    except ValueError:
        return iso


def slugify(s: str) -> str:
    s = strip_tags(s).lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:60] or "section"


PARTIALS = {k: read(SRC, "partials", f"{k}.html") for k in ("head", "nav", "footer", "search", "analytics")}


def family_html() -> str:
    """The projects of the family, in the footer: a list of links that assets/js/family.js turns into a carousel."""
    projects = json.loads(read(SRC, "family.json"))
    items = []
    for p in projects:
        here = p["url"] == "/"
        link = 'aria-current="true"' if here else 'target="_blank" rel="noopener"'
        items.append(
            f'                <li><a href="{esc(p["url"])}" {link} data-id="{p["id"]}" style="--fam:{p["color"]};--fam-text:{p["text"]}">'
            f'<img src="/img/family/{p["id"]}.svg" alt="" width="30" height="30" loading="lazy">'
            f'<span>{esc(p["name"])}</span> <small>{esc(p["tagline"])}</small></a></li>\n')
    return (
        '        <section class="fam" data-family aria-labelledby="family-title">\n'
        '            <div class="fam-head">\n'
        f'                <div><p class="fam-kick">The family · {len(projects)} projects</p>\n'
        '                <h2 id="family-title">Tools for Laravel and PHP teams, made to work together</h2></div>\n'
        '            </div>\n'
        '            <ul class="fam-list">\n'
        + "".join(items) +
        '            </ul>\n'
        '        </section>\n')


PARTIALS["footer"] = PARTIALS["footer"].replace("{{FAMILY}}", family_html())


def chrome(name: str, wide: bool = False) -> str:
    return PARTIALS[name].replace("{{NAV_CLASS}}", "sn-wide" if wide else "page-w")


# --------------------------------------------------------------------------- terminals

TERMS = json.loads(read(SRC, "docs", "terms.json"))
REPLAY_ICON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2.5 8a5.5 5.5 0 109.4-3.9M12 1.5v3h-3"/></svg>'
COPY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/></svg>'


def term_html(name: str) -> str:
    t = TERMS[name]
    commands = [s["c"] for s in t["script"] if "c" in s and not s.get("nocopy")]
    static = "\n".join("$ " + c for c in commands)
    script = json.dumps(t["script"], ensure_ascii=False).replace("</", "<\\/")
    lines = 1 + sum(1 for s in t["script"] if "c" in s or "o" in s or "bar" in s) + sum(1 for s in t["script"] if "c" in s and "o" in s)
    return (
        f'<div class="term" data-term data-autoplay="view" style="--term-min:calc({lines} * 1.65em + 36px)" data-prompt="{esc(t.get("prompt", "root@vps:~#"))}">'
        f'<div class="term-bar"><span class="term-dots"><i></i><i></i><i></i></span>'
        f'<span class="term-title">{esc(t["title"])}</span>'
        f'<button class="term-btn" type="button" data-term-copy>{COPY_ICON}<span class="label">Copy</span></button>'
        f'<button class="term-btn" type="button" data-term-replay aria-label="Replay">{REPLAY_ICON}Replay</button></div>'
        f'<pre class="term-body" aria-label="Terminal demo: {esc(t["title"])}">{esc(static)}</pre>'
        f'<script type="application/json" class="term-script">{script}</script></div>'
    )


# --------------------------------------------------------------------------- brand palette (docs/brand)

def _rgb(h: str) -> tuple[int, int, int]:
    h = h.lstrip("#")
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def contrast(a: str, b: str) -> float:
    def lum(h: str) -> float:
        def ch(c: int) -> float:
            c = c / 255
            return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
        r, g, bl = _rgb(h)
        return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(bl)
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def palette() -> dict:
    return json.loads(read(SRC, "brand", "palette.json"))


def palette_html(group: str) -> str:
    items = []
    for c in palette()[group]:
        r, g, b = _rgb(c["hex"])
        items.append(f'<li class="swatch"><span class="swatch-chip" style="background:{c["hex"]}"></span><div class="swatch-body">'
                     f'<b>{esc(c["name"])}</b><button class="swatch-hex" type="button" data-copy="{c["hex"]}" title="Copy {c["hex"]}">{c["hex"]}</button>'
                     f'<small>RGB {r} {g} {b} · <code>--cipi-{c["id"]}</code></small><p>{esc(c["role"])}</p></div></li>')
    return f'<ul class="swatches swatches--{group}">' + "".join(items) + "</ul>"


CONTRAST_PAIRS = [("ink", "paper"), ("muted", "paper"), ("lime-ink", "paper"), ("ink", "lime"), ("lime", "paper"),
                  ("paper", "terminal"), ("lime", "terminal"), ("lime-bright", "night"), ("night-text", "night")]


def contrast_html() -> str:
    c = {x["id"]: x for grp in palette().values() for x in grp}
    rows = []
    for fg, bg in CONTRAST_PAIRS:
        r = contrast(c[fg]["hex"], c[bg]["hex"])
        grade = "AAA" if r >= 7 else "AA" if r >= 4.5 else "AA large text" if r >= 3 else "Decoration only"
        rows.append(f'<tr><td><span class="ct-sample" style="color:{c[fg]["hex"]};background:{c[bg]["hex"]}">Aa</span></td>'
                    f'<td>{esc(c[fg]["name"])} on {esc(c[bg]["name"])}</td><td>{r:.1f}:1</td><td>{grade}</td></tr>')
    return ('<div class="table-scroll"><table class="cmd-table ct-table"><thead><tr><th></th><th>Text on background</th><th>Contrast</th>'
            '<th>WCAG 2</th></tr></thead><tbody>' + "".join(rows) + "</tbody></table></div>")


def webp_size(path: str) -> tuple[int, int] | None:
    """Width and height of a WebP file, from its header (VP8X, VP8 or VP8L)."""
    try:
        b = open(path, "rb").read(40)
    except OSError:
        return None
    if b[:4] != b"RIFF" or b[8:12] != b"WEBP":
        return None
    kind = b[12:16]
    if kind == b"VP8X":
        return 1 + int.from_bytes(b[24:27], "little"), 1 + int.from_bytes(b[27:30], "little")
    if kind == b"VP8 ":
        return int.from_bytes(b[26:28], "little") & 0x3FFF, int.from_bytes(b[28:30], "little") & 0x3FFF
    if kind == b"VP8L":
        v = int.from_bytes(b[21:25], "little")
        return 1 + (v & 0x3FFF), 1 + ((v >> 14) & 0x3FFF)
    return None


def shot_html(name: str, alt: str, cap: str = "") -> str:
    """A screenshot of the panel, in its light and dark versions when both exist."""
    light, dark = f"/img/gui/{name}-light.webp", f"/img/gui/{name}.webp"
    has_light = os.path.exists(ROOT + light)
    if not os.path.exists(ROOT + dark):
        sys.exit(f"cipi-shot: no {dark}")
    def img(src: str, cls: str) -> str:
        wh = webp_size(ROOT + src)
        size = f' width="{wh[0]}" height="{wh[1]}"' if wh else ""
        return f'<img class="{cls}" src="{src}" alt="{esc(alt)}" loading="lazy" decoding="async"{size}>'
    imgs = (img(light, "shot-light") + img(dark, "shot-dark")) if has_light else img(dark, "shot-only")
    return f'<figure class="lp-shot cp-shot">{imgs}</figure>' + (f'<p class="lp-cap">{cap}</p>' if cap else "")


def expand_components(body: str) -> tuple[str, set[str]]:
    used: set[str] = set()

    def t(m: re.Match) -> str:
        used.add("term")
        return term_html(m.group(1))

    body = re.sub(r'<cipi-term name="([^"]+)"></cipi-term>', t, body)
    body = body.replace("<cipi-panel></cipi-panel>", "<cipi-clips></cipi-clips>")

    def c(m: re.Match) -> str:
        used.add("clips")
        names = m.group(1) or ""
        single = " data-single" if names and "," not in names else ""
        return (f'<div data-clips="{names}"{single}></div>'
                '<noscript><p>Animated clips of the web panel; see the <a href="/docs/gui-overview#gui-tour">screenshot tour</a>.</p></noscript>')

    body = re.sub(r'<cipi-clips(?: name="([^"]+)")?></cipi-clips>', c, body)
    body = re.sub(r'<cipi-palette group="(\w+)"></cipi-palette>', lambda m: palette_html(m.group(1)), body)
    body = body.replace("<cipi-contrast></cipi-contrast>", contrast_html())
    body, has_badges = badges.expand(body)
    if has_badges:
        used.add("badges")
    body, has_video = academy.expand(body)
    if has_video:
        used.add("academy")
    body = re.sub(r'<cipi-shot name="([\w-]+)" alt="([^"]*)"(?: cap="([^"]*)")?></cipi-shot>', lambda m: shot_html(m.group(1), m.group(2), m.group(3) or ""), body)
    body, xv = explainers.expand(body)
    for vid in xv:
        used.add("xv:" + vid)
    return body, used


def xv_ids(used: set[str]) -> list[str]:
    return [u[3:] for u in sorted(used) if u.startswith("xv:")]


# --------------------------------------------------------------------------- docs model

NAV = json.loads(read(SRC, "docs", "nav.json"))
GROUPS = NAV["groups"]
PAGES: list[dict] = []
for g in GROUPS:
    for p in g["pages"]:
        p["group"] = g
        PAGES.append(p)
BY_SLUG = {p["slug"]: p for p in PAGES}
LANDINGS = {g["landing"]: g for g in GROUPS}
ANCHORS = json.loads(read(SRC, "docs", "anchors.json"))


def process_headings(body: str) -> tuple[str, list[tuple[int, str, str]]]:
    """Give every h2/h3 an id, add a § anchor, return the TOC."""
    used = set(re.findall(r'\sid="([^"]+)"', body))
    toc: list[tuple[int, str, str]] = []

    def repl(m: re.Match) -> str:
        level, attrs, inner = int(m.group(1)), m.group(2), m.group(3)
        idm = re.search(r'\sid="([^"]+)"', attrs)
        if idm:
            hid = idm.group(1)
        else:
            base = slugify(inner)
            hid, n = base, 2
            while hid in used:
                hid = f"{base}-{n}"
                n += 1
            used.add(hid)
            attrs = f' id="{hid}"' + attrs
        if 'class="timeline-title"' not in attrs:
            toc.append((level, hid, strip_tags(inner)))
        return f'<h{level}{attrs}>{inner}<a class="anchor" href="#{hid}" aria-label="Link to this section">#</a></h{level}>'

    body = re.sub(r"<h([23])((?:\s[^>]*)?)>(.*?)</h\1>", repl, body, flags=re.S)
    return body, toc


def search_entries(url: str, title: str, group: str, desc: str, body: str, section_chars: int = 1600) -> list[dict]:
    """Search-index entries for one page: the page itself, then each h2/h3 section (headings need ids)."""
    plain = re.sub(r'<div class="code-block-header">.*?</div>', " ", body, flags=re.S)
    plain = re.sub(r'<div class="term-bar">.*?</div>', " ", plain, flags=re.S)
    plain = re.sub(r'<a class="anchor"[^>]*>#</a>', "", plain)
    out = [{"u": url, "t": title, "g": group, "h": title, "d": desc, "x": strip_tags(plain)[:600]}]
    parts = re.split(r'(<h([23])[^>]*\sid="[^"]+"[^>]*>.*?</h\2>)', plain, flags=re.S)
    parts = [x for i, x in enumerate(parts) if i % 3 != 2]  # drop the level capture
    for i in range(1, len(parts), 2):
        hid = re.search(r'\sid="([^"]+)"', parts[i]).group(1)
        head = strip_tags(re.sub(r'<a class="anchor".*?</a>', "", parts[i]))
        text = strip_tags(parts[i + 1])[:section_chars]
        if head:
            out.append({"u": url, "a": hid, "t": title, "g": group, "h": head, "x": text})
    return out


def sidebar(current: str) -> str:
    out = ['<aside class="docs-side" id="docsSide" aria-label="Documentation">',
           '<button class="side-search" type="button" data-search-open><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><span>Search</span><kbd class="kbd">/</kbd></button>',
           f'<a class="side-start" href="/docs/"{" aria-current=\"page\"" if current == "index" else ""}>Documentation home</a>',
           academy.sidebar_html()]
    for g in GROUPS:
        slugs = [p["slug"] for p in g["pages"]] + [g["landing"]]
        is_open = current in slugs
        out.append(f'<details class="side-group"{" open" if is_open else ""}><summary>{esc(g["title"])}</summary><ul>')
        for p in g["pages"]:
            cur = ' aria-current="page"' if p["slug"] == current else ""
            out.append(f'<li><a href="/docs/{p["slug"]}"{cur}>{esc(p["title"])}</a></li>')
        out.append("</ul></details>")
    out.append("</aside>")
    return "\n".join(out)



def og_url(key: str) -> str:
    """Absolute URL of an Open Graph image, with a content hash so share caches refresh."""
    import hashlib
    f = os.path.join(ROOT, "img", "og", f"{key}.jpg")
    if not os.path.exists(f):
        key, f = "home", os.path.join(ROOT, "img", "og", "home.jpg")
        if not os.path.exists(f):
            return f"{SITE}/og.png"
    h = hashlib.sha1(open(f, "rb").read()).hexdigest()[:8]
    return f"{SITE}/img/og/{key}.jpg?v={h}"

EDIT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/></svg>'
REPORT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.2v.3"/></svg>'
TOP_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>'


def doc_foot(edit_slug: str | None) -> str:
    """Edit / report / back-to-top links at the end of every docs page."""
    out = ['<footer class="doc-foot">']
    if edit_slug:
        out.append(f'<a href="{REPO_EDIT}{edit_slug}{src_ext(edit_slug)}" data-edit target="_blank" rel="noopener">{EDIT_ICON}Edit this page on GitHub</a>')
    out.append(f'<a href="https://github.com/cipi-sh/website/issues/new" target="_blank" rel="noopener">{REPORT_ICON}Report a problem</a>')
    out.append(f'<a class="doc-foot-top" href="#main">{TOP_ICON}Back to top</a></footer>')
    return "".join(out)


def page_shell(*, slug: str, title: str, desc: str, body: str, foot: str, crumbs: list[tuple[str, str]],
               uses: set[str], extra_body_attrs: str = "", robots: str = "index, follow",
               canonical: str | None = None, pager: str = "", meta: str = "", lead: str | None = None,
               seo_title: str | None = None, seo_desc: str | None = None, sources: tuple[str, ...] = (),
               updated: str | None = None) -> str:
    path = "/docs/" if slug == "index" else f"/docs/{slug}"
    url = canonical or SITE + path
    if slug == "index":
        full_title = seo_title or "Cipi documentation"
    else:
        full_title = f"{seo_title or title} — Cipi docs"
    meta_desc = seo_desc or desc
    modified = updated or (seo.modified(*sources) if sources else TODAY)
    published = seo.published(*sources) if sources else modified
    og_key = "docs" if slug == "index" else f"docs-{slug}"
    og_img = og_url(og_key)
    article = {
        "@type": "TechArticle", "@id": f"{url}#article", "headline": title, "name": full_title, "description": meta_desc,
        "url": url, "mainEntityOfPage": url, "datePublished": published, "dateModified": modified, "inLanguage": "en",
        "image": og_img, "author": {"@id": seo.PERSON_ID}, "publisher": {"@id": seo.ORG_ID},
        "isPartOf": {"@id": seo.WEBSITE_ID}, "about": {"@id": seo.SOFTWARE_ID}, "breadcrumb": {"@id": f"{url}#breadcrumb"},
    }
    if crumbs and len(crumbs) > 2:
        article["articleSection"] = crumbs[2][0]
    ld_html = seo.jsonld([article, seo.breadcrumb(url, crumbs)])
    crumbs_html = "".join(
        f'<li><a href="{h}">{esc(n)}</a></li>' for n, h in crumbs[:-1]
    ) + f'<li aria-current="page">{esc(crumbs[-1][0])}</li>'
    css = ['<link rel="stylesheet" href="/assets/css/base.css">', '<link rel="stylesheet" href="/assets/css/docs.css">']
    js = ['<script src="/assets/js/site.js" defer></script>', '<script src="/assets/js/docs.js" defer></script>',
          '<script src="/assets/js/search.js" defer></script>', '<script src="/assets/js/stepper.js" defer></script>']
    if "clips" in uses:
        css.append('<link rel="stylesheet" href="/assets/css/clips.css">')
        js.append('<script src="/assets/js/clips.js" defer></script>')
    if "term" in uses:
        js.append('<script src="/assets/js/term.js" defer></script>')
    if "badges" in uses:
        js.append('<script src="/assets/js/badges.js" defer></script>')
    lead_html = f'<p class="docs-lead">{esc(lead if lead is not None else desc)}</p>' if (lead is not None or desc) else ""
    if meta and "noindex" not in robots:  # docs pages show when they last changed; hub pages don't
        meta = meta.replace("</div>", f'<span>Updated <time datetime="{modified}">{nice_date(modified)}</time></span></div>', 1)
    md_alt = seo.md_link(path) + "\n" if "noindex" not in robots else ""
    return f"""<!DOCTYPE html>
<html lang="en" data-theme="light" data-follow-system>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{esc(full_title)}</title>
    <meta name="description" content="{esc(seo.meta_desc(meta_desc))}">
    <meta name="robots" content="{robots}{", max-image-preview:large, max-snippet:-1" if "noindex" not in robots else ""}">
    <meta name="author" content="Andrea Pollastri">
    <link rel="canonical" href="{url}">
{md_alt}    <meta property="og:type" content="article">
    <meta property="og:site_name" content="Cipi">
    <meta property="og:locale" content="en_US">
    <meta property="og:url" content="{url}">
    <meta property="og:title" content="{esc(full_title)}">
    <meta property="og:description" content="{esc(meta_desc)}">
    <meta property="og:image" content="{og_img}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="{esc(title)} — Cipi documentation">
    <meta property="article:published_time" content="{published}">
    <meta property="article:modified_time" content="{modified}">
    <meta property="article:section" content="{esc(crumbs[2][0] if len(crumbs) > 2 else "Documentation")}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{esc(full_title)}">
    <meta name="twitter:description" content="{esc(meta_desc)}">
    <meta name="twitter:image" content="{og_img}">
{PARTIALS["head"].rstrip()}
    {chr(10).join("    " + c if i else c for i, c in enumerate(css))}
{ld_html}
</head>
<body class="docs"{extra_body_attrs}>
<!-- site:nav -->
{chrome("nav")}<!-- /site:nav -->
<button class="docs-menu-btn" type="button" aria-controls="docsSide" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>Docs menu</button>
<div class="docs-shell">
{sidebar(slug)}
<div class="docs-main">
<main class="docs-article" id="main">
<header>
<ol class="crumbs">{crumbs_html}</ol>
<h1>{esc(title)}</h1>
{lead_html}
{meta}
</header>
<div class="prose">
{body}
</div>
{pager}
{foot}
</main>
</div>
</div>
<!-- site:footer -->
{chrome("footer", wide=False)}<!-- /site:footer -->
{PARTIALS["search"].rstrip()}
{chr(10).join(js)}
{PARTIALS["analytics"].replace("{{PATH}}", "/docs/" + ("" if slug == "index" else slug)).rstrip()}
</body>
</html>
"""


def pager_html(slug: str) -> str:
    order = ["quickstart"] + [p["slug"] for p in PAGES if p["slug"] != "quickstart"]
    i = order.index(slug)
    prev_p = BY_SLUG[order[i - 1]] if i > 0 else None
    next_p = BY_SLUG[order[i + 1]] if i + 1 < len(order) else None
    out = ['<nav class="pager" aria-label="Previous and next page">']
    if prev_p:
        out.append(f'<a class="prev" href="/docs/{prev_p["slug"]}" rel="prev"><small>Previous</small><b>{esc(prev_p["title"])}</b></a>')
    if next_p:
        out.append(f'<a class="next" href="/docs/{next_p["slug"]}" rel="next"><small>Next</small><b>{esc(next_p["title"])}</b></a>')
    out.append("</nav>")
    return "".join(out)


def guides_for_docs() -> dict[str, list[dict]]:
    """slug of a docs page -> guides whose front matter lists it under `docs:`."""
    out: dict[str, list[dict]] = {}
    d = os.path.join(SRC, "guides")
    if not os.path.isdir(d):
        return out
    for f in sorted(os.listdir(d)):
        if not f.endswith(".md"):
            continue
        text = read(d, f)
        if not text.startswith("---\n"):
            continue
        head = text[4:].split("\n---\n", 1)[0]
        meta, key = {}, None
        for ln in head.split("\n"):
            m = re.match(r"^\s+-\s+(.*)$", ln)
            if m and key:
                meta.setdefault(key, [])
                if isinstance(meta[key], list):
                    meta[key].append(m.group(1).strip())
                continue
            k, _, v = ln.partition(":")
            key = k.strip()
            v = v.strip().strip('"')
            meta[key] = v if v else []
        for slug in meta.get("docs") or []:
            out.setdefault(slug, []).append({"slug": f[:-3], "title": meta.get("title", ""), "description": meta.get("description", "")})
    return out


def guides_box(items: list[dict]) -> str:
    if not items:
        return ""
    lis = "".join(f'<li><a href="/guides/{g["slug"]}"><b>{esc(g["title"])}</b><span>{esc(g["description"])}</span></a></li>' for g in items[:6])
    return f'<aside class="doc-guides" aria-labelledby="doc-guides-h"><h2 id="doc-guides-h">Step-by-step guides</h2><ul>{lis}</ul></aside>'


def build_docs() -> list[dict]:
    search: list[dict] = []
    written = []

    # Old pages that are not group landings and not real pages any more
    legacy_only = {k: v for k, v in NAV.get("legacy", {}).items()}
    gmap = guides_for_docs()

    for p in PAGES:
        md_path = os.path.join(SRC, "docs", "pages", f"{p['slug']}.md")
        if os.path.exists(md_path):
            raw = docmd.render(read(md_path))
        else:
            raw = read(SRC, "docs", "pages", f"{p['slug']}.html")
        body, uses = expand_components(raw)
        body, _ = process_headings(body)
        g = p["group"]
        crumbs = [("Home", "/"), ("Docs", "/docs/"), (g["title"], f"/docs/{g['landing']}"), (p["title"], f"/docs/{p['slug']}")]
        attrs = ""
        if p["slug"] in ANCHORS:  # cli-client / php-sdk keep their old URL
            attrs = f' data-legacy-page="{p["slug"]}"'
        meta = f'<div class="docs-meta"><span>{esc(g["title"])}</span></div>'
        src = os.path.join(SRC, "docs", "pages", f"{p['slug']}{src_ext(p['slug'])}")
        out = page_shell(slug=p["slug"], title=p["title"], desc=p["desc"], body=body,
                         foot=doc_foot(p["slug"]), crumbs=crumbs, uses=uses,
                         extra_body_attrs=attrs, pager=guides_box(gmap.get(p["slug"], [])) + pager_html(p["slug"]), meta=meta,
                         seo_title=p.get("seo_title"), seo_desc=p.get("seo_desc"), sources=(src,))
        write(os.path.join(ROOT, "docs", f"{p['slug']}.html"), out)
        written.append(p["slug"])

        # search entries: the page, then each h2/h3 section
        search.extend(search_entries(f"/docs/{p['slug']}", p["title"], g["title"], p["desc"], body))

    # Group landings (some keep old URLs: apps, deploy, infrastructure, …)
    for g in GROUPS:
        slug = g["landing"]
        items = "".join(
            f'<li><a href="/docs/{p["slug"]}"><b>{esc(p["title"])}</b><span>{esc(p["desc"])}</span></a></li>'
            for p in g["pages"])
        body = f'<ul class="landing-list">{items}</ul>'
        attrs = f' data-legacy-page="{slug}"' if slug in ANCHORS else ""
        out = page_shell(slug=slug, title=g["title"], desc=g["intro"], body=body, foot=doc_foot(None),
                         crumbs=[("Home", "/"), ("Docs", "/docs/"), (g["title"], f"/docs/{slug}")], uses=set(),
                         extra_body_attrs=attrs, seo_title=g.get("seo_title"), seo_desc=g.get("seo_desc"),
                         sources=(os.path.join(SRC, "docs", "nav.json"),))
        write(os.path.join(ROOT, "docs", f"{slug}.html"), out)
        written.append(slug)
        search.append({"u": f"/docs/{slug}", "t": g["title"], "g": g["title"], "h": g["title"], "d": g["intro"], "x": ""})

    # Legacy pages with no landing of their own (e.g. /docs/advanced)
    for old, target in legacy_only.items():
        moved = sorted({v for v in ANCHORS[old].values()}, key=lambda s: [x["slug"] for x in PAGES].index(s))
        items = "".join(f'<li><a href="/docs/{s}"><b>{esc(BY_SLUG[s]["title"])}</b><span>{esc(BY_SLUG[s]["desc"])}</span></a></li>' for s in moved)
        body = f'<p>The pages that used to live here now each have their own page:</p><ul class="landing-list">{items}</ul>'
        out = page_shell(slug=old, title="This page has moved", desc="The advanced topics are now separate pages.",
                         body=body, foot=doc_foot(None), crumbs=[("Home", "/"), ("Docs", "/docs/"), ("Moved", f"/docs/{old}")],
                         uses=set(), robots="noindex, follow", canonical=f"{SITE}/docs/{target}",
                         extra_body_attrs=f' data-legacy-page="{old}" data-legacy-default="{target}"')
        write(os.path.join(ROOT, "docs", f"{old}.html"), out)
        written.append(old)

    # Docs home
    start = (
        '<div class="dh-start">'
        '<a class="is-first" href="/docs/quickstart"><b>Quickstart</b><span>A fresh VPS to a Laravel app on HTTPS, step by step.</span></a>'
        '<a href="/docs/installation"><b>Install Cipi</b><span>Requirements, SSH keys, the installer and first login.</span></a>'
        '<a href="/docs/create-app"><b>Create an app</b><span>Laravel, Octane, Node or custom PHP, each isolated.</span></a>'
        '</div>')
    groups_html = []
    for g in GROUPS:
        links = "".join(f'<li><a href="/docs/{p["slug"]}">{esc(p["title"])}</a></li>' for p in g["pages"])
        groups_html.append(f'<section class="dh-group"><h2 id="{slugify(g["title"])}"><a href="/docs/{g["landing"]}">{esc(g["title"])}</a></h2><p>{esc(g["intro"])}</p><ul>{links}</ul></section>')
    body = start + '<div class="docs-home-grid">' + "".join(groups_html) + "</div>"
    out = page_shell(slug="index", title="Documentation",
                     seo_title="Cipi docs: deploy Laravel & PHP apps on your own VPS",
                     seo_desc="Cipi docs: install it on an Ubuntu VPS, deploy Laravel, WordPress and PHP apps, then domains and SSL, backups, security, the web panel and the API.",
                     sources=(os.path.join(SRC, "docs", "nav.json"),),
                     desc="Everything about Cipi: install it, create and deploy apps, domains and SSL, backups, security, the web panel and the API.",
                     lead="Install Cipi, create and deploy apps, and run them in production. Commands are written the way the cipi user types them, sudo cipi …; from a root shell, leave out sudo. Press / anywhere to search.",
                     body=body, foot=doc_foot(None), crumbs=[("Home", "/"), ("Docs", "/docs/")], uses=set(),
                     extra_body_attrs=' data-legacy-page="index"')
    write(os.path.join(ROOT, "docs", "index.html"), out)

    # Search index + legacy anchors
    write(os.path.join(ROOT, "docs", "search-index.json"), json.dumps(search, ensure_ascii=False, separators=(",", ":")))
    allmap: dict[str, str] = {}
    for old in sorted(ANCHORS):
        for k, v in ANCHORS[old].items():
            allmap.setdefault(k, v)
    write(os.path.join(ROOT, "assets", "js", "docs-anchors.js"),
          "window.CIPI_ANCHORS=" + json.dumps({"pages": ANCHORS, "all": allmap}, separators=(",", ":")) + ";\n")
    print(f"docs: {len(written)} pages, {len(search)} search entries")
    return written


# --------------------------------------------------------------------------- home + chrome sync

def home_jsonld(videos: list[str] | None = None) -> str:
    """The home page's graph: the full software node, its FAQ and install HowTo, plus the shared entities."""
    src = os.path.join(SRC, "pages", "home.jsonld.json")
    modified = seo.modified(os.path.join(SRC, "pages", "index.html"), src)
    raw = read(src).replace("{{MODIFIED}}", modified).replace("{{OG}}", og_url("home"))
    nodes = json.loads(raw)
    nodes = [{**seo.SOFTWARE, **n} if n.get("@id") == seo.SOFTWARE_ID else n for n in nodes]
    if videos:
        nodes += explainers.ld(videos, seo.published(os.path.join(SRC, "pages", "index.html")))
    return seo.jsonld(nodes)


def build_home() -> None:
    tpl = read(SRC, "pages", "index.html")
    body, used = expand_components(tpl)
    out = (body.replace("{{HEAD}}", PARTIALS["head"].rstrip())
           .replace("{{JSONLD}}", home_jsonld(xv_ids(used)))
           .replace("{{NAV}}", "<!-- site:nav -->\n" + chrome("nav") + "<!-- /site:nav -->")
           .replace("{{FOOTER}}", "<!-- site:footer -->\n" + chrome("footer") + "<!-- /site:footer -->")
           .replace("{{SEARCH}}", PARTIALS["search"].rstrip())
           .replace("</body>", PARTIALS["analytics"].replace("{{PATH}}", "/") + "</body>"))
    out = out.replace("https://cipi.sh/og.png", og_url("home"))
    write(os.path.join(ROOT, "index.html"), out)
    print("home: index.html")


SIBLINGS = [
    ("/features/web-panel", "Web panel", "A browser view of your whole fleet, with roles and SSO."),
    ("/features/api", "REST API", "Every server, scriptable: tokens, abilities, jobs."),
    ("/features/mcp", "MCP for AI", "Claude, Cursor and VS Code on your apps, with guardrails."),
    ("/features/ecosystem", "Ecosystem", "Every piece of Cipi, from the core to WHMCS, and how they fit."),
]


def build_landings() -> None:
    d = os.path.join(SRC, "landings")
    if not os.path.isdir(d):
        return
    for f in sorted(os.listdir(d)):
        if not f.endswith(".html"):
            continue
        raw = read(d, f)
        m = re.match(r"<!--META (\{.*?\})-->\n", raw, re.S)
        meta = json.loads(m.group(1))
        body = raw[m.end():]
        path = meta["path"]
        url = SITE + path
        sib = '<div class="lp-siblings">' + "".join(
            f'<a href="{h}"{" aria-current=\"page\"" if h == path else ""}><small>Cipi</small><b>{esc(t)}</b><span>{esc(x)}</span></a>'
            for h, t, x in SIBLINGS) + "</div>"
        body = body.replace("{{SIBLINGS}}", sib)
        trail = [("Home", "/")] + [tuple(c) for c in meta.get("parents", [])]
        crumbs = (f'<div class="page-w lp-crumbs"><ol class="crumbs">' + "".join(f'<li><a href="{h}">{esc(t)}</a></li>' for t, h in trail) +
                  f'<li aria-current="page">{esc(meta["crumb"])}</li></ol></div>')
        body, n = re.subn(r'(<section class="lp-hero[^"]*"[^>]*>\n?)', lambda h: h.group(1) + "    " + crumbs + "\n", body, count=1)
        if not n:
            sys.exit(f"landing {f}: no .lp-hero section to put the breadcrumb in")
        body, uses = expand_components(body)
        key = path.strip("/")
        og = og_url(key.replace("/", "-"))
        modified = seo.modified(os.path.join(d, f))
        if meta.get("kind") == "academy":  # a collection of video courses, not a product
            ld = academy.page_ld(url) + [seo.breadcrumb(url, [("Home", "/"), (meta["crumb"], path)])]
        elif meta.get("kind") == "game":  # /game: a browser game, not a product
            ld = [
                {"@type": "WebPage", "@id": f"{url}#webpage", "url": url, "name": meta["seo_title"], "description": meta["description"],
                 "inLanguage": "en", "isPartOf": {"@id": seo.WEBSITE_ID}, "about": {"@id": f"{url}#game"}, "mainEntity": {"@id": f"{url}#game"},
                 "breadcrumb": {"@id": f"{url}#breadcrumb"}, "datePublished": seo.published(os.path.join(d, f)), "dateModified": modified,
                 "primaryImageOfPage": {"@type": "ImageObject", "url": og, "width": 1200, "height": 630}},
                {"@type": "VideoGame", "@id": f"{url}#game", "name": meta["app_name"], "description": meta["description"], "url": url,
                 "genre": ["Arcade", "Strategy"], "gamePlatform": "Web browser", "playMode": "SinglePlayer",
                 "applicationCategory": "Game", "operatingSystem": "Any (web browser)", "inLanguage": "en", "isAccessibleForFree": True,
                 "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "image": og,
                 "author": {"@id": seo.PERSON_ID}, "publisher": {"@id": seo.ORG_ID}, "isPartOf": {"@id": seo.WEBSITE_ID}},
                seo.breadcrumb(url, [("Home", "/"), (meta["crumb"], path)]),
            ]
        else:
            ld = None
        ld = ld or [
            {"@type": "WebPage", "@id": f"{url}#webpage", "url": url, "name": meta["seo_title"], "description": meta["description"],
             "inLanguage": "en", "isPartOf": {"@id": seo.WEBSITE_ID}, "about": {"@id": f"{url}#software"},
             "breadcrumb": {"@id": f"{url}#breadcrumb"}, "datePublished": seo.published(os.path.join(d, f)), "dateModified": modified,
             "primaryImageOfPage": {"@type": "ImageObject", "url": og, "width": 1200, "height": 630}},
            {"@type": "SoftwareApplication", "@id": f"{url}#software", "name": meta["app_name"],
             "applicationCategory": "DeveloperApplication", "operatingSystem": "Ubuntu 24.04, Ubuntu 26.04",
             "description": meta["description"], "url": url, "isAccessibleForFree": True,
             "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
             "license": "https://opensource.org/licenses/MIT", "isPartOf": {"@id": seo.SOFTWARE_ID},
             "author": {"@id": seo.PERSON_ID}, "publisher": {"@id": seo.ORG_ID}},
            seo.breadcrumb(url, [("Home", "/")] + [tuple(c) for c in meta.get("parents", [])] + [(meta["crumb"], path)]),
        ]
        if xv_ids(uses):
            ld += explainers.ld(xv_ids(uses), seo.published(os.path.join(d, f)))
        if meta.get("faq"):
            ld.append({"@type": "FAQPage", "@id": f"{url}#faq", "mainEntity": [
                {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", a).replace("`", "")}} for q, a in meta["faq"]]})
            body = body.replace("{{FAQ}}", '<div class="faq faq--wide">' + "".join(
                f"<details><summary>{esc(q)}</summary><p>{docmd.inline(a)}</p></details>" for q, a in meta["faq"]) + "</div>")
        ld_html = seo.jsonld(ld)
        css = ["/assets/css/base.css", "/assets/css/home.css", "/assets/css/landing.css"] + meta.get("css", [])
        js = ["/assets/js/site.js", "/assets/js/search.js", "/assets/js/landing.js"] + meta.get("js", [])
        if "clips" in uses:
            css.append("/assets/css/clips.css"); js.append("/assets/js/clips.js")
        if "term" in uses:
            js.append("/assets/js/term.js")
        page = f"""<!DOCTYPE html>
<html lang="en" data-theme="light" data-follow-system>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{esc(meta["seo_title"])}</title>
    <meta name="description" content="{esc(seo.meta_desc(meta["description"]))}">
    <meta name="keywords" content="{esc(meta.get("keywords", ""))}">
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
    <meta name="author" content="Andrea Pollastri">
    <link rel="canonical" href="{url}">
{seo.md_link(path)}
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Cipi">
    <meta property="og:locale" content="en_US">
    <meta property="og:url" content="{url}">
    <meta property="og:title" content="{esc(meta["og_title"])}">
    <meta property="og:description" content="{esc(meta["description"])}">
    <meta property="og:image" content="{og}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="{esc(meta["og_title"])}">
    <meta property="og:updated_time" content="{modified}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{esc(meta["og_title"])}">
    <meta name="twitter:description" content="{esc(meta["description"])}">
    <meta name="twitter:image" content="{og}">
{PARTIALS["head"].rstrip()}
{chr(10).join(f'    <link rel="stylesheet" href="{c}">' for c in css)}
{ld_html}
</head>
<body class="home landing{(" " + meta["body_class"]) if meta.get("body_class") else ""}">
<!-- site:nav -->
{chrome("nav")}<!-- /site:nav -->
<main id="main">
{body}
</main>
<!-- site:footer -->
{chrome("footer")}<!-- /site:footer -->
{PARTIALS["search"].rstrip()}
{chr(10).join(f'<script src="{j}" defer></script>' for j in js)}
{PARTIALS["analytics"].replace("{{PATH}}", path).rstrip()}
</body>
</html>
"""
        write(os.path.join(ROOT, key + ".html"), page)
        print(f"landing: {key}.html")


# --------------------------------------------------------------------------- quickstart

QS_ICONS = {
    "server": '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
    "cipi": '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><path d="M14.5 5l3 2.5-3 2.5"/>',
    "box": '<path d="M12 2.8l8.5 4.6v9.2L12 21.2l-8.5-4.6V7.4z"/><path d="M3.5 7.4L12 12l8.5-4.6M12 12v9.2"/>',
    "deploy": '<path d="M12 19V5M6 11l6-6 6 6"/><path d="M5 21h14"/>',
    "terminal": '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M12.5 15H17"/>',
    "laravel": '<path d="M4 7l8-4 8 4-8 4z"/><path d="M4 12l8 4 8-4M4 17l8 4 8-4"/>',
    "wordpress": '<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4M8 12h8M8 16h6"/>',
    "code": '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15"/>',
    "node": '<path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z"/><path d="M9.5 9.5v5M9.5 9.5l5 5v-5"/>',
    "file": '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13l2 2-2 2M13 17h3"/>',
    "backup": '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9M10 13h4"/>',
    "bell": '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 20.5a2 2 0 004 0"/>',
    "pulse": '<path d="M3 12h4l2.5-6 5 12 2.5-6h4"/>',
    "panel": '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
    "cloud": '<path d="M7 18h10.5a4 4 0 00.6-7.95A6 6 0 006.3 9.2 4.5 4.5 0 007 18z"/>',
    "globe": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3z"/>',
    "lock": '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 018 0v3M12 14.5v2.5"/>',
    "move": '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    "spark": '<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    "check": '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    "arrow": '<path d="M5 12h14M13 6l6 6-6 6"/>',
    "search": '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    "book": '<path d="M4 5a2 2 0 012-2h13v15H6a2 2 0 00-2 2z"/><path d="M4 20a2 2 0 002 1h13v-3"/>',
    "map": '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
}
QS_WHERE = {"laptop": "On your laptop", "server": "On the server", "browser": "In the browser", "panel": "In the web panel",
            "repo": "In your repository"}


def qs_icon(name: str, cls: str = "") -> str:
    return (f'<svg class="{cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{QS_ICONS.get(name, QS_ICONS["box"])}</svg>')


def qs_inline(text: str) -> str:
    """Escape, then mark up `sudo cipi …`, paths and flags the way the copy writes them."""
    t = esc(text)
    t = re.sub(r"(sudo cipi …|sudo cipi [a-z][a-z0-9 -]*[a-z0-9]|cipi\.yml|cipi-staging\.yml|~/htdocs/\.env\.local|~/htdocs|htdocs|\.env(?:\.local)?|wp-config\.php|wp-admin|/up|public/|--db|--env=staging|cipi:mcp|DISABLE_WP_CRON|Route::domain\('\{tenant\}\.myapp\.com'\))",
               r"<code>\1</code>", t)
    return t


def qs_code(step: dict) -> str:
    cmd = step.get("cmd")
    if not cmd:
        return ""
    lang = step.get("lang") or "bash"
    lines = cmd.split("\n")
    if lang == "bash":
        shown = []
        for ln in lines:
            if ln.startswith("#"):
                shown.append(f'<span class="c">{esc(ln)}</span>')
            elif ln.startswith("  "):
                shown.append(esc(ln))
            else:
                shown.append('<span class="p">$ </span>' + esc(ln))
        body = "\n".join(shown)
    else:
        body = esc(cmd)
    label = {"bash": "terminal", "yaml": "yaml", "crontab": "crontab"}.get(lang, lang)
    return (f'<div class="qp-code"><div class="qp-code-bar"><span>{label}</span>'
            f'<button class="copy-btn" type="button" data-copy="{esc(cmd)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/></svg><span class="label">Copy</span></button></div>'
            f'<pre><code>{body}</code></pre></div>')


def qs_minutes(t: str) -> str:
    m = re.match(r"(\d+)\s*(min|hour)", t)
    if not m:
        return "PT15M"
    return f"PT{m.group(1)}H" if m.group(2) == "hour" else f"PT{m.group(1)}M"


def build_quickstart() -> None:
    src = os.path.join(SRC, "quickstart", "paths.json")
    if not os.path.exists(src):
        return
    q = json.loads(read(src))
    path, url = "/quickstart", SITE + "/quickstart"
    modified = seo.modified(src)
    og = og_url("quickstart")
    tags = {f["id"]: f["label"] for f in q["filters"]}
    paths = q["paths"]
    n_paths = len(paths)

    # hero picker
    chips = "".join(f'<button type="button" data-filter="{f["id"]}" aria-pressed="{"true" if f["id"] == "all" else "false"}">{esc(f["label"])}'
                    f'<span>{n_paths if f["id"] == "all" else sum(1 for p in paths if p["tag"] == f["id"])}</span></button>'
                    for f in q["filters"])
    cards = "".join(
        f'<li data-tag="{p["tag"]}"><a class="qp-card" href="#{p["id"]}"><span class="qp-card-ic">{qs_icon(p["icon"])}</span>'
        f'<b>{esc(p["title"])}</b><span class="qp-card-sum">{esc(p["summary"])}</span>'
        f'<span class="qp-card-meta"><span>{esc(p["time"])}</span><span>{esc(p["level"])}</span><span>{len(p["steps"])} steps</span></span></a></li>'
        for p in paths)

    # for dummies
    d = q["dummies"]
    dum = "".join(f'<li><span class="qd-n">{i + 1}</span>{qs_icon(it["icon"], "qd-ic")}<b>{esc(it["title"])}</b><p>{qs_inline(it["text"])}</p></li>'
                  for i, it in enumerate(d["items"]))
    flow = '<span class="qd-arrow" aria-hidden="true">' + qs_icon("arrow") + '</span>'
    flow_html = flow.join(f'<div class="qd-node"><b>{esc(n["label"])}</b><span>{esc(n["sub"])}</span></div>' for n in d["flow"])
    by_id = {p["id"]: p for p in paths}
    journey = "".join(f'<li><a href="#{j["path"]}"><span class="qj-n">{i + 1}</span><b>{esc(j["label"])}</b>'
                      f'<span>{esc(by_id[j["path"]]["time"])}</span></a></li>' for i, j in enumerate(d["journey"]))

    # paths
    arts = []
    for p in paths:
        steps = []
        for i, st in enumerate(p["steps"]):
            sid = f'{p["id"]}-{i + 1}'
            where = st.get("where", "server")
            steps.append(
                f'<li class="qp-step" id="{sid}"><span class="qp-step-n" aria-hidden="true">{i + 1}</span><div class="qp-step-body">'
                f'<div class="qp-step-h"><h3>{esc(st["title"])}</h3><span class="qp-where qp-where--{where}">{esc(QS_WHERE.get(where, where))}</span></div>'
                f'<p>{qs_inline(st["text"])}</p>{qs_code(st)}'
                f'<label class="qp-done"><input type="checkbox" data-step="{sid}"><span>Done</span></label></div></li>')
        need = "".join(f"<li>{qs_inline(x)}</li>" for x in p["need"])
        docs = "".join(f'<li><a href="{h}">{esc(t)}</a></li>' for t, h in p["docs"])
        guides = "".join(f'<li><a href="{h}">{esc(t)}</a></li>' for t, h in p["guides"])
        arts.append(
            f'<article class="qp-path" id="{p["id"]}" data-tag="{p["tag"]}" data-path="{p["id"]}" aria-labelledby="{p["id"]}-h">'
            f'<header class="qp-path-h"><span class="qp-path-ic">{qs_icon(p["icon"])}</span><div>'
            f'<span class="qp-path-k">{esc(tags.get(p["tag"], ""))}</span><h2 id="{p["id"]}-h">{esc(p["title"])}</h2>'
            f'<p>{esc(p["summary"])}</p><div class="qp-path-meta"><span>{qs_icon("pulse")}{esc(p["time"])}</span>'
            f'<span>{qs_icon("map")}{esc(p["level"])}</span><span class="qp-progress" data-progress="{p["id"]}" aria-live="polite">0 of {len(p["steps"])} done</span></div></div></header>'
            f'<div class="qp-path-grid"><ol class="qp-steps">{"".join(steps)}</ol>'
            f'<aside class="qp-aside"><section><h3>You need</h3><ul class="qp-need">{need}</ul></section>'
            f'<section class="qp-result"><h3>{qs_icon("check")}What you\'ll have</h3><p>{qs_inline(p["done"])}</p></section>'
            f'<section><h3>{qs_icon("book")}Docs</h3><ul class="qp-links">{docs}</ul></section>'
            f'<section><h3>{qs_icon("map")}Guides</h3><ul class="qp-links">{guides}</ul></section>'
            f'<a class="qp-top" href="#paths">All paths</a></aside></div></article>')

    howtos = [{
        "@type": "HowTo", "@id": f'{url}#{p["id"]}', "name": p["title"], "description": p["summary"],
        "totalTime": qs_minutes(p["time"]), "url": f'{url}#{p["id"]}',
        "supply": [{"@type": "HowToSupply", "name": x} for x in p["need"]],
        "step": [{"@type": "HowToStep", "position": i + 1, "name": st["title"], "text": st["text"] + (f' Command: {st["cmd"]}' if st.get("cmd") else ""),
                  "url": f'{url}#{p["id"]}-{i + 1}'} for i, st in enumerate(p["steps"])],
    } for p in paths]
    ld = seo.jsonld([
        {"@type": "WebPage", "@id": f"{url}#webpage", "url": url, "name": q["seo_title"], "description": q["description"],
         "inLanguage": "en", "isPartOf": {"@id": seo.WEBSITE_ID}, "about": {"@id": seo.SOFTWARE_ID},
         "breadcrumb": {"@id": f"{url}#breadcrumb"}, "datePublished": seo.published(src), "dateModified": modified,
         "primaryImageOfPage": {"@type": "ImageObject", "url": og, "width": 1200, "height": 630},
         "mainEntity": {"@id": f"{url}#paths"}},
        {"@type": "ItemList", "@id": f"{url}#paths", "name": "Cipi quickstart paths", "numberOfItems": n_paths,
         "itemListElement": [{"@type": "ListItem", "position": i + 1, "item": h} for i, h in enumerate(howtos)]},
        seo.breadcrumb(url, [("Home", "/"), ("Quickstart", path)]),
    ] + explainers.ld(["demo-first-app"], seo.published(src)))
    page = f"""<!DOCTYPE html>
<html lang="en" data-theme="light" data-follow-system>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{esc(q["seo_title"])}</title>
    <meta name="description" content="{esc(seo.meta_desc(q["description"]))}">
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
    <meta name="author" content="Andrea Pollastri">
    <link rel="canonical" href="{url}">
{seo.md_link(path)}
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Cipi">
    <meta property="og:locale" content="en_US">
    <meta property="og:url" content="{url}">
    <meta property="og:title" content="{esc(q["seo_title"])}">
    <meta property="og:description" content="{esc(q["description"])}">
    <meta property="og:image" content="{og}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="Cipi Quickstart: guided paths from a fresh VPS to production">
    <meta property="og:updated_time" content="{modified}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{esc(q["seo_title"])}">
    <meta name="twitter:description" content="{esc(q["description"])}">
    <meta name="twitter:image" content="{og}">
{PARTIALS["head"].rstrip()}
    <link rel="stylesheet" href="/assets/css/base.css">
    <link rel="stylesheet" href="/assets/css/landing.css">
    <link rel="stylesheet" href="/assets/css/quickstart.css">
{ld}
</head>
<body class="home landing quickstart">
<!-- site:nav -->
{chrome("nav")}<!-- /site:nav -->
<main id="main">
<section class="lp-hero lp-hero--stack qs-hero" aria-labelledby="qs-title">
    <div class="page-w lp-crumbs"><ol class="crumbs"><li><a href="/">Home</a></li><li aria-current="page">Quickstart</li></ol></div>
    <div class="page-w">
        <span class="lp-kicker">{qs_icon("map")}Quickstart · {n_paths} guided paths</span>
        <h1 id="qs-title">Pick a path.<br><span>Follow the steps.</span></h1>
        <p class="lp-lead">{esc(q["lead"])}</p>
        <div class="lp-ctas">
            <a class="btn btn-lime" href="#dummies">{qs_icon("spark")}New here? Start with Cipi for dummies</a>
            <button class="btn btn-ghost" type="button" data-search-open="all">{qs_icon("search")}Search docs &amp; guides</button>
        </div>
        <div class="qs-academy"><span>Rather watch first?</span>{academy.buttons_html()}</div>
    </div>
</section>
<section class="qs-pick" id="paths" aria-labelledby="pick-title">
    <div class="page-w">
        <div class="qs-pick-h"><h2 id="pick-title">What do you want to do?</h2>
        <div class="qs-chips" role="group" aria-label="Filter the paths">{chips}</div></div>
        <ul class="qp-cards">{cards}</ul>
    </div>
</section>
<section class="qd" id="dummies" aria-labelledby="dummies-title">
    <div class="page-w">
        <div class="qd-h"><span class="lp-kicker">{qs_icon("spark")}Five minutes, no jargon</span><h2 id="dummies-title">{esc(d["title"])}</h2><p>{esc(d["intro"])}</p></div>
        <ol class="qd-list">{dum}</ol>
        <div class="qd-flow" role="img" aria-label="How it fits: your laptop connects over SSH to your VPS running Cipi, which hosts your isolated apps for your visitors over HTTPS">{flow_html}</div>
        <div class="qj"><h3>Your first hour with Cipi</h3><ol class="qj-list">{journey}</ol></div>
        <div class="qs-demo">{explainers.demo("demo-first-app")}</div>
    </div>
</section>
<div class="qp-list">
<div class="page-w">
{chr(10).join(arts)}
</div>
</div>
<section class="lp-sec qs-end">
    <div class="page-w qs-end-in">
        <div><h2>Stuck on a step?</h2><p>Search the docs and the guides, or ask on Telegram. Every command has a page that explains each option.</p></div>
        <div class="lp-ctas"><button class="btn btn-primary" type="button" data-search-open="all">{qs_icon("search")}Search docs &amp; guides</button>
        <a class="btn btn-ghost" href="/docs/">Read the docs</a><a class="btn btn-ghost" href="https://t.me/cipicloud" target="_blank" rel="noopener">Telegram channel</a></div>
    </div>
</section>
</main>
<!-- site:footer -->
{chrome("footer")}<!-- /site:footer -->
{PARTIALS["search"].rstrip()}
<script src="/assets/js/site.js" defer></script>
<script src="/assets/js/search.js" defer></script>
<script src="/assets/js/quickstart.js" defer></script>
{PARTIALS["analytics"].replace("{{PATH}}", path).rstrip()}
</body>
</html>
"""
    write(os.path.join(ROOT, "quickstart.html"), page)
    print("quickstart: quickstart.html")


def build_404() -> None:
    tpl = read(SRC, "pages", "404.html")
    out = (tpl.replace("{{HEAD}}", PARTIALS["head"].rstrip())
           .replace("{{NAV}}", "<!-- site:nav -->\n" + chrome("nav") + "<!-- /site:nav -->")
           .replace("{{FOOTER}}", "<!-- site:footer -->\n" + chrome("footer") + "<!-- /site:footer -->")
           .replace("{{SEARCH}}", PARTIALS["search"].rstrip()))
    write(os.path.join(ROOT, "404.html"), out)
    print("404: 404.html")


def sync_chrome() -> None:
    """Keep nav/footer identical on hand-written pages (guides, comparisons, …)."""
    files = [f for f in glob.glob(os.path.join(ROOT, "*.html")) + glob.glob(os.path.join(ROOT, "guides", "*.html"))
             if os.path.basename(f) != "index.html" or "guides" in f]
    n = 0
    for f in files:
        s = read(f)
        if "<!-- site:nav -->" not in s:
            continue
        s2 = re.sub(r"<!-- site:nav -->.*?<!-- /site:nav -->", lambda m: "<!-- site:nav -->\n" + chrome("nav") + "<!-- /site:nav -->", s, flags=re.S)
        s2 = re.sub(r"<!-- site:footer -->.*?<!-- /site:footer -->", lambda m: "<!-- site:footer -->\n" + chrome("footer") + "<!-- /site:footer -->", s2, flags=re.S)
        if s2 != s:
            write(f, s2)
            n += 1
    print(f"chrome: {n} pages updated")


if __name__ == "__main__":
    what = sys.argv[1:] or ["home", "docs", "chrome"]
    if academy.sync_js():
        print("academy: assets/js/academy.js data updated")
    if "home" in what:
        build_home()
        build_404()
        build_landings()
        build_quickstart()
    if "docs" in what:
        build_docs()
    if "chrome" in what:
        sync_chrome()
