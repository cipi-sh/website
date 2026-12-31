#!/usr/bin/env python3
"""Render the short courses of the Cipi Academy (69 seconds, a case read in the panel and in the shell).

    python3 _source/academy/render.py marketplace          # voice, picture, captions and poster of one course
    python3 _source/academy/render.py --stills marketplace # the end of each scene, as PNGs in the temporary folder

A course is storyboards/<id>.json: eight scenes, each with what is on the screen and what the voice says, in
English, with the Italian of the captions beside it. The number and the title come from videos.json. From it:

    video/cipi-academy-<id>.mp4       1920x1080 at 30 fps, the voice over a soft bed of our own (audio.bed)
    video/cipi-academy-<id>.vtt       the captions, timed on the voice; .it.vtt the same in Italian
    video/cipi-academy-<id>.jpg       the poster: the second screen of the course

The screens are the site's own images (img/gui/clip-*.webp, made by dev/screenshots.py --clips of the panel's
repository), and the output in the terminals is copied from a real server. course.html draws a scene as a function of
time; a scene is still once its entrance is over, so only the entrance is captured.

Needs ffmpeg, numpy, scipy, Pillow, playwright (CHROME= another browser) and kokoro-onnx with the voice's files in
the folder CIPI_VOICE= names: model.onnx and voices.npz of Kokoro-82M (Apache 2.0), https://github.com/thewh1teagle/kokoro-onnx.
"""
import io
import json
import os
import subprocess
import sys
import tempfile
import textwrap

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "_source", "explainers"))

W, H, FPS, SR = 1920, 1080, 30, 48000
STARTS = [0, 4, 14, 24, 34, 44, 54, 64, 69]         # the eight scenes, and the end
LEAD, TAIL, GAP = .29, .45, .22                      # silence before the voice of a scene, after it, between two sentences
VOICE, SPEED, UNDER, TARGET = "am_michael", 1.0, 14, -17.0
BAR = (132, 204, 22)


def course(vid: str) -> tuple[dict, dict]:
    meta = next(v for v in json.load(open(os.path.join(HERE, "videos.json"), encoding="utf-8"))["videos"] if v["id"] == vid)
    board = json.load(open(os.path.join(HERE, "storyboards", vid + ".json"), encoding="utf-8"))
    n, screens = f"Course {meta['number']}", 0
    for s in board["scenes"]:
        kind = s["type"]
        if kind == "title":
            s.update(title=meta["course"], sub=meta["headline"], crumb=[n, "GUI + CLI" if "GUI" in meta["label"] else "CLI", board["area"]])
        elif kind == "case":
            s.update(title=meta["headline"], crumb=[n, "The case"])
        elif kind == "screen":
            screens += 1
            s.update(crumb=[n, "Shell" if s.get("lines") else "GUI", f"0{screens} of 03"], path=s.get("path", meta["kicker"]))
            if s.get("image"):
                s["image"] = "../../img/gui/" + s["image"] + ".webp"
        elif kind == "shell":
            s.update(crumb=[n, "CLI", "Check over SSH"])
        elif kind == "answer":
            s.update(crumb=[n, "Check your answer"], question=meta["question"])
    assert len(board["scenes"]) == len(STARTS) - 1, vid
    return meta, board


# ---------------------------------------------------------------------------------------------------- the picture

async def scenes(board: dict, each) -> None:
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--no-sandbox", "--allow-file-access-from-files", "--force-color-profile=srgb"])
        page = await browser.new_page(viewport={"width": W, "height": H})
        await page.goto("file://" + os.path.join(HERE, "course.html"))
        for i, s in enumerate(board["scenes"]):
            await each(page, i, s, await page.evaluate("s => load(s)", {k: v for k, v in s.items() if k != "say"}))
        await browser.close()


async def shot(page, t: float) -> np.ndarray:
    from PIL import Image
    await page.evaluate("t => draw(t)", t)
    return np.asarray(Image.open(io.BytesIO(await page.screenshot())).convert("RGB")).copy()


async def picture(board: dict, path: str) -> None:
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                            "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-tune", "animation", "-threads", "2", "-pix_fmt", "yuv420p", "-level", "4.0", "-refs", "4",
                            "-vf", "scale=out_color_matrix=bt709", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", path], stdin=subprocess.PIPE)

    async def each(page, i, s, quiet):
        frame = None
        for f in range(STARTS[i] * FPS, STARTS[i + 1] * FPS):
            t = f / FPS - STARTS[i]
            if frame is None or t <= quiet + 1 / FPS:
                frame = await shot(page, t)
            if s["type"] in ("screen", "shell"):     # how far the course is
                frame[H - 8:, :round(W * f / (STARTS[-1] * FPS))] = BAR
            enc.stdin.write(frame.tobytes())
    await scenes(board, each)
    enc.stdin.close()
    assert enc.wait() == 0


# ------------------------------------------------------------------------------------------------------ the voice

def loudness(path: str) -> float:
    import re
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])


