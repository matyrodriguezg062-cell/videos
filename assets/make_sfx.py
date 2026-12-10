"""Synthesize the sound effects used in the video (all original)."""
import wave

import numpy as np

SR = 44100
rng = np.random.default_rng(3)
OUT = "public/audio/"


def t_(d):
    return np.arange(int(d * SR)) / SR


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def bandsweep(noise, f0, f1):
    """Time-varying one-pole bandpass-ish sweep."""
    n = len(noise)
    cut = np.geomspace(f0, f1, n)
    y = np.empty(n)
    acc = 0.0
    acc2 = 0.0
    for i in range(n):
        a = np.exp(-2 * np.pi * cut[i] / SR)
        acc = (1 - a) * noise[i] + a * acc
        a2 = np.exp(-2 * np.pi * cut[i] * 0.35 / SR)
        acc2 = (1 - a2) * noise[i] + a2 * acc2
        y[i] = acc - acc2
    return y


def save(name, x, stereo_spread=0.0):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.85
    if stereo_spread:
        n = len(x)
        pan = np.linspace(-stereo_spread, stereo_spread, n)
        L = x * (1 - np.clip(pan, 0, 1))
        R = x * (1 + np.clip(pan, -1, 0))
    else:
        L = R = x
    data = np.stack([L, R], axis=1)
    with wave.open(OUT + name, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((data * 32767).astype(np.int16).tobytes())
    print("wrote", name, round(len(x) / SR, 2), "s")


# whoosh: swept filtered noise with a swell envelope
t = t_(0.6)
noise = rng.uniform(-1, 1, len(t))
w = bandsweep(noise, 300, 5000)
env = np.sin(np.pi * np.clip(t / 0.6, 0, 1)) ** 2
env *= np.exp(-np.maximum(t - 0.35, 0) * 6)
save("sfx_whoosh.wav", w * env, stereo_spread=0.8)

# pop: fast pitch-dropping sine blip
t = t_(0.12)
f = 900 * np.exp(-t * 35) + 250
pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 40)
save("sfx_pop.wav", pop)

# ka-ching: mechanical clack + two bright bell tones
t = t_(1.2)
clack = rng.uniform(-1, 1, len(t)) * np.exp(-t * 80)
bell = np.zeros(len(t))
for start, base in ((0.06, 2093), (0.14, 2637)):
    tt = np.clip(t - start, 0, None)
    on = (t >= start).astype(float)
    for k, amp in ((1, 1.0), (2.76, 0.4), (5.4, 0.2)):
        bell += on * amp * np.sin(2 * np.pi * base * k * tt) * np.exp(-tt * 5)
save("sfx_cash.wav", clack * 0.6 + bell * 0.5)

# record scratch: noise + wobbling pitch, then stop
t = t_(0.55)
rate = 1 + 0.9 * np.sin(2 * np.pi * 6 * t) * np.exp(-t * 2)
ph = np.cumsum(rate) / SR
tone = np.sin(2 * np.pi * 180 * ph * (1 - t / 0.7))
nz = lowpass(rng.uniform(-1, 1, len(t)), 3500)
scr = (tone * 0.6 + nz * 0.8) * np.exp(-t * 3.5)
save("sfx_scratch.wav", scr)

# hit: big boom + bright brass-like stab for the #1 reveal
t = t_(1.8)
fb = 45 + 80 * np.exp(-t * 18)
boom = np.sin(2 * np.pi * np.cumsum(fb) / SR) * np.exp(-t * 3)
stab = np.zeros(len(t))
for m in (57, 61, 64, 69):  # A major
    fr = 440 * 2 ** ((m - 69) / 12)
    ph = (t * fr) % 1
    stab += (2 * ph - 1) * np.exp(-t * 2.5)
stab = lowpass(stab, 2500) / 4
sparkle = lowpass(rng.uniform(-1, 1, len(t)), 9000) * np.exp(-t * 4) * 0.15
save("sfx_hit.wav", boom * 0.9 + stab * 0.8 + sparkle)

# tick: counter tick for numbers
t = t_(0.04)
tick = np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 150)
save("sfx_tick.wav", tick)
