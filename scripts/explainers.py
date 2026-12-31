"""Videos: hand-drawn explainers ("kind": "explainer") and product demos of the terminal and the panel ("kind": "demo"),
each with its own music and sound effects; the captions are drawn in.

Source: _source/explainers/videos.json (title, page, summary, transcript, seconds, kind, music).
Media:  /video/explainers/<id>.mp4 and <id>.jpg, rendered from _source/explainers/ (see the README).

In a landing or docs fragment:
  <cipi-xv name="security"></cipi-xv>        an inline player (poster, then play with sound) and a one-line caption
  <cipi-xv name="security" auto></cipi-xv>   the same, playing muted in a loop while on screen; its button plays it with sound
  <cipi-xv name="security" bare></cipi-xv>   without the caption
  <cipi-xv-lib></cipi-xv-lib>                every video as cards that open the modal player, demos first, then explainers
  <cipi-xv-lib kind="demo"></cipi-xv-lib>    only the demos (or kind="explainer")
  <cipi-xv-demo name="demo-deploys"></cipi-xv-demo>   a demo with its title, summary and chapters beside the player
                                             (add flip to put the player on the left)
Any element with data-xv-open="<id>" opens the modal (assets/js/xv.js). The transcripts go to the JSON-LD and the
Markdown copies, not on the page.
"""
from __future__ import annotations

import html
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://cipi.sh"
VIDEOS: dict = json.load(open(os.path.join(ROOT, "_source", "explainers", "videos.json"), encoding="utf-8"))
PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'


def esc(s: str) -> str:
    return html.escape(s, quote=True)


def dur(sec: float) -> str:
    s = int(round(sec))
    return f"{s // 60}:{s % 60:02d}"


def iso(sec: float) -> str:
    s = int(round(sec))
    return f"PT{s // 60}M{s % 60}S"


def player(vid: str, auto: bool = False, caption: bool = True) -> str:
    v = VIDEOS[vid]
    mp4, jpg = f"/video/explainers/{vid}.mp4", f"/video/explainers/{vid}.jpg"
    label = "Watch with sound" if auto else f"Play · {dur(v.get('seconds', 0))}"
    cap = f'<figcaption><b>{esc(v["title"])}</b> {esc(v["summary"])}</figcaption>' if caption else ""
    return (f'<figure class="xv" data-xv="{vid}"{" data-xv-auto" if auto else ""}>'
            f'<div class="xv-frame"><img src="{jpg}" alt="{esc(v["title"])}: {esc(v["summary"])}" loading="lazy" width="1280" height="720">'
            f'<video data-src="{mp4}" poster="{jpg}" playsinline muted preload="none" aria-label="{esc(v["title"])}"></video>'
            f'<button class="xv-play" type="button"><span><i>{PLAY}</i>{label}</span></button></div>{cap}</figure>')


def chapters(vid: str) -> list[str]:
    """A demo's chapters, from its storyboard (_source/explainers/storyboards/<id>.js)."""
    f = os.path.join(ROOT, "_source", "explainers", "storyboards", vid + ".js")
    m = re.search(r"bootDemo\((\{.*\})\);", open(f, encoding="utf-8").read(), re.S) if os.path.exists(f) else None
    return [c["label"] for c in json.loads(m.group(1))["chapters"]] if m else []


def demo(vid: str, flip: bool = False) -> str:
    v = VIDEOS[vid]
    ch = "".join(f"<li>{esc(c)}</li>" for c in chapters(vid))
    head = (f'<div class="cp-demo{" cp-demo--flip" if flip else ""}"><div class="cp-demo-copy">'
            f'<span class="cp-kick">{kind_label(vid)} · {dur(v.get("seconds", 0))}</span><h3>{esc(v["title"])}</h3><p>{esc(v["summary"])}</p>')
    return head + (f'<ol class="cp-demo-ch">{ch}</ol>' if ch else "") + f'</div>{player(vid, caption=False)}</div>'


