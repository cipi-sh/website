#!/usr/bin/env python3
"""Tell IndexNow search engines (Bing, Yandex, Seznam, Naver…) which pages changed (stdlib only).

Bing's index also feeds Copilot and ChatGPT search, so a page reaches AI answers sooner.
The key is public by design: https://cipi.sh/<KEY>.txt holds it to prove the site is ours.

    python3 scripts/indexnow.py                   # URLs added or changed in sitemap.xml since HEAD~1
    python3 scripts/indexnow.py --since <commit>  # … since a given commit
    python3 scripts/indexnow.py --all             # every URL in the sitemap
    python3 scripts/indexnow.py --dry-run         # print, don't send

Run by .github/workflows/indexnow.yml after each push to main that changes sitemap.xml.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOST = "cipi.sh"
KEY = "aca1f6b3875c39c4fb4ff3835fc81019"
ENDPOINT = "https://api.indexnow.org/indexnow"


def entries(xml: str) -> dict[str, str]:
    out = {}
    for block in re.findall(r"<url>(.*?)</url>", xml, re.S):
        loc = re.search(r"<loc>(.*?)</loc>", block)
        mod = re.search(r"<lastmod>(.*?)</lastmod>", block)
        if loc:
            out[loc.group(1).strip()] = mod.group(1).strip() if mod else ""
    return out


def previous(ref: str) -> dict[str, str] | None:
    try:
        xml = subprocess.run(["git", "-C", ROOT, "show", f"{ref}:sitemap.xml"], capture_output=True, text=True, check=True).stdout
    except (OSError, subprocess.CalledProcessError):
        return None
    return entries(xml)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--since", default="HEAD~1")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    if not os.path.exists(os.path.join(ROOT, f"{KEY}.txt")):
        print(f"missing key file {KEY}.txt", file=sys.stderr)
        return 1
    now = entries(open(os.path.join(ROOT, "sitemap.xml"), encoding="utf-8").read())
    before = None if a.all or set(a.since) <= {"0"} else previous(a.since)
    if before is None:
        urls = sorted(now)
        why = "every URL"
    else:
        urls = sorted(u for u, m in now.items() if before.get(u) != m)
        why = f"changed since {a.since}"
    print(f"indexnow: {len(urls)} URLs ({why})")
    if not urls:
        return 0
    for u in urls[:50]:
        print("  ", u)
    if a.dry_run:
        return 0
    body = json.dumps({"host": HOST, "key": KEY, "keyLocation": f"https://{HOST}/{KEY}.txt", "urlList": urls[:10000]}).encode()
    req = urllib.request.Request(ENDPOINT, data=body, method="POST", headers={"Content-Type": "application/json; charset=utf-8"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print(f"indexnow: HTTP {r.status}")
            return 0
    except urllib.error.HTTPError as e:
        # 200/202 are success; 422 means the URLs don't match the host or the key isn't live yet.
        print(f"indexnow: HTTP {e.code} {e.read()[:300]!r}", file=sys.stderr)
        return 0 if e.code in (200, 202) else 1


if __name__ == "__main__":
    sys.exit(main())
