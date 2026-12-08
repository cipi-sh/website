#!/usr/bin/env python3
"""Shared SEO helpers (stdlib only), used by build.py, content.py, llms.py and generate-sitemap.py.

- Real dates: `modified(*paths)` / `published(*paths)` read the Git history of the *source* files, so
  `dateModified`, `article:modified_time` and the sitemap's `<lastmod>` change only when a page's
  content does (a rebuild alone no longer marks every page as new). A source with uncommitted
  changes counts as modified today. Outside a Git checkout everything falls back to today.
- Entities: one schema.org graph shared by every page. The organisation, the website, the author
  and the software have stable `@id`s, so search engines and AI crawlers can tie every page to the
  same "Cipi" and the same author instead of seeing dozens of unrelated anonymous objects.
- Markdown twins: `md_url()` gives the address of the plain-Markdown copy of a page
  (`/docs/quickstart` → `/docs/quickstart.md`, `/docs/` → `/docs/index.html.md`, as llmstxt.org proposes).
"""
from __future__ import annotations

import json
import os
import subprocess
from datetime import date
from functools import lru_cache

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://cipi.sh"
TODAY = date.today().isoformat()

# --------------------------------------------------------------------------- dates from git


@lru_cache(maxsize=1)
def _history() -> tuple[dict[str, str], dict[str, str], frozenset[str]]:
    """(newest commit date per path, oldest commit date per path, paths with uncommitted changes)."""
    last: dict[str, str] = {}
    first: dict[str, str] = {}
    dirty: set[str] = set()
    try:
        log = subprocess.run(["git", "-C", ROOT, "log", "--format=@%cs", "--name-only", "--no-renames", "--", "."],
                             capture_output=True, text=True, check=True).stdout
        status = subprocess.run(["git", "-C", ROOT, "status", "--porcelain", "--untracked-files=all", "--", "."],
                                capture_output=True, text=True, check=True).stdout
    except (OSError, subprocess.CalledProcessError):
        return {}, {}, frozenset()
    day = TODAY
    for line in log.splitlines():
        if line.startswith("@"):
            day = line[1:]
        elif line:
            last.setdefault(line, day)  # newest first
            first[line] = day           # ends on the oldest
    for line in status.splitlines():
        p = line[3:].strip().strip('"')
        if " -> " in p:
            p = p.split(" -> ", 1)[1]
        dirty.add(p)
    return last, first, frozenset(dirty)


def _rel(p: str) -> str:
    return os.path.relpath(os.path.abspath(p if os.path.isabs(p) else os.path.join(ROOT, p)), ROOT).replace(os.sep, "/")


def modified(*paths: str) -> str:
    """Date (YYYY-MM-DD) of the newest change to any of `paths`; today if one is uncommitted or unknown."""
    last, _, dirty = _history()
    days = []
    for p in paths:
        r = _rel(p)
        if r in dirty or r not in last:
            return TODAY
        days.append(last[r])
    return max(days) if days else TODAY


def published(*paths: str) -> str:
    """Date of the first commit of the oldest of `paths` (today for a new file)."""
    _, first, _ = _history()
    days = [first[_rel(p)] for p in paths if _rel(p) in first]
    return min(days) if days else TODAY


# --------------------------------------------------------------------------- entities

ORG_ID = f"{SITE}/#organization"
WEBSITE_ID = f"{SITE}/#website"
SOFTWARE_ID = f"{SITE}/#software"
PERSON_ID = f"{SITE}/#andrea-pollastri"
LOGO = {"@type": "ImageObject", "@id": f"{SITE}/#logo", "url": f"{SITE}/brand/cipi-mark-512.png",
        "contentUrl": f"{SITE}/brand/cipi-mark-512.png", "width": 512, "height": 512, "caption": "Cipi"}