def kind_label(vid: str) -> str:
    if VIDEOS[vid].get("kind") != "demo":
        return "Explainer"
    if VIDEOS[vid].get("where"):  # a demo with both: "where" in videos.json
        return f"Demo · {VIDEOS[vid]['where']}"
    return "Demo · Web panel" if vid.startswith("demo-panel") else "Demo · Terminal"


def card(vid: str) -> str:
    v = VIDEOS[vid]
    return (f'<a class="xv-card" href="{v["page"]}" data-xv-open="{vid}" data-xv-title="{esc(v["title"])}">'
            f'<span class="xv-thumb"><img src="/video/explainers/{vid}.jpg" alt="" loading="lazy" width="1280" height="720">'
            f'<i class="xv-pl">{PLAY}</i><em class="xv-dur">{dur(v.get("seconds", 0))}</em></span>'
            f'<small class="xv-kind">{kind_label(vid)}</small><b>{esc(v["title"])}</b><span>{esc(v["summary"])}</span></a>')


def ids(kind: str = "") -> list[str]:
    return [k for k, v in VIDEOS.items() if not kind or v.get("kind", "explainer") == kind]


def lib(kind: str = "") -> str:
    if kind:
        return '<div class="xv-lib">' + "".join(card(k) for k in ids(kind)) + "</div>"
    return ('<h3 class="xv-lib-h">Product demos <span>The real terminal and the real panel, step by step</span></h3>' + lib("demo") +
            '<h3 class="xv-lib-h">Explainers <span>What Cipi does, drawn in a minute</span></h3>' + lib("explainer"))


def expand(body: str) -> tuple[str, list[str]]:
    used: list[str] = []

    def p(m: re.Match) -> str:
        used.append(m.group(1))
        attrs = m.group(2) or ""
        return player(m.group(1), auto=" auto" in attrs, caption=" bare" not in attrs)

    body = re.sub(r'<cipi-xv name="([\w-]+)"((?: \w+)*)></cipi-xv>', p, body)
    def l(m: re.Match) -> str:
        used.extend(ids(m.group(1) or ""))
        return lib(m.group(1) or "")
    body = re.sub(r'<cipi-xv-lib(?: kind="(demo|explainer)")?></cipi-xv-lib>', l, body)
    def d(m: re.Match) -> str:
        used.append(m.group(1))
        return demo(m.group(1), flip=" flip" in (m.group(2) or ""))
    body = re.sub(r'<cipi-xv-demo name="([\w-]+)"((?: \w+)*)></cipi-xv-demo>', d, body)
    body = re.sub(r'<cipi-xv-card name="([\w-]+)"></cipi-xv-card>', lambda m: (used.append(m.group(1)), card(m.group(1)))[1], body)
    return body, list(dict.fromkeys(used))


def ld(ids: list[str], uploaded: str) -> list[dict]:
    """schema.org VideoObject for each explainer on a page."""
    out = []
    for vid in ids:
        v = VIDEOS[vid]
        out.append({"@type": "VideoObject", "@id": f"{SITE}/video/explainers/{vid}#video", "name": v["title"],
                    "description": v["summary"], "thumbnailUrl": f"{SITE}/video/explainers/{vid}.jpg",
                    "contentUrl": f"{SITE}/video/explainers/{vid}.mp4", "uploadDate": uploaded,
                    "duration": iso(v.get("seconds", 0)), "inLanguage": "en", "transcript": v["transcript"],
                    "isFamilyFriendly": True})
    return out


def md(body: str) -> str:
    """For Markdown twins: a player becomes a link to the MP4 and its transcript."""
    def r(m: re.Match) -> str:
        v = VIDEOS[m.group(1)]
        return f'<p><a href="/video/explainers/{m.group(1)}.mp4">Video: {esc(v["title"])} ({dur(v.get("seconds", 0))})</a>. {esc(v["transcript"])}</p>'
    return re.sub(r'<figure class="xv" data-xv="([\w-]+)".*?</figure>', r, body, flags=re.S)
