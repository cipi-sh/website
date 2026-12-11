"""The soundtrack of the explainer and demo videos: original music and sound effects, synthesised with numpy.

Nothing is sampled or licensed: plucked strings (Karplus-Strong), marimba, glockenspiel, a plucked bass, a soft pad,
claps, snaps and shakers, through a small reverb. Each video gets its own key, tempo, progression and melody from a
seeded style, in the same family, so the set sounds like one brand. Sound effects follow what is drawn: a pop when
something appears, a tick on a check mark, a whoosh on captions and scene changes, a pencil while lines draw, keys
while a terminal types, clicks in the demos.

    score(duration, events, style) -> float32 stereo array at SR, ready for write_wav()
"""
from __future__ import annotations

import math
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
MAJOR = [0, 2, 4, 5, 7, 9, 11]
PENTA = [0, 2, 4, 7, 9]


def hz(m: float) -> float:
    return 440.0 * 2 ** ((m - 69) / 12)


def t_(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


def bp(x: np.ndarray, lo: float, hi: float, order: int = 2) -> np.ndarray:
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)


def lp(x: np.ndarray, f: float, order: int = 2) -> np.ndarray:
    return sosfilt(butter(order, f, btype="low", fs=SR, output="sos"), x)


def hp(x: np.ndarray, f: float, order: int = 2) -> np.ndarray:
    return sosfilt(butter(order, f, btype="high", fs=SR, output="sos"), x)


# ----------------------------------------------------------------------------------------------- instruments
_CACHE: dict = {}


def pluck(m: int, dur: float = 1.8, bright: float = .55, decay: float = .9965) -> np.ndarray:
    """Karplus-Strong string, processed a period at a time (vectorised)."""
    key = ("pl", m, round(dur, 2), round(bright, 2), decay)
    if key in _CACHE:
        return _CACHE[key]
    N = max(2, int(round(SR / hz(m))))
    n = int(dur * SR)
    rng = np.random.default_rng(m * 131 + int(bright * 100))
    exc = rng.uniform(-1, 1, N)
    for _ in range(1 + int((1 - bright) * 4)):
        exc = .5 * (exc + np.roll(exc, 1))
    exc -= exc.mean()
    y = np.zeros(n + N + 2)
    y[1:N + 1] = exc
    for s in range(N + 1, len(y), N):
        e = min(s + N, len(y))
        y[s:e] = .5 * decay * (y[s - N:e - N] + y[s - N - 1:e - N - 1])
    y = y[1:n + 1]
    y = lp(y, 5200 + bright * 3000)
    fade = int(.04 * SR)
    y[-fade:] *= np.linspace(1, 0, fade)
    y /= (np.abs(y).max() + 1e-9)
    _CACHE[key] = y
    return y


def modal(m: int, ratios, amps, decays, dur: float, click: float = 0.0) -> np.ndarray:
    key = ("md", m, tuple(ratios), round(dur, 2), click)
    if key in _CACHE:
        return _CACHE[key]
    t = t_(dur)
    f = hz(m)
    y = np.zeros_like(t)
    for r, a, d in zip(ratios, amps, decays):
        if f * r < SR / 2.2:
            y += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d)
    att = int(.002 * SR)
    y[:att] *= np.linspace(0, 1, att)
    if click:
        rng = np.random.default_rng(m)
        c = hp(rng.standard_normal(int(.006 * SR)), 2500) * np.exp(-np.arange(int(.006 * SR)) / (.0015 * SR))
        y[:len(c)] += click * c
    y /= (np.abs(y).max() + 1e-9)
    _CACHE[key] = y
    return y


def marimba(m: int, dur: float = 1.2) -> np.ndarray:
    d = min(1.0, .9 * (220 / hz(m)) ** .45)
    return modal(m, [1, 3.93, 9.24], [1, .28, .08], [d, d / 3, d / 9], dur, click=.25)


def glock(m: int, dur: float = 1.8) -> np.ndarray:
    return modal(m, [1, 2.76, 5.40, 8.93], [1, .5, .22, .1], [1.3, .5, .2, .1], dur, click=.15)


