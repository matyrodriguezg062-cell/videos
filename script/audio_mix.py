"""Builds public/audio/mix.wav: synthesized score + SFX + narration, with ducking.

Usage: python3 script/audio_mix.py <voice.wav>
Everything except the narration is synthesized here, so the soundtrack is
original and royalty-free.
"""
import json
import sys
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
ROOT = __file__.rsplit("/script/", 1)[0]
tl = json.load(open(f"{ROOT}/src/timeline.json"))
DUR = tl["duration"]
N = int(DUR * SR)
rng = np.random.default_rng(7)


def t_(sec):
    return np.arange(int(sec * SR)) / SR


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)


def lp(x, f):
    return sosfilt(butter(2, f, btype="low", fs=SR, output="sos"), x)


def hp(x, f):
    return sosfilt(butter(2, f, btype="high", fs=SR, output="sos"), x)


def env(n, a, d):
    """attack/decay envelope in seconds for n samples."""
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4))
    return e


def add(buf, x, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i] * gain


def note(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


# ------------------------------------------------------------------ music
BPM = 92
BEAT = 60 / BPM
BAR = BEAT * 4
music = np.zeros(N)

# Am F C G (tense, first 47.8s) then C G Am F (hopeful) — triads in MIDI
SAD = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
HOPE = [[48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
HOPE_AT = tl["scenes"]["retorno"]


def pad(chord, dur):
    t = t_(dur)
    x = np.zeros_like(t)
    for m in chord:
        for det in (-0.08, 0.0, 0.08):
            f = note(m) * 2 ** (det / 12)
            for h in range(1, 6):
                x += np.sin(2 * np.pi * f * h * t + rng.uniform(0, 6)) / (h ** 1.6)
    x = lp(x, 1400)
    e = np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.6)
    return x * e / 30


def pluck(f, dur=0.9):
    n = int(dur * SR)
    period = int(SR / f)
    buf = rng.uniform(-1, 1, period)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % period]
        buf[i % period] = 0.5 * (buf[i % period] + buf[(i + 1) % period]) * 0.996
    return out * env(n, 0.002, 0.5)


pluck_cache = {}

bar = 0
tpos = 0.0
while tpos < DUR:
    prog = HOPE if tpos >= HOPE_AT else SAD
    chord = prog[bar % 4]
    add(music, pad(chord, BAR + 0.6), tpos, 1.0)
    # bass
    tb = t_(BAR)
    bass = np.sin(2 * np.pi * note(chord[0] - 12) * tb) * env(len(tb), 0.02, 1.2)
    add(music, bass * 0.25, tpos)
    # arpeggio 8ths
    arp = chord + [chord[0] + 12, chord[1] + 12, chord[2], chord[1], chord[0] + 12]
    for k in range(8):
        m = arp[k % len(arp)] + 12
        if m not in pluck_cache:
            pluck_cache[m] = pluck(note(m))
        add(music, pluck_cache[m], tpos + k * BEAT / 2, 0.16 if tpos < HOPE_AT else 0.2)
    # soft kick + shaker (skip in the hook to keep it airy)
    if tpos > 3.5:
        for k in range(4):
            tk = t_(0.35)
            kick = np.sin(2 * np.pi * (45 + 80 * np.exp(-tk * 30)) * tk) * env(len(tk), 0.002, 0.12)
            add(music, kick * 0.45, tpos + k * BEAT)
            sh = hp(rng.normal(0, 1, int(0.06 * SR)), 6000) * env(int(0.06 * SR), 0.005, 0.02)
            add(music, sh * 0.06, tpos + k * BEAT + BEAT / 2)
    bar += 1
    tpos += BAR

# ------------------------------------------------------------------ sfx
sfx = np.zeros(N)


def whoosh(dur=0.5, lo=300, hi=3000):
    n = int(dur * SR)
    x = rng.normal(0, 1, n)
    a = bp(x, lo, hi)
    t = np.arange(n) / n
    return a * np.sin(np.pi * t) ** 2 * 0.5


def pop_(f0=700, f1=180, dur=0.12):
    t = t_(dur)
    f = f1 + (f0 - f1) * np.exp(-t * 40)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.05)


def ding(f=1320, dur=1.2):
    t = t_(dur)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.01 * t)) * env(len(t), 0.003, 0.35) * 0.5


def boom(dur=1.4):
    t = t_(dur)
    x = np.sin(2 * np.pi * (40 + 60 * np.exp(-t * 8)) * t) * env(len(t), 0.004, 0.45)
    x += lp(rng.normal(0, 1, len(t)), 400) * env(len(t), 0.002, 0.2) * 0.8
    return x


def thunder(dur=3.0):
    n = int(dur * SR)
    x = lp(rng.normal(0, 1, n), 300)
    swell = lp(np.abs(rng.normal(0, 1, n)), 3) * 6
    return x * swell * env(n, 0.05, 1.0) * 2.2


def crack(dur=0.35):
    n = int(dur * SR)
    return hp(rng.normal(0, 1, n), 1500) * env(n, 0.001, 0.06)


def clink():
    return ding(2100, 0.25) * 0.6 + ding(3170, 0.25) * 0.4


def tick():
    return ding(2600, 0.04) * 0.5


def riser(dur=2.8, f0=200, f1=1200):
    t = t_(dur)
    f = f0 * (f1 / f0) ** (t / dur)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    x += bp(rng.normal(0, 1, len(t)), 800, 5000) * 0.15
    return x * (t / dur) ** 1.5


