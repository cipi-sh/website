#!/usr/bin/env python3
"""A soft jazz bed under the narration of the Cipi Academy videos (video/cipi-academy-<id>.mp4).

    python3 _source/explainers/academy_music.py            # every course
    python3 _source/explainers/academy_music.py gui        # one course

The narration is never re-recorded or lost: the voice-only original of each video is kept in the Git history, and
VOICE below names its blob. Each run takes the voice (and the picture) from that blob, writes a background with
audio.bed() (the same trio as the explainers, without melody), and mixes the two with ffmpeg: the music sits about
14 LU under the voice and ducks further while someone is speaking (sidechain compression). The picture is copied,
not encoded again. Needs git, ffmpeg and numpy/scipy.
"""
import json
import os
import re
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import audio  # noqa: E402

# The voice-only originals, by Git blob (git cat-file blob <sha>), and the style of each course's music
VOICE = {
    "shell": "5256de26344e6916af1d30b54f3a64d072099b34",
    "gui": "750c8bec8d1d3c12a7afe93c8439f1ca147949ae",
    "yml": "7b2d83feffc8a31599dbd78e6eb3790e8c4b5a8d",
}
MUSIC = {"shell": ("steady", 301), "gui": ("calm", 302), "yml": ("airy", 303)}
UNDER = 14  # LU between the voice and the music (before ducking)


def loudness(path: str) -> float:
    """Integrated loudness (LUFS) of the first audio stream."""
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-map", "0:a:0", "-af", "ebur128", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])


def duration(path: str) -> float:
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                                capture_output=True, text=True, check=True).stdout)


def course(vid: str, file: str) -> None:
    dst = os.path.join(ROOT, file.lstrip("/"))
    style, seed = MUSIC[vid]
    with tempfile.TemporaryDirectory() as tmp:
        voice = os.path.join(tmp, "voice.mp4")
        with open(voice, "wb") as f:
            subprocess.run(["git", "cat-file", "blob", VOICE[vid]], cwd=ROOT, stdout=f, check=True)
        dur = duration(voice)
        bed = os.path.join(tmp, "bed.wav")
        audio.bed(bed, dur + .5, style, seed)
        gain = (loudness(voice) - UNDER) - loudness(bed)
        out = os.path.join(tmp, "out.mp4")
        graph = (f"[1:a]aresample=48000,volume={gain:.2f}dB[m];[0:a]asplit=2[v][sc];"
                 "[m][sc]sidechaincompress=threshold=0.025:ratio=5:attack=40:release=800[d];"
                 "[v][d]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", voice, "-i", bed, "-filter_complex", graph,
                        "-map", "0:v:0", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "48000",
                        "-movflags", "+faststart", out], check=True)
        os.replace(out, dst)
    print(f"academy {vid}: {dur:.0f}s, {style} under the voice ({gain:+.1f} dB)")


def main() -> None:
    videos = json.load(open(os.path.join(ROOT, "_source", "academy", "videos.json"), encoding="utf-8"))["videos"]
    want = [a for a in sys.argv[1:] if not a.startswith("-")]
    for v in videos:
        if v["id"] in VOICE and (not want or v["id"] in want):
            course(v["id"], v.get("file") or f"/video/cipi-academy-{v['id']}.mp4")


if __name__ == "__main__":
    main()
