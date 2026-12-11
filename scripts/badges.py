"""The "deployed with cipi" badges on /docs/badges: the picker, the gallery and their Markdown copy.

The badges themselves are made by scripts/brand.py, which writes brand/badges/index.json: this module
reads it. The snippets are written once, here, as templates: build.py fills them for the badge the page
opens with, and hands them to assets/js/badges.js (data-bg-formats), which fills them for the others.

    <cipi-badges></cipi-badges>          the picker: style, theme, preview, the code in every format
    <cipi-badge-gallery></cipi-badge-gallery>   every badge, with its files
"""
from __future__ import annotations

import html
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LINK = "https://cipi.sh"
PATH = "/brand/badges/"
DEFAULT = ("regular", "lime")

# For the light & dark snippet: the badge for a light system theme, and the one for a dark one.
PAIRS = {"lime": ("lime", "dark"), "dark": ("light", "dark"), "light": ("light", "dark"),
         "outline": ("outline", "outline-white"), "outline-white": ("outline", "outline-white")}

# The background a badge is shown on, in the gallery and the picker's preview.
STAGE = {"lime": "paper", "dark": "dark", "light": "white", "outline": "tint", "outline-white": "photo"}
STAGES = [("white", "White"), ("paper", "Paper"), ("dark", "Dark"), ("tint", "Colour"), ("photo", "Photo")]

# id, tab, language shown, what it is for, template ({alt} {link} {svg} {png} {png2} {svg_light} {svg_dark} {w} {h})
FORMATS = [
    ("markdown", "Markdown", "markdown",
     "READMEs on GitHub, GitLab, Bitbucket, Gitea and Codeberg, and package pages on npm and Packagist.",
     "[![{alt}]({svg})]({link})"),
    ("html", "HTML", "html",
     "Any web page: a footer, an about page, a case study. The width and height keep the page still while the badge loads.",
     '<a href="{link}"><img src="{svg}" width="{w}" height="{h}" alt="{alt}"></a>'),
    ("picture", "Light & dark", "html",
     "The dark badge when the reader's system is dark, the light one otherwise. GitHub READMEs understand it, and so does any site.",
     '<a href="{link}">\n  <picture>\n    <source media="(prefers-color-scheme: dark)" srcset="{svg_dark}">\n'
     '    <img src="{svg_light}" width="{w}" height="{h}" alt="{alt}">\n  </picture>\n</a>'),
    ("inline", "Inline SVG", "html",
     "The badge inside your page: no request to cipi.sh, nothing for a strict Content-Security-Policy to block, no font needed.",
     ""),
    ("png", "PNG for e-mail", "html",
     "E-mail signatures, newsletters, slides and documents, which often refuse SVG: a PNG at twice the size, shown at its own, sharp on any screen.",
     '<a href="{link}"><img src="{png2}" width="{w}" height="{h}" alt="{alt}"></a>'),
    ("rst", "reStructuredText", "rst",
     "PyPI, Read the Docs and Sphinx.",
     ".. image:: {svg}\n   :target: {link}\n   :alt: {alt}"),
    ("asciidoc", "AsciiDoc", "asciidoc",
     "AsciiDoc READMEs and Antora sites.",
     "image:{svg}[{alt},link={link}]"),
    ("bbcode", "BBCode", "bbcode",
     "Forums, most of which take PNG only.",
     "[url={link}][img]{png}[/img][/url]"),
    ("url", "Image URLs", "text",
     "The files themselves: SVG, PNG, and PNG at twice the size.",
     "{svg}\n{png}\n{png2}"),
]


def esc(s: str) -> str:
    return html.escape(s, quote=True)


def manifest() -> dict:
    with open(os.path.join(ROOT, "brand", "badges", "index.json"), encoding="utf-8") as fh:
        return json.load(fh)


def find(m: dict, style: str, theme: str) -> dict:
    return next(b for b in m["badges"] if b["style"] == style and b["theme"] == theme)


