"""Efectos de sonido sintetizados + montaje de "Libre" + mezcla.

  python3 tools/audio.py [--musica privado/libre.mp3]

El audio de la canción no está en el repo (tiene derechos): hay que poner una copia
del estribillo en privado/libre.mp3. Escribe public/audio/{mezcla,mezcla_sin_musica}.wav."""
import argparse, json, subprocess, tempfile, wave
import numpy as np

SR = 48000
T = json.load(open("src/fechter/tiempos.json"))
DUR = 45.0
N = int(DUR * SR)
rng = np.random.default_rng(7)
ap = argparse.ArgumentParser()
ap.add_argument("--musica", default="privado/libre.mp3")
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
MAPA = np.array(json.load(open("src/fechter/mapa.json"))["efectos"])
def pon(x, t, g=1.0, pan=0.0, real=False):
    if not real: t = np.interp(t, MAPA[:, 1], MAPA[:, 0])   # tiempo de escena -> tiempo del video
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
pon(whoosh(.9, 200, 2600), 15.35, .8); 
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
x = sum(ruido(1.9, 400 + 200 * i, 1500 + 400 * i) for i in range(3)) / 3; pon(x * np.sin(np.pi * t_(1.9) / 1.9), 31.2, .16)   # vítores
for i in range(6): pon(ruido(.2, 500, 3000) * env(.2, .03, .05), 33.2 + i * .12, .15, -.6 + i * .24)
pon(pop(), 33.22, .6); pon(whoosh(.55), 35.75, .5); pon(latido(), DUR - 1.4, .5, real=True); pon(latido(), DUR - .7, .8, real=True)
# escenas nuevas (tiempo real)
pon(golpe(66, .5), 19.42, .7, .3, real=True); pon(paso(), 19.44, .8, .3, real=True); pon(pop(), 19.97, .4, real=True)
for i in range(3): pon(paso(), 19.7 + i * .32, .5, -.4, real=True)
pon(whoosh(.7, 300, 5000), 33.95, .6, real=True); pon(whoosh(.8, 200, 3000), 35.8, .6, real=True)
for i in range(11): pon(aleteo(), 36.05 + i * .2, .4, np.sin(i) * .5, real=True)
pon(ruido(2.4, 200, 900) * np.sin(np.pi * t_(2.4) / 2.4), 35.95, .25, real=True)

# reverberación corta para pegar los efectos
ir = ruido(.9, 200, 5000) * np.exp(-t_(.9) * 6); nf = N + len(ir)
IR = np.fft.rfft(ir / np.sqrt((ir ** 2).sum()), nf)
for c in (0, 1): fx[:, c] += np.fft.irfft(np.fft.rfft(fx[:, c], nf) * IR, nf)[:N] * .16

rms = lambda x: np.sqrt((x ** 2).mean())
voz = leer("public/audio/voz.wav")
tt = np.arange(N) / SR
cancion = leer(a.musica)
nivel = .10 / rms(cancion[:30 * SR])
def fft_filtro(x, H):
    f = np.fft.rfftfreq(N, 1 / SR)
    return np.stack([np.fft.irfft(np.fft.rfft(x[:, c]) * H(f), N) for c in (0, 1)], 1)
# Primera pasada: la canción corre pegada al video. "puede al fin volar" = salto de Helmut.
# Segunda pasada: el segundo "Libre" (11,2 s de la canción) cae en 34,2 s del video y el
# final (22 s) empalma con el "Libre" del comienzo cuando el short se repite.
DESF = 23.0
a1 = cancion * nivel
a2 = np.zeros((N, 2)); d = int(DESF * SR); a2[d:] = cancion[:N - d] * nivel
# aturdido tras los disparos: apagada y con eco
sorda = fft_filtro(a1, lambda f: 1 / (1 + (f / 620) ** 4))
eco = ruido(2.2, 100, 1500) * np.exp(-t_(2.2) * 2.4); eco /= np.sqrt((eco ** 2).sum()); nf2 = N + len(eco); E2 = np.fft.rfft(eco, nf2)
sorda = sorda * .7 + np.stack([np.fft.irfft(np.fft.rfft(sorda[:, c], nf2) * E2, nf2)[:N] for c in (0, 1)], 1) * .5
e = lambda *p: np.interp(tt, *zip(*p))[:, None]
mus = a1 * e((0, 0), (.02, 1), (15.8, 1), (16.3, 1.15), (17.2, 1.25), (20.6, 1.25), (20.9, 1.1), (24.98, 1.2), (25.06, 0)) \
    + sorda * e((25.0, 0), (25.7, .3), (26.4, .75), (29.6, .75), (31.2, 0)) \
    + a2 * e((32.6, 0), (34.1, .7), (34.18, 1.4), (40.3, 1.4), (40.7, 1.2), (44.9, 1.15), (44.995, 0))
# bajo la voz: menos volumen y un hueco en la zona de la palabra (300-4500 Hz) para no competir con el canto
duck = np.zeros(N)
for s in T["segs"]: duck[int(max(0, s["ini"] - .08) * SR):int((s["fin"] + .03) * SR)] = 1
v = int(.11 * SR); w = np.hanning(2 * v + 1); w /= w.sum(); L = 1 << 22
duck = np.fft.irfft(np.fft.rfft(np.pad(duck, v, "edge"), L) * np.fft.rfft(w, L), L)[2 * v:2 * v + N].clip(0, 1)[:, None]
hueco = fft_filtro(mus, lambda f: 1 - .62 / (1 + (300 / np.maximum(f, 1)) ** 4) / (1 + (f / 4500) ** 4))
mus = mus * (1 - duck) + hueco * .5 * duck
base = voz + fx * .4
for nombre, x in (("mezcla", base + mus), ("mezcla_sin_musica", base)):
    tmp = tempfile.mktemp(suffix=".wav"); escribir(tmp, x / max(1, np.abs(x).max() / .98))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), f"public/audio/{nombre}.wav"], check=True)
habla = duck[:, 0] > .6
db = lambda x, m: 20 * np.log10(rms(x[m]) + 1e-9)
print("bajo la voz, voz-música: %.1f dB; voz-efectos: %.1f dB" % (db(voz, habla) - db(mus, habla), db(voz, habla) - db(fx * .4, habla)))
for n, x0, x1 in (("salto", 17.4, 20.6), ("apagada", 26, 30), ("¡Libre!", 34.2, 40.4)): z = (tt > x0) & (tt < x1); print(n, "música %.1f dB vs voz media %.1f" % (db(mus, z), db(voz, habla)))
