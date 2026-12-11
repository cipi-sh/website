#!/usr/bin/env python3
"""Render the explainer videos: hand-drawn, silent, captions drawn in.

    python3 _source/explainers/render.py                  # every video in videos.json
    python3 _source/explainers/render.py security serverless
    python3 _source/explainers/render.py security --stills 3,12,20   # a few frames to look at, in /tmp

Each storyboard (storyboards/<id>.js) draws frame by frame on a canvas with engine.js. The page is filmed by
stepping its clock and taking JPEG frames, piped to ffmpeg: video/explainers/<id>.mp4 (H.264, 1280x720, 30 fps)
and its poster video/explainers/<id>.jpg (the frame at "poster" seconds in videos.json). Needs Playwright with
Chrome (CHROME=/path/to/chrome) and ffmpeg. Then run scripts/build.py: it reads "seconds" from videos.json,
which this script updates.
"""
import asyncio, base64, functools, http.server, json, os, subprocess, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, "video", "explainers")
META = os.path.join(HERE, "videos.json")


def serve() -> int:
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    handler = functools.partial(Quiet, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv.server_address[1]


async def render(pg, vid: str, meta: dict, stills: list[float] | None) -> None:
    await pg.goto(f"{BASE}/_source/explainers/video.html?v={vid}")
    await pg.wait_for_function("window.READY", timeout=60000)
    info = await pg.evaluate("window.READY")
    frame = lambda n, q=.92: pg.evaluate(f"frameJPEG({n}, {q})")
    if stills:
        for t in stills:
            d = await frame(round(t * 30))
            path = f"/tmp/{vid}_{t:05.1f}.jpg"
            open(path, "wb").write(base64.b64decode(d.split(",", 1)[1]))
            print(path)
        return
    os.makedirs(OUT, exist_ok=True)
    tmp = os.path.join(OUT, f"{vid}.tmp.mp4")
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-",
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "25", "-pix_fmt", "yuv420p", "-movflags", "+faststart", tmp],
                          stdin=subprocess.PIPE)
    t0 = time.time()
    for n in range(info["frames"]):
        ff.stdin.write(base64.b64decode((await frame(n)).split(",", 1)[1]))
    ff.stdin.close()
    if ff.wait() != 0:
        sys.exit(f"{vid}: ffmpeg failed")
    os.replace(tmp, os.path.join(OUT, f"{vid}.mp4"))
    d = await frame(round(meta[vid].get("poster", 4) * 30), .86)
    open(os.path.join(OUT, f"{vid}.jpg"), "wb").write(base64.b64decode(d.split(",", 1)[1]))
    meta[vid]["seconds"] = round(info["frames"] / 30, 1)
    print(f"{vid}: {info['frames']} frames in {time.time() - t0:.0f}s")


async def main() -> None:
    global BASE
    from playwright.async_api import async_playwright
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    stills = None
    if "--stills" in sys.argv:
        stills = [float(x) for x in sys.argv[sys.argv.index("--stills") + 1].split(",")]
        args = [a for a in args if a != sys.argv[sys.argv.index("--stills") + 1]]
    meta = json.load(open(META, encoding="utf-8"))
    ids = args or list(meta)
    BASE = f"http://127.0.0.1:{serve()}"
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox", "--force-device-scale-factor=1"])
        pg = await b.new_page(viewport={"width": 1280, "height": 720})
        pg.on("pageerror", lambda e: print("page error:", e))
        for vid in ids:
            await render(pg, vid, meta, stills)
        await b.close()
    if not stills:
        json.dump(meta, open(META, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
        open(META, "a").write("\n")


if __name__ == "__main__":
    asyncio.run(main())
