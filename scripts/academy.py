#!/usr/bin/env python3
"""Cipi Academy: the video tours of the shell and of the web panel (stdlib only).

Source: _source/academy/videos.json (title, files, chapters). Media: /video/cipi-academy-<id>.{mp4,jpg,vtt}.

Components, expanded by build.expand_components in docs, guides, landings and the home page:
  <cipi-academy video="shell"></cipi-academy>        the player, with its chapters beside it
  <cipi-academy-cta video="gui"></cipi-academy-cta>  a short callout that opens the video in the modal
Anything with data-academy-open="<id>" opens the modal player (assets/js/academy.js, loaded by site.js
on every page). This module also writes the chapter data into academy.js, the VideoObject JSON-LD
(with one Clip per chapter, for "key moments" in search) and the Markdown that stands in for a player.
"""
from __future__ import annotations

import html
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import seo  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://cipi.sh"
DATA = json.load(open(os.path.join(ROOT, "_source", "academy", "videos.json"), encoding="utf-8"))
VIDEOS = {v["id"]: v for v in DATA["videos"]}
ORDER = [v["id"] for v in DATA["videos"]]
JS = os.path.join(ROOT, "assets", "js", "academy.js")


def esc(s: str) -> str:
    return html.escape(str(s), quote=True)


def clock(sec: int) -> str:
    """651 -> 10:51, 67 -> 1:07, 3725 -> 1:02:05"""
    h, rest = divmod(int(sec), 3600)
    m, s = divmod(rest, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"


def iso(sec: int) -> str:
    m, s = divmod(int(sec), 60)
    return f"PT{m}M{s}S"


def spoken(sec: int) -> str:
    m, s = divmod(int(sec), 60)
    return f"{m} minutes {s} seconds" if s else f"{m} minutes"


def minutes(sec: int) -> str:
    return f"{round(sec / 60)} min"


# --------------------------------------------------------------------------- pieces of UI

PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>'
# The mark with a play button in the active cell (the brand mark holds the >_ prompt there)
MARK = ('<svg class="ac-mark" viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="28" height="28" fill="currentColor"/>'
        '<rect class="ac-mark-signal" x="34" y="2" width="28" height="28"/><rect x="2" y="34" width="28" height="28" fill="currentColor"/>'
        '<rect x="34" y="34" width="28" height="28" fill="currentColor"/><path d="M42 8.5v15L55 16z" fill="#14201A"/></svg>')
# "ACADEMY" in square-cap strokes, the same letters as brand/cipi-academy.svg
_GLYPHS = {"A": "M2 22V6L6 2H10L14 6V22M2 13H14", "C": "M14 2H6L2 6V18L6 22H14", "D": "M2 2H10L14 6V18L10 22H2Z",
           "E": "M14 2H2V22H14M2 12H11", "M": "M2 22V2L8 9L14 2V22", "Y": "M2 2V9L6 13H10L14 9V2M8 13V22"}
TAG = ('<svg class="ac-tag" viewBox="0 0 166 32" aria-hidden="true"><rect width="166" height="32"/><g fill="none" stroke-width="3.3" '
       'stroke-linecap="square">' + "".join(f'<path transform="translate({8 + i * 21} 4)" d="{_GLYPHS[c]}"/>' for i, c in enumerate("ACADEMY"))
       + "</g></svg>")


def logo_html(extra: str = "") -> str:
    return f'<span class="ac-logo{(" " + extra) if extra else ""}">{MARK}<b aria-hidden="true">cipi</b>{TAG}<span class="visually-hidden">Cipi Academy</span></span>'


def open_button(vid: str, *, cls: str = "ac-btn", label: str | None = None) -> str:
    """A link to the video's guide that opens the modal player instead, when JS runs."""
    v = VIDEOS[vid]
    text = label or f'<span class="ac-btn-k">Cipi Academy</span><span class="ac-btn-t">{esc(v["label"])}</span>'
    if label:
        cls += " ac-btn--one"
    return (f'<a class="{cls}" href="/guides/{v["guide"]}" data-academy-open="{vid}">'
            f'<span class="ac-btn-play">{PLAY}</span>{text}<span class="ac-btn-d">{clock(v["seconds"])}</span></a>')


def chapters_html(vid: str) -> str:
    v = VIDEOS[vid]
    items = "".join(
        f'<li><a href="/guides/{v["guide"]}#t={t}" data-academy-seek="{t}"><time datetime="{iso(t)}">{clock(t)}</time>'
        f'<span>{esc(name)}</span></a></li>' for t, name in v["chapters"])
    return f'<ol class="ac-chapters" aria-label="Chapters of the {esc(v["label"].lower())}">{items}</ol>'


def video_tag(vid: str, *, eager: bool = False) -> str:
    v = VIDEOS[vid]
    return (f'<video class="ac-video" data-academy-video="{vid}" controls playsinline preload="{"metadata" if eager else "none"}" '
            f'poster="{v["poster"]}" width="1280" height="720" aria-label="{esc(v["title"])}, {spoken(v["seconds"])}">'
            f'<source src="{v["file"]}" type="video/mp4">'
            f'<track kind="captions" src="{v["captions"]}" srclang="en" label="English">'
            f'<p>Your browser can\'t play this video. <a href="{v["file"]}">Download it (MP4)</a>.</p></video>')


def screen_html(vid: str) -> str:
    v = VIDEOS[vid]
    return (f'<div class="ac-screen">{video_tag(vid)}'
            f'<button class="ac-cover" type="button" data-academy-play aria-label="Play {esc(v["title"])}, {spoken(v["seconds"])}">'
            f'<span class="ac-cover-play">{PLAY}</span>'
            f'<span class="ac-cover-meta"><b>{esc(v["label"])}</b><small>{clock(v["seconds"])} · {len(v["chapters"])} chapters</small>'
            f'<small class="ac-cover-resume" hidden></small></span></button></div>')


def player_html(vid: str) -> str:
    """The inline player for guides and docs: the video, then its chapters beside it on a wide screen."""
    v = VIDEOS[vid]
    return (f'<figure class="ac-player" data-academy-player="{vid}">{screen_html(vid)}'
            f'<div class="ac-side"><div class="ac-side-h"><span>Chapters</span>'
            f'<button type="button" class="ac-theater" data-academy-open="{vid}">Watch in the theater</button></div>'
            f'{chapters_html(vid)}</div>'
            f'<figcaption>{logo_html("ac-logo--sm")} {esc(v["title"].split(": ", 1)[-1].capitalize())}, '
            f'{clock(v["seconds"])}. Captions in English. <a href="{v["file"]}" download>Download the MP4</a></figcaption></figure>')


def cta_html(vid: str) -> str:
    v = VIDEOS[vid]
    play = open_button(vid, cls="ac-btn ac-btn--solid", label=f'<span class="ac-btn-t">Play the {esc(v["label"].lower())}</span>')
    return (f'<aside class="ac-cta" aria-label="Cipi Academy video">'
            f'<a class="ac-cta-thumb" href="/guides/{v["guide"]}" data-academy-open="{vid}" tabindex="-1" aria-hidden="true">'
            f'<img src="{v["poster"]}" width="1280" height="720" alt="" loading="lazy" decoding="async"><span>{PLAY}</span></a>'
            f'<div class="ac-cta-body">{logo_html("ac-logo--sm")}<strong>Watch the {esc(v["label"].lower())}</strong>'
            f'<p>{esc(v["summary"])}</p>'
            f'<p class="ac-cta-actions">{play}'
            f'<a class="link-arrow" href="/guides/{v["guide"]}">Chapters and notes</a></p></div></aside>')


def footer_html() -> str:
    """For the site footer: the two tours, as buttons that open the modal."""
    return ('<div class="sf-academy">' + logo_html("ac-logo--sm") + '<p>Watch Cipi run: two narrated tours.</p><div class="sf-academy-btns">'
            + "".join(open_button(i) for i in ORDER) + "</div></div>")


def sidebar_html() -> str:
    """For the docs sidebar."""
    return ('<div class="side-academy">' + logo_html("ac-logo--sm") + "".join(
        f'<a href="/guides/{VIDEOS[i]["guide"]}" data-academy-open="{i}"><span class="ac-btn-play">{PLAY}</span>'
        f'{esc(VIDEOS[i]["label"])}<small>{clock(VIDEOS[i]["seconds"])}</small></a>' for i in ORDER) + "</div>")


def buttons_html() -> str:
    """Both tours as buttons (the home page hero)."""
    return '<div class="ac-btns">' + "".join(open_button(i) for i in ORDER) + "</div>"


def home_html() -> str:
    """The home page's Academy chapter: one row per tour, video and words alternating sides."""
    rows = []
    for n, vid in enumerate(ORDER):
        v = VIDEOS[vid]
        theater = open_button(vid, cls="ac-btn ac-btn--solid", label='<span class="ac-btn-t">Watch in the theater</span>')
        rows.append(
            f'<article class="ac-row{" ac-row--rev" if n % 2 else ""}" data-academy-player="{vid}" aria-labelledby="ac-{vid}-t">'
            f'<div class="ac-row-media">{screen_html(vid)}</div>'
            f'<div class="ac-row-copy"><p class="ac-row-k"><span>{esc(v["label"])}</span><span>{esc(v["kicker"])}</span>'
            f'<span>{clock(v["seconds"])}</span></p>'
            f'<h3 id="ac-{vid}-t">{esc(v["headline"])}</h3><p>{esc(v["summary"])}</p>'
            f'<div class="ac-row-ch"><div class="ac-row-ch-h">{len(v["chapters"])} chapters · pick one to jump there</div>{chapters_html(vid)}</div>'
            f'<div class="ac-row-actions">{theater}<a class="link-arrow" href="/guides/{v["guide"]}">Read the guide</a></div></div></article>')
    return '<div class="ac-rows">' + "".join(rows) + "</div>"


def expand(body: str) -> tuple[str, bool]:
    """Expand the Academy components in a page body. Returns the body and whether a player is on it."""
    n1 = n2 = 0
    body, n1 = re.subn(r'<cipi-academy video="(\w+)"></cipi-academy>', lambda m: player_html(m.group(1)), body)
    body, n2 = re.subn(r'<cipi-academy-cta video="(\w+)"></cipi-academy-cta>', lambda m: cta_html(m.group(1)), body)
    body = body.replace("<cipi-academy-home></cipi-academy-home>", home_html())
    body = body.replace("<cipi-academy-buttons></cipi-academy-buttons>", buttons_html())
    body = re.sub(r'<cipi-academy-button video="(\w+)"></cipi-academy-button>', lambda m: open_button(m.group(1)), body)
    body = body.replace("<cipi-academy-logo></cipi-academy-logo>", logo_html("ac-logo--lg"))
    return body, bool(n1 or n2)


# --------------------------------------------------------------------------- data for search engines and agents

def video_ld(vid: str, page_url: str | None = None) -> dict:
    """A schema.org VideoObject, with a Clip per chapter (Google shows them as key moments). Clips link to the
    video's guide, where #t=<seconds> starts the player there."""
    v = VIDEOS[vid]
    page_url = page_url or f'{SITE}/guides/{v["guide"]}'
    ends = [t for t, _ in v["chapters"][1:]] + [v["seconds"]]
    return {
        "@type": "VideoObject", "@id": f"{SITE}/video/cipi-academy-{vid}#video", "name": v["title"],
        "description": v["description"], "thumbnailUrl": [SITE + v["poster"]], "uploadDate": v["uploaded"] + "T09:00:00+00:00",
        "duration": iso(v["seconds"]), "contentUrl": SITE + v["file"],
        "inLanguage": "en", "isFamilyFriendly": True, "isAccessibleForFree": True,
        "author": {"@id": seo.PERSON_ID}, "publisher": {"@id": seo.ORG_ID}, "about": {"@id": seo.SOFTWARE_ID},
        "hasPart": [{"@type": "Clip", "name": name, "startOffset": t, "endOffset": end, "url": f"{page_url}#t={t}"}
                    for (t, name), end in zip(v["chapters"], ends)],
    }


def video_md(vid: str, page_url: str | None = None) -> str:
    v = VIDEOS[vid]
    base = page_url or f'{SITE}/guides/{v["guide"]}'
    lines = [f'**Video: [{v["title"]}]({SITE}{v["file"]})** ({clock(v["seconds"])}, English captions: {SITE}{v["captions"]})', "",
             v["summary"], "", "Chapters:", ""]
    lines += [f"- [{clock(t)}]({base}#t={t}) {name}" for t, name in v["chapters"]]
    return "\n".join(lines)


def md_components(block: str, base: str) -> str:
    """Markdown copies (scripts/llms.py): a player becomes the video's link and chapters, a callout a link."""
    block = re.sub(r'<cipi-academy video="(\w+)"></cipi-academy>', lambda m: "\x02" + video_md(m.group(1), base) + "\x02", block)
    block = re.sub(r'<cipi-academy-cta video="(\w+)"></cipi-academy-cta>', lambda m: "\x02" + (
        f'**Cipi Academy:** [{VIDEOS[m.group(1)]["title"]}]({SITE}/guides/{VIDEOS[m.group(1)]["guide"]}), '
        f'{clock(VIDEOS[m.group(1)]["seconds"])}. {VIDEOS[m.group(1)]["summary"]}') + "\x02", block)
    return block


# --------------------------------------------------------------------------- the modal's data, inside academy.js

def sync_js() -> bool:
    data = {i: {"label": VIDEOS[i]["label"], "title": VIDEOS[i]["title"], "summary": VIDEOS[i]["summary"],
                "seconds": VIDEOS[i]["seconds"], "file": VIDEOS[i]["file"], "poster": VIDEOS[i]["poster"],
                "captions": VIDEOS[i]["captions"], "guide": "/guides/" + VIDEOS[i]["guide"], "chapters": VIDEOS[i]["chapters"]}
            for i in ORDER}
    src = open(JS, encoding="utf-8").read()
    blob = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    new = re.sub(r"/\*academy:data\*/.*?/\*/academy:data\*/", lambda m: f"/*academy:data*/{blob}/*/academy:data*/", src, flags=re.S)
    new = re.sub(r"/\*academy:logo\*/.*?/\*/academy:logo\*/", lambda m: "/*academy:logo*/" + json.dumps(logo_html()) + "/*/academy:logo*/", new, flags=re.S)
    if new != src:
        open(JS, "w", encoding="utf-8").write(new)
        return True
    return False
