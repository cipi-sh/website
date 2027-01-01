#!/usr/bin/env python3
"""Cipi Academy: the introductory tours and short courses, stdlib only.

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
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import seo  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://cipi.sh"
DATA = json.load(open(os.path.join(ROOT, "_source", "academy", "videos.json"), encoding="utf-8"))
VIDEOS = {v["id"]: v for v in DATA["videos"]}
# Publication numbers also appear inside the videos. A learning path can change without renumbering them.
NUMBER = {v["id"]: v.get("number", i) for i, v in enumerate(DATA["videos"], 1)}
PATHS = json.loads((Path(ROOT) / "_source/academy/paths.json").read_text(encoding="utf-8"))
ORDER = [key for path in PATHS for key in path["videos"]]
TOPIC = {key: path for path in PATHS for key in path["videos"]}
INTRO = ("shell", "gui", "yml")
if sorted(ORDER) != sorted(VIDEOS):
    raise ValueError("Every Academy video must appear in one learning path")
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
    return " ".join(f"{n} {unit}{'s' if n != 1 else ''}" for n, unit in ((m, "minute"), (s, "second")) if n)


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
    """A link to the course on the Academy page that opens the modal player instead, when JS runs."""
    v = VIDEOS[vid]
    text = label or f'<span class="ac-btn-k">Cipi Academy</span><span class="ac-btn-t">{esc(v["label"])}</span>'
    if label:
        cls += " ac-btn--one"
    return (f'<a class="{cls}" href="/academy#{vid}" data-academy-open="{vid}">'
            f'<span class="ac-btn-play">{PLAY}</span>{text}<span class="ac-btn-d">{clock(v["seconds"])}</span></a>')


def chapters_html(vid: str) -> str:
    v = VIDEOS[vid]
    items = "".join(
        f'<li><a href="/guides/{v["guide"]}#t={t}" data-academy-seek="{t}"><time datetime="{iso(t)}">{clock(t)}</time>'
        f'<span>{esc(name)}</span></a></li>' for t, name in v["chapters"])
    return f'<ol class="ac-chapters" aria-label="Chapters of the {esc(v["label"].lower())}">{items}</ol>'


def video_tag(vid: str, *, eager: bool = False) -> str:
    v = VIDEOS[vid]
    it_track = (f'<track kind="captions" src="{v["captions_it"]}" srclang="it" label="Italiano">'
                if v.get("captions_it") else "")
    return (f'<video class="ac-video" data-academy-video="{vid}" controls playsinline preload="{"metadata" if eager else "none"}" '
            f'poster="{v["poster"]}" width="1280" height="720" aria-label="{esc(v["title"])}, {spoken(v["seconds"])}">'
            f'<source src="{v["file"]}" type="video/mp4">'
            f'<track kind="captions" src="{v["captions"]}" srclang="en" label="English">{it_track}'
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
    extra = (f' · <a href="{v["captions_it"]}" download>Italian captions</a>' if v.get("captions_it") else "")
    return (f'<figure class="ac-player" data-academy-player="{vid}">{screen_html(vid)}'
            f'<div class="ac-side"><div class="ac-side-h"><span>Chapters</span>'
            f'<button type="button" class="ac-theater" data-academy-open="{vid}">Watch in the theater</button></div>'
            f'{chapters_html(vid)}</div>'
            f'<figcaption>{logo_html("ac-logo--sm")} {esc(v["title"].split(": ", 1)[-1].split(" | ", 1)[-1])}, '
            f'{clock(v["seconds"])}. <a href="{v["file"]}" download>Download the MP4</a> · <a href="{v["captions"]}" download>English captions</a>{extra}</figcaption></figure>')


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


def sidebar_html() -> str:
    """For the docs sidebar."""
    return ('<div class="side-academy"><a class="side-academy-logo" href="/academy">' + logo_html("ac-logo--sm") + "</a>" + "".join(
        f'<a href="/academy#{i}" data-academy-open="{i}"><span class="ac-btn-play">{PLAY}</span>'
        f'{esc(VIDEOS[i]["label"])}<small>{clock(VIDEOS[i]["seconds"])}</small></a>' for i in INTRO) + "</div>")


def buttons_html() -> str:
    """The introductory tours as buttons (the quickstart hero)."""
    return '<div class="ac-btns">' + "".join(open_button(i) for i in INTRO) + "</div>"


WORDS = {2: "Two", 3: "Three", 4: "Four", 5: "Five", 6: "Six"}


def promo_html() -> str:
    """The home page's Academy band: a promo that sends people to /academy (no players on the home page)."""
    t = totals()
    tiles = "".join(
        f'<a class="ac-promo-tile" href="/academy#{vid}">'
        f'<img src="{VIDEOS[vid]["poster"]}" width="1280" height="720" alt="" loading="lazy" decoding="async">'
        f'<span class="ac-promo-play">{PLAY}</span>'
        f'<span class="ac-promo-cap"><small>Course {n:02d} · {clock(VIDEOS[vid]["seconds"])}</small><b>{esc(VIDEOS[vid]["course"])}</b></span></a>'
        for n, vid in enumerate(INTRO, 1))
    return (
        f'<div class="ac-promo">'
        f'<div class="ac-promo-copy"><a class="ac-promo-logo" href="/academy">{logo_html("ac-logo--lg")}</a>'
        f'<h2 id="academy-title">Learn Cipi by <span>watching it run.</span></h2>'
        f'<p>{WORDS.get(t["courses"], str(t["courses"]))} free video courses. Deploy an app from the shell or the panel, '
        f'then follow one issue through both. Seven paths pair short videos with exercises you can try on a test server.</p>'
        f'<ul class="ac-promo-stats"><li><b>{t["courses"]}</b> courses</li><li><b>{t["minutes"]}</b> minutes</li>'
        f'<li><b>{t["lessons"]}</b> lessons</li></ul>'
        f'<a class="btn btn-lime ac-promo-go" href="/academy">Open the Academy'
        f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>'
        f'<div class="ac-promo-reel">{tiles}</div></div>')


