"""Synthesize the background music and the SFX kit (no external samples).

Usage: python3 scripts/audio.py   (after tts.py and timeline.py)
Writes public/music/bed.wav (then encoded to bed.mp3) and public/sfx/*.wav
"""
import pathlib
import subprocess

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

from timeline import ROOT, build

SR = 44100
rng = np.random.default_rng(7)


def t_(dur):
    return np.arange(int(dur * SR)) / SR


def lp(x, hz, order=2):
    return sosfilt(butter(order, hz, "low", fs=SR, output="sos"), x)


def hp(x, hz, order=2):
    return sosfilt(butter(order, hz, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def save(path, x, stereo=None):
    path.parent.mkdir(parents=True, exist_ok=True)
    if stereo is not None:
        data = np.stack([x, stereo], axis=1)
    else:
        data = x
    wavfile.write(path, SR, (np.clip(data, -1, 1) * 32767).astype(np.int16))


def env(n, a=0.005, r=0.1):
    """Attack + exponential release envelope of n samples."""
    t = np.arange(n) / SR
    e = np.exp(-t / r)
    na = max(1, int(a * SR))
    e[:na] *= np.linspace(0, 1, na)
    return e


# ------------------------------------------------------------------ SFX
def sfx():
    out = ROOT / "public/sfx"

    # whoosh: band-passed noise sweeping up then down
    d = 0.45
    n = rng.standard_normal(int(d * SR))
    t = t_(d)
    shape = np.sin(np.pi * t / d) ** 2
    lo = bp(n, 300, 1400) * shape
    hi = bp(n, 1400, 5000) * shape * np.linspace(0.2, 1, len(t))
    save(out / "whoosh.wav", norm(lo + 0.6 * hi, 0.7))

    # pop: pitched blip with fast downward chirp
    d = 0.12
    t = t_(d)
    f = 900 * np.exp(-t * 18) + 380
    pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.035)
    save(out / "pop.wav", norm(pop, 0.8))

    # coin: two square-ish tones
    t = t_(0.35)
    sq = lambda fr, tt: np.sign(np.sin(2 * np.pi * fr * tt)) * 0.5 + np.sin(2 * np.pi * fr * tt) * 0.5
    c = np.where(t < 0.07, sq(988, t), sq(1319, t)) * env(len(t), 0.002, 0.12)
    save(out / "coin.wav", norm(lp(c, 6000), 0.55))

    # cash register: bell partials + drawer thunk
    t = t_(1.0)
    bell = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(2093, 1), (2637, .6), (4186, .35), (5274, .2)])
    bell *= env(len(t), 0.002, 0.28)
    thunk = lp(rng.standard_normal(len(t)), 400) * env(len(t), 0.001, 0.05)
    save(out / "cash.wav", norm(0.6 * bell + 0.8 * np.roll(thunk, int(0.03 * SR)), 0.8))

    # notification ping (two soft notes)
    t = t_(0.5)
    note = lambda fr, delay: np.roll(np.sin(2 * np.pi * fr * t) * env(len(t), 0.003, 0.09), int(delay * SR))
    save(out / "notif.wav", norm(note(1175, 0) + note(1568, 0.08), 0.5))

    # record scratch: noise through a wobbling band-pass + pitch swoop
    d = 0.6
    t = t_(d)
    f = 400 + 1500 * np.abs(np.sin(2 * np.pi * 3.2 * t)) * np.exp(-t * 2)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR)
    noise = bp(rng.standard_normal(len(t)), 800, 4000)
    sc = (0.5 * tone + noise) * np.sin(np.pi * np.minimum(t / d, 1)) ** 0.5
    save(out / "scratch.wav", norm(sc * env(len(t), 0.003, 0.3), 0.8))

    # stamp: low thud + paper slap
    t = t_(0.4)
    thud = np.sin(2 * np.pi * np.cumsum(140 * np.exp(-t * 10) + 50) / SR) * env(len(t), 0.001, 0.09)
    slap = hp(rng.standard_normal(len(t)), 1500) * env(len(t), 0.0005, 0.02)
    save(out / "stamp.wav", norm(thud + 0.5 * slap, 0.9))

    # car horns (two detuned honks)
    t = t_(0.9)
    def honk(fr, start, dur):
        h = np.zeros(len(t))
        tt = t_(dur)
        wave = np.sign(np.sin(2 * np.pi * fr * tt)) + np.sign(np.sin(2 * np.pi * fr * 1.26 * tt))
        e = np.minimum(1, tt / 0.01) * np.minimum(1, (dur - tt) / 0.03)
        i = int(start * SR)
        h[i:i + len(tt)] = wave * e
        return h
    horns = lp(honk(392, 0, 0.32) + honk(330, 0.45, 0.4), 2500)
    save(out / "horns.wav", norm(horns, 0.5))

    # riser: filtered noise + rising tone
    d = 1.6
    t = t_(d)
    r = bp(rng.standard_normal(len(t)), 600, 6000) * (t / d) ** 2
    r += 0.3 * np.sin(2 * np.pi * np.cumsum(200 + 900 * (t / d) ** 2) / SR) * (t / d) ** 2
    save(out / "riser.wav", norm(r, 0.6))

    # megaphone shout feedback squeal (short)
    t = t_(0.5)
    sq = np.sin(2 * np.pi * (2600 + 80 * np.sin(2 * np.pi * 6 * t)) * t) * np.sin(np.pi * t / 0.5)
    save(out / "feedback.wav", norm(sq, 0.25))

    # boing (comic spring) for the "hipócrita" hit
    t = t_(0.5)
    f = 220 + 140 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 5)
    b = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.2)
    save(out / "boing.wav", norm(b, 0.7))

    # click (camera shutter-ish) for UI elements
    t = t_(0.08)
    cl = hp(rng.standard_normal(len(t)), 2000) * env(len(t), 0.0003, 0.008)
    save(out / "click.wav", norm(cl, 0.6))

    # soft impact for the ending reveal
    t = t_(1.5)
    imp = lp(rng.standard_normal(len(t)), 180) * env(len(t), 0.002, 0.35)
    imp += np.sin(2 * np.pi * 55 * t) * env(len(t), 0.003, 0.5)
    save(out / "impact.wav", norm(imp, 0.9))


