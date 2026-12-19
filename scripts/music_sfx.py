"""Sintetiza la música de fondo (son instrumental original) y los efectos de sonido.
Todo se genera por código: sin samples de terceros."""
import json, os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
rng = np.random.default_rng(7)
tl = json.load(open(os.path.join(ROOT, "src", "data", "timeline.json")))
FPS = tl["fps"]
seg = {s["id"]: s for s in tl["segments"]}
TOTAL = tl["totalFrames"] / FPS
sec = lambda sid: seg[sid]["startFrame"] / FPS


def lp(x, f, order=2):
    return sosfilt(butter(order, f, "low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)


def env(n, a=0.005, d=0.3):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
    return e


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


def pluck(freq, dur, bright=0.5):
    """Karplus-Strong: cuerda pulsada (tres/guitarra)."""
    n = int(dur * SR)
    p = max(2, int(SR / freq))
    buf = rng.uniform(-1, 1, p) * bright + rng.uniform(-1, 1, p) * (1 - bright) * 0.3
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out


def bass(freq, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(4 * np.pi * freq * t)
    return x * env(n, 0.01, 0.35)


def clave_hit(dur=0.12):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * 2500 * t) * np.exp(-t / 0.025)


def bongo(freq, dur=0.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = freq * (1 + 0.5 * np.exp(-t / 0.01))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.07)


def shaker(dur=0.06):
    n = int(dur * SR)
    return hp(rng.uniform(-1, 1, n), 6000) * env(n, 0.01, 0.02)


def pad(freqs, dur, attack=0.8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) + 0.4 * np.sin(2 * np.pi * f * 1.003 * t) for f in freqs)
    e = np.minimum(1, t / attack) * np.minimum(1, (dur - t) / attack)
    return lp(x * e / len(freqs), 1800)


def add(buf, x, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i] * gain


# ------------------------------------------------------------------ MÚSICA
BPM = 100
beat = 60 / BPM
bar = 4 * beat
N = int((TOTAL + 1) * SR)
music = np.zeros(N)

t_minor = sec("gira")         # cambia la postal → la realidad
t_drop = sec("giro")          # el giro: queda casi solo el pad
t_final = sec("final")

# Progresiones (MIDI). Mayor: C – G7.  Menor: Am – Dm – E7 – Am
major = [(48, [60, 64, 67, 72]), (43, [59, 62, 65, 67])]
minor = [(45, [57, 60, 64, 69]), (50, [57, 62, 65, 69]), (40, [56, 59, 62, 64]), (45, [57, 60, 64, 69])]

clave_23 = [1, 2, 4, 5.5, 7]  # clave 2-3 en corcheas sobre 2 compases (en beats)
montuno = [0, 0.5, 1.5, 2, 3, 3.5]  # posiciones del tres dentro del compás

t = 0.0
bar_i = 0
while t < TOTAL:
    in_minor = t >= t_minor - 0.05
    dropped = t_drop - 0.05 <= t < t_final - 0.05
    prog = minor if in_minor else major
    root, chord = prog[bar_i % len(prog)]
    g = 0.55 if in_minor else 1.0
    if not dropped:
        # bajo tumbao: anticipado en el "y" del 2 y en el 4
        add(music, bass(mtof(root), beat * 1.4), t + 1.5 * beat, 0.55 * (0.9 if in_minor else 1))
        add(music, bass(mtof(root + 7), beat * 1.0), t + 3 * beat, 0.45)
        # tres / guitarra montuno
        for k, pos in enumerate(montuno):
            note = chord[(k * 2 + bar_i) % len(chord)] + 12
            add(music, pluck(mtof(note), 0.5, 0.6 if not in_minor else 0.35), t + pos * beat, 0.18 * g)
        # clave (solo en la parte brillante) y percusión ligera
        if not in_minor:
            for c in clave_23:
                cb = c - (bar_i % 2) * 4
                if 0 <= cb < 4:
                    add(music, clave_hit(), t + cb * beat, 0.22)
            for b in range(4):
                add(music, bongo(320 if b % 2 else 240), t + b * beat + 0.5 * beat, 0.25)
        else:
            add(music, bongo(180, 0.3), t + 3.5 * beat, 0.18)
        for e8 in range(8):
            add(music, shaker(), t + e8 * beat / 2, (0.07 if e8 % 2 else 0.1) * g)
    # pad continuo en la parte menor (más presente en el drop)
    if in_minor:
        add(music, pad([mtof(n) for n in chord[:3]], bar + 0.6, 0.5), t, 0.28 if not dropped else 0.4)
    t += bar
    bar_i += 1

# latido grave en el giro
tb = t_drop
while tb < t_final:
    for off, gk in ((0, 0.6), (0.22, 0.4)):
        n = int(0.25 * SR); tt = np.arange(n) / SR
        add(music, np.sin(2 * np.pi * (55 + 40 * np.exp(-tt / 0.03)) * tt) * np.exp(-tt / 0.12), tb + off, gk)
    tb += 60 / 70

# cierre: acorde de C mayor suave (esperanza / reflexión)
add(music, pad([mtof(n) for n in (48, 55, 60, 64, 67)], TOTAL - t_final + 0.5, 1.2), t_final, 0.45)

# filtro de "radio lejana" para la parte menor
cut = int(t_minor * SR)
music[cut:] = lp(music[cut:], 2600)
music = music / (np.max(np.abs(music)) + 1e-9) * 0.9
fade = int(1.5 * SR)
music[int(TOTAL * SR) - fade:int(TOTAL * SR)] *= np.linspace(1, 0, fade)
music[int(TOTAL * SR):] = 0
music = music[: int(TOTAL * SR)]

os.makedirs(os.path.join(ROOT, "public", "audio"), exist_ok=True)


def save(name, x):
    x = np.clip(x, -1, 1)
    st = np.stack([x, x], axis=1)
    wavfile.write(os.path.join(ROOT, "public", "audio", name), SR, (st * 32767).astype(np.int16))


save("music.wav", music)
os.system(f"ffmpeg -y -loglevel error -i {os.path.join(ROOT, 'public', 'audio', 'music.wav')} -b:a 192k {os.path.join(ROOT, 'public', 'audio', 'music.mp3')}")
os.remove(os.path.join(ROOT, "public", "audio", "music.wav"))

# ------------------------------------------------------------------ SFX
def whoosh(d=0.6):
    n = int(d * SR); t = np.arange(n) / SR
    noise = rng.uniform(-1, 1, n)
    out = np.zeros(n)
    # barrido de banda: filtramos por bloques
    blocks = 24
    for b in range(blocks):
        a, z = b * n // blocks, (b + 1) * n // blocks
        f = 300 + 3500 * np.sin(np.pi * b / blocks)
        out[a:z] = bp(noise, f * 0.6, f * 1.4)[a:z]
    return out * np.sin(np.pi * t / d) ** 2 * 1.6


def pop():
    n = int(0.12 * SR); t = np.arange(n) / SR
    f = 500 + 900 * np.exp(-t / 0.02)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.035)