def values(m: dict, style: str, theme: str) -> dict:
    b = find(m, style, theme)
    light, dark = PAIRS[theme]
    url = LINK + PATH
    return {"alt": m["alt"], "link": LINK, "w": b["width"], "h": b["height"],
            "svg": f"{url}{b['file']}.svg", "png": f"{url}{b['file']}.png", "png2": f"{url}{b['file']}-2x.png",
            "svg_light": f"{url}{find(m, style, light)['file']}.svg", "svg_dark": f"{url}{find(m, style, dark)['file']}.svg"}


def inline_svg(m: dict, style: str, theme: str) -> str:
    with open(os.path.join(ROOT, "brand", "badges", find(m, style, theme)["file"] + ".svg"), encoding="utf-8") as fh:
        svg = fh.read().strip()
    return f'<a href="{LINK}" style="display:inline-block;line-height:0">{svg}</a>'


def snippet(m: dict, fmt: str, style: str, theme: str) -> str:
    if fmt == "inline":
        return inline_svg(m, style, theme)
    tpl = next(f[4] for f in FORMATS if f[0] == fmt)
    return tpl.format(**values(m, style, theme))


# --------------------------------------------------------------------------- HTML

def picker_html() -> str:
    m = manifest()
    style, theme = DEFAULT
    b = find(m, style, theme)
    styles = "".join(
        f'<label class="bg-chip"><input type="radio" name="bg-style" value="{k}"{" checked" if k == style else ""}>'
        f'<span><b>{esc(v["name"])}</b><small>{v["height"]} px</small></span></label>'
        for k, v in m["styles"].items())
    themes = "".join(
        f'<label class="bg-chip"><input type="radio" name="bg-theme" value="{k}"{" checked" if k == theme else ""}>'
        f'<span><i class="bg-sw bg-sw--{k}" aria-hidden="true"></i><b>{esc(v["name"])}</b></span></label>'
        for k, v in m["themes"].items())
    stages = "".join(
        f'<button type="button" data-bg-stage="{k}" aria-pressed="{"true" if k == STAGE[theme] else "false"}">{n}</button>'
        for k, n in STAGES)
    tabs = "".join(
        f'<button type="button" role="tab" id="bg-tab-{f[0]}" aria-controls="bg-pane" aria-selected="{"true" if i == 0 else "false"}" '
        f'tabindex="{0 if i == 0 else -1}" data-bg-fmt="{f[0]}">{esc(f[1])}</button>'
        for i, f in enumerate(FORMATS))
    first = FORMATS[0]
    data = {"base": PATH, "link": LINK, "alt": m["alt"], "pairs": PAIRS, "stage": STAGE,
            "formats": [{"id": f[0], "lang": f[2], "note": f[3], "tpl": f[4]} for f in FORMATS],
            "badges": m["badges"]}
    return (
        f'<div class="bg-pick" data-badges=\'{esc(json.dumps(data, separators=(",", ":")))}\'>'
        f'<div class="bg-stage" data-bg-on="{STAGE[theme]}">'
        f'<a class="bg-stage-badge" href="{LINK}"><img data-bg-img src="{PATH}{b["file"]}.svg" width="{b["width"]}" height="{b["height"]}" alt="{esc(m["alt"])}"></a>'
        f'<div class="bg-stage-bgs" role="group" aria-label="Preview background">{stages}</div></div>'
        f'<div class="bg-opts">'
        f'<fieldset class="bg-opt"><legend>Style</legend><div class="bg-chips">{styles}</div></fieldset>'
        f'<fieldset class="bg-opt"><legend>Theme</legend><div class="bg-chips">{themes}</div></fieldset>'
        f'<p class="bg-files"><span>Files</span>'
        f'<a data-bg-dl="svg" href="{PATH}{b["file"]}.svg" download>SVG</a>'
        f'<a data-bg-dl="png" href="{PATH}{b["file"]}.png" download>PNG</a>'
        f'<a data-bg-dl="png2" href="{PATH}{b["file"]}-2x.png" download>PNG 2x</a>'
        f'<small data-bg-size>{b["width"]} × {b["height"]} px</small></p></div>'
        f'<div class="bg-code"><div class="bg-tabs" role="tablist" aria-label="Format">{tabs}</div>'
        f'<div class="code-block" id="bg-pane" role="tabpanel" aria-labelledby="bg-tab-{first[0]}">'
        f'<div class="code-block-header"><span class="code-block-lang" data-bg-lang>{first[2]}</span>'
        f'<button class="code-copy-btn" type="button">Copy</button></div>'
        f'<pre data-bg-code>{esc(snippet(m, first[0], style, theme))}</pre></div>'
        f'<p class="bg-note" data-bg-note>{esc(first[3])}</p></div>'
        f'</div>')


