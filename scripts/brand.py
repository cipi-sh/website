#!/usr/bin/env python3
"""Cipi brand kit: every logo, icon, favicon, badge and social image, from one definition.

    python3 scripts/brand.py        (needs rsvg-convert, from librsvg: apt install librsvg2-bin / brew install librsvg)

Sources
  _source/brand/palette.json   the official colours (also shown on /docs/brand)
  _source/brand/wordmark.path  the "cipi" wordmark, Space Grotesk Bold converted to a path (no font needed)

Writes brand/ (SVG and PNG of every variant, colors.css, colors.json, cipi-brand-kit.zip) and the
site's favicons at the root. The mark: four square cells, one per isolated app; the active cell is
lime and holds the >_ prompt. Sharp corners, like the rest of the site.
"""
from __future__ import annotations

import io
import json
import os
import re
import shutil
import subprocess
import sys
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "_source", "brand")
OUT = os.path.join(ROOT, "brand")

PALETTE = json.load(open(os.path.join(SRC, "palette.json"), encoding="utf-8"))
C = {c["id"]: c["hex"] for group in PALETTE.values() for c in group}
INK, PAPER, LIME, TERM, NIGHT = C["ink"], C["paper"], C["lime"], C["terminal"], C["night"]
WHITE = "#FFFFFF"
WORDMARK = open(os.path.join(SRC, "wordmark.path"), encoding="utf-8").read().strip()
WM_X0, WM_X1, WM_Y1 = 86.12, 221.30, 81.93          # wordmark bounding box (x from 86.12 in the lockup)
FONT = "'Schibsted Grotesk', Inter, 'Helvetica Neue', Arial, sans-serif"
MONO = "'JetBrains Mono', 'DejaVu Sans Mono', Menlo, monospace"

# variant: (cells, signal cell, prompt, wordmark)  — "mono" and "white" knock the prompt out of the cell
VARIANTS = {
    "light": (INK, LIME, INK, INK),
    "dark": (PAPER, LIME, INK, PAPER),
    "mono": (INK, INK, None, INK),
    "white": (WHITE, WHITE, None, WHITE),
}
PROMPT = '<path d="M40 9 L47 16 L40 23" fill="none" stroke="{c}" stroke-width="4" stroke-linecap="square"/><rect x="49" y="20" width="8" height="4" fill="{c}"/>'


def mark_g(variant: str, uid: str = "m") -> str:
    """The mark in a 64×64 box (cells from 2 to 62)."""
    cells, signal, prompt, _ = VARIANTS[variant]
    out = []
    if prompt is None:  # one colour: the prompt is cut out of the active cell
        out.append(f'<defs><mask id="{uid}k" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">'
                   f'<rect width="64" height="64" fill="#fff"/>{PROMPT.format(c="#000")}</mask></defs>')
    out.append(f'<rect x="2" y="2" width="28" height="28" fill="{cells}"/>')
    out.append(f'<rect x="34" y="2" width="28" height="28" fill="{signal}"' + (f' mask="url(#{uid}k)"' if prompt is None else "") + "/>")
    out.append(f'<rect x="2" y="34" width="28" height="28" fill="{cells}"/><rect x="34" y="34" width="28" height="28" fill="{cells}"/>')
    if prompt:
        out.append(PROMPT.format(c=prompt))
    return "".join(out)


def svg(w: float, h: float, body: str, label: str = "Cipi", px: tuple[int, int] | None = None) -> str:
    pw, ph = px or (round(w), round(h))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:g} {h:g}" width="{pw}" height="{ph}" role="img" '
            f'aria-label="{label}">{body}</svg>\n')


def mark_svg(variant: str) -> str:
    return svg(64, 64, mark_g(variant))


def logo_svg(variant: str) -> str:
    """Horizontal lockup: the mark, then the wordmark; tops aligned."""
    wm = VARIANTS[variant][3]
    return svg(226, 82, f'<g>{mark_g(variant)}</g><path d="{WORDMARK}" fill="{wm}"/>')