# --------------------------------------------------------------------------- the Academy page (/academy)

CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>'


def totals() -> dict:
    vs = [VIDEOS[i] for i in ORDER]
    sec = sum(v["seconds"] for v in vs)
    return {"courses": len(vs), "minutes": round(sec / 60), "lessons": sum(len(v["chapters"]) for v in vs),
            "modules": sum(len(v["modules"]) for v in vs)}


def stats_html() -> str:
    t = totals()
    items = [(t["courses"], "free courses"), (t["minutes"], "minutes"), (t["lessons"], "lessons"), (t["modules"], "modules")]
    return '<ul class="acp-stats">' + "".join(f"<li><b>{n}</b><span>{esc(l)}</span></li>" for n, l in items) + "</ul>"


def progress_html(vid: str, *, compact: bool = False) -> str:
    """Filled by academy.js from what this browser watched: lessons played to their end."""
    n = len(VIDEOS[vid]["chapters"])
    text = (f'<span class="acp-prog-t"><b class="acp-done">0</b>/{n} lessons</span>' if compact else
            f'<span class="acp-prog-t"><b class="acp-done">0</b> of {n} lessons watched · <span class="acp-pct">0%</span></span>')
    return f'<span class="acp-prog" data-academy-progress="{vid}">{text}<span class="acp-bar" aria-hidden="true"><i></i></span></span>'


def cards_html() -> str:
    """The hero's course cards: poster, title, length, progress."""
    out = []
    for vid in ("paneldeploy", "panelanalytics", "panelbalancers"):
        n = NUMBER[vid]
        v = VIDEOS[vid]
        out.append(
            f'<article class="acp-card">'
            f'<a class="acp-card-thumb" href="#{vid}" data-academy-open="{vid}" aria-label="Play course {n:02d}: {esc(v["course"])}">'
            f'<img src="{v["poster"]}" width="1280" height="720" alt="" decoding="async"{"" if not out else " loading=\"lazy\""}>'
            f'<span class="acp-card-play">{PLAY}</span><span class="acp-card-len">{clock(v["seconds"])}</span></a>'
            f'<div class="acp-card-b"><span class="acp-kick">{esc(v["label"])}</span>'
            f'<h2 class="acp-card-t"><a href="#{vid}">{esc(v["course"])}</a></h2>'
            f'<p>{len(v["chapters"])} lessons in {len(v["modules"])} modules</p>{progress_html(vid, compact=True)}</div></article>')
    exercises = sum(len(p["exercises"]) for p in PATHS)
    out.append('<div class="acp-labs"><a href="#shell">Your first server<small>Start course 01 ↓</small></a>'
               f'<a href="#practice">Try it yourself<small>{exercises} exercises ↓</small></a></div>')
    return '<div class="acp-cards">' + "".join(out) + "</div>"


