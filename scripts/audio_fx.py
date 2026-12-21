"""Sintetiza la música de fondo y los efectos de sonido (sin samples externos).

Uso: python scripts/audio_fx.py   (después de scripts/tts.py)
"""
import json
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio"
SR = 48000
rng = np.random.default_rng(7)
TL = json.loads((ROOT / "src" / "timeline.json").read_text())


def save(name, x):
    x = np.asarray(x, dtype=np.float64)
    peak = np.max(np.abs(x)) or 1
    x = x / peak * 0.89
    wavfile.write(OUT / name, SR, (x * 32767).astype(np.int16))


def t(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.005, r=0.2):
    tt = np.arange(n) / SR
    e = np.minimum(1, tt / a) * np.exp(-tt / r)
    return e


def lp(x, f):
    b, a = butter(2, f / (SR / 2), "low")
    return lfilter(b, a, x)


def bp(x, lo, hi):
    b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], "band")
    return lfilter(b, a, x)


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---------------- SFX ----------------
def whoosh(d=0.55):
    n = int(d * SR)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    # barrido de banda: varios bloques con frecuencia creciente/decreciente
    blocks = 40
    for i in range(blocks):
        s, e = i * n // blocks, (i + 1) * n // blocks
        f = 300 + 3500 * np.sin(np.pi * i / blocks)
        out[s:e] = bp(noise[max(0, s - 2000):e], f * 0.6, f * 1.4)[-(e - s):]
    shape = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    return out * shape


def pop():
    tt = t(0.12)
    f = 900 * np.exp(-tt * 25) + 300
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.002, 0.04)


def stamp():
    tt = t(0.6)
    body = np.sin(2 * np.pi * (60 + 80 * np.exp(-tt * 30)) * tt) * env(len(tt), 0.001, 0.18)
    click = lp(rng.standard_normal(len(tt)), 2500) * env(len(tt), 0.0005, 0.03)
    return body * 1.2 + click * 0.8


def coin():
    tt = t(0.7)
    x = sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(1975, 1), (2637, 0.6), (3951, 0.3)])
    x2 = np.roll(x, int(0.07 * SR)) * 0.8
    return (x + x2) * env(len(tt), 0.001, 0.18)


def ding():
    tt = t(1.2)
    x = sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(1318.5, 1), (2637, 0.35), (3955, 0.12)])
    return x * env(len(tt), 0.002, 0.35)


def tick():
    tt = t(0.05)
    return bp(rng.standard_normal(len(tt)), 2000, 6000) * env(len(tt), 0.0005, 0.008)


def riser(d=1.2):
    tt = t(d)
    f = 200 * (8 ** (tt / d))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + bp(rng.standard_normal(len(tt)), 1500, 7000) * 0.6
    return x * (tt / d) ** 2


def boing():
    tt = t(0.5)
    f = 180 + 120 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt * 5)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.003, 0.18)


def steps():
    out = np.zeros(int(1.2 * SR))
    for i in range(6):
        s = int(i * 0.19 * SR)
        tt = t(0.08)
        k = lp(rng.standard_normal(len(tt)), 900) * env(len(tt), 0.001, 0.02)
        out[s:s + len(k)] += k
    return out


def sad():
    # trombón triste: tres notas descendentes
    out = np.zeros(0)
    for m, d in [(55, 0.28), (54, 0.28), (53, 0.7)]:
        tt = t(d)
        vib = 1 + 0.01 * np.sin(2 * np.pi * 6 * tt) * (tt > 0.3)
        f = mtof(m) * vib
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = sum(np.sin(ph * h) / h for h in range(1, 8))
        out = np.concatenate([out, lp(x, 1800) * env(len(tt), 0.02, d)])
    return out


for name, fn in dict(whoosh=whoosh, pop=pop, stamp=stamp, coin=coin, ding=ding, tick=tick, riser=riser,
                     boing=boing, steps=steps, sad=sad).items():
    save(f"sfx_{name}.wav", fn())