def stacked_svg(variant: str) -> str:
    """Mark above the wordmark, centred: for square spaces."""
    wm = VARIANTS[variant][3]
    ww = WM_X1 - WM_X0
    w = ww
    mark_x = (w - 64) / 2
    body = (f'<g transform="translate({mark_x:.2f} 0)">{mark_g(variant)}</g>'
            f'<path d="{WORDMARK}" fill="{wm}" transform="translate({-WM_X0:.2f} 78)"/>')
    return svg(round(w, 2), 160, body)


def icon_svg(bg: str, variant: str, size: int = 512, scale: float = 0.56) -> str:
    """The mark centred on a square background: app icons, avatars, favicons."""
    s = size * scale / 64
    off = (size - 64 * s) / 2
    return svg(size, size, f'<rect width="{size}" height="{size}" fill="{bg}"/><g transform="translate({off:.2f} {off:.2f}) scale({s:.4f})">{mark_g(variant)}</g>')


# --------------------------------------------------------------------------- Cipi Desktop

# The same four cells: the active one holds a screen on its stand, where Cipi has the prompt. The
# app's own icons (cipi-sh/desktop, apps/desktop/src-tauri/icons/icon.svg) are drawn from it too.
SCREEN = '<path d="M38 6h20v14h-8v3h4v3H42v-3h4v-3h-8z" fill="{c}"/>'
# "DESKTOP" in square-cap strokes, in a 16×24 box: the letters of the Academy logo, and five more
TAG_GLYPHS = {"D": "M2 2H10L14 6V18L10 22H2Z", "E": "M14 2H2V22H14M2 12H11", "S": "M14 2H6L2 6V8L6 12H10L14 16V18L10 22H2",
              "K": "M2 2V22M14 2V5L7 12L14 19V22M2 12H7", "T": "M2 2H14M8 2V22", "O": "M6 2H10L14 6V18L10 22H6L2 18V6Z",
              "P": "M2 22V2H10L14 6V9L10 13H2"}


def desktop_mark_g(variant: str) -> str:
    cells, signal, glyph, _ = VARIANTS[variant]
    return (f'<rect x="2" y="2" width="28" height="28" fill="{cells}"/><rect x="34" y="2" width="28" height="28" fill="{signal}"/>'
            f'<rect x="2" y="34" width="28" height="28" fill="{cells}"/><rect x="34" y="34" width="28" height="28" fill="{cells}"/>'
            f'{SCREEN.format(c=glyph)}')


def desktop_logo_svg(variant: str) -> str:
    """The mark, the wordmark, and DESKTOP on a bar: the same lockup as the Academy's."""
    wm = VARIANTS[variant][3]
    bar, ink = (INK, LIME) if variant == "light" else (LIME, INK)
    word = "".join(f'<path transform="translate({250 + i * 27.3:.2f} 27.4) scale(1.3)" d="{TAG_GLYPHS[c]}"/>' for i, c in enumerate("DESKTOP"))
    return svg(448.6, 82, (
        f'<g>{desktop_mark_g(variant)}</g><path d="{WORDMARK}" fill="{wm}"/><rect x="238" y="22" width="208.6" height="42" fill="{bar}"/>'
        f'<g fill="none" stroke="{ink}" stroke-width="3.3" stroke-linejoin="miter" stroke-linecap="square">{word}</g>'), label="Cipi Desktop")


def desktop_icon_svg(bg: str, variant: str, size: int = 512, scale: float = 0.56) -> str:
    s = size * scale / 64
    off = (size - 64 * s) / 2
    return svg(size, size, (f'<rect width="{size}" height="{size}" fill="{bg}"/>'
                            f'<g transform="translate({off:.2f} {off:.2f}) scale({s:.4f})">{desktop_mark_g(variant)}</g>'), label="Cipi Desktop")


def favicon_svg() -> str:
    """Adaptive: ink cells on light browser chrome, paper cells on dark."""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Cipi"><style>.c{{fill:{INK}}}'
            f'@media (prefers-color-scheme:dark){{.c{{fill:{PAPER}}}}}</style>'
            f'<rect class="c" x="2" y="2" width="28" height="28"/><rect x="34" y="2" width="28" height="28" fill="{LIME}"/>'
            f'<rect class="c" x="2" y="34" width="28" height="28"/><rect class="c" x="34" y="34" width="28" height="28"/>'
            f'{PROMPT.format(c=INK)}</svg>\n')


# --------------------------------------------------------------------------- badges

