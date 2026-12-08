#!/usr/bin/env python3
"""A small HTML → Markdown converter (stdlib only) for the Markdown copies of hand-built pages
(home and product landings). It keeps the text a reader or a language model needs: headings,
paragraphs, lists, links, code, tables and FAQ blocks. Decoration (SVG, buttons, animated demos,
aria-hidden parts) is dropped.
"""
from __future__ import annotations

import html
import re
from html.parser import HTMLParser

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}
SKIP_TAGS = {"script", "style", "svg", "button", "noscript", "template", "form", "input", "select", "textarea",
             "dialog", "iframe", "kbd"}
# Animated demos and UI chrome: they read as noise once flattened to text.
SKIP_CLASSES = {"hero-stage", "bz", "term-bar", "copy-btn", "lp-crumbs", "crumbs", "share", "lp-visual-bar",
                "gui-shot-bar", "shot-dark", "sr-only", "visually-hidden",
                # Academy page: per-browser progress, thumbnails and step numbers mean nothing in a text copy
                "acp-prog", "acp-card-thumb", "acp-step-n", "acp-n", "acp-syl-f", "ac-cover"}
BR = "\x00"
BLOCK = {"p", "div", "section", "article", "header", "footer", "main", "aside", "nav", "ul", "ol", "li", "h1", "h2",
         "h3", "h4", "h5", "h6", "pre", "table", "thead", "tbody", "tr", "details", "summary", "blockquote", "figure",
         "figcaption", "dl", "dt", "dd", "hr", "video"}


class Node:
    __slots__ = ("tag", "attrs", "children")

    def __init__(self, tag: str, attrs: dict[str, str]):
        self.tag, self.attrs, self.children = tag, attrs, []

    @property
    def classes(self) -> set[str]:
        return set((self.attrs.get("class") or "").split())


