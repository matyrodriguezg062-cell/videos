"""Synthesize an original ~62 s synthwave background track (royalty-free).

100 BPM, A minor, progression Am - F - C - G. Sections:
  intro (pads + arp), main (drums + bass + arp), break before the #1 reveal,
  big final chorus, short outro. Output: public/audio/music.wav (stereo 44.1k).
"""
import sys
import wave

import numpy as np

SR = 44100
BPM = 100
BEAT = 60 / BPM
BAR = BEAT * 4
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 62.0
OUT = sys.argv[1] if len(sys.argv) > 1 else "public/audio/music.wav"
rng = np.random.default_rng(7)

N = int(DUR * SR)
L = np.zeros(N)
R = np.zeros(N)


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def env_adsr(n, a=0.01, d=0.1, s=0.7, r=0.1):
    t = np.arange(n) / SR
    total = n / SR
    e = np.ones(n) * s
    e[t < a] = t[t < a] / a
    m = (t >= a) & (t < a + d)
    e[m] = 1 - (1 - s) * (t[m] - a) / d
    rel = t > total - r
    e[rel] *= np.clip((total - t[rel]) / r, 0, 1)
    return e


def saw(f, n, detune=0.0):
    t = np.arange(n) / SR
    out = np.zeros(n)
    for dt in (-detune, 0, detune):
        ph = (t * f * (1 + dt)) % 1.0
        out += 2 * ph - 1
    return out / 3


def lowpass(x, cutoff):
    # one-pole lowpass, cheap and smooth
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.zeros_like(x)
    acc = 0.0
    b = 1 - a
    for i in range(len(x)):
        acc = b * x[i] + a * acc
        y[i] = acc
    return y


def add(sig, start_s, gain=1.0, pan=0.0):
    i = int(start_s * SR)
    if i >= N:
        return
    j = min(N, i + len(sig))
    seg = sig[: j - i] * gain
    L[i:j] += seg * (1 - pan) / 1.0 if pan > 0 else seg
    R[i:j] += seg * (1 + pan) / 1.0 if pan < 0 else seg


# ---------- instruments ----------
def kick():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = 50 + 110 * np.exp(-t * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9)


def snare():
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    noise = rng.uniform(-1, 1, n)
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25)
    return (noise * np.exp(-t * 16) * 0.7 + body * 0.5)


def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR)
    t = np.arange(n) / SR
    noise = rng.uniform(-1, 1, n)
    noise = noise - lowpass(noise, 6000)  # crude highpass
    return noise * np.exp(-t * (14 if open_ else 70))


K, S, H, HO = kick(), snare(), hat(), hat(True)

CHORDS = [  # root midi, triad
    (45, [57, 60, 64]),  # Am
    (41, [53, 57, 60]),  # F
    (48, [55, 60, 64]),  # C
    (43, [55, 59, 62]),  # G
]


def pad(notes, length):
    n = int(length * SR)
    x = sum(saw(midi(m), n, 0.004) for m in notes) / len(notes)
    x = lowpass(x, 1400)
    return x * env_adsr(n, a=0.4, d=0.3, s=0.8, r=0.5)


def bass_note(m, length):
    n = int(length * SR)
    x = saw(midi(m), n, 0.002)
    x = lowpass(x, 500)
    return x * env_adsr(n, a=0.005, d=0.08, s=0.6, r=0.04)


def arp_note(m, length):
    n = int(length * SR)
    t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * midi(m) * t)) * 0.5 + saw(midi(m), n) * 0.5
    x = lowpass(x, 2600)
    return x * env_adsr(n, a=0.003, d=0.09, s=0.25, r=0.05)


# ---------- arrangement ----------
nbars = int(DUR / BAR) + 1
# Drop out right as "Y el campeón..." starts, slam back in on "¡Brasil!"
import json as _json
_tl = _json.load(open("src/timeline.json"))
_br = next(s for s in _tl["scenes"] if s["id"] == "07_brasil")
BREAK_START = _br["from"]
BREAK_END = _br["firstPauseEnd"]

pad_cache = {}
for b in range(nbars):
    t0 = b * BAR
    root, triad = CHORDS[b % 4]
    key = tuple(triad)
    if key not in pad_cache:
        pad_cache[key] = pad(triad, BAR + 0.5)
    in_break = BREAK_START <= t0 < BREAK_END
    add(pad_cache[key], t0, 0.16 if not in_break else 0.10, pan=0)

    main = t0 >= 2 * BAR
    if main and not in_break:
        for beat in range(4):
            bt = t0 + beat * BEAT
            if BREAK_START <= bt < BREAK_END:
                continue
            add(K, bt, 0.55)
            if beat in (1, 3):
                add(S, bt, 0.22)
            add(H, bt + BEAT / 2, 0.08, pan=0.3)
            add(H, bt, 0.05, pan=-0.3)
        # driving 8th-note bass
        for e in range(8):
            bt = t0 + e * BEAT / 2
            if BREAK_START <= bt < BREAK_END:
                continue
            add(bass_note(root + (12 if e % 2 else 0), BEAT / 2 * 0.9), bt, 0.30)

    # 16th-note arpeggio, everywhere except the break
    seq = triad + [triad[1] + 12, triad[2], triad[0] + 12, triad[1], triad[2] + 12]
    for s16 in range(16):
        bt = t0 + s16 * BEAT / 4
        if BREAK_START <= bt < BREAK_END:
            continue
        m = seq[s16 % len(seq)] + 12
        add(arp_note(m, BEAT / 4 * 0.8), bt, 0.07, pan=0.4 if s16 % 2 else -0.4)

# riser into the reveal
rn = int((BREAK_END - BREAK_START) * SR)
rt = np.arange(rn) / SR
riser = rng.uniform(-1, 1, rn)
riser = riser - lowpass(riser, 800)
riser *= (rt / rt[-1]) ** 2
add(riser, BREAK_START, 0.12)
add(K, BREAK_END, 0.8)

# ---------- master ----------
mix = np.stack([L, R], axis=1)
# fades
fi = int(0.8 * SR)
fo = int(2.5 * SR)
mix[:fi] *= np.linspace(0, 1, fi)[:, None]
mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
# soft clip + normalize to -3 dBFS peak
mix = np.tanh(mix * 1.4)
mix = mix / np.max(np.abs(mix)) * 0.7

with wave.open(OUT, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("wrote", OUT, DUR, "s")
