"""Tighten narration pauses, remap word timings, build the scene timeline,
and mix narration + synthesized music bed + SFX into public/audio/mix.wav.

Usage: python3 production/build_timeline.py
"""
import json
import re
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 44100
NARR = ROOT / "public/audio/narracion.wav"
OUT_MIX = ROOT / "public/audio/mix.wav"
OUT_TL = ROOT / "src/vox/timeline.json"
VIDEO_LEN = 60.0
KEEP = 0.17  # longest pause kept between phrases (s)
LEAD = 0.25  # silence before first word


def load(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True, check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def silences(path):
    err = subprocess.run(
        ["ffmpeg", "-nostdin", "-i", str(path), "-af", "silencedetect=n=-33dB:d=0.16", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    return list(zip(st, en))


# ---------- 1. tighten pauses ----------
voice = load(NARR)
cuts = []  # (start, end) segments to remove, seconds
for s, e in silences(NARR):
    d = e - s
    keep = LEAD if s == 0 else KEEP
    if d > keep + 0.04:
        mid = (s + e) / 2
        cuts.append((mid - (d - keep) / 2, mid + (d - keep) / 2))

keep_mask = np.ones(len(voice), bool)
for a, b in cuts:
    keep_mask[int(a * SR): int(b * SR)] = False
# 8 ms crossfade-ish smoothing: just apply tiny fades at cut edges
tight = voice[keep_mask]


def remap(t):
    return t - sum(min(b, t) - a for a, b in cuts if a < t)


# ---------- 2. words ----------
FIX = {
    "necesitas": "necesitás", "Agarrar": "Agarrá", "celo": "celu", "Super,": "Súper,", "sube.": "SUBE.",
    "sobrevivir?": "sobrevivir:", "abasto.": "Abasto.", "parque": "Parque", "centenario": "Centenario",
    "barrancas.": "Barrancas,", "chino": "Chino", "donde": "dónde", "600": "600", "Total,": "Total:",
    "Alquiler,": "Alquiler:",
}
raw = json.loads((ROOT / "production/words_raw.json").read_text())
# The on-screen CTA replaces the spoken "Te leo en los comentarios": end the voice after "vivirías?"
last = next(i for i, x in enumerate(raw) if x[0].startswith("vivirías"))
voice_end = remap(raw[last][2]) + 0.12
raw = raw[: last + 1]
n_end = int(voice_end * SR)
tight = tight[:n_end] * np.concatenate([np.ones(max(0, n_end - 2000)), np.linspace(1, 0, min(2000, n_end))])
words = [{"w": FIX.get(w, w), "s": round(remap(s), 3), "e": round(remap(e), 3)} for w, s, e in raw]
plain = [re.sub(r"[^\wáéíóúñ]", "", x["w"].lower()) for x in words]


def find(seq, after=0.0, nth=1):
    """Time (s) where the word sequence `seq` starts, at/after `after`."""
    seq = seq.split()
    hits = 0
    for i in range(len(plain) - len(seq) + 1):
        if words[i]["s"] >= after and plain[i: i + len(seq)] == seq:
            hits += 1
            if hits == nth:
                return words[i]["s"]
    raise KeyError(seq)


m = {}
m["spoiler"] = find("spoiler")
m["basicos"] = find("agarrá el mate")
m["seiscientos"] = find("600 mil")
m["almagro"] = find("arrancamos por")
m["almagro_alquiler"] = find("alquiler 700")
m["almagro_total"] = find("total un palo", m["almagro"])
m["caballito"] = find("caballito")
m["caballito_alquiler"] = find("800 mil")
m["caballito_total"] = find("total un palo", m["caballito"])
m["palermo"] = find("palermo")
m["palermo_alquiler"] = find("850")
m["palermo_extra"] = find("100 lucas")
m["palermo_total"] = find("total un palo", m["palermo"])
m["belgrano"] = find("belgrano")
m["belgrano_alquiler"] = find("900 mil")
m["belgrano_total"] = find("total un palo", m["belgrano"])
m["ranking"] = find("ranking final")
m["rank_almagro"] = find("almagro gana")
m["rank_palermo"] = find("palermo te cobra")
m["cierre"] = find("conclusión")
m["el_barrio_te"] = find("el barrio te elige")
m["recibo"] = find("según tu recibo")
m["vivirias"] = find("vos dónde")
end_voice = words[-1]["e"]

PRE = 0.12
order = ["hook", "basicos", "almagro", "caballito", "palermo", "belgrano", "ranking", "cierre"]
starts = [0.0] + [m[k] - PRE for k in order[1:]]
scenes = {k: [round(starts[i], 3), round(starts[i + 1] if i + 1 < len(order) else VIDEO_LEN, 3)] for i, k in enumerate(order)}

OUT_TL.write_text(json.dumps({
    "duration": VIDEO_LEN,
    "voiceEnd": end_voice,
    "words": words,
    "scenes": scenes,
    "marks": {k: round(v, 3) for k, v in m.items()},
}, ensure_ascii=False, indent=1))
print(f"tight voice: {len(tight)/SR:.2f}s, last word ends {end_voice:.2f}s")
for k, (a, b) in scenes.items():
    print(f"  {k:10s} {a:6.2f} -> {b:6.2f}")

# ---------- 3. music bed + sfx ----------
N = int(VIDEO_LEN * SR)
t = np.arange(N) / SR
rng = np.random.default_rng(7)
BPM = 104
beat = 60 / BPM


def env(n, a=0.005, d=0.25):
    x = np.arange(n) / SR
    return np.minimum(x / a, 1) * np.exp(-x / d)


def place(buf, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def pluck(freq, dur=0.5):
    n = int(SR * dur)
    p = max(2, int(SR / freq))
    ring = rng.uniform(-1, 1, p)
    out = np.empty(n)
    for k in range(n):
        out[k] = ring[k % p]
        ring[k % p] = 0.5 * (ring[k % p] + ring[(k + 1) % p]) * 0.996
    return out * env(n, 0.002, dur / 2.5)


music = np.zeros(N)
# I - vi - IV - V in C, one bar each (4 beats)
chords = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]]
bass = [65.4, 55.0, 43.7, 49.0]
plk_cache = {}
bar = 4 * beat
nbars = int(VIDEO_LEN / bar) + 1
for b in range(nbars):
    ch = chords[b % 4]
    t0 = b * bar
    # bass on 1 and the "and" of 2
    for off in (0, 1.5 * beat, 2 * beat, 3.5 * beat):
        n = int(0.35 * SR)
        x = np.arange(n) / SR
        place(music, np.sin(2 * np.pi * bass[b % 4] * x) * env(n, 0.004, 0.18), t0 + off, 0.55)
    # kick 1 & 3, clap 2 & 4
    for k in range(4):
        n = int(0.25 * SR)
        x = np.arange(n) / SR
        if k % 2 == 0:
            f = 120 * np.exp(-x * 30) + 45
            place(music, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.12), t0 + k * beat, 0.8)
        else:
            place(music, rng.normal(0, 1, n) * env(n, 0.001, 0.06), t0 + k * beat, 0.18)
    # hats on 8ths
    for k in range(8):
        n = int(0.05 * SR)
        hh = np.diff(rng.normal(0, 1, n + 1))
        place(music, hh * env(n, 0.0005, 0.015), t0 + k * beat / 2, 0.06 if k % 2 else 0.1)
    # plucked chord arpeggio
    pattern = [0, 1, 2, 1, 0, 2, 1, 2]
    for k, idx in enumerate(pattern):
        fr = ch[idx] * (2 if k in (5, 7) else 1)
        if fr not in plk_cache:
            plk_cache[fr] = pluck(fr, 0.6)
        place(music, plk_cache[fr], t0 + k * beat / 2, 0.22)

music /= np.max(np.abs(music)) + 1e-9

# duck under narration
v = np.zeros(N)
v[: min(N, len(tight))] = tight[:N]
win = int(0.05 * SR)
level = np.convolve(np.abs(v), np.ones(win) / win, mode="same")
duck = np.where(level > 0.01, 1.0, 0.0)
duck = np.convolve(duck, np.ones(int(0.3 * SR)) / int(0.3 * SR), mode="same")
music_gain = 0.16 - 0.09 * duck  # ~-16 dB under voice, comes up in gaps
# fade music in/out
fade = np.clip(t / 0.5, 0, 1) * np.clip((VIDEO_LEN - t) / 1.5, 0, 1)
bed = music * music_gain * fade

# sfx
sfx = np.zeros(N)


def whoosh(d=0.35):
    n = int(d * SR)
    nz = rng.normal(0, 1, n)
    # moving one-pole lowpass sweep
    out = np.empty(n)
    y = 0.0
    for k in range(n):
        a = 0.02 + 0.5 * (k / n)
        y += a * (nz[k] - y)
        out[k] = y
    return out * np.sin(np.pi * np.arange(n) / n) ** 2


def ding(f0=1568, d=0.6):
    n = int(d * SR)
    x = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * x) + 0.5 * np.sin(2 * np.pi * f0 * 2.01 * x)) * env(n, 0.002, 0.18)


