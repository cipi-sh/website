#!/usr/bin/env python3
"""Cache-busting: run last, after the other build scripts.

Stylesheets, scripts and videos are cached for a long time (see _headers: /assets/* a day plus a week of
stale-while-revalidate, /video/* thirty days), but they keep their names when they change. So every reference to a
file under /assets/ (.css, .js) or /video/ (.mp4, .jpg, .vtt) in the built pages and in assets/js gets
?v=<the first 8 hex digits of the file's SHA-1>: a changed file is a new URL, an unchanged one stays cached.

- The modal player in assets/js/xv.js builds its URLs from an id: its `var V = {…};` map gets the version of every
  video in video/explainers/.
- Scripts that load other scripts (site.js, docs.js) are stamped after the scripts they load, so their own version
  follows.
- Absolute URLs (https://cipi.sh/video/…, in JSON-LD, the sitemap and the Markdown copies) stay as they are.

    python3 scripts/build.py && python3 scripts/content.py && python3 scripts/llms.py \\
        && python3 scripts/generate-sitemap.py && python3 scripts/stamp.py
"""
from __future__ import annotations

import glob
import hashlib
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = ("_source/", "scripts/", "netlify/", "node_modules/", ".git/")
REF = re.compile(r"""(?<=["'])(/(?:assets|video)/[A-Za-z0-9_./-]+\.(?:css|js|mp4|jpg|vtt))(?:\?v=[0-9a-f]{8})?(?=["'])""")
_hash: dict[str, str] = {}


def version(rel: str) -> str | None:
    path = os.path.join(ROOT, rel.lstrip("/"))
    if not os.path.isfile(path):
        return None
    if rel not in _hash:
        _hash[rel] = hashlib.sha1(open(path, "rb").read()).hexdigest()[:8]
    return _hash[rel]


def stamp_text(text: str) -> str:
    def r(m: re.Match) -> str:
        v = version(m.group(1))
        return f"{m.group(1)}?v={v}" if v else m.group(0)
    return REF.sub(r, text)


def rewrite(path: str, fn) -> bool:
    old = open(path, encoding="utf-8").read()
    new = fn(old)
    if new != old:
        open(path, "w", encoding="utf-8").write(new)
        _hash.pop("/" + os.path.relpath(path, ROOT).replace(os.sep, "/"), None)
    return new != old


def main() -> None:
    js_dir = os.path.join(ROOT, "assets", "js")
    # 1. the modal player's map of video versions
    vmap = {}
    for mp4 in sorted(glob.glob(os.path.join(ROOT, "video", "explainers", "*.mp4"))):
        vid = os.path.basename(mp4)[:-4]
        h = hashlib.sha1(open(mp4, "rb").read())
        jpg = mp4[:-4] + ".jpg"
        if os.path.exists(jpg):
            h.update(open(jpg, "rb").read())
        vmap[vid] = h.hexdigest()[:8]
    rewrite(os.path.join(js_dir, "xv.js"),
            lambda s: re.sub(r"var V = \{[^}]*\};", "var V = " + json.dumps(vmap, separators=(",", ":")) + ";", s, count=1))
    # 2. scripts: those that load no other script first, then the loaders (site.js, docs.js)
    scripts = sorted(glob.glob(os.path.join(js_dir, "*.js")))
    loaders = [p for p in scripts if re.search(r"['\"]/assets/js/[\w-]+\.js", open(p, encoding="utf-8").read())]
    changed = 0
    for p in [p for p in scripts if p not in loaders] + loaders:
        changed += rewrite(p, stamp_text)
    # 3. every built page
    pages = [p for p in glob.glob(os.path.join(ROOT, "**", "*.html"), recursive=True)
             if not os.path.relpath(p, ROOT).replace(os.sep, "/").startswith(SKIP)]
    n = sum(rewrite(p, stamp_text) for p in pages)
    print(f"stamp: {len(vmap)} videos, {changed} scripts and {n} of {len(pages)} pages updated")


if __name__ == "__main__":
    main()
