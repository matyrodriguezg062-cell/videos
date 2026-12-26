"""Efectos de sonido sintetizados + música original + mezcla.

  python3 tools/audio.py                          banda sonora original provisoria
  python3 tools/audio.py --musica libre.mp3 --inicio 42.5
        usa TU copia de la canción desde el segundo 42.5, con la misma
        automatización de volumen (baja bajo la voz, sube en el salto y el final)

Escribe public/audio/{mezcla,mezcla_sin_musica}.wav.
Requiere numpy, ffmpeg y, para la música original, mido + fluidsynth."""
import argparse, json, os, subprocess, tempfile, wave
import numpy as np

SR = 48000
T = json.load(open("src/fechter/tiempos.json"))
DUR = 37.55
N = int(DUR * SR)
rng = np.random.default_rng(7)
ap = argparse.ArgumentParser()
ap.add_argument("--musica"); ap.add_argument("--inicio", type=float, default=0)
a = ap.parse_args()

def leer(p, ss=0):
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(ss), "-i", p, "-t", str(DUR), "-ar", str(SR), "-ac", "2", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(r, "f4").reshape(-1, 2).astype(float)
    y = np.zeros((N, 2)); y[:min(N, len(x))] = x[:N]; return y
def escribir(p, x):
    with wave.open(p, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())

def t_(d): return np.arange(int(d * SR)) / SR
def ruido(d, lo, hi):
    n = int(d * SR); F = np.fft.rfft(rng.normal(size=n)); f = np.fft.rfftfreq(n, 1 / SR)
    F *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    x = np.fft.irfft(F, n); return x / (np.abs(x).max() + 1e-9)
def env(d, at, dec): t = t_(d); return np.minimum(t / at, 1) * np.exp(-np.maximum(t - at, 0) / dec)
fx = np.zeros((N, 2))
def pon(x, t, g=1.0, pan=0.0):
    i = int(t * SR); 
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, N - i)] * g
    fx[i:i + len(x), 0] += x * np.sqrt((1 - pan) / 2) * 1.414; fx[i:i + len(x), 1] += x * np.sqrt((1 + pan) / 2) * 1.414
def whoosh(d=.45, lo=300, hi=3500): t = t_(d); return ruido(d, lo, hi) * np.sin(np.pi * t / d) ** 2
def golpe(f=60, d=.5): t = t_(d); return np.sin(2 * np.pi * (f * t + f * .06 * (1 - np.exp(-t * 30)) )) * np.exp(-t * 9) + ruido(d, 80, 900) * np.exp(-t * 28) * .7
def disparo():
    d = 1.3; t = t_(d)
    return np.tanh(2.2 * (ruido(d, 200, 9000) * np.exp(-t * 55) * 1.4 + ruido(d, 60, 1200) * np.exp(-t * 9) * .55 + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 16)))
def latido(): t = t_(.5); b = lambda q: np.where(t > q, np.sin(2 * np.pi * 52 * (t - q)) * np.exp(-np.maximum(t - q, 0) * 22), 0); return b(0) + .7 * b(.19)
def tono(f, d, dec): t = t_(d); return np.sin(2 * np.pi * f * t) * np.exp(-t / dec) * np.minimum(t / .004, 1)
def pop(): t = t_(.12); return np.sin(2 * np.pi * (380 * t + 1800 * t ** 2)) * np.exp(-t * 32)
def paso(): return ruido(.12, 150, 2200) * np.exp(-t_(.12) * 45)
def clic(f, d, dec): x = tono(f, max(d, .12), dec); y = paso(); x[:len(y)] += y; return x
def aleteo(): return ruido(.13, 300, 2600) * np.sin(np.pi * t_(.13) / .13) ** 2

