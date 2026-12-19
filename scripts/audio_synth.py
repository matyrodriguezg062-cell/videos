"""Procedurally synthesize the original background score and sound effects (no third-party audio)."""
import json
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
ROOT = Path(__file__).resolve().parent.parent
rng = np.random.default_rng(7)

def t(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.01, r=0.2, sus=1.0):
    e = np.ones(n) * sus
    na, nr = int(a * SR), int(r * SR)
    na = max(1, min(na, n)); e[:na] = np.linspace(0, sus, na)
    if nr > 0 and nr < n: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def norm(x, peak=0.9): return x / (np.max(np.abs(x)) + 1e-9) * peak
def save(name, x, stereo=None):
    x = np.clip(x, -1, 1)
    if stereo is not None: x = np.stack([x, stereo], 1)
    wavfile.write(ROOT / name, SR, (x * 32767).astype(np.int16))
def midi(n): return 440 * 2 ** ((n - 69) / 12)

# ---------------- MUSIC ----------------
tl = json.loads((ROOT / "src/data/timeline.json").read_text())
T = tl["total"]; N = int(T * SR)
start = {s["id"]: s["start"] for s in tl["scenes"]}
bpm = 92; beat = 60 / bpm; bar = beat * 4
L = np.zeros(N); R = np.zeros(N)
def add(sig, at, pan=0.0, g=1.0):
    i = int(at * SR); j = min(N, i + len(sig))
    if i >= N: return
    s = sig[:j - i] * g
    L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))

# intensity automation per section
def intensity(x):
    pts = [(0, .55), (start["salvador2015"], .7), (start["excepcion"], .85), (start["resultados"], .8),
           (start["haiti"], .9), (start["crisis"], 1.0), (start["giro"], .6), (start["metafora"], .85), (start["cierre"], .5), (T, .3)]
    xs, ys = zip(*pts); return np.interp(x, xs, ys)

chords = [[50, 57, 62, 65], [46, 53, 58, 62], [41, 48, 53, 57], [48, 55, 60, 64]]  # Dm Bb F C
nb = int(T / bar) + 1
for b in range(nb):
    t0 = b * bar; ch = chords[b % 4]; k = intensity(t0)
    # warm pad (detuned saws, low-passed)
    tt = t(bar + 0.6); pad = np.zeros_like(tt)
    for n in ch[1:]:
        for dt in (-0.12, 0.0, 0.11):
            f = midi(n + 12) * 2 ** (dt / 12)
            pad += 2 * ((tt * f) % 1) - 1
    pad = lp(pad, 900 + 900 * k) * env(len(tt), 0.5, 0.7) * 0.035
    add(pad, t0, -0.3, 1); add(pad, t0 + 0.01, 0.3, 1)
    # sub bass pulse on 8ths
    for i in range(8):
        tb = t(beat / 2); f = midi(ch[0] - 12)
        s = np.sin(2 * np.pi * f * tb) * np.exp(-tb * 7) * 0.22 * k
        add(s, t0 + i * beat / 2)
    # plucky arpeggio (16ths)
    arp = [ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[2] + 24]
    for i in range(16):
        n = arp[i % 4]; tp = t(0.35); f = midi(n)
        s = (np.sin(2 * np.pi * f * tp) + 0.4 * np.sin(4 * np.pi * f * tp) + 0.15 * np.sin(6 * np.pi * f * tp)) * np.exp(-tp * 11)
        add(s * 0.05 * (0.5 + k), t0 + i * beat / 4, pan=0.4 if i % 2 else -0.4)
    # percussion: kick + soft clap + hats
    for i in range(4):
        tk = t(0.3); f = 110 * np.exp(-tk * 25) + 45
        kick = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tk * 9) * 0.5 * k
        if k > 0.62: add(kick, t0 + i * beat)
        if i in (1, 3) and k > 0.75:
            cl = bp(rng.standard_normal(int(0.15 * SR)), 900, 3000) * np.exp(-t(0.15) * 30) * 0.12
            add(cl, t0 + i * beat)
        for h in range(2):
            hh = hp(rng.standard_normal(int(0.05 * SR)), 7000) * np.exp(-t(0.05) * 90) * 0.05 * k
            add(hh, t0 + i * beat + h * beat / 2 + beat / 4, pan=0.5)