def bass(m: int, dur: float = .6) -> np.ndarray:
    key = ("bs", m, round(dur, 2))
    if key in _CACHE:
        return _CACHE[key]
    t = t_(dur)
    f = hz(m)
    y = sum((1 / k ** 1.7) * np.sin(2 * np.pi * f * k * t) for k in range(1, 7))
    env = np.exp(-t / .35) * .7 + .3 * np.exp(-t / 1.2)
    a = int(.006 * SR)
    env[:a] *= np.linspace(0, 1, a)
    r = int(.05 * SR)
    env[-r:] *= np.linspace(1, 0, r)
    y = lp(y * env, 900)
    y /= (np.abs(y).max() + 1e-9)
    _CACHE[key] = y
    return y


def pad(ms: list[int], dur: float) -> np.ndarray:
    t = t_(dur)
    y = np.zeros((len(t), 2))
    for m in ms:
        for ch, det in ((0, -.07), (1, .07)):
            f = hz(m + det)
            y[:, ch] += sum((1 / k ** 1.4) * np.sin(2 * np.pi * f * k * t + k) for k in range(1, 9))
    env = np.minimum(1, t / .5) * np.minimum(1, (dur - t) / .6).clip(0)
    y = lp(y * env[:, None], 1600)
    return y / (np.abs(y).max() + 1e-9)


def noise(dur: float, seed: int) -> np.ndarray:
    return np.random.default_rng(seed).standard_normal(int(dur * SR))


def kick() -> np.ndarray:
    t = t_(.35)
    f = 48 + 80 * np.exp(-t / .03)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / .16)
    y[:60] += np.linspace(.6, 0, 60)
    return y / np.abs(y).max()


def clap(seed: int = 1) -> np.ndarray:
    n = noise(.25, seed)
    t = t_(.25)
    env = np.zeros_like(t)
    for d in (0, .011, .022):
        env += np.where(t >= d, np.exp(-(t - d) / .006), 0) * .6
    env += np.where(t >= .03, np.exp(-(t - .03) / .07), 0)
    y = bp(n * env, 900, 3200)
    return y / np.abs(y).max()


def snap(seed: int = 2) -> np.ndarray:
    t = t_(.12)
    y = bp(noise(.12, seed), 1800, 5000) * np.exp(-t / .018)
    return y / np.abs(y).max()


def shaker(seed: int = 3, length: float = .09) -> np.ndarray:
    t = t_(length)
    env = np.minimum(1, t / .012) * np.exp(-t / .03)
    y = hp(noise(length, seed), 5500) * env
    return y / np.abs(y).max()


def reverb_ir(seconds: float = 1.5, seed: int = 9) -> np.ndarray:
    t = t_(seconds)
    rng = np.random.default_rng(seed)
    ir = rng.standard_normal((len(t), 2)) * np.exp(-t / (seconds / 5.5))[:, None]
    ir = lp(ir, 5000)
    ir[:int(.012 * SR)] = 0
    return ir / np.sqrt((ir ** 2).sum())


IR = None


def reverb(x: np.ndarray) -> np.ndarray:
    global IR
    if IR is None:
        IR = reverb_ir()
    out = np.zeros((len(x), 2))
    for ch in range(2):
        out[:, ch] = fftconvolve(x[:, ch], IR[:, ch])[:len(x)]
    return out


# ----------------------------------------------------------------------------------------------- mixing helpers
class Bus:
    def __init__(self, n: int):
        self.dry = np.zeros((n, 2))
        self.wet = np.zeros((n, 2))

    def add(self, sig: np.ndarray, at: float, gain: float = 1.0, pan: float = 0.0, send: float = 0.0) -> None:
        i = int(at * SR)
        if i >= len(self.dry) or i + len(sig) <= 0:
            return
        if sig.ndim == 1:
            l, r = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
            sig = np.stack([sig * l, sig * r], 1) * 1.414
        j = min(len(self.dry), i + len(sig))
        s = sig[max(0, -i):j - i] * gain
        self.dry[max(0, i):j] += s
        if send:
            self.wet[max(0, i):j] += s * send

    def mix(self) -> np.ndarray:
        return self.dry + reverb(self.wet)