# ------------------------------------------------------------------ MUSIC
BPM = 100
BEAT = 60 / BPM
# A minor, curious/playful documentary vibe: Am - F - C - E7 (bar = 4 beats)
CHORDS = [
    (57, [57, 60, 64, 69]),   # Am
    (53, [53, 57, 60, 65]),   # F
    (48, [52, 55, 60, 64]),   # C
    (52, [52, 56, 59, 62]),   # E7
]
ARP = [0, 2, 1, 3, 2, 1, 3, 2]  # index pattern per 8th


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


def pluck(freq, dur=0.6):
    t = t_(dur)
    x = sum(np.sin(2 * np.pi * freq * k * t) / k ** 1.6 for k in range(1, 6))
    return x * env(len(t), 0.002, 0.16)


def bass(freq, dur):
    t = t_(dur)
    x = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * 2 * freq * t)
    return x * env(len(t), 0.01, dur * 0.6)


def pad(freqs, dur):
    t = t_(dur)
    x = np.zeros(len(t))
    for f in freqs:
        for det in (-0.12, 0.12):
            ph = rng.uniform(0, 1)
            x += 2 * ((f * 2 ** (det / 12) * t + ph) % 1) - 1
    x = lp(x, 1400)
    a = np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 0.4)
    return x * a / len(freqs)


def kick():
    t = t_(0.35)
    return np.sin(2 * np.pi * np.cumsum(50 + 110 * np.exp(-t * 30)) / SR) * env(len(t), 0.001, 0.12)


def snare():
    t = t_(0.25)
    return (bp(rng.standard_normal(len(t)), 1200, 6000) * 0.7 + np.sin(2 * np.pi * 190 * t) * 0.4) * env(len(t), 0.001, 0.06)


