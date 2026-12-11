#!/usr/bin/env python3
"""The words of the "deployed with cipi" badges, as outlines: _source/brand/badge-text.json.

    pip install fonttools brotli uharfbuzz
    python3 scripts/badge_text.py

Run it only when a badge's words or typeface change: scripts/brand.py reads the JSON and needs no font,
so every badge looks the same in a README, an e-mail or a PNG, whatever fonts the reader has (like the
wordmark in wordmark.path). Schibsted Grotesk, the brand typeface (SIL Open Font License), shaped with
HarfBuzz for its kerning, from the copies in _source/explainers/fonts.

Each entry: the path in font units (1000 per em, y down, baseline at 0), its advance and bounds.
"""
from __future__ import annotations

import io
import json
import os

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, "_source", "explainers", "fonts")
OUT = os.path.join(ROOT, "_source", "brand", "badge-text.json")

# id: (text, weight, tracking in thousandths of an em)
TEXTS = {
    "label": ("deployed with", 700, 0),        # the left half of the pill badges
    "label-500": ("deployed with", 500, 0),    # the small badge: lighter at 11 px
    "caption": ("DEPLOYED WITH", 700, 110),    # the card's small caps line
}


def load(weight: int) -> tuple[TTFont, bytes]:
    path = os.path.join(FONTS, f"schibsted-grotesk-latin-{weight}-normal.woff2")
    font = TTFont(path)
    font.flavor = None
    buf = io.BytesIO()
    font.save(buf)
    data = buf.getvalue()
    return TTFont(io.BytesIO(data)), data


def outline(text: str, weight: int, tracking: int) -> dict:
    font, data = load(weight)
    upm = font["head"].unitsPerEm
    k = 1000 / upm
    face = hb.Face(data)
    hbfont = hb.Font(face)
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(hbfont, buf, {"kern": True, "liga": False})
    glyphs = font.getGlyphSet()
    order = font.getGlyphOrder()
    pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v)))  # a unit is a hundredth of a pixel at badge sizes
    x = 0.0
    n = len(buf.glyph_infos)
    for i, (info, pos) in enumerate(zip(buf.glyph_infos, buf.glyph_positions)):
        name = order[info.codepoint]
        # font units -> 1000/em, flip y (SVG is y down), baseline at 0
        tp = TransformPen(pen, (k, 0, 0, -k, x + pos.x_offset * k, -pos.y_offset * k))
        glyphs[name].draw(tp)
        x += pos.x_advance * k + (tracking if i < n - 1 else 0)
    os2 = font["OS/2"]
    return {
        "text": text, "font": f"Schibsted Grotesk {weight}", "tracking": tracking,
        "advance": round(x, 1),
        "x_height": round(os2.sxHeight * k, 1), "cap_height": round(os2.sCapHeight * k, 1),
        "path": pen.getCommands(),
    }


def main() -> None:
    out = {key: outline(*spec) for key, spec in TEXTS.items()}
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(out, fh, indent=1, ensure_ascii=False)
        fh.write("\n")
    for key, v in out.items():
        print(f"{key}: {v['text']!r} {v['font']} advance {v['advance']} ({len(v['path'])} chars)")


if __name__ == "__main__":
    main()