# ----------------------------------------------------------------------------------------------- the music
STYLES = {
    # key (MIDI of the tonic), bpm, progression (scale degrees, one chord per bar), rhythm, lead, drums
    "bright":  dict(key=60, bpm=112, prog=[0, 4, 5, 3], rhythm="uke", lead="glock", drums="claps", pad=False),
    "steady":  dict(key=55, bpm=104, prog=[5, 3, 0, 4], rhythm="marimba", lead="pluck", drums="soft", pad=True),
    "airy":    dict(key=62, bpm=116, prog=[0, 3, 5, 4], rhythm="pluckarp", lead="glock", drums="snaps", pad=True),
    "playful": dict(key=65, bpm=110, prog=[0, 5, 3, 4], rhythm="marimba", lead="glock", drums="claps", pad=False),
    "drive":   dict(key=64, bpm=120, prog=[0, 4, 5, 3], rhythm="uke", lead="marimba", drums="claps", pad=False),
    "warm":    dict(key=57, bpm=100, prog=[3, 0, 4, 5], rhythm="pluckarp", lead="marimba", drums="soft", pad=True),
    "calm":    dict(key=62, bpm=96, prog=[0, 5, 3, 4], rhythm="pluckarp", lead="glock", drums="soft", pad=True),
}


def chord(key: int, deg: int) -> list[int]:
    """Triad on a degree of the major scale, as MIDI notes (root position, around the key)."""
    out = []
    for k in (0, 2, 4):
        s = deg + k
        out.append(key + MAJOR[s % 7] + 12 * (s // 7))
    return out


def voice(notes: list[int], lo: int = 60, hi: int = 74) -> list[int]:
    v = []
    for m in notes:
        while m < lo:
            m += 12
        while m > hi:
            m -= 12
        v.append(m)
    return sorted(v)


def compose(duration: float, end_at: float, style: dict, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    n = int((duration + 2.5) * SR)
    bus = Bus(n)
    beat = 60 / style["bpm"]
    bar = 4 * beat
    key = style["key"]
    prog = style["prog"]
    swing = lambda pos16: (pos16 * beat / 4) + (beat / 4 * .12 if pos16 % 2 else 0)
    hum = lambda: rng.normal(0, .004)
    # the groove runs until the closing card, then one chord rings out
    end_hit = max(bar, math.ceil((end_at + .15) / beat) * beat)
    nbars = int(math.ceil(end_hit / bar))
    # melody: a two-bar motif over the pentatonic, answered and varied
    pent = [key + 12 + p for p in PENTA] + [key + 24 + p for p in PENTA[:3]]
    motif = []
    for _ in range(2):
        slots = sorted(rng.choice(range(16), size=rng.integers(4, 7), replace=False))
        if 0 not in slots:
            slots[0] = 0
        motif.append([(int(s), int(rng.integers(0, len(pent)))) for s in slots])
    for b in range(nbars):
        t0 = b * bar
        if t0 >= end_hit - 1e-6:
            break
        deg = prog[b % len(prog)]
        ch = chord(key, deg)
        intro = b == 0
        section = (b // 4) % 2
        # bass: root, with an octave hop and a passing fifth
        if not intro:
            root = key - 24 + MAJOR[deg % 7]
            for pos, m, ln in ((0, root, .45), (6, root, .25), (8, root + 12 if section else root + 7, .3), (12, root, .25), (14, root + 7, .2)):
                if t0 + swing(pos) < end_hit:
                    bus.add(bass(m, ln + .2), t0 + swing(pos) + hum(), .26, 0, 0)
        # rhythm
        v = voice(ch)
        if style["rhythm"] == "uke":
            pattern = [(0, 1, 1.0), (4, 1, .7), (6, -1, .55), (10, -1, .5), (12, 1, .8), (14, -1, .55)]
            for pos, direction, vel in pattern:
                at = t0 + swing(pos)
                if at >= end_hit:
                    continue
                strings = v if direction > 0 else v[::-1]
                for i, m in enumerate(strings + [strings[0] + 12] if direction > 0 else strings):
                    bus.add(pluck(m, .9, .62, .993), at + i * .011 + hum(), .3 * vel * (.6 if intro else 1), -.25, .18)
        elif style["rhythm"] == "marimba":
            arp = [v[0], v[1], v[2], v[1], v[0] + 12, v[2], v[1], v[2]]
            for k in range(8):
                at = t0 + swing(k * 2)
                if at < end_hit:
                    bus.add(marimba(arp[k % len(arp)]), at + hum(), .36 * (1 if k % 2 == 0 else .75) * (.7 if intro else 1), -.2, .15)
        else:  # pluckarp
            arp = [v[0], v[2], v[1] + 12, v[2], v[0] + 12, v[2], v[1] + 12, v[2]]
            for k in range(8):
                at = t0 + swing(k * 2)
                if at < end_hit:
                    bus.add(pluck(arp[k] if arp[k] < 80 else arp[k] - 12, 1.2, .55), at + hum(), .3 * (1 if k % 2 == 0 else .7), -.25, .2)
        if style["pad"] and not intro:
            bus.add(pad(voice(ch, 52, 67), bar + .3), t0, .08, 0, .35)
        # drums
        if not intro:
            for k in range(4):
                at = t0 + k * beat
                if at >= end_hit:
                    continue
                if style["drums"] != "soft" or k % 2 == 0:
                    if k in (0, 2):
                        bus.add(kick(), at, .22, 0, 0)
                if k in (1, 3):
                    if style["drums"] == "claps":
                        bus.add(clap(b * 4 + k), at + hum(), .2, .05, .22)
                    elif style["drums"] == "snaps":
                        bus.add(snap(b * 4 + k), at + hum(), .2, .15, .25)
                    else:
                        bus.add(snap(b * 4 + k), at + hum(), .1, .1, .3)
            for k in range(8):
                at = t0 + swing(k * 2)
                if at < end_hit:
                    bus.add(shaker(b * 8 + k), at + hum(), (.07 if k % 2 else .045), .35, .05)
            # a little fill into every fourth bar
            if b % 4 == 3:
                for pos in (13, 14, 15):
                    at = t0 + swing(pos)
                    if at < end_hit:
                        bus.add(snap(pos + b), at, .08, -.1, .2)
        # lead: from the second bar, on even phrases; the answer varies the motif
        if b >= 1 and (b // 2) % 2 == 0 or (b >= 1 and section and b % 2 == 0):
            mot = motif[b % 2]
            for pos, idx in mot:
                at = t0 + swing(pos)
                if at >= end_hit - .05:
                    continue
                m = pent[(idx + (2 if (b // 4) % 2 else 0)) % len(pent)]
                # land on a chord tone on the downbeat
                if pos == 0:
                    m = min((c for c in [x + 12 for x in voice(ch, 60, 72)] + [x + 24 for x in voice(ch, 60, 72)] if c >= pent[0]), key=lambda c: abs(c - m))
                inst = {"glock": glock, "marimba": marimba, "pluck": lambda mm: pluck(mm, 1.4, .7)}[style["lead"]]
                bus.add(inst(int(m)), at + hum(), .34 if style["lead"] != "glock" else .24, .2, .28)
    # the closing chord
    ch = chord(key, 0)
    for i, m in enumerate(voice(ch) + [voice(ch)[0] + 12]):
        bus.add(pluck(m, 3.0, .62, .997), end_hit + i * .018, .32, -.2, .3)
    bus.add(bass(key - 24, 2.2), end_hit, .3, 0, 0)
    bus.add(glock(key + 24, 2.5), end_hit + .02, .24, .25, .4)
    bus.add(glock(key + 31, 2.5), end_hit + .14, .16, .3, .4)
    bus.add(kick(), end_hit, .22, 0, 0)
    tail = max(3.0, duration - end_hit + .5)
    bus.add(pad(voice(ch, 52, 67), tail), end_hit, .07, 0, .45)
    # a soft arpeggio under the end card, one note a beat, slowing down
    v = voice(ch, 64, 79)
    k, at = 0, end_hit + beat * 2
    while at < duration - 1.2:
        bus.add(pluck(v[k % 3] + (12 if k % 4 == 3 else 0), 2.0, .55), at, .16 * (1 - (at - end_hit) / max(1, duration - end_hit)) + .05, .1, .35)
        k += 1
        at += beat * (1 + k * .08)
    out = bus.mix()[:int(duration * SR)]
    # fade in the very first moment, fade out the tail
    fi = int(.03 * SR)
    out[:fi] *= np.linspace(0, 1, fi)[:, None]
    fo = int(min(1.8, max(.4, duration - end_hit)) * SR)
    out[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
    return out


# ----------------------------------------------------------------------------------------------- sound effects
def sfx_pop(f0: float, seed: int) -> np.ndarray:
    t = t_(.14)
    f = f0 * (1 + .55 * (1 - np.exp(-t / .03)))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .045)
    y[:int(.004 * SR)] *= np.linspace(0, 1, int(.004 * SR))
    y += .15 * hp(noise(.14, seed), 3000) * np.exp(-t / .006)
    return y / np.abs(y).max()


def sfx_whoosh(dur: float, seed: int, lo: float = 500, hi: float = 3500) -> np.ndarray:
    t = t_(dur)
    x = noise(dur, seed)
    a = bp(x, lo, lo * 2.2)
    b = bp(x, hi / 2.2, hi)
    k = t / dur
    y = a * (1 - k) + b * k
    env = np.sin(np.pi * np.clip(k, 0, 1)) ** 1.6
    y = y * env
    pan = np.stack([y * (1 - k * .6), y * (.4 + k * .6)], 1)
    return pan / np.abs(pan).max()


def sfx_stamp(seed: int) -> np.ndarray:
    t = t_(.3)
    y = lp(noise(.3, seed), 600) * np.exp(-t / .04) * 2 + np.sin(2 * np.pi * 75 * t) * np.exp(-t / .08)
    return y / np.abs(y).max()


def sfx_error() -> np.ndarray:
    t = t_(.32)
    f = np.where(t < .12, hz(55), hz(50))
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5 + np.sin(2 * np.pi * np.cumsum(f) / SR)
    y = lp(y, 1400) * np.exp(-t / .12)
    return y / np.abs(y).max()


def sfx_key(seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    t = t_(.03)
    y = bp(rng.standard_normal(len(t)), 1800 + rng.uniform(0, 1500), 7000) * np.exp(-t / .004)
    y += .4 * np.sin(2 * np.pi * (180 + rng.uniform(0, 60)) * t) * np.exp(-t / .01)
    return y / np.abs(y).max()


def sfx_click(seed: int) -> np.ndarray:
    t = t_(.06)
    y = bp(noise(.06, seed), 1500, 6000) * np.exp(-t / .004)
    y2 = bp(noise(.06, seed + 1), 1200, 5000) * np.exp(-np.maximum(t - .045, 0) / .004) * (t > .045)
    return (y + .6 * y2) / np.abs(y + .6 * y2).max()


def pencil(n_frames: int, fps: int, seed: int) -> np.ndarray:
    dur = n_frames / fps + .05
    t = t_(dur)
    rng = np.random.default_rng(seed)
    grain = lp(rng.standard_normal(len(t)), 30) * 8
    y = bp(noise(dur, seed), 2000, 5500) * (.5 + .5 * np.tanh(grain))
    env = np.minimum(1, t / .03) * np.minimum(1, (dur - t) / .04).clip(0)
    return y * env


def sfx(bus: Bus, events: list, fps: int, key: int, seed: int, scenes: list[float]) -> None:
    rng = np.random.default_rng(seed + 7)
    last = {}
    pent = [key + 12 + p for p in PENTA] + [key + 24 + p for p in PENTA]
    pop_i = 0
    # pencil while lines draw: merge runs of drawing frames
    runs, start, prev = [], None, None
    for e in events:
        if e.get("draw"):
            if start is None or e["f"] != prev + 1:
                if start is not None:
                    runs.append((start, prev))
                start = e["f"]
            prev = e["f"]
    if start is not None:
        runs.append((start, prev))
    for a, b in runs:
        if b - a >= 6:
            bus.add(pencil(b - a + 1, fps, a), a / fps, .028, rng.uniform(-.3, .3), .05)
    for i, s in enumerate(scenes[1:]):
        bus.add(sfx_whoosh(.55, 100 + i, 300, 2600), s - .45, .16, 0, .25)
    for e in events:
        t = e["f"] / fps
        if e.get("keys"):
            for k in range(min(int(e["keys"]), 4)):
                bus.add(sfx_key(e["f"] * 4 + k), t + k / fps / max(1, min(int(e["keys"]), 4)) + rng.uniform(0, .006), .13, .15, .04)
        for typ, x in e["ev"]:
            pan = (x / 1280 * 2 - 1) * .6
            if typ in last and t - last[typ] < .06:
                continue
            last[typ] = t
            if typ == "pop":
                m = pent[pop_i % len(pent)] if rng.random() < .7 else pent[int(rng.integers(0, len(pent)))]
                pop_i += 1
                bus.add(sfx_pop(hz(m - 12), e["f"]), t, .24, pan, .2)
            elif typ == "tick":
                bus.add(glock(pent[-3]), t, .18, pan, .3)
                bus.add(glock(pent[-1], .6), t + .07, .13, pan, .3)
            elif typ == "error":
                bus.add(sfx_error(), t, .2, pan, .1)
            elif typ == "sparkle":
                for j, m in enumerate((pent[-5], pent[-3], pent[-1])):
                    bus.add(glock(m), t + j * .06, .15, pan, .35)
            elif typ == "stamp":
                bus.add(sfx_stamp(e["f"]), t + .08, .55, pan, .15)
            elif typ == "ring":
                for j in range(2):
                    bus.add(glock(key + 31), t + j * .16, .17, pan, .35)
                    bus.add(glock(key + 28), t + j * .16 + .07, .14, pan, .35)
            elif typ == "whoosh":
                bus.add(sfx_whoosh(.4, e["f"]), t - .05, .13, 0, .2)
            elif typ == "enter":
                bus.add(sfx_key(e["f"] + 99), t, .2, .15, .05)
            elif typ == "click":
                bus.add(sfx_click(e["f"]), t, .45, pan, .05)
            elif typ == "move":
                bus.add(sfx_whoosh(.5, e["f"], 250, 1800), t, .09, pan, .2)


def master(x: np.ndarray) -> np.ndarray:
    x = hp(x, 35, 2)
    # gentle glue: soft knee, then level to about -16 dBFS RMS, peaks at -1 dBFS
    rms = np.sqrt((x ** 2).mean() + 1e-12)
    x = x * (10 ** (-16 / 20) / rms)
    x = np.tanh(x * 1.1) / 1.1
    peak = np.abs(x).max()
    if peak > 10 ** (-1 / 20):
        x *= 10 ** (-1 / 20) / peak
    return x.astype(np.float32)


def score(duration: float, sound: dict, style_name: str, seed: int, end_at: float, fps: int = 30) -> np.ndarray:
    style = STYLES[style_name]
    music = compose(duration, end_at, style, seed)
    fx = Bus(len(music))
    sfx(fx, sound["events"], fps, style["key"], seed, sound.get("scenes", []))
    mix = music + fx.mix()[:len(music)]
    return master(mix)


def write_wav(path: str, x: np.ndarray) -> None:
    y = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(y.tobytes())
