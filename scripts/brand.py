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


def favicon_svg() -> str:
    """Adaptive: ink cells on light browser chrome, paper cells on dark."""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Cipi"><style>.c{{fill:{INK}}}'
            f'@media (prefers-color-scheme:dark){{.c{{fill:{PAPER}}}}}</style>'
            f'<rect class="c" x="2" y="2" width="28" height="28"/><rect x="34" y="2" width="28" height="28" fill="{LIME}"/>'
            f'<rect class="c" x="2" y="34" width="28" height="28"/><rect class="c" x="34" y="34" width="28" height="28"/>'
            f'{PROMPT.format(c=INK)}</svg>\n')


def badge_svg() -> str:
    """"deployed with cipi", for READMEs and site footers (shields.io proportions, sharp corners)."""
    s = 16 / 64
    return svg(166, 28, (
        f'<rect width="166" height="28" fill="{INK}"/><rect x="118" width="48" height="28" fill="{LIME}"/>'
        f'<g transform="translate(8 6) scale({s})">{mark_g("dark", "b")}</g>'
        f'<text x="31" y="18.2" fill="{PAPER}" font-family="Verdana, DejaVu Sans, sans-serif" font-size="10.5" textLength="78" lengthAdjust="spacingAndGlyphs">deployed with</text>'
        f'<path d="{WORDMARK}" fill="{INK}" transform="translate(128.5 5.6) scale(0.2) translate({-WM_X0:.2f} 0)"/>'), label="Deployed with Cipi")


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
social/  a 1280x640 card (GitHub social preview, link previews) and a 1500x500 banner.
badge/   "deployed with cipi" for READMEs and site footers.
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

    # badge and social images
    write("brand/badge-deployed-with-cipi.svg", badge_svg())
    add("badge/badge-deployed-with-cipi.svg", "brand/badge-deployed-with-cipi.svg")
    png("brand/badge-deployed-with-cipi.svg", "brand/badge-deployed-with-cipi.png", 332)
    add("badge/badge-deployed-with-cipi.png", "brand/badge-deployed-with-cipi.png")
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