def drop(dur=1.0, f0=900, f1=90):
    t = t_(dur)
    f = f0 * (f1 / f0) ** (t / dur)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.01, 0.6) * 0.5


def step():
    n = int(0.08 * SR)
    return lp(rng.normal(0, 1, n), 500) * env(n, 0.003, 0.03) * 1.6


def shimmer(dur=2.0):
    out = np.zeros(int(dur * SR))
    for k, m in enumerate([84, 88, 91, 96]):
        d = ding(note(m), dur - k * 0.1)
        out[int(k * 0.08 * SR): int(k * 0.08 * SR) + len(d)] += d[: len(out) - int(k * 0.08 * SR)] * 0.5
    return out


S = tl["scenes"]
F = 1 / 30

# scene transition whooshes
for k, v in S.items():
    if v > 0:
        add(sfx, whoosh(0.45), v - 0.2, 0.55)

# hook
add(sfx, riser(2.8), 0.05, 0.6)
for i in range(6):
    add(sfx, pop_(650 + i * 60), 2.85 + i * 3 * F, 0.45)
# exodo
for k in range(20):
    add(sfx, tick(), S["exodo"] + 0.33 + k * 0.1, 0.6)
for i in range(7):
    add(sfx, pop_(800, 300), S["exodo"] + (44 + 7 * i) * F, 0.3)
add(sfx, whoosh(0.6, 200, 1500), 6.5, 0.6)
for i in range(5):
    add(sfx, pop_(500 + i * 50), 6.6 + i * 3 * F, 0.35)
add(sfx, boom(), 9.15, 0.6)
# petroleo
add(sfx, pop_(300, 900, 0.25), S["petroleo"] + 4 * F, 0.5)
add(sfx, pop_(), 13.1, 0.4)
# modelo
for k in range(14):
    add(sfx, clink(), 16.0 + k * 0.14 + rng.uniform(0, 0.05), 0.35)
add(sfx, pop_(), 17.95, 0.45)
add(sfx, boom(0.5), 19.25, 0.6)
add(sfx, pop_(), 19.85, 0.45)
# desplome
add(sfx, drop(1.1), 22.6, 0.7)
add(sfx, boom(), 22.75, 0.55)
for i in range(6):
    add(sfx, pop_(600, 250), 24.05 + i * 4 * F, 0.3)
for i in range(5):
    add(sfx, step() * 2, 26.35 + 0.1 * (i + 1) + 0.6, 0.6)
add(sfx, drop(0.8, 600, 120), 26.3, 0.5)
# inflacion
add(sfx, crack(0.6), 28.95, 0.5)
add(sfx, boom(0.8), 29.3, 0.4)
add(sfx, pop_(), 31.05, 0.45)
add(sfx, riser(1.5, 300, 2000), 32.7, 0.6)
add(sfx, ding(1760, 1.4), 34.2, 0.6)
# sanciones
add(sfx, thunder(3.5), 35.05, 0.7)
add(sfx, crack(0.3), 35.72, 0.8)
add(sfx, crack(0.3), 36.2, 0.6)
add(sfx, ding(660, 1.2), 37.1, 0.5)
# luis
add(sfx, pop_(), 39.2, 0.45)
add(sfx, pop_(400, 900, 0.18), 41.0, 0.4)
for k in range(5):
    add(sfx, step(), 41.95 + k * 0.32, 0.6)
# talento
for t in (44.1, 44.75, 45.45):
    add(sfx, pop_(700, 350), t, 0.45)
add(sfx, boom(1.2), 46.25, 0.4)
# retorno
add(sfx, whoosh(0.3, 1000, 6000), S["retorno"] + 0.3, 0.7)
add(sfx, pop_(), 49.1, 0.45)
add(sfx, ding(note(76), 1.2), 51.65, 0.45)
add(sfx, ding(note(83), 1.2), 51.8, 0.4)
add(sfx, pop_(300, 600, 0.3), 53.55, 0.5)
add(sfx, pop_(), 53.9, 0.4)
# final
add(sfx, shimmer(2.0), 57.2, 0.6)
add(sfx, boom(1.6), 58.4, 0.5)
add(sfx, shimmer(1.6), 58.5, 0.4)

# ------------------------------------------------------------------ voice
with wave.open(sys.argv[1]) as w:
    assert w.getframerate() == SR, w.getframerate()
    ch = w.getnchannels()
    v = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
    if ch == 2:
        v = v.reshape(-1, 2).mean(axis=1)
voice = np.zeros(N)
voice[: min(N, len(v))] = v[:N]

# ducking envelope from voice energy
win = int(0.05 * SR)
energy = np.sqrt(np.convolve(voice ** 2, np.ones(win) / win, mode="same"))
speaking = (energy > 0.02).astype(float)
speaking = np.convolve(speaking, np.ones(int(0.3 * SR)) / int(0.3 * SR), mode="same")
duck = 1 - 0.55 * np.clip(speaking * 1.5, 0, 1)


def norm(x, peak):
    return x / (np.max(np.abs(x)) + 1e-9) * peak


music = norm(music, 0.32)
# fade in/out
fade = np.ones(N)
fade[: int(0.8 * SR)] = np.linspace(0, 1, int(0.8 * SR))
fade[-int(1.2 * SR):] = np.linspace(1, 0, int(1.2 * SR))
mix = voice * 1.0 + music * duck * fade + norm(sfx, 0.45) * fade
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = norm(mix, 0.95)

out = (np.stack([mix, mix], axis=1) * 32767).astype(np.int16)
with wave.open(f"{ROOT}/public/audio/mix.wav", "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(out.tobytes())
print("wrote mix.wav", DUR, "s")