def thud(d=0.3):
    n = int(d * SR)
    x = np.arange(n) / SR
    return np.sin(2 * np.pi * (60 + 80 * np.exp(-x * 25)) * x) * env(n, 0.001, 0.09) + rng.normal(0, 0.3, n) * env(n, 0.001, 0.02)


def tick():
    n = int(0.03 * SR)
    return rng.normal(0, 1, n) * env(n, 0.0005, 0.006)


W = whoosh()
for k in order[1:]:
    place(sfx, W, scenes[k][0] - 0.12, 0.35)
place(sfx, thud(), m["spoiler"], 0.6)
place(sfx, ding(), m["seiscientos"], 0.25)
for b in ["almagro", "caballito", "palermo", "belgrano"]:
    a = m[f"{b}_alquiler"]
    for off in (0, 0.27, 0.47):
        place(sfx, tick(), a + off, 0.25)
    place(sfx, ding(1568) + 0 * ding(), m[f"{b}_total"], 0.3)
    place(sfx, ding(2093, 0.5), m[f"{b}_total"] + 0.09, 0.2)
place(sfx, thud(), m["recibo"], 0.5)

mix = v * 1.0 + bed + sfx
peak = np.max(np.abs(mix))
mix = mix / peak * 0.95
pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
subprocess.run(
    ["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", str(OUT_MIX)],
    input=pcm.tobytes(), check=True,
)
print("mix written", OUT_MIX)