for s in [0, .72]: pon(latido(), s, .85)
pon(golpe(48, .9), 1.42, .9); pon(whoosh(.5), 1.15, .5)
pon(ruido(2.6, 200, 1100) * np.sin(np.pi * t_(2.6) / 2.6), 1.7, .10)       # murmullo
for c in (4.15, 7.3, 11.1, 13.3, 28.9): pon(whoosh(.5), c - .25, .55)
for i in range(9): pon(golpe(58 - i * 2, .45), 5.05 + i * .13, .35 + i * .05)
for i in range(4): pon(clic(1650 + 90 * i, .3, .05), 7.62 + i * .42, .4, .3)
pon(golpe(42, 1.2), 9.15, .6); pon(ruido(2, 100, 500) * np.sin(np.pi * t_(2) / 2), 9.15, .22)
pon(pop(), 7.42, .5); pon(pop(), 11.33, .5); pon(tono(2200, .05, .01), 11.5, .2)
for i in range(8): pon(paso(), 13.36 + i * .245, .75, .25 * (-1) ** i); pon(paso(), 13.47 + i * .245, .45, -.2)
pon(whoosh(.9, 200, 2600), 15.35, .8); pon(golpe(70, .35), 16.85, .5, .5)
pon(paso(), 17.1, .8, -.4); pon(paso(), 17.35, .8, .4)
pon(golpe(45, .7), 18.37, .55); 
for i in range(3): pon(clic(2900 - i * 300, .06, .012), 19.45 + i * .16, .55, -.4 + i * .4)   # cerrojos
for i, g in enumerate((21.24, 21.36, 21.5, 21.62)): pon(disparo(), g, .85, -.4 + i * .25)
pon(tono(3150, 1.2, .45), 21.74, .07); pon(golpe(36, 1.6), 21.74, .9)
for i in range(9): pon(aleteo(), 21.8 + i * .07, .22, rng.uniform(-.7, .7))
pon(golpe(50, .8), 22.8, 1.0)
for i in range(18): pon(tono(1900 if i % 2 else 1500, .07, .012), 24.98 + i * .112, .22)
pon(paso(), 26.22, .45, .4)
for i in range(3): pon(latido(), 24.9 + i * .85, .5 - i * .08)
pon(latido(), 27.65, .4)
pon(ruido(2.2, 120, 700) * np.sin(np.pi * t_(2.2) / 2.2), 26.95, .16)
for i in range(16): pon(aleteo(), 29.0 + i * .147, .3 * (.5 + i / 24), np.sin(i))
for i in range(5): pon(ruido(.09, 900, 6000) * np.exp(-t_(.09) * 60), 29.8 + i * .22, .3)
pon(golpe(40, 1.4), 30.98, 1.0); pon(ruido(1.9, 60, 1400) * np.exp(-t_(1.9) * 2.2), 30.98, .75)
for i in range(16): pon(golpe(rng.uniform(55, 110), .3), 31.2 + rng.uniform(0, 1.3), .22, rng.uniform(-.8, .8))
x = sum(ruido(1.9, 400 + 200 * i, 1500 + 400 * i) for i in range(3)) / 3; pon(x * np.sin(np.pi * t_(1.9) / 1.9), 31.4, .16)   # vítores
for i in range(6): pon(ruido(.2, 500, 3000) * env(.2, .03, .05), 33.2 + i * .12, .15, -.6 + i * .24)
pon(pop(), 33.22, .6); pon(whoosh(.55), 35.75, .5); pon(latido(), DUR - 1.4, .5); pon(latido(), DUR - .7, .8)

# reverberación corta para pegar los efectos
ir = ruido(.9, 200, 5000) * np.exp(-t_(.9) * 6); nf = N + len(ir)
IR = np.fft.rfft(ir / np.sqrt((ir ** 2).sum()), nf)
for c in (0, 1): fx[:, c] += np.fft.irfft(np.fft.rfft(fx[:, c], nf) * IR, nf)[:N] * .16