# ---------------- MÚSICA ----------------
total = TL["total"] + 0.5
bpm = 104
beat = 60 / bpm
n = int(total * SR)
L = np.zeros(n)
R = np.zeros(n)

# progresión de "misterio curioso": Am F C G / Dm Am E
prog = [(57, "m"), (53, "M"), (48, "M"), (55, "M"), (50, "m"), (57, "m"), (52, "M"), (52, "M")]


def chord(root, q):
    return [root, root + (3 if q == "m" else 4), root + 7]


def pluck(freq, d, bright=1.0):
    # Karplus-Strong simplificado
    N = int(SR / freq)
    buf = rng.uniform(-1, 1, N)
    out = np.zeros(int(d * SR))
    for i in range(len(out)):
        out[i] = buf[i % N]
        buf[i % N] = 0.5 * (buf[i % N] + buf[(i + 1) % N]) * 0.996
    return lp(out, 2500 * bright)


def marimba(freq, d=0.5):
    tt = t(d)
    x = np.sin(2 * np.pi * freq * tt) + 0.25 * np.sin(2 * np.pi * freq * 4 * tt) * np.exp(-tt * 30)
    return x * env(len(tt), 0.002, 0.16)


def add(buf, x, at, pan=0.0, g=1.0):
    s = int(at * SR)
    if s >= n:
        return
    e = min(n, s + len(x))
    L[s:e] += x[: e - s] * g * (1 - pan) / 2 * 1.4
    R[s:e] += x[: e - s] * g * (1 + pan) / 2 * 1.4


pluck_cache = {}
bar = 4 * beat
nbars = int(total / bar) + 1
for b in range(nbars):
    root, q = prog[b % len(prog)]
    notes = chord(root, q)
    t0 = b * bar
    # bajo pizzicato
    for k, off in enumerate([0, 2, 3]):
        m = root - 12 if k != 2 else root - 5
        key = ("b", m)
        if key not in pluck_cache:
            pluck_cache[key] = pluck(mtof(m), 0.6, 0.6)
        add(None, pluck_cache[key], t0 + off * beat, 0, 0.55)
    # arpegio de marimba en corcheas
    pattern = [0, 1, 2, 1, 0, 2, 1, 2]
    for i, p in enumerate(pattern):
        m = notes[p] + 12
        add(None, marimba(mtof(m)), t0 + i * beat / 2, -0.3 + 0.6 * (i % 2), 0.22 if i % 2 else 0.3)
    # pad suave
    tt = t(bar)
    pad = sum(np.sin(2 * np.pi * mtof(m) * tt + np.sin(2 * np.pi * 0.3 * tt)) for m in notes)
    pad = lp(pad, 900) * np.minimum(1, tt / 0.4) * np.minimum(1, (bar - tt) / 0.4)
    add(None, pad, t0, 0, 0.05)
    # shaker
    for i in range(8):
        sh = bp(rng.standard_normal(int(0.06 * SR)), 5000, 11000) * env(int(0.06 * SR), 0.003, 0.02)
        add(None, sh, t0 + i * beat / 2, 0.4, 0.08 if i % 2 else 0.04)

# pausa dramática en el giro narrativo
giro = next(s for s in TL["scenes"] if s["id"] == "giro")["start"]
g = np.ones(n)
a, b = int((giro - 0.15) * SR), int((giro + 1.0) * SR)
g[a:b] = 0.08
fade = int(0.25 * SR)
g[b:b + fade] = np.linspace(0.08, 1, fade)
# fade out final
fo = int(2.0 * SR)
g[-fo:] *= np.linspace(1, 0, fo)
L *= g
R *= g
mix = np.stack([L, R], 1)
mix = mix / np.max(np.abs(mix)) * 0.8
wavfile.write(OUT / "musica.wav", SR, (mix * 32767).astype(np.int16))
print("ok", total)
