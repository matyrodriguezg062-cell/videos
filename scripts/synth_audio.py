"""Sintetiza música instrumental original y efectos de sonido (sin samples externos)."""
import numpy as np, wave
from pathlib import Path
SR = 44100
ROOT = Path(__file__).resolve().parent.parent
rng = np.random.default_rng(7)

def save(path, x):
    x = np.clip(x, -1, 1)
    if x.ndim == 1: x = np.stack([x, x], 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())

def t(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=0.2):
    e = np.ones(n); na = max(1, int(a*SR)); e[:na] = np.linspace(0, 1, na)
    tt = np.arange(n)/SR; return e * np.exp(-tt / r)
def lp(x, k=8):
    return np.convolve(x, np.ones(k)/k, mode="same")
def midi(m): return 440 * 2 ** ((m - 69) / 12)

# ---------------- MÚSICA ----------------
BPM = 104; beat = 60 / BPM; DUR = 62
N = int(DUR * SR); L = np.zeros(N); R = np.zeros(N)
def add(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR); j = min(N, i + len(sig))
    if i >= N: return
    s = sig[: j - i] * gain
    L[i:j] += s * (1 - pan) ; R[i:j] += s * (1 + pan)

# Progresión Dm - Bb - F - C (i - VI - III - VII), 2 compases cada acorde
prog = [(50, [62, 65, 69]), (46, [62, 65, 70]), (53, [60, 65, 69]), (48, [60, 64, 67])]
bar = 4 * beat
nbars = int(DUR / bar) + 1
for b in range(nbars):
    root, chord = prog[(b // 2) % 4]
    t0 = b * bar
    intensity = min(1.0, 0.45 + b / 14)
    # Pad (saw suave filtrada con trémolo)
    tt = t(bar + 0.3)
    pad = sum(np.sin(2*np.pi*midi(n)*tt) * 0.5 + np.sin(2*np.pi*midi(n)*1.003*tt) * 0.5 for n in chord)
    pad *= (0.6 + 0.4*np.sin(2*np.pi*tt/bar)) * np.minimum(1, tt/0.25) * np.minimum(1, (bar+0.3-tt)/0.3)
    add(pad * 0.035, t0, pan=0.0)
    # Bajo pulsante en corcheas
    for k in range(8):
        tt = t(beat/2)
        f = midi(root - 12 if k % 4 else root - 12)
        s = (np.sin(2*np.pi*f*tt) + 0.3*np.sin(4*np.pi*f*tt)) * env(len(tt), 0.004, 0.12)
        add(s * 0.16 * intensity, t0 + k*beat/2)
    # Pluck arpegiado (semicorcheas en patrón)
    pattern = [0, 1, 2, 1, 0, 2, 1, 2]
    if b >= 1:
        for k, p in enumerate(pattern):
            n = chord[p] + 12
            tt = t(0.35)
            s = (np.sin(2*np.pi*midi(n)*tt) + 0.5*np.sin(2*np.pi*midi(n)*2*tt)*np.exp(-tt/0.05)) * env(len(tt), 0.002, 0.09)
            add(s * 0.05 * intensity, t0 + k*beat/2 + beat/4, pan=0.35 if k % 2 else -0.35)
    # Percusión: kick en 1 y 3, hats en corcheas, clap en 2 y 4 (desde compás 2)
    for k in range(4):
        if k in (0, 2):
            tt = t(0.3); f = 50 + 90*np.exp(-tt/0.03)
            add(np.sin(2*np.pi*np.cumsum(f)/SR) * env(len(tt), 0.001, 0.12) * 0.32 * intensity, t0 + k*beat)
        if b >= 2 and k in (1, 3):
            tt = t(0.2); n_ = lp(rng.standard_normal(len(tt)), 3)
            add(n_ * env(len(tt), 0.001, 0.05) * 0.06 * intensity, t0 + k*beat)
        for h in range(2):
            tt = t(0.06); n_ = rng.standard_normal(len(tt)); n_ = n_ - lp(n_, 4)
            add(n_ * env(len(tt), 0.0005, 0.015) * 0.035 * intensity, t0 + k*beat + h*beat/2, pan=0.2)
mix = np.stack([L, R], 1)
mix /= np.abs(mix).max() * 1.1
fade = np.minimum(1, np.arange(N)/SR/0.5) * np.minimum(1, (N/SR - np.arange(N)/SR)/2.5)
save(ROOT/"public/audio/music.wav", mix * fade[:, None])

# ---------------- SFX ----------------
S = ROOT/"public/sfx"
def knock():
    out = np.zeros(int(1.2*SR))
    for i, st in enumerate([0, 0.22, 0.44]):
        tt = t(0.18); s = (np.sin(2*np.pi*140*tt) + 0.6*np.sin(2*np.pi*230*tt)) * env(len(tt), 0.001, 0.035)
        s += lp(rng.standard_normal(len(tt)), 6) * env(len(tt), 0.0005, 0.01) * 0.8
        j = int(st*SR); out[j:j+len(s)] += s
    return out * 0.8
def whoosh(d=0.6):
    tt = t(d); n_ = rng.standard_normal(len(tt)); sh = np.sin(np.pi*tt/d)**2
    k = (4 + 20*np.sin(np.pi*tt/d)).astype(int); y = np.zeros_like(n_)
    c = np.cumsum(np.insert(n_, 0, 0))
    for i in range(len(n_)):
        a = max(0, i-k[i]); y[i] = (c[i+1]-c[a])/(i+1-a)
    return y * sh * 1.6
def gavel():
    out = np.zeros(int(1.0*SR))
    for st in (0, 0.28):
        tt = t(0.5); s = (np.sin(2*np.pi*180*tt)+0.7*np.sin(2*np.pi*410*tt)+0.3*np.sin(2*np.pi*890*tt)) * env(len(tt), 0.001, 0.07)
        s += rng.standard_normal(len(tt)) * env(len(tt), 0.0005, 0.008)
        j = int(st*SR); out[j:j+len(s)] += s
    return out * 0.6
def ding(f=1318):
    tt = t(1.2); return (np.sin(2*np.pi*f*tt) + 0.4*np.sin(2*np.pi*f*2.01*tt)) * env(len(tt), 0.002, 0.35) * 0.4
def notif():
    out = np.zeros(int(0.6*SR)); a = ding(988)[:int(0.3*SR)]; b = ding(1480)[:int(0.4*SR)]
    out[:len(a)] += a; out[int(0.11*SR):int(0.11*SR)+len(b)] += b; return out
def pop():
    tt = t(0.12); f = 300 + 900*np.exp(-tt/0.015); return np.sin(2*np.pi*np.cumsum(f)/SR) * env(len(tt), 0.001, 0.03) * 0.6
def coins():
    out = np.zeros(int(1.0*SR))
    for i in range(7):
        f = rng.uniform(2500, 4200); s = ding(f)[:int(0.4*SR)] * 0.6
        j = int((i*0.07 + rng.uniform(0, .03))*SR); out[j:j+len(s)] += s
    return out
def clang():
    tt = t(1.5); fs = [220, 347, 521, 733, 1011]
    return sum(np.sin(2*np.pi*f*tt)/(i+1) for i, f in enumerate(fs)) * env(len(tt), 0.001, 0.4) * 0.45
def impact():
    tt = t(1.2); f = 40 + 80*np.exp(-tt/0.05)
    return (np.sin(2*np.pi*np.cumsum(f)/SR) * env(len(tt), 0.002, 0.35) + lp(rng.standard_normal(len(tt)), 20) * env(len(tt), 0.001, 0.15)) * 0.7
def riser(d=1.2):
    tt = t(d); f = 200 + 1200*(tt/d)**2
    return (np.sin(2*np.pi*np.cumsum(f)/SR)*0.15 + lp(rng.standard_normal(len(tt)), 3)*0.25) * (tt/d)**2
def fire():
    tt = t(2.0); n_ = lp(rng.standard_normal(len(tt)), 30) * 2
    crack = np.zeros(len(tt))
    for _ in range(40):
        j = rng.integers(0, len(tt)-500); crack[j:j+300] += rng.standard_normal(300) * np.exp(-np.arange(300)/40) * 0.5
    return (n_ + crack) * np.minimum(1, tt/0.3) * np.minimum(1, (2-tt)/0.5) * 0.5
def camera():
    tt = t(0.25); n_ = rng.standard_normal(len(tt))
    return (n_*env(len(tt), 0.0005, 0.01) + np.roll(n_*env(len(tt), 0.0005, 0.015), int(0.08*SR))) * 0.5
def tick():
    out = np.zeros(int(1.0*SR))
    for i in range(4):
        tt = t(0.03); s = np.sin(2*np.pi*2000*tt)*env(len(tt), 0.0005, 0.006); j = int(i*0.25*SR); out[j:j+len(s)] += s*0.4
    return out
def bell():
    tt = t(2.0); return sum(np.sin(2*np.pi*f*tt)*a for f, a in [(523, 1), (659, .6), (784, .5), (1046, .3)]) * env(len(tt), 0.003, 0.6) * 0.25
for name, fn in dict(knock=knock, whoosh=whoosh, gavel=gavel, ding=ding, notif=notif, pop=pop, coins=coins,
                      clang=clang, impact=impact, riser=riser, fire=fire, camera=camera, tick=tick, bell=bell).items():
    x = fn(); x = x / max(1e-9, np.abs(x).max()) * 0.85
    save(S/f"{name}.wav", x)
print("ok")