def speak(board: dict, path: str) -> list:
    """The whole narration as a WAV, and its cues: (start, end, English, Italian)."""
    import soundfile as sf
    from kokoro_onnx import Kokoro
    from scipy.signal import resample_poly
    folder = os.environ.get("CIPI_VOICE") or sys.exit("CIPI_VOICE=<folder with model.onnx and voices.npz>")
    voice = Kokoro(os.path.join(folder, "model.onnx"), os.path.join(folder, "voices.npz"))
    track, cues = np.zeros(STARTS[-1] * SR), []
    for i, s in enumerate(board["scenes"]):
        room = STARTS[i + 1] - STARTS[i] - LEAD - TAIL
        for speed in (SPEED, 1.04, 1.08, 1.12, 1.16):
            parts = []
            for line in s["say"]:
                a, sr = voice.create(line.get("said", line["en"]), voice=VOICE, speed=speed, lang="en-us")
                assert len(a) and np.isfinite(a).all(), line["en"]
                loud = np.flatnonzero(np.abs(a) > .01)
                parts.append(resample_poly(a[max(0, loud[0] - 400):loud[-1] + 1600], SR // sr, 1))
            length = sum(len(p) for p in parts) / SR + GAP * (len(parts) - 1)
            if length <= room:
                break
        else:
            sys.exit(f"scene {i + 1}: {length:.1f} s of voice in {room:.1f}")
        t = STARTS[i] + LEAD
        for k, (p, line) in enumerate(zip(parts, s["say"])):
            at = round(t * SR)
            track[at:at + len(p)] += p
            end = t + len(p) / SR
            cues.append([t, end + (GAP - .1 if k < len(parts) - 1 else min(.6, STARTS[i + 1] - end - .15)), line["en"], line["it"]])
            t = end + GAP
        print(f"   scene {i + 1}: {length:.1f} s of {room:.1f}, speed {speed}")
    sf.write(path, track * .9 / np.abs(track).max(), SR)
    return cues


def captions(cues: list, vid: str) -> None:
    clock = lambda t: f"{int(t // 3600):02}:{int(t // 60) % 60:02}:{t % 60:06.3f}"
    for col, ext in ((2, ".vtt"), (3, ".it.vtt")):
        out, n = ["WEBVTT", ""], 0
        for c in cues:
            lines = textwrap.wrap(c[col], 40)
            lines = textwrap.wrap(c[col], max(24, -(-len(c[col]) // len(lines)) + 5)) if len(lines) > 1 else lines
            groups = [lines[k:k + 2] for k in range(0, len(lines), 2)]
            total, t = sum(len(" ".join(g)) for g in groups), c[0]
            for g in groups:                         # a long sentence: two lines at a time, for as long as they take to say
                end = min(c[1], t + (c[1] - c[0]) * len(" ".join(g)) / total)
                n += 1
                out += [str(n), f"{clock(t)} --> {clock(end - .02 if g is not groups[-1] else end)}", *g, ""]
                t = end
        open(os.path.join(ROOT, "video", f"cipi-academy-{vid}{ext}"), "w", encoding="utf-8").write("\n".join(out))


async def main() -> None:
    from PIL import Image
    stills = "--stills" in sys.argv
    import audio
    for vid in [a for a in sys.argv[1:] if not a.startswith("-")]:
        meta, board = course(vid)
        if stills:
            async def still(page, i, s, quiet):
                Image.fromarray(await shot(page, quiet + 1)).save(os.path.join(tempfile.gettempdir(), f"academy-{vid}-{i + 1}.png"))
            await scenes(board, still)
            continue
        out = os.path.join(ROOT, "video", f"cipi-academy-{vid}")
        with tempfile.TemporaryDirectory() as tmp:
            said, bed, seen = (os.path.join(tmp, n) for n in ("voice.wav", "bed.wav", "seen.mp4"))
            captions(speak(board, said), vid)
            await picture(board, seen)
            style, seed = board["music"]
            audio.bed(bed, STARTS[-1] + .5, style, seed)
            up = TARGET - loudness(said)
            under = TARGET - UNDER - loudness(bed)
            graph = (f"[1:a]volume={up:.2f}dB,aformat=channel_layouts=stereo[n];[2:a]aresample={SR},volume={under:.2f}dB[m];[n]asplit=2[v][sc];"
                     "[m][sc]sidechaincompress=threshold=0.025:ratio=5:attack=40:release=800[d];"
                     f"[v][d]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95:level=0,afade=t=out:st={STARTS[-1] - .8:.1f}:d=0.8[a]")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", seen, "-i", said, "-i", bed, "-filter_complex", graph, "-map", "0:v:0", "-map", "[a]",
                            "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", str(SR), "-t", str(STARTS[-1]), "-movflags", "+faststart", out + ".mp4"], check=True)

        async def poster(page, i, s, quiet):
            if i == 3:
                Image.fromarray(await shot(page, quiet + 1)).resize((1280, 720), Image.LANCZOS).save(out + ".jpg", quality=88, optimize=True)
        await scenes(board, poster)
        print(f"academy {vid}: {os.path.getsize(out + '.mp4') / 1e6:.1f} MB, {style} under the voice")


if __name__ == "__main__":
    import asyncio
    asyncio.run(main())