# "deployed with cipi": four styles in five themes (/docs/badges). The words are outlines
# (_source/brand/badge-text.json, made by scripts/badge_text.py), so a badge needs no font and looks
# the same everywhere. Sharp corners, like the logo. brand/badge-deployed-with-cipi.svg, the first
# badge, stays where READMEs link it: it is the regular lime one, 166 x 28.
BADGE_TEXT = json.load(open(os.path.join(SRC, "badge-text.json"), encoding="utf-8"))
WM_W, WM_H = WM_X1 - WM_X0, WM_Y1                     # the wordmark: 135.18 x 81.93, baseline at 64
LIME_SOFT, MUTED_DARK, NIGHT_CARD = C["lime-soft"], "#B7C4BC", C["night-card"]

# pills: height, padding left, mark, gap mark-label, label (outline, size or fixed width), right padding, wordmark scale
BADGE_STYLES = {
    "small":   {"h": 20, "pad": 5,  "mark": 12, "gap": 5,  "label": "label-500", "size": 11.0, "mid": 6,  "wm": 0.150, "name": "Small",   "use": "Next to the other badges of a README: the height of shields.io's"},
    "regular": {"h": 28, "pad": 8,  "mark": 16, "gap": 7,  "label": "label", "width": 78.0, "mid": 9,  "wm": 0.200, "name": "Regular", "use": "The badge on its own: a README's first lines, a docs page"},
    "large":   {"h": 40, "pad": 12, "mark": 22, "gap": 10, "label": "label", "size": 15.0, "mid": 13, "wm": 0.280, "name": "Large",   "use": "A website's footer, a slide, a case study"},
    "card":    {"h": 56, "name": "Card", "use": "A footer or an about page: the mark, then DEPLOYED WITH over the wordmark"},
}
# themes: left (label) and right (wordmark) backgrounds, words, wordmark, mark variant, border, divider
BADGE_THEMES = {
    "lime":          {"left": INK,  "right": LIME,       "text": PAPER,      "wm": INK,   "mark": "dark",  "border": None,      "name": "Lime",
                      "card": {"bg": LIME, "text": INK, "wm": INK, "mark": "mono", "border": None},
                      "on": "Any background: the brand's own colours"},
    "dark":          {"left": TERM, "right": NIGHT_CARD, "text": MUTED_DARK, "wm": LIME,  "mark": "dark",  "border": "#2B3730", "name": "Dark",
                      "card": {"bg": TERM, "text": MUTED_DARK, "wm": PAPER, "mark": "dark", "border": "#2B3730"},
                      "on": "Dark pages and dark mode"},
    "light":         {"left": PAPER, "right": LIME_SOFT, "text": INK,        "wm": INK,   "mark": "light", "border": C["rule"],  "name": "Light",
                      "card": {"bg": PAPER, "text": C["muted"], "wm": INK, "mark": "light", "border": C["rule"]},
                      "on": "Light pages, white e-mails and documents"},
    "outline":       {"left": None, "right": None,       "text": INK,        "wm": INK,   "mark": "mono",  "border": INK,       "name": "Outline",
                      "card": {"bg": None, "text": INK, "wm": INK, "mark": "mono", "border": INK},
                      "on": "One colour, ink, on a transparent background: coloured pages, print"},
    "outline-white": {"left": None, "right": None,       "text": WHITE,      "wm": WHITE, "mark": "white", "border": WHITE,     "name": "Outline white",
                      "card": {"bg": None, "text": WHITE, "wm": WHITE, "mark": "white", "border": WHITE},
                      "on": "One colour, white, transparent: photos, dark and coloured backgrounds"},
}
BADGE_LABEL = "Deployed with Cipi"


def _n(v: float) -> str:
    return f"{v:.2f}".rstrip("0").rstrip(".")


def _words(key: str, x: float, baseline: float, scale: float, fill: str) -> str:
    return f'<path d="{BADGE_TEXT[key]["path"]}" fill="{fill}" transform="translate({_n(x)} {_n(baseline)}) scale({scale:.5f})"/>'


# The wordmark with two decimals: a badge draws it at a fifth of its size, the full precision is bytes.
def _dec2(m: re.Match) -> str:
    v = round(float(m.group()), 2)
    return _n(0.0 if v == 0 else v)