def syllabus_html(vid: str) -> str:
    """One list for the player (lessons are its chapters), with a heading row at the start of each module."""
    v = VIDEOS[vid]
    ch = v["chapters"]
    starts = {m[0]: (k, m[1]) for k, m in enumerate(v["modules"])}
    bounds = [m[0] for m in v["modules"]] + [v["seconds"]]
    rows = []
    for i, (t, name) in enumerate(ch):
        if t in starts:
            k, title = starts[t]
            count = sum(1 for c in ch if bounds[k] <= c[0] < bounds[k + 1])
            rows.append(f'<li class="acp-mod"><span>Module {k + 1}</span><b>{esc(title)}</b>'
                        f'<small>{clock(bounds[k])}–{clock(bounds[k + 1])} · {count} {"lesson" if count == 1 else "lessons"}</small></li>')
        rows.append(f'<li><a href="/guides/{v["guide"]}#t={t}" data-academy-seek="{t}"><span class="acp-n">{i + 1:02d}</span>'
                    f'<time datetime="{iso(t)}">{clock(t)}</time><span class="acp-l">{esc(name)}</span>'
                    f'<i class="acp-st">{CHECK}</i></a></li>')
    return f'<ol class="ac-chapters acp-lessons" aria-label="Lessons of course: {esc(v["course"])}">{"".join(rows)}</ol>'


def question_html(video: dict) -> str:
    if "question" not in video:
        return ""
    return (f'<details class="acp-answer"><summary>{esc(video["question"])}</summary>'
            f'<p>{esc(video["answer"])}</p>'
            f'<a href="/guides/{video["guide"]}#t=44">Review the command at 0:44</a></details>')


def paths_html() -> str:
    # Take the title and the permanent link from the same heading the guide uses.
    exercises = {}
    for guide in (Path(ROOT) / "_source/guides").glob("cipi-academy-*-practice.md"):
        for no, title in re.findall(r"^## (\d+)\. (.+?) \{#note-\1\}", guide.read_text(encoding="utf-8"), re.M):
            exercises[int(no)] = (guide.stem, title)
    out = ['<div class="acp-paths">']
    for i, path in enumerate(PATHS, 1):
        out.append(f'<article class="acp-topic" id="path-{path["id"]}">'
                   f'<span class="acp-kick">Path {i:02d} · {len(path["videos"])} videos</span>'
                   f'<h3>{esc(path["title"])}</h3><p>{esc(path["intro"])}</p><ol>')
        for key in path["videos"]:
            v = VIDEOS[key]
            kind = "GUI + CLI" if "question" in v else ("GUI" if key == "gui" else "CLI")
            out.append(f'<li><a href="#{key}" data-course-link="{key}"><span>{esc(v["course"])}</span>'
                       f'<small>{kind}</small><time datetime="{iso(v["seconds"])}">{clock(v["seconds"])}</time></a></li>')
        out.append(f'</ol><details><summary>{len(path["exercises"])} exercises</summary>')
        for n in path["exercises"]:
            slug, title = exercises[n]
            out.append(f'<a href="/guides/{slug}#note-{n}"><small>{n}</small> {esc(title)}</a>')
        out.append('</details></article>')
    return "".join(out) + "</div>"


def course_html(vid: str) -> str:
    n = ORDER.index(vid) + 1
    topic = TOPIC[vid]
    v = VIDEOS[vid]
    languages = "English and Italian" if v.get("captions_it") else "English"
    learn = "".join(f"<li>{esc(x)}</li>" for x in v["learn"])
    nxt_id = ORDER[n] if n < len(ORDER) else None  # n is 1-based: ORDER[n] is the next course
    nxt = (f'<a class="link-arrow" href="#{nxt_id}">Next · {esc(VIDEOS[nxt_id]["course"])}</a>'
           if n < len(ORDER) else '<a class="link-arrow" href="#next">What to do next</a>')
    return (
        f'<section class="acp-course{" acp-course--alt" if n % 2 == 0 else ""}" id="{vid}" data-academy-player="{vid}" aria-labelledby="acp-{vid}-t">'
        f'<div class="page-w">'
        f'<header class="acp-course-h"><div><span class="acp-kick">{esc(topic["title"])} · {esc(v["label"])} · {NUMBER[vid]:02d}</span>'
        f'<h2 id="acp-{vid}-t">{esc(v["course"])}</h2><p>{esc(v["summary"])}</p></div>'
        f'<span class="acp-stamp" aria-hidden="true">{CHECK}Completed</span></header>'
        f'<ul class="acp-meta"><li>{clock(v["seconds"])}</li><li>{len(v["chapters"])} lessons</li><li>{len(v["modules"])} modules</li>'
        f'<li>{languages} captions</li><li>Free</li></ul>'
        f'<div class="acp-course-grid">'
        f'<div class="acp-stage"><div class="acp-screen">{screen_html(vid)}</div>'
        f'<div class="acp-under"><div class="acp-learn"><h3>What you\'ll learn</h3><ul>{learn}</ul></div>'
        f'<div class="acp-actions">{open_button(vid, cls="ac-btn ac-btn--solid", label='<span class="ac-btn-t">Watch in the theater</span>')}'
        f'<a class="link-arrow" href="/guides/{v["guide"]}">Notes for every lesson</a>{nxt}'
        f'<a class="link-arrow" href="#path-{topic["id"]}">Back to this path</a></div></div></div>'
        f'<aside class="acp-syl" aria-label="Syllabus"><div class="acp-syl-h"><b>Syllabus</b>{progress_html(vid)}</div>'
        f'{syllabus_html(vid)}<p class="acp-syl-f">A lesson is ticked once it has played to its end. Progress stays in this browser.</p></aside>'
        f'</div>{question_html(v)}</div></section>')