def gallery_html() -> str:
    m = manifest()
    out = []
    for style, s in m["styles"].items():
        cards = []
        for theme, t in m["themes"].items():
            b = find(m, style, theme)
            f = PATH + b["file"]
            cards.append(
                f'<figure class="bt bgl-item"><div class="bgl-prev bgl-prev--{STAGE[theme]}">'
                f'<img src="{f}.svg" width="{b["width"]}" height="{b["height"]}" alt="{esc(m["alt"])}: {esc(s["name"].lower())}, {esc(t["name"].lower())}" loading="lazy"></div>'
                f'<figcaption><b>{esc(t["name"])}</b><small>{esc(t["on"])}</small>'
                f'<span><a href="{f}.svg" download>SVG</a><a href="{f}.png" download>PNG</a><a href="{f}-2x.png" download>PNG 2x</a></span>'
                f'<button type="button" class="bgl-use" data-bg-use="{style} {theme}" hidden>Get the code</button></figcaption></figure>')
        out.append(f'<h3 id="badges-{style}">{esc(s["name"])}, {s["height"]} px</h3><p>{esc(s["use"])}.</p>'
                   f'<div class="bgl-grid">{"".join(cards)}</div>')
    return "".join(out)


def expand(body: str) -> tuple[str, bool]:
    used = "<cipi-badges></cipi-badges>" in body or "<cipi-badge-gallery></cipi-badge-gallery>" in body
    body = body.replace("<cipi-badges></cipi-badges>", picker_html() if "<cipi-badges></cipi-badges>" in body else "")
    body = body.replace("<cipi-badge-gallery></cipi-badge-gallery>", gallery_html() if "<cipi-badge-gallery></cipi-badge-gallery>" in body else "")
    return body, used


# --------------------------------------------------------------------------- Markdown (llms.py)

def picker_md() -> str:
    m = manifest()
    style, theme = DEFAULT
    parts = [f"The regular lime badge, {find(m, style, theme)['width']} × {find(m, style, theme)['height']} px, in every format:"]
    for f in FORMATS:
        if f[0] == "inline":
            continue
        parts.append(f"**{f[1]}.** {f[3]}\n\n```{f[2]}\n{snippet(m, f[0], style, theme)}\n```")
    parts.append(f"Any other badge: replace `{style}-{theme}` in the file name with a style "
                 f"({', '.join(m['styles'])}) and a theme ({', '.join(m['themes'])}). The list, with sizes: {LINK}{PATH}index.json")
    return "\n\n".join(parts)


def gallery_md() -> str:
    m = manifest()
    rows = ["| Style | Theme | Size | Files |", "| --- | --- | --- | --- |"]
    for b in m["badges"]:
        f = LINK + PATH + b["file"]
        rows.append(f"| {m['styles'][b['style']]['name']} | {m['themes'][b['theme']]['name']} | {b['width']} × {b['height']} | "
                    f"[SVG]({f}.svg) · [PNG]({f}.png) · [PNG 2x]({f}-2x.png) |")
    return "\n".join(rows)