WORDMARK_2 = re.sub(r"-?\d+\.\d+(?:e-?\d+)?", _dec2, WORDMARK)


def _wordmark(x: float, top: float, scale: float, fill: str) -> str:
    return f'<path d="{WORDMARK_2}" fill="{fill}" transform="translate({_n(x)} {_n(top)}) scale({scale:g}) translate({-WM_X0:.2f} 0)"/>'


def _mark(variant: str, x: float, y: float, size: float, uid: str) -> str:
    return f'<g transform="translate({_n(x)} {_n(y)}) scale({size / 64:g})">{mark_g(variant, uid)}</g>'


def _frame(w: float, h: float, color: str | None) -> str:
    return f'<rect x=".5" y=".5" width="{_n(w - 1)}" height="{_n(h - 1)}" fill="none" stroke="{color}"/>' if color else ""


def _badge_svg(w: float, h: float, body: str) -> str:
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {_n(w)} {h}" width="{_n(w)}" height="{h}" role="img" '
            f'aria-label="{BADGE_LABEL}"><title>{BADGE_LABEL}</title>{body}</svg>\n')


def pill_svg(style: str, theme: str) -> tuple[str, float, int]:
    """[mark] deployed with | cipi"""
    st, th = BADGE_STYLES[style], BADGE_THEMES[theme]
    h, lab = st["h"], BADGE_TEXT[st["label"]]
    size = st["width"] * 1000 / lab["advance"] if "width" in st else st["size"]
    lw = lab["advance"] * size / 1000
    split = st["pad"] + st["mark"] + st["gap"] + lw + st["mid"]
    wmw = WM_W * st["wm"]
    right = wmw + 2 * (st["mid"] + 1.5)
    w = round(split + right, 1)
    body = []
    if th["left"]:
        body.append(f'<rect width="{_n(split)}" height="{h}" fill="{th["left"]}"/>')
    if th["right"]:
        body.append(f'<rect x="{_n(split)}" width="{_n(w - split)}" height="{h}" fill="{th["right"]}"/>')
    body.append(_mark(th["mark"], st["pad"], (h - st["mark"]) / 2, st["mark"], f"cipi-{style}-{theme}"))  # ids unique per badge: several can sit inline in one page
    body.append(_words(st["label"], st["pad"] + st["mark"] + st["gap"], h / 2 + 0.36 * size, size / 1000, th["text"]))
    body.append(_wordmark(split + (w - split - wmw) / 2, h / 2 - WM_H / 2 * st["wm"], st["wm"], th["wm"]))
    if th["border"]:
        body.append(_frame(w, h, th["border"]))
        if not th["left"] or th["left"] == th["right"] or theme == "dark":
            body.append(f'<path d="M{_n(split)} 0V{h}" stroke="{th["border"]}"/>')
    return _badge_svg(w, h, "".join(body)), w, h


def card_svg(theme: str) -> tuple[str, float, int]:
    """[mark]  DEPLOYED WITH
               cipi"""
    th = BADGE_THEMES[theme]["card"]
    h, pad, m = 56, 12, 32
    cap, cap_size, wm = BADGE_TEXT["caption"], 7.5, 0.30
    x = pad + m + 12
    w = round(x + max(cap["advance"] * cap_size / 1000, WM_W * wm) + 14, 1)
    body = []
    if th["bg"]:
        body.append(f'<rect width="{_n(w)}" height="{h}" fill="{th["bg"]}"/>')
    body.append(_mark(th["mark"], pad, pad, m, f"cipi-card-{theme}"))
    body.append(_words("caption", x, pad + cap["cap_height"] * cap_size / 1000, cap_size / 1000, th["text"]))
    body.append(_wordmark(x, pad + m - 64 * wm, wm, th["wm"]))
    body.append(_frame(w, h, th["border"]))
    return _badge_svg(w, h, "".join(body)), w, h


def badge(style: str, theme: str) -> tuple[str, float, int]:
    return card_svg(theme) if style == "card" else pill_svg(style, theme)


def badge_svg() -> str:
    """The first badge, at its old address: regular, lime."""
    return badge("regular", "lime")[0]