def hat():
    t = t_(0.06)
    return hp(rng.standard_normal(len(t)), 7000) * env(len(t), 0.0005, 0.015)


def place(buf, x, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i] * gain


def music():
    tl = build()
    starts = {s["id"]: s["from"] / tl["fps"] for s in tl["scenes"]}
    total = tl["durationInFrames"] / tl["fps"] + 1.5
    L = np.zeros(int(total * SR))
    R = np.zeros(int(total * SR))

    twist, factory, ending = starts["twist"], starts["factory"], starts["ending"]
    drop_end = twist + 3.0  # music stays out for "Pero espera..." question

    def section(t):
        if t < twist:
            return "full"
        if t < drop_end:
            return "off"
        if t < factory:
            return "soft"
        if t < ending:
            return "full"
        return "outro"

    t = 0.0
    bar = 0
    while t < total - 1.5:
        root, notes = CHORDS[bar % 4]
        sec = section(t)
        if sec != "off":
            p = pad([mtof(n) for n in notes[:3]], 4 * BEAT + 0.3)
            gp = 0.10 if sec == "full" else 0.16
            place(L, p, t, gp)
            place(R, p, t, gp)
            for i in range(8):
                tt = t + i * BEAT / 2
                if section(tt) == "off":
                    continue
                n = notes[ARP[i]] + 12
                pl = pluck(mtof(n))
                pan = 0.35 + 0.3 * (i % 2)
                g = 0.16 if sec != "outro" else 0.11
                place(L, pl, tt, g * (1 - pan) * 2)
                place(R, pl, tt, g * pan * 2)
            if sec == "full":
                for b in range(4):
                    tb = t + b * BEAT
                    if section(tb) == "off":
                        continue
                    bs = bass(mtof(root - 12), BEAT * 0.9)
                    place(L, bs, tb, 0.22)
                    place(R, bs, tb, 0.22)
                    if b in (0, 2):
                        place(L, kick(), tb, 0.5)
                        place(R, kick(), tb, 0.5)
                    else:
                        place(L, snare(), tb, 0.18)
                        place(R, snare(), tb, 0.18)
                    for h in range(2):
                        place(L, hat(), tb + h * BEAT / 2, 0.06)
                        place(R, hat(), tb + h * BEAT / 2, 0.09)
        t += 4 * BEAT
        bar += 1

    # final chord ringing out on the ending
    fin = pad([mtof(n) for n in (57, 60, 64, 69)], 4.0)
    place(L, fin, starts["ending"] + 5.0, 0.12)
    place(R, fin, starts["ending"] + 5.0, 0.12)

    mix = np.stack([L, R], axis=1)

    # tape-stop into the twist: slow playback over 0.55s then silence
    ts = int(twist * SR)
    stop_len = int(0.55 * SR)
    seg = mix[ts - stop_len: ts + stop_len]  # source material to slow down
    speed = np.linspace(1.0, 0.0, stop_len)
    pos = np.cumsum(speed)
    pos = np.clip(pos, 0, len(seg) - 1)
    slowed = np.stack([np.interp(pos, np.arange(len(seg)), seg[:, c]) for c in range(2)], axis=1)
    slowed *= np.linspace(1, 0, stop_len)[:, None]
    mix[ts - stop_len: ts] = slowed
    mix[ts: int(drop_end * SR)] = 0

    # fade-in for resume and global fade-out
    fi = int(0.4 * SR)
    mix[int(drop_end * SR): int(drop_end * SR) + fi] *= np.linspace(0, 1, fi)[:, None]
    end = int((tl["durationInFrames"] / tl["fps"]) * SR)
    fo = int(2.0 * SR)
    mix[end - fo: end] *= np.linspace(1, 0, fo)[:, None]
    mix[end:] = 0

    mix = mix / np.max(np.abs(mix)) * 0.85
    save(ROOT / "public/music/bed.wav (then encoded to bed.mp3)", mix[:, 0], mix[:, 1])


if __name__ == "__main__":
    sfx()
    music()
    print("ok")
