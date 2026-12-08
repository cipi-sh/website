#!/usr/bin/env python3
"""Generate sitemap.xml from English HTML pages at the site root.

<lastmod> is the page's own modification date (article:modified_time, or the dateModified of its
JSON-LD), which the build takes from the Git history of the page's sources: it changes only when
the content does, so search engines can trust it. Screenshots shown on a page are listed as
<image:image> entries, and the Cipi Academy videos as <video:video> entries on their guide pages.
"""
from __future__ import annotations

import html
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import academy  # noqa: E402
import seo  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://cipi.sh"
SKIP_DIRS = {".git", "scripts", "netlify", "css", "_source", "assets", "img", "brand"}


def file_to_canon(path: Path) -> str | None:
    rel = path.relative_to(ROOT)
    if any(part in SKIP_DIRS or part.startswith(".") for part in rel.parts):
        return None
    name = rel.as_posix()
    if name.endswith("404.html"):
        return None
    head = path.read_text(encoding="utf-8", errors="ignore")[:4000]
    if 'name="robots" content="noindex' in head:
        return None
    if name == "index.html":
        return "/"
    if name.endswith("/index.html"):
        return "/" + name[: -len("index.html")]
    if name.endswith(".html"):
        return "/" + name[: -len(".html")]
    return None


def href(canon: str) -> str:
    if canon == "/":
        return f"{BASE}/"
    return f"{BASE}{canon}"


def priority_for(canon: str) -> tuple[str, str]:
    if canon == "/":
        return "1.0", "weekly"
    if canon in ("/alternatives", "/whats-new"):
        return "0.9", "weekly"
    if canon in ("/docs/", "/guides/"):
        return "0.9", "weekly"
    if canon.startswith("/docs/") or canon.startswith("/guides/"):
        return "0.8", "weekly"
    if canon.startswith("/alternative-to-") or canon == "/discovery":
        return "0.8", "monthly"
    return "0.8", "monthly"


def lastmod_of(path: Path) -> str:
    head = path.read_text(encoding="utf-8", errors="ignore")
    m = re.search(r'<meta property="article:modified_time" content="(\d{4}-\d{2}-\d{2})', head) or \
        re.search(r'<meta property="og:updated_time" content="(\d{4}-\d{2}-\d{2})', head) or \
        re.search(r'"dateModified": "(\d{4}-\d{2}-\d{2})', head)
    return m.group(1) if m else seo.modified(str(path))


def images_of(path: Path) -> list[tuple[str, str]]:
    """Content screenshots in <main> (light-theme copy only), as (absolute URL, alt)."""
    page = path.read_text(encoding="utf-8", errors="ignore")
    m = re.search(r"<main\b.*?</main>", page, re.S)
    out, seen = [], set()
    for tag in re.findall(r"<img\b[^>]*>", m.group(0) if m else ""):
        if 'class="shot-dark"' in tag:
            continue
        src = re.search(r'\ssrc="([^"]+)"', tag)
        alt = re.search(r'\salt="([^"]*)"', tag)
        if not src or not src.group(1).startswith("/img/"):
            continue
        u = BASE + src.group(1)
        if u not in seen:
            seen.add(u)
            out.append((u, html.unescape(alt.group(1)) if alt else ""))
    return out[:50]


# pages with a player: each guide has its tour, /academy has both
VIDEO_PAGES = {f"/guides/{v['guide']}": [v] for v in academy.VIDEOS.values()}
VIDEO_PAGES["/academy"] = [academy.VIDEOS[i] for i in academy.ORDER]


def video_entry(v: dict) -> list[str]:
    e = html.escape
    return ["    <video:video>",
            f"      <video:thumbnail_loc>{BASE}{v['poster']}</video:thumbnail_loc>",
            f"      <video:title>{e(v['title'])}</video:title>",
            f"      <video:description>{e(v['description'])}</video:description>",
            f"      <video:content_loc>{BASE}{v['file']}</video:content_loc>",
            f"      <video:duration>{v['seconds']}</video:duration>",
            f"      <video:publication_date>{v['uploaded']}T09:00:00+00:00</video:publication_date>",
            "      <video:family_friendly>yes</video:family_friendly>",
            "    </video:video>"]


def url_entry(canon: str, priority: str, freq: str, lastmod: str, images: list[tuple[str, str]]) -> str:
    loc = href(canon)
    lines = [
        "  <url>",
        f"    <loc>{loc}</loc>",
        f"    <lastmod>{lastmod}</lastmod>",
        f"    <changefreq>{freq}</changefreq>",
        f"    <priority>{priority}</priority>",
    ]
    for u, _alt in images:  # image:title/caption are deprecated by Google: the loc is enough
        lines += ["    <image:image>", f"      <image:loc>{html.escape(u)}</image:loc>", "    </image:image>"]
    if canon in VIDEO_PAGES:
        for v in VIDEO_PAGES[canon]:
            lines += video_entry(v)
    lines.append("  </url>")
    return "\n".join(lines)


def main() -> None:
    canons: dict[str, Path] = {}
    for path in sorted(ROOT.rglob("*.html")):
        c = file_to_canon(path)
        if c is not None:
            canons[c] = path

    def sort_key(c: str):
        pri, _ = priority_for(c)
        return (0 if c == "/" else 1, -float(pri), c)

    ordered = sorted(canons, key=sort_key)
    chunks = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
        '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"',
        '        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
    ]
    n_img = 0
    for canon in ordered:
        pri, freq = priority_for(canon)
        imgs = images_of(canons[canon])
        n_img += len(imgs)
        chunks.append(url_entry(canon, pri, freq, lastmod_of(canons[canon]), imgs))
    chunks.append("</urlset>")
    chunks.append("")
    out = ROOT / "sitemap.xml"
    out.write_text("\n".join(chunks), encoding="utf-8")
    print(f"Wrote {out} ({len(ordered)} URLs, {n_img} images)")


if __name__ == "__main__":
    main()