class _Tree(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.root = Node("root", {})
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        n = Node(tag, {k: (v or "") for k, v in attrs})
        self.stack[-1].children.append(n)
        if tag not in VOID:
            self.stack.append(n)

    def handle_startendtag(self, tag, attrs):
        self.stack[-1].children.append(Node(tag, {k: (v or "") for k, v in attrs}))

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        self.stack[-1].children.append(data)


def _join(parts) -> str:
    """Concatenate inline pieces; adjacent elements with no space between them (badges, link rows) get one."""
    out = ""
    prev_node = False
    for is_node, t in parts:
        if (out and t and (is_node or prev_node) and not out[-1].isspace() and not t[0].isspace()
                and re.match(r"[\w*\[`]", t) and re.search(r"[\w*)\]`]$", out)):
            out += " "
        out += t
        prev_node = is_node and bool(t)
    return out


def _plain(n) -> str:
    if isinstance(n, str):
        return n
    parts = [_plain(c) for c in n.children if isinstance(c, str) or not _skip(c)]
    return " ".join(p for p in parts if p) if any(isinstance(c, Node) for c in n.children) else "".join(parts)


def _skip(n: Node) -> bool:
    return (n.tag in SKIP_TAGS or n.attrs.get("aria-hidden") == "true" or "hidden" in n.attrs
            or bool(n.classes & SKIP_CLASSES))


def _has_block(n: Node) -> bool:
    return any(isinstance(c, Node) and not _skip(c) and (c.tag in BLOCK or _has_block(c)) for c in n.children)


class Converter:
    def __init__(self, site: str, base: str):
        self.site, self.base = site, base

    def href(self, h: str) -> str:
        if h.startswith("#"):
            return self.base + h
        if h.startswith("/"):
            return self.site + h
        return h

    # ---- inline
    def inline(self, n, pre: bool = False) -> str:
        if isinstance(n, str):
            return n if pre else re.sub(r"\s+", " ", n)
        if _skip(n):
            return ""
        t = n.tag
        if t == "br":
            return BR
        if t == "img":
            alt = n.attrs.get("alt", "").strip()
            return f"![{alt}]({self.href(n.attrs.get('src', ''))})" if alt else ""
        if t == "code" and not pre:
            inner = re.sub(r"\s+", " ", _plain(n)).strip()
            return f"`{inner}`" if inner else ""
        inner = "".join(self.inline(c, pre) for c in n.children) if pre else \
            _join((isinstance(c, Node), self.inline(c)) for c in n.children)
        if t in ("strong", "b") and inner.strip():
            return f"**{inner.strip()}**"
        if t in ("em", "i") and inner.strip():
            return f"*{inner.strip()}*"
        if t == "a" and n.attrs.get("href") and inner.strip():
            return f"[{inner.strip()}]({self.href(n.attrs['href'])})"
        return inner

    def text(self, n) -> str:
        return re.sub(r"\s+", " ", self.inline(n).replace(BR, " ")).strip()

    # ---- blocks
    def blocks(self, n: Node) -> list[str]:
        out: list[str] = []
        buf: list[str] = []

        def flush():
            s = re.sub(r"\s+", " ", "".join(buf)).replace(BR, "\n").strip()
            s = re.sub(r" *\n *", "\n", s)
            if s:
                out.append(s)
            buf.clear()

        def glue(piece: str) -> None:
            # Badges and link rows are often adjacent elements with no space between them.
            if buf and piece and not buf[-1][-1:].isspace() and not piece[:1].isspace() \
                    and re.match(r"[\w*\[`]", piece) and re.search(r"[\w*)\]`]$", buf[-1]):
                buf.append(" ")
            buf.append(piece)

        prev_node = False
        for c in n.children:
            if isinstance(c, str):
                if prev_node and c[:1].isalnum():
                    glue(c)
                else:
                    buf.append(c)
                prev_node = False
                continue
            if _skip(c):
                continue
            prev_node = True
            if c.tag == "a" and c.attrs.get("href") and _has_block(c):
                flush()
                parts = [p for p in (self.text(x) for x in c.children if isinstance(x, Node) or str(x).strip()) if p]
                if parts:
                    first, rest = parts[0].strip("*"), " ".join(parts[1:])
                    out.append(f"- [{first}]({self.href(c.attrs['href'])})" + (f": {rest}" if rest else ""))
                continue
            if c.tag in BLOCK or _has_block(c):
                flush()
                out.extend(self.block(c))
            else:
                glue(self.inline(c))
        flush()
        return out

    def block(self, n: Node) -> list[str]:
        t = n.tag
        if re.fullmatch(r"h[1-6]", t):
            s = self.text(n)
            return [("#" * int(t[1])) + " " + s] if s else []
        if t == "pre":
            code = "".join(self.inline(c, pre=True) for c in n.children).strip("\n")
            return ["```\n" + html.unescape(code) + "\n```"] if code.strip() else []
        if t in ("ul", "ol"):
            items = []
            k = 0
            for c in n.children:
                if isinstance(c, Node) and c.tag == "li" and not _skip(c):
                    body = " ".join(b.replace("\n", " ") for b in self.blocks(c)).strip()
                    if body:
                        k += 1
                        items.append((f"{k}. " if t == "ol" else "- ") + body.lstrip("- "))
            return ["\n".join(items)] if items else []
        if t == "table":
            rows = []
            for tr in self._find(n, "tr"):
                cells = [self.text(td).replace("|", "\\|") for td in tr.children if isinstance(td, Node) and td.tag in ("td", "th")]
                if cells:
                    rows.append(cells)
            if not rows:
                return []
            w = max(len(r) for r in rows)
            rows = [r + [""] * (w - len(r)) for r in rows]
            lines = ["| " + " | ".join(rows[0]) + " |", "|" + " --- |" * w] + ["| " + " | ".join(r) + " |" for r in rows[1:]]
            return ["\n".join(lines)]
        if t == "details":
            summary = next((c for c in n.children if isinstance(c, Node) and c.tag == "summary"), None)
            rest = Node("div", {})
            rest.children = [c for c in n.children if c is not summary]
            q = self.text(summary) if summary else ""
            return ([f"### {q}"] if q else []) + self.blocks(rest)
        if t == "blockquote":
            return ["\n".join("> " + ln for ln in "\n\n".join(self.blocks(n)).split("\n"))]
        if t == "hr":
            return []
        if t == "video":  # a link to the file stands in for the player
            src = next((c.attrs.get("src", "") for c in self._find(n, "source")), "") or n.attrs.get("src", "")
            label = n.attrs.get("aria-label") or "Video"
            return [f"Video: [{label}]({self.href(src)})"] if src else []
        if t == "figure":
            return self.blocks(n)
        if t == "figcaption":
            s = self.text(n)
            return [f"*{s}*"] if s else []
        return self.blocks(n)

    def _find(self, n: Node, tag: str):
        for c in n.children:
            if isinstance(c, Node):
                if c.tag == tag:
                    yield c
                else:
                    yield from self._find(c, tag)


def convert(fragment: str, *, site: str, base: str) -> str:
    p = _Tree()
    p.feed(fragment)
    md = "\n\n".join(b for b in Converter(site, base).blocks(p.root) if b.strip())
    return re.sub(r"\n{3,}", "\n\n", md).strip() + "\n"


def main_of(page: str) -> str:
    m = re.search(r'<main\b[^>]*>(.*)</main>', page, re.S)
    return m.group(1) if m else page
