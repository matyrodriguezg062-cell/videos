"""Sintetiza música instrumental original y efectos de sonido (WAV, 44.1 kHz).

Uso: python3 scripts/audio.py
Lee src/data/narration.json para adaptar la música a la estructura del video.
"""
import json
import pathlib
import wave

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 44100
OUT = ROOT / "public" / "sfx"
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)


def write(path, x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    peak = np.max(np.abs(x)) or 1.0
    x = x / peak * 0.89
    data = (x * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def t_axis(sec):
    return np.arange(int(sec * SR)) / SR


def env_adsr(n, a=0.01, d=0.1, s=0.6, r=0.2):
    e = np.ones(n) * s
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na = min(na, n)
    e[:na] = np.linspace(0, 1, na)
    e[na:na + nd] = np.linspace(1, s, len(e[na:na + nd]))
    if nr < n:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def lowpass(x, alpha):
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += alpha * (v - acc)
        y[i] = acc
    return y


def lp_fast(x, cutoff):
    """Filtro paso bajo por FFT (suave)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def hp_fast(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def note(freq, sec, kind="saw", detune=0.0):
    t = t_axis(sec)
    out = np.zeros_like(t)
    for d in (-detune, 0, detune) if detune else (0,):
        f = freq * (1 + d)
        if kind == "saw":
            out += 2 * ((t * f) % 1) - 1
        elif kind == "sine":
            out += np.sin(2 * np.pi * f * t)
        elif kind == "tri":
            out += 2 * np.abs(2 * ((t * f) % 1) - 1) - 1
    return out


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---------------------------------------------------------------- SFX
def sfx():
    # whoosh: ruido filtrado con barrido
    n = int(0.55 * SR)
    noise = rng.standard_normal(n)
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    w = lp_fast(noise * e, 2500) + 0.6 * hp_fast(noise * e, 3000) * np.linspace(0, 1, n)
    write(OUT / "whoosh.wav", w)

    # pop: burbuja ascendente
    t = t_axis(0.18)
    f = 300 + 900 * t / 0.18
    p = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22)
    write(OUT / "pop.wav", p)

    # impacto grave (thud cinematográfico)
    t = t_axis(1.6)
    f = 90 * np.exp(-t * 3) + 32
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    boom += 0.5 * lp_fast(rng.standard_normal(len(t)), 600) * np.exp(-t * 9)
    write(OUT / "impact.wav", boom)

    # disparo lejano estilizado (eco suave, no realista)
    t = t_axis(1.2)
    crack = lp_fast(rng.standard_normal(len(t)), 1800) * np.exp(-t * 30)
    echo = np.zeros_like(crack)
    for k, g in ((0.18, 0.4), (0.36, 0.2), (0.55, 0.1)):
        s = int(k * SR)
        echo[s:] += crack[:len(crack) - s] * g
    write(OUT / "distant.wav", lp_fast(crack + echo, 1200))

    # tick de contador
    t = t_axis(0.05)
    write(OUT / "tick.wav", np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 120))

    # ding / revelación
    t = t_axis(1.2)
    d = sum(np.sin(2 * np.pi * midi(m) * t) * g for m, g in ((84, 1), (91, .5), (96, .25)))
    write(OUT / "ding.wav", d * np.exp(-t * 4))

    # sirena breve (dos tonos alternos, estilo europeo)
    t = t_axis(2.4)
    f = np.where((t * 1.6) % 1 < 0.5, 660, 880)
    sir = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + np.sin(2 * np.pi * np.cumsum(f) / SR)
    sir = lp_fast(sir, 2500) * np.minimum(1, t * 3) * np.minimum(1, (2.4 - t) * 3)
    write(OUT / "siren.wav", sir)

    # riser de tensión
    t = t_axis(1.8)
    f = 200 + 1400 * (t / 1.8) ** 2
    r = np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / 1.8) ** 2
    r += 0.4 * hp_fast(rng.standard_normal(len(t)), 4000) * (t / 1.8) ** 3
    write(OUT / "riser.wav", r)

    # notificación de celular
    t = t_axis(0.35)
    n1 = np.sin(2 * np.pi * 1318 * t) * np.exp(-t * 18)
    n2 = np.zeros_like(t)
    s = int(0.12 * SR)
    n2[s:] = np.sin(2 * np.pi * 1760 * t[:-s]) * np.exp(-t[:-s] * 18)
    write(OUT / "notify.wav", n1 + n2)

    # puerta / sello de giro (golpe de mazo)
    t = t_axis(0.7)
    g = np.sin(2 * np.pi * 140 * t) * np.exp(-t * 14) + 0.6 * lp_fast(rng.standard_normal(len(t)), 900) * np.exp(-t * 40)
    write(OUT / "stamp.wav", g)


# ---------------------------------------------------------------- Música
def music(total, marks):
    """Pista de ~total s. marks: dict con tiempos de inicio de escenas."""
    bpm = 96
    beat = 60 / bpm
    n = int(total * SR)
    L = np.zeros(n)
    R = np.zeros(n)

    # Progresiones: cálida (inicio), tensa (crisis), resuelta-tensa (final)
    warm = [(62, 66, 69), (59, 62, 66), (55, 59, 62), (57, 61, 64)]  # D, Bm, G, A
    tense = [(62, 65, 69), (58, 62, 65), (60, 63, 67), (57, 61, 64)]  # Dm, Bb, Cm, A
    bar = beat * 4

    def section(t):
        if t < marks["barrios"]:
            return "warm"
        if t < marks["giro"]:
            return "tense"
        if t < marks["final"]:
            return "drive"
        return "outro"

    t0 = 0.0
    i = 0
    while t0 < total:
        sec = section(t0)
        chords = warm if sec == "warm" else tense
        ch = chords[i % 4]
        dur = min(bar, total - t0)
        s = int(t0 * SR)
        # pad
        pad = sum(note(midi(m), dur + 0.4, "saw", 0.004) for m in ch)
        pad = lp_fast(pad, 900 if sec == "warm" else 700) * env_adsr(len(pad), 0.6, 0.3, 0.8, 0.8)
        pad *= 0.10
        e = min(len(pad), n - s)
        L[s:s + e] += pad[:e]
        R[s:s + e] += np.roll(pad, 300)[:e]
        # bajo pulsante (corcheas) desde la crisis
        root = midi(ch[0] - 24)
        steps = 8
        for k in range(steps):
            ts = t0 + k * beat / 2
            if ts >= total:
                break
            if sec == "warm" and k % 4:
                continue
            b = note(root, beat / 2 * 0.9, "saw") * env_adsr(int(beat / 2 * 0.9 * SR), 0.005, 0.08, 0.5, 0.05)
            b = lp_fast(b, 260) * (0.22 if sec != "warm" else 0.16)
            ss = int(ts * SR)
            ee = min(len(b), n - ss)
            L[ss:ss + ee] += b[:ee]
            R[ss:ss + ee] += b[:ee]
        # arpegio pluck
        arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12]
        for k in range(8):
            ts = t0 + k * beat / 2
            if ts >= total:
                break
            m = arp[k % 4] + (12 if sec == "drive" and k % 2 else 0)
            p = note(midi(m), 0.4, "tri") * np.exp(-t_axis(0.4) * 9)
            ss = int(ts * SR)
            ee = min(len(p), n - ss)
            pan = 0.35 if k % 2 else -0.35
            g = 0.05 if sec in ("warm", "outro") else 0.04
            L[ss:ss + ee] += p[:ee] * g * (1 - pan)
            R[ss:ss + ee] += p[:ee] * g * (1 + pan)
        # percusión: kick suave + hats en crisis/drive
        if sec in ("tense", "drive"):
            for k in range(4):
                ts = t0 + k * beat
                kt = t_axis(0.35)
                kick = np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-kt * 30)) / SR) * np.exp(-kt * 9) * 0.30
                ss = int(ts * SR)
                ee = min(len(kick), n - ss)
                if ee > 0:
                    L[ss:ss + ee] += kick[:ee]
                    R[ss:ss + ee] += kick[:ee]
            for k in range(8 if sec == "tense" else 16):
                ts = t0 + k * (beat / 2 if sec == "tense" else beat / 4)
                ht = t_axis(0.05)
                h = hp_fast(rng.standard_normal(len(ht)), 7000) * np.exp(-ht * 90) * (0.05 if k % 2 else 0.08)
                ss = int(ts * SR)
                ee = min(len(h), n - ss)
                if ee > 0:
                    L[ss:ss + ee] += h[:ee]
                    R[ss:ss + ee] += h[:ee]
        t0 += bar
        i += 1

    # fade in/out
    fi = int(1.0 * SR)
    fo = int(2.5 * SR)
    for ch in (L, R):
        ch[:fi] *= np.linspace(0, 1, fi)
        ch[-fo:] *= np.linspace(1, 0, fo)
    write(ROOT / "public" / "music.wav", np.stack([L, R], axis=1))


if __name__ == "__main__":
    nar = json.loads((ROOT / "src" / "data" / "narration.json").read_text())
    marks = {s["id"]: s["start"] for s in nar["scenes"]}
    sfx()
    music(nar["total"], marks)
    print("ok", nar["total"])