def cells_motif(x: float, y: float, cell: int = 120, gap: int = 14) -> str:
    ops = (1, .5, .25, .5, .85, .3, .6, .2, .4)
    out = []
    for i, o in enumerate(ops):
        r, c = divmod(i, 3)
        out.append(f'<rect x="{x + c * (cell + gap)}" y="{y + r * (cell + gap)}" width="{cell}" height="{cell}" fill="{LIME}" opacity="{o}"/>')
    return f'<g transform="rotate(8 {x + 200} {y + 200})">' + "".join(out) + "</g>"


def logo_g(variant: str, x: float, y: float, height: float) -> str:
    s = height / 82
    return f'<g transform="translate({x} {y}) scale({s:.4f})">{mark_g(variant, "s" + str(int(x)))}<path d="{WORDMARK}" fill="{VARIANTS[variant][3]}"/></g>'


def social_svg() -> str:
    """1280×640: GitHub social preview, link cards."""
    return svg(1280, 640, (
        f'<rect width="1280" height="640" fill="{TERM}"/>{cells_motif(880, -60)}'
        f'{logo_g("dark", 80, 72, 74)}'
        f'<text x="80" y="356" fill="{PAPER}" font-family="{FONT}" font-weight="800" font-size="74" letter-spacing="-2.2">Laravel &amp; PHP?</text>'
        f'<text x="80" y="440" fill="{LIME}" font-family="{FONT}" font-weight="800" font-size="74" letter-spacing="-2.2">Consider it deployed.</text>'
        f'<text x="80" y="506" fill="#B7C4BC" font-family="{FONT}" font-weight="500" font-size="28">The self-hosted deploy platform for PHP. Free and open source.</text>'
        f'<text x="80" y="580" fill="{LIME}" font-family="{MONO}" font-weight="500" font-size="24">cipi.sh</text>'), label="Cipi — Laravel &amp; PHP? Consider it deployed.")


def banner_svg() -> str:
    """1500×500: X/Twitter and LinkedIn headers, Telegram channel."""
    return svg(1500, 500, (
        f'<rect width="1500" height="500" fill="{TERM}"/>{cells_motif(1190, -30, 104, 12)}'
        f'{logo_g("dark", 96, 120, 64)}'
        f'<text x="96" y="296" fill="{PAPER}" font-family="{FONT}" font-weight="800" font-size="54" letter-spacing="-1.5">Laravel &amp; PHP? <tspan fill="{LIME}">Consider it deployed.</tspan></text>'
        f'<text x="96" y="352" fill="#B7C4BC" font-family="{FONT}" font-weight="500" font-size="26">The self-hosted deploy platform for PHP · cipi.sh</text>'), label="Cipi banner")


# --------------------------------------------------------------------------- output

def write(rel: str, text: str) -> str:
    path = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(text)
    return path


def png(src: str, dst: str, width: int, height: int | None = None) -> None:
    cmd = ["rsvg-convert", "-w", str(width)] + (["-h", str(height)] if height else []) + ["-o", os.path.join(ROOT, dst), os.path.join(ROOT, src)]
    subprocess.run(cmd, check=True)
    if shutil.which("optipng"):
        subprocess.run(["optipng", "-quiet", "-o2", os.path.join(ROOT, dst)], check=False)


def colors_css() -> str:
    lines = ["/* Cipi brand colours — https://cipi.sh/docs/brand */", ":root {"]
    for group in ("core", "support", "dark"):
        for c in PALETTE[group]:
            lines.append(f"    --cipi-{c['id']}: {c['hex']};  /* {c['name']}: {c['role']} */")
    lines.append("}")
    return "\n".join(lines) + "\n"


def readme() -> str:
    return """Cipi brand kit — https://cipi.sh/docs/brand

logo/    the horizontal logo (mark + wordmark), and the stacked one, for light and dark
         backgrounds, in one colour (ink) and in white. SVG and PNG.
mark/    the mark alone: favicons, avatars, small spaces. SVG and PNG from 64 to 1024 px.
icon/    the mark on a square background: app icons and profile pictures.
desktop/ Cipi Desktop: its logo, its mark (a screen in the lime cell) and its icon.
social/  a 1280x640 card (GitHub social preview, link previews) and a 1500x500 banner.
badge/   "deployed with cipi": small, regular, large and card, in five themes (lime, dark,
         light, outline, outline white), SVG and PNG at 1x and 2x. Snippets for Markdown,
         HTML and more: https://cipi.sh/docs/badges
colors/  the palette as CSS variables and JSON.

Use the full-colour logo where you can, the one-colour versions on photos or coloured
backgrounds. Keep clear space around it (at least one cell of the mark), don't recolour
the cells, rotate, stretch, round the corners or add effects. Write the name "Cipi" in text;
the lowercase "cipi" is the wordmark.

Typefaces: Schibsted Grotesk (text and headings), JetBrains Mono (code), both under the
SIL Open Font License. The wordmark is drawn from Space Grotesk Bold (OFL) and needs no font.
"""