def coin():
    n = int(0.6 * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / dd) for f, dd in ((2093, 0.25), (3136, 0.18), (4186, 0.12)))
    return x / 3


def power_down():
    n = int(1.1 * SR); t = np.arange(n) / SR
    f = 220 * np.exp(-t * 2.2) + 30
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + np.sin(2 * np.pi * np.cumsum(f) / SR)
    return lp(x, 1200) * np.minimum(1, t / 0.01) * np.exp(-t / 0.6) * 0.7


def click():
    n = int(0.05 * SR)
    return hp(rng.uniform(-1, 1, n), 2000) * env(n, 0.0005, 0.008)


def shutter():
    x = np.zeros(int(0.25 * SR))
    add(x, click() * 1.2, 0)
    add(x, bp(rng.uniform(-1, 1, int(0.08 * SR)), 1500, 6000) * env(int(0.08 * SR), 0.002, 0.02), 0.06, 0.8)
    return x


def thud():
    n = int(0.5 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (45 + 80 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.15)


def riser(d=1.2):
    n = int(d * SR); t = np.arange(n) / SR
    f = 200 * (8 ** (t / d))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + bp(rng.uniform(-1, 1, n), 2000, 8000) * 0.5
    return x * (t / d) ** 2


def page_flip():
    n = int(0.35 * SR); t = np.arange(n) / SR
    return bp(rng.uniform(-1, 1, n), 800, 5000) * np.sin(np.pi * t / 0.35) ** 3


def car_horn():
    n = int(0.5 * SR); t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * 392 * t)) + np.sign(np.sin(2 * np.pi * 494 * t))
    return lp(x, 2000) * np.minimum(1, t / 0.02) * np.minimum(1, (0.5 - t) / 0.05) * 0.25


def tick():
    n = int(0.04 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.008)


for name, fn in [("whoosh", whoosh), ("pop", pop), ("coin", coin), ("powerdown", power_down),
                 ("click", click), ("shutter", shutter), ("thud", thud), ("riser", riser),
                 ("flip", page_flip), ("horn", car_horn), ("tick", tick)]:
    x = fn()
    save(f"sfx_{name}.wav", x / (np.max(np.abs(x)) + 1e-9) * 0.8)
print("music", TOTAL, "s OK")