def musica_original():
    import mido
    BPM = 96; N4 = 60 / BPM; tpb = 480
    ev = []  # (t, tipo, canal, nota, vel)
    def nota(ch, n, t, d, v): ev.append((max(0, t), 1, ch, n, int(v))); ev.append((t + d, 0, ch, n, 0))
    PROG = {0: 24, 1: 48, 2: 60, 3: 32, 4: 47, 5: 52, 6: 0}
    A = {"Am": [45, 57, 60, 64], "F": [41, 53, 57, 60], "Dm": [38, 50, 53, 57], "E": [40, 52, 56, 59], "C": [36, 48, 52, 55], "G": [43, 55, 59, 62]}
    # tensión en menor
    sec = [(0, "Am"), (2.5, "F"), (4.15, "Am"), (7.3, "Dm"), (9.15, "E"), (11.1, "Am"), (13.3, "F"), (14.3, "G"), (15.3, "C"), (17.0, "F"), (17.9, "G"), (18.75, "E"), (21.22, None)]
    for (t0, ac), (t1, _) in zip(sec, sec[1:]):
        ns = A[ac]; fuerte = t0 >= 13.3
        for n in ns[1:]: nota(1, n + 12, t0, t1 - t0, 78 if fuerte else 52)
        nota(3, ns[0], t0, t1 - t0, 85 if fuerte else 60)
        paso_ = .25 if 13.3 <= t0 < 18.7 else .3125; q = t0; j = 0
        while q < t1 - .05 and t0 >= 4.15:
            nota(0, ns[1 + [0, 2, 1, 2][j % 4]] + (12 if j % 4 == 3 else 0), q, paso_ * 1.8, 74 if fuerte else 58); q += paso_; j += 1
    q = 13.3
    while q < 18.7: nota(9, 36, q, .1, 95); nota(9, 38, q + .25, .1, 62); nota(9, 42, q + .125, .05, 50); nota(9, 42, q + .375, .05, 50); q += .5
    for n, t, d in [(67, 15.35, .4), (72, 15.75, .45), (76, 16.2, .75)]: nota(2, n, t, d, 104); nota(2, n - 12, t, d, 88)
    q = 18.8
    while q < 21.15: nota(4, 40, q, .1, 55 + (q - 18.8) * 26); q += .125
    # silencio y piano solo
    for i, n in enumerate([69, 64, 60, 57, 65, 60, 57, 53, 64]): nota(6, n, 22.9 + i * .66, 1.4, 50)
    for n in (45, 57, 60): nota(1, n + 12, 24.7, 4.1, 38)
    # resolución luminosa
    fin = [(28.95, "F"), (30.0, "G"), (30.98, "C"), (32.1, "F"), (33.1, "C"), (34.4, "G"), (35.75, "Am"), (37.6, None)]
    for (t0, ac), (t1, _) in zip(fin, fin[1:]):
        g = 30.9 < t0 < 33; ns = A[ac]
        for n in ns[1:]:
            nota(1, n + 12, t0, t1 - t0, 112 if g else 62)
            if g: nota(5, n + 12, t0, t1 - t0, 92); nota(2, n, t0, t1 - t0, 92)
        nota(3, ns[0], t0, t1 - t0, 100 if g else 62); q = t0; j = 0
        while q < t1 - .05: nota(0, ns[1 + j % 3] + 12, q, .5, 88 if g else 60); q += .25; j += 1
        if g: nota(9, 49, t0, .5, 100); nota(4, ns[0], t0, .5, 112); [nota(9, 36, t0 + z * .5, .1, 100) for z in range(2)]
    ev.sort(key=lambda e: (e[0], e[1]))
    m = mido.MidiFile(ticks_per_beat=tpb); tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(BPM)))
    for ch, p in PROG.items(): tr.append(mido.Message("program_change", channel=ch, program=p))
    prev = 0
    for t, on, ch, n, v in ev:
        k = round(t / N4 * tpb); tr.append(mido.Message("note_on" if on else "note_off", channel=ch, note=n, velocity=v, time=k - prev)); prev = k
    d = tempfile.mkdtemp(); m.save(f"{d}/m.mid")
    subprocess.run(["fluidsynth", "-ni", "-g", "0.6", "-r", str(SR), "-F", f"{d}/m.wav", "/usr/share/sounds/sf2/FluidR3_GM.sf2", f"{d}/m.mid"], check=True, capture_output=True)
    return leer(f"{d}/m.wav")

rms = lambda x: np.sqrt((x ** 2).mean())
voz = leer("public/audio/voz.wav")
mus = leer(a.musica, a.inicio) if a.musica else musica_original()
mus *= .10 / max(rms(mus), 1e-6)
if len(np.flatnonzero(np.abs(mus).max(1) > 1e-4)) < N * .5: print("AVISO: la música no cubre todo el video")

# Volumen general de la música (s, ganancia): sigue el arco dramático
AUT = [(0, .8), (4.1, .8), (13.2, .9), (15.2, 1.15), (17, 1.0), (21.18, 1.0), (21.3, 0), (22.6, 0), (23.4, .6), (28.8, .65), (30.9, 1.0), (31.1, 1.5), (32.9, 1.4), (33.4, .9), (36.0, .8), (37.3, .45), (37.55, .3)]
tt = np.arange(N) / SR
g = np.interp(tt, *zip(*AUT))
duck = np.ones(N)
for s in T["segs"]: duck[int(max(0, s["ini"] - .08) * SR):int((s["fin"] + .05) * SR)] = .36
v = int(.12 * SR); duck = np.convolve(np.pad(duck, v, "edge"), np.hanning(2 * v + 1) / np.hanning(2 * v + 1).sum(), "same")[v:-v]
base = voz * 1.0 + fx * .42
for nombre, x in (("mezcla", base + mus * (g * duck)[:, None]), ("mezcla_sin_musica", base)):
    tmp = tempfile.mktemp(suffix=".wav"); escribir(tmp, x / max(1, np.abs(x).max() / .98))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), f"public/audio/{nombre}.wav"], check=True)
habla = duck < .6
print("voz/música bajo voz (dB): %.1f" % (20 * np.log10(rms(voz[habla]) / rms((mus * (g * duck)[:, None])[habla]))))
print("voz/efectos bajo voz (dB): %.1f" % (20 * np.log10(rms(voz[habla]) / rms(fx[habla] * .42))))