PERSON = {
    "@type": "Person", "@id": PERSON_ID, "name": "Andrea Pollastri", "url": "https://web.ap.it/",
    "jobTitle": "Creator and lead maintainer of Cipi",
    "knowsAbout": ["Laravel", "PHP", "Linux server administration", "DevOps", "Web application security"],
    "sameAs": ["https://github.com/andreapollastri", "https://web.ap.it/"],
}
ORG = {
    "@type": "Organization", "@id": ORG_ID, "name": "Cipi", "url": f"{SITE}/", "logo": LOGO, "image": {"@id": LOGO["@id"]},
    "description": "Cipi is a free, open-source (MIT) deploy platform for Ubuntu VPS servers: Laravel first, with WordPress, "
                   "Symfony and any PHP app beside it. A self-hosted alternative to Laravel Forge, Ploi and Vito Deploy.",
    "founder": {"@id": PERSON_ID},
    "sameAs": ["https://github.com/cipi-sh", "https://github.com/cipi-sh/cipi", "https://t.me/cipicloud", "https://www.youtube.com/@cipicloud"],
}
WEBSITE = {
    "@type": "WebSite", "@id": WEBSITE_ID, "url": f"{SITE}/", "name": "Cipi", "alternateName": ["cipi.sh", "Cipi deploy platform"],
    "description": "Docs, guides and comparisons for Cipi, the self-hosted deploy platform for Laravel and PHP.",
    "inLanguage": "en", "publisher": {"@id": ORG_ID},
}
# Short form of the software node; the home page carries the full description, features and FAQ.
SOFTWARE = {
    "@type": "SoftwareApplication", "@id": SOFTWARE_ID, "name": "Cipi", "url": f"{SITE}/",
    "applicationCategory": "DeveloperApplication", "applicationSubCategory": "Server management and deployment",
    "operatingSystem": "Ubuntu 24.04, Ubuntu 26.04", "license": "https://opensource.org/licenses/MIT",
    "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
    "codeRepository": "https://github.com/cipi-sh/cipi", "author": {"@id": PERSON_ID}, "publisher": {"@id": ORG_ID},
}
COMMON = [ORG, WEBSITE, PERSON, SOFTWARE]


def _strip_context(node):
    if isinstance(node, dict):
        return {k: _strip_context(v) for k, v in node.items() if k != "@context"}
    if isinstance(node, list):
        return [_strip_context(x) for x in node]
    return node


def jsonld(nodes: list[dict], *, common: bool = True, indent: str = "    ") -> str:
    """One `<script type="application/ld+json">` holding the page's nodes plus the shared entities."""
    graph = [_strip_context(n) for n in nodes]
    if common:
        have = {n.get("@id") for n in graph}
        graph += [n for n in COMMON if n["@id"] not in have]
    data = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False).replace("</", "<\\/")
    return f'{indent}<script type="application/ld+json">{data}</script>'


def breadcrumb(url: str, crumbs: list[tuple[str, str]]) -> dict:
    return {"@type": "BreadcrumbList", "@id": f"{url}#breadcrumb", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + h} for i, (n, h) in enumerate(crumbs)]}


def meta_desc(text: str, limit: int = 160) -> str:
    """A meta description that fits a search result (about 160 characters): long descriptions are cut at
    the last clause that fits, so the snippet ends on a full stop instead of an ellipsis. The full text is
    still used for Open Graph, JSON-LD, llms.txt and the page itself."""
    text = " ".join(text.split())
    if len(text) <= limit:
        return text
    head = text[: limit - 1]
    for sep in (", and ", "; ", " — ", ": ", ", "):
        k = head.rfind(sep)
        if k >= 90:
            return head[:k].rstrip(" ,;:—") + "."
    return head[: head.rfind(" ")].rstrip(" ,;:—") + "…"


# --------------------------------------------------------------------------- markdown twins

def md_path(path: str) -> str:
    """Site path of the Markdown copy of `path` (a canonical, extension-less page path)."""
    if path.endswith("/"):
        return path + "index.html.md"
    return path + ".md"


def md_url(path_or_url: str) -> str:
    p = path_or_url[len(SITE):] if path_or_url.startswith(SITE) else path_or_url
    return SITE + md_path(p or "/")


def md_link(path: str) -> str:
    return f'    <link rel="alternate" type="text/markdown" href="{md_path(path)}" title="This page as Markdown">'