def main() -> None:
    if not shutil.which("rsvg-convert"):
        sys.exit("rsvg-convert not found: apt install librsvg2-bin (or brew install librsvg)")
    os.makedirs(OUT, exist_ok=True)
    files: dict[str, str] = {}  # path in the kit -> path on the site

    def add(kit: str, rel: str) -> None:
        files[kit] = rel

    # marks
    for v in VARIANTS:
        name = "cipi-mark" + ("" if v == "light" else f"-{v}")
        write(f"brand/{name}.svg", mark_svg(v))
        add(f"mark/{name}.svg", f"brand/{name}.svg")
        for size in (64, 256, 1024):
            png(f"brand/{name}.svg", f"brand/{name}-{size}.png", size)
            add(f"mark/{name}-{size}.png", f"brand/{name}-{size}.png")
    png("brand/cipi-mark.svg", "brand/cipi-mark-512.png", 512)         # the Organization logo in JSON-LD
    add("mark/cipi-mark-512.png", "brand/cipi-mark-512.png")

    # logos
    for v in VARIANTS:
        sfx = "" if v == "light" else f"-{v}"
        write(f"brand/cipi-logo{sfx}.svg", logo_svg(v))
        write(f"brand/cipi-logo-stacked{sfx}.svg", stacked_svg(v))
        add(f"logo/cipi-logo{sfx}.svg", f"brand/cipi-logo{sfx}.svg")
        add(f"logo/cipi-logo-stacked{sfx}.svg", f"brand/cipi-logo-stacked{sfx}.svg")
        png(f"brand/cipi-logo{sfx}.svg", f"brand/cipi-logo{sfx}.png", 353, 128)      # the size READMEs used
        png(f"brand/cipi-logo{sfx}.svg", f"brand/cipi-logo{sfx}-1200.png", 1200)
        png(f"brand/cipi-logo-stacked{sfx}.svg", f"brand/cipi-logo-stacked{sfx}-800.png", 800)
        for p in (f"cipi-logo{sfx}.png", f"cipi-logo{sfx}-1200.png", f"cipi-logo-stacked{sfx}-800.png"):
            add(f"logo/{p}", f"brand/{p}")

    # app icons and avatars
    for name, bg, v in (("cipi-icon", TERM, "dark"), ("cipi-icon-light", PAPER, "light"), ("cipi-icon-lime", LIME, "mono")):
        write(f"brand/{name}.svg", icon_svg(bg, v))
        add(f"icon/{name}.svg", f"brand/{name}.svg")
        for size in (512, 1024):
            png(f"brand/{name}.svg", f"brand/{name}-{size}.png", size)
            add(f"icon/{name}-{size}.png", f"brand/{name}-{size}.png")

    # Cipi Desktop: logo, mark and icon
    for v in ("light", "dark"):
        sfx = "" if v == "light" else "-dark"
        for name, text, sizes in ((f"cipi-desktop{sfx}", desktop_logo_svg(v), (1200,)),
                                  (f"cipi-desktop-mark{sfx}", svg(64, 64, desktop_mark_g(v), label="Cipi Desktop"), (256, 1024))):
            write(f"brand/{name}.svg", text)
            add(f"desktop/{name}.svg", f"brand/{name}.svg")
            for size in sizes:
                png(f"brand/{name}.svg", f"brand/{name}-{size}.png", size)
                add(f"desktop/{name}-{size}.png", f"brand/{name}-{size}.png")
    for name, bg, v in (("cipi-desktop-icon", TERM, "dark"), ("cipi-desktop-icon-light", PAPER, "light")):
        write(f"brand/{name}.svg", desktop_icon_svg(bg, v))
        add(f"desktop/{name}.svg", f"brand/{name}.svg")
        for size in (512, 1024):
            png(f"brand/{name}.svg", f"brand/{name}-{size}.png", size)
            add(f"desktop/{name}-{size}.png", f"brand/{name}-{size}.png")

    # favicons: brand/favicon.svg (adaptive) and the PNGs the site's <head> uses
    write("brand/favicon.svg", favicon_svg())
    add("favicon/favicon.svg", "brand/favicon.svg")
    write("_source/brand/.favicon-light.svg", icon_svg(PAPER, "light", 64, 0.78))
    write("_source/brand/.favicon-dark.svg", icon_svg(NIGHT, "dark", 64, 0.78))
    for theme in ("light", "dark"):
        for size, name in ((48, f"favicon-{theme}.png"), (96, f"favicon-{theme}-96.png"), (192, f"favicon-{theme}-192.png")):
            png(f"_source/brand/.favicon-{theme}.svg", name, size)
            add(f"favicon/{name}", name)
    for f in ("_source/brand/.favicon-light.svg", "_source/brand/.favicon-dark.svg"):
        os.remove(os.path.join(ROOT, f))

    # badges: every style in every theme, SVG and PNG at 1x and 2x, and a manifest for /docs/badges
    write("brand/badge-deployed-with-cipi.svg", badge_svg())
    png("brand/badge-deployed-with-cipi.svg", "brand/badge-deployed-with-cipi.png", 332)
    manifest = []
    for style in BADGE_STYLES:
        for theme in BADGE_THEMES:
            name = f"deployed-with-cipi-{style}-{theme}"
            text, w, h = badge(style, theme)
            write(f"brand/badges/{name}.svg", text)
            png(f"brand/badges/{name}.svg", f"brand/badges/{name}.png", round(w))
            png(f"brand/badges/{name}.svg", f"brand/badges/{name}-2x.png", round(w * 2))
            for ext in (".svg", ".png", "-2x.png"):
                add(f"badge/{name}{ext}", f"brand/badges/{name}{ext}")
            manifest.append({"file": name, "style": style, "theme": theme, "width": round(w), "height": h})
    write("brand/badges/index.json", json.dumps({
        "alt": BADGE_LABEL, "link": "https://cipi.sh", "base": "https://cipi.sh/brand/badges/",
        "styles": {k: {"name": v["name"], "height": v["h"], "use": v["use"]} for k, v in BADGE_STYLES.items()},
        "themes": {k: {"name": v["name"], "on": v["on"]} for k, v in BADGE_THEMES.items()},
        "badges": manifest}, indent=1) + "\n")
    add("badge/index.json", "brand/badges/index.json")
    write("brand/cipi-social-1280x640.svg", social_svg())
    png("brand/cipi-social-1280x640.svg", "brand/cipi-social-1280x640.png", 1280)
    write("brand/cipi-banner-1500x500.svg", banner_svg())
    png("brand/cipi-banner-1500x500.svg", "brand/cipi-banner-1500x500.png", 1500)
    for p in ("cipi-social-1280x640.svg", "cipi-social-1280x640.png", "cipi-banner-1500x500.svg", "cipi-banner-1500x500.png"):
        add(f"social/{p}", f"brand/{p}")

    # colours
    write("brand/colors.css", colors_css())
    write("brand/colors.json", json.dumps(PALETTE, indent=2, ensure_ascii=False) + "\n")
    add("colors/colors.css", "brand/colors.css")
    add("colors/colors.json", "brand/colors.json")

    # the kit (fixed timestamps: the same inputs make the same zip)
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        def put(name: str, data: bytes) -> None:
            info = zipfile.ZipInfo("cipi-brand-kit/" + name, date_time=(2026, 11, 30, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, data)
        put("README.txt", readme().encode())
        for kit, rel in sorted(files.items()):
            put(kit, open(os.path.join(ROOT, rel), "rb").read())
    with open(os.path.join(OUT, "cipi-brand-kit.zip"), "wb") as fh:
        fh.write(buf.getvalue())
    print(f"brand: {len(files)} files, brand/cipi-brand-kit.zip ({len(buf.getvalue()) // 1024} KB)")


if __name__ == "__main__":
    main()