# riser into the twist
rd = 2.0; tr = t(rd)
riser = bp(rng.standard_normal(len(tr)), 500, 6000) * (tr / rd) ** 2 * 0.25
add(riser, start["giro"] - rd)
# sub drop at twist
td = t(1.8); drop = np.sin(2 * np.pi * (60 * np.exp(-td * 2) + 30) * td) * np.exp(-td * 2) * 0.6
add(drop, start["giro"])
# fade in/out
fade = np.ones(N); fi = int(0.8 * SR); fo = int(2.5 * SR)
fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
L, R = L * fade, R * fade
m = max(np.max(np.abs(L)), np.max(np.abs(R)))
save("public/audio/music.wav", L / m * 0.85, R / m * 0.85)

# ---------------- SFX ----------------
def whoosh(d=0.6, up=True):
    tt = t(d); n = rng.standard_normal(len(tt))
    fc = np.linspace(300, 4000, len(tt)) if up else np.linspace(4000, 300, len(tt))
    out = np.zeros_like(n); y = 0.0; a = 2 * np.pi * fc / SR
    for i in range(len(n)): y += a[i] / (1 + a[i]) * (n[i] - y); out[i] = y  # sweeping one-pole lp
    e = np.sin(np.pi * tt / d) ** 2
    return norm(out * e, 0.7)
save("public/sfx/whoosh.wav", whoosh())
save("public/sfx/whoosh_down.wav", whoosh(0.5, False))

tp = t(0.18); f = 300 + 900 * np.exp(-tp * 40)
save("public/sfx/pop.wav", norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tp * 25), 0.6))

ti = t(1.6); f = 70 * np.exp(-ti * 3) + 32
boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-ti * 2.5) + lp(rng.standard_normal(len(ti)), 400) * np.exp(-ti * 6) * 0.8
save("public/sfx/impact.wav", norm(boom, 0.95))

ts = t(0.5)
stamp = lp(rng.standard_normal(len(ts)), 1800) * np.exp(-ts * 18) + np.sin(2 * np.pi * 90 * ts) * np.exp(-ts * 12)
save("public/sfx/stamp.wav", norm(stamp, 0.95))

tc = t(1.2); clank = np.zeros_like(tc)
for fr, dc in [(523, 4), (1187, 6), (1730, 8), (2391, 9), (311, 3)]:
    clank += np.sin(2 * np.pi * fr * tc) * np.exp(-tc * dc)
clank += hp(rng.standard_normal(len(tc)), 2000) * np.exp(-tc * 40) * 2
save("public/sfx/clank.wav", norm(clank, 0.8))

tk = t(0.04)
save("public/sfx/tick.wav", norm(hp(rng.standard_normal(len(tk)), 3000) * np.exp(-tk * 120) + np.sin(2 * np.pi * 2200 * tk) * np.exp(-tk * 90), 0.5))

tg = t(1.4)
ding = sum(np.sin(2 * np.pi * f * tg) * np.exp(-tg * d) for f, d in [(1318, 3), (2637, 5), (1975, 4)])
save("public/sfx/ding.wav", norm(ding, 0.6))

tsi = t(2.5); f = 750 + 250 * np.sin(2 * np.pi * 1.4 * tsi)
siren = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tsi), 0.3, 0.8)
save("public/sfx/siren.wav", norm(lp(siren, 2500), 0.35))

tf = t(4.0); crack = lp(rng.standard_normal(len(tf)), 900) * 0.3
for _ in range(90):
    i = rng.integers(0, len(tf) - 800); crack[i:i + 400] += hp(rng.standard_normal(400), 2500) * np.exp(-np.arange(400) / 60) * rng.uniform(.3, 1)
save("public/sfx/fire.wav", norm(crack * env(len(tf), 0.4, 1.0), 0.5))

tsk = t(1.3); f = 1100 + 200 * np.sin(2 * np.pi * 9 * tsk)
skid = bp(rng.standard_normal(len(tsk)), 900, 2600) * 0.6 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3
save("public/sfx/skid.wav", norm(skid * env(len(tsk), 0.05, 0.4), 0.55))

th = t(0.9); hb = np.zeros_like(th)
for o in (0, 0.28):
    i = int(o * SR); tt = t(0.25); hb[i:i + len(tt)] += np.sin(2 * np.pi * 55 * tt) * np.exp(-tt * 14)
save("public/sfx/heartbeat.wav", norm(hb, 0.9))

tw = t(1.0)
gavel = lp(rng.standard_normal(len(tw)), 2500) * np.exp(-tw * 30) + sum(np.sin(2 * np.pi * f * tw) * np.exp(-tw * 15) for f in (210, 430, 860))
save("public/sfx/gavel.wav", norm(gavel, 0.9))
print("audio ok", T)
