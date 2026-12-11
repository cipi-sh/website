"""Explainer videos: short, silent, hand-drawn tours with the captions drawn in.

Source: _source/explainers/videos.json (title, page, summary, transcript, seconds).
Media:  /video/explainers/<id>.mp4 and <id>.jpg, rendered from _source/explainers/ (see its README).

In a landing or docs fragment:
  <cipi-xv name="security"></cipi-xv>        an inline player with caption and transcript
  <cipi-xv name="security" auto></cipi-xv>   the same, playing muted in a loop while on screen
  <cipi-xv-lib></cipi-xv-lib>                every video, as cards that open the modal player
Any element with data-xv-open="<id>" opens the modal (assets/js/xv.js).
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
    label = "Watch with controls" if auto else f"Play · {dur(v.get('seconds', 0))}"
    cap = ""
    if caption:
        cap = (f'<figcaption><span><b>{esc(v["title"])}</b> · {esc(v["summary"])}</span>'
               f'<span>{dur(v.get("seconds", 0))} · no sound needed · <a href="{mp4}">MP4</a></span></figcaption>'
               f'<details><summary>Transcript</summary><p>{esc(v["transcript"])}</p></details>')
    return (f'<figure class="xv" data-xv="{vid}"{" data-xv-auto" if auto else ""}>'
            f'<div class="xv-frame"><img src="{jpg}" alt="{esc(v["title"])}: {esc(v["summary"])}" loading="lazy" width="1280" height="720">'
            f'<video data-src="{mp4}" poster="{jpg}" playsinline muted preload="none" aria-label="{esc(v["title"])}"></video>'
            f'<button class="xv-play" type="button"><span><i>{PLAY}</i>{label}</span></button></div>{cap}</figure>')


def card(vid: str) -> str:
    v = VIDEOS[vid]
    return (f'<a class="xv-card" href="{v["page"]}" data-xv-open="{vid}" data-xv-title="{esc(v["title"])}">'
            f'<span class="xv-thumb"><img src="/video/explainers/{vid}.jpg" alt="" loading="lazy" width="1280" height="720">'
            f'<i class="xv-pl">{PLAY}</i><em class="xv-dur">{dur(v.get("seconds", 0))}</em></span>'
            f'<b>{esc(v["title"])}</b><span>{esc(v["summary"])}</span></a>')


def lib() -> str:
    return '<div class="xv-lib">' + "".join(card(k) for k in VIDEOS) + "</div>"


def expand(body: str) -> tuple[str, list[str]]:
    used: list[str] = []

    def p(m: re.Match) -> str:
        used.append(m.group(1))
        attrs = m.group(2) or ""
        return player(m.group(1), auto=" auto" in attrs, caption=" bare" not in attrs)

    body = re.sub(r'<cipi-xv name="([\w-]+)"((?: \w+)*)></cipi-xv>', p, body)
    if "<cipi-xv-lib></cipi-xv-lib>" in body:
        used.extend(VIDEOS.keys())
        body = body.replace("<cipi-xv-lib></cipi-xv-lib>", lib())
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