def page_ld(url: str) -> list[dict]:
    """The Academy page: a collection of the courses, each a VideoObject."""
    vids = [video_ld(i) for i in ORDER]
    return [{"@type": "CollectionPage", "@id": f"{url}#webpage", "url": url, "name": "Cipi Academy",
             "description": "Seven paths pair panel screens and shell commands with exercises, from the first deploy to recovery.",
             "inLanguage": "en", "isPartOf": {"@id": seo.WEBSITE_ID}, "about": {"@id": seo.SOFTWARE_ID},
             "breadcrumb": {"@id": f"{url}#breadcrumb"},
             "mainEntity": {"@type": "ItemList", "numberOfItems": len(vids), "itemListElement": [
                 {"@type": "ListItem", "position": k + 1, "item": {"@id": x["@id"]}} for k, x in enumerate(vids)]}}] + vids


def expand(body: str) -> tuple[str, bool]:
    """Expand the Academy components in a page body. Returns the body and whether a player is on it."""
    n1 = n2 = 0
    body, n1 = re.subn(r'<cipi-academy video="(\w+)"></cipi-academy>', lambda m: player_html(m.group(1)), body)
    body, n2 = re.subn(r'<cipi-academy-cta video="(\w+)"></cipi-academy-cta>', lambda m: cta_html(m.group(1)), body)
    body = body.replace("<cipi-academy-promo></cipi-academy-promo>", promo_html())
    body = body.replace("<cipi-academy-buttons></cipi-academy-buttons>", buttons_html())
    body = re.sub(r'<cipi-academy-button video="(\w+)"></cipi-academy-button>', lambda m: open_button(m.group(1)), body)
    body = body.replace("<cipi-academy-logo></cipi-academy-logo>", logo_html("ac-logo--lg"))
    body = body.replace("<cipi-academy-stats></cipi-academy-stats>", stats_html())
    body = body.replace("<cipi-academy-cards></cipi-academy-cards>", cards_html())
    if "<cipi-academy-paths>" in body:
        body = body.replace("<cipi-academy-paths></cipi-academy-paths>", paths_html())
    if "<cipi-academy-library>" in body:
        body = body.replace("<cipi-academy-library></cipi-academy-library>", "".join(course_html(i) for i in ORDER))
    body = re.sub(r'<cipi-academy-course video="(\w+)"></cipi-academy-course>', lambda m: course_html(m.group(1)), body)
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
    extra = f', Italian captions: {SITE}{v["captions_it"]}' if v.get("captions_it") else ""
    lines = [f'**Video: [{v["title"]}]({SITE}{v["file"]})** ({clock(v["seconds"])}, English captions: {SITE}{v["captions"]}{extra})', "",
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
    data = {i: {"number": f"{NUMBER[i]:02d}", "path": TOPIC[i]["title"], "label": VIDEOS[i]["label"], "course": VIDEOS[i]["course"], "title": VIDEOS[i]["title"], "summary": VIDEOS[i]["summary"],
                "seconds": VIDEOS[i]["seconds"], "file": VIDEOS[i]["file"], "poster": VIDEOS[i]["poster"],
                "captions": VIDEOS[i]["captions"], "captions_it": VIDEOS[i].get("captions_it"), "guide": "/guides/" + VIDEOS[i]["guide"], "chapters": VIDEOS[i]["chapters"]}
            for i in ORDER}
    src = open(JS, encoding="utf-8").read()
    blob = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    new = re.sub(r"/\*academy:data\*/.*?/\*/academy:data\*/", lambda m: f"/*academy:data*/{blob}/*/academy:data*/", src, flags=re.S)
    new = re.sub(r"/\*academy:logo\*/.*?/\*/academy:logo\*/", lambda m: "/*academy:logo*/" + json.dumps(logo_html()) + "/*/academy:logo*/", new, flags=re.S)
    if new != src:
        open(JS, "w", encoding="utf-8").write(new)
        return True
    return False
