"""Compone la musica (MIDI + FluidSynth), ubica los efectos y mezcla public/audio/mix.m4a.
Uso: python3 scripts/audio.py   (requiere fluidsynth, FluidR3_GM.sf2, ffmpeg, mido, scipy)"""
import json, random, subprocess, os, tempfile
import numpy as np, mido
from scipy.io import wavfile
SR = 48000
T = json.load(open("src/hiper/timeline.json")); DUR = round(T["duration"]*30)/30
W = {l["id"]: [w["t"] for w in l["words"]] for l in T["lines"]}
tmp = tempfile.mkdtemp()
# ── música: 24 compases exactos = duración del video, para que el loop no salte
BARS = 24; BAR = DUR/BARS; Q = 480
mid = mido.MidiFile(ticks_per_beat=Q); ev = []
TEMPO = mido.bpm2tempo(240/BAR)
PR = {0: 45, 1: 21, 2: 32, 3: 48, 4: 0, 5: 60, 6: 44, 7: 47}  # pizz, acordeon, contrabajo, cuerdas, piano, corno, tremolo, timbal
for ch, p in PR.items(): ev.append((0, 0, mido.Message("program_change", channel=ch, program=p)))
random.seed(4)
def n(ch, bar, beat, dur, note, vel):
    s = int((bar*4+beat)*Q) + (random.randint(0, 6) if bar else 0); e = min(int((bar*4+beat+dur)*Q), BARS*4*Q-2)
    ev.append((s, 1, mido.Message("note_on", channel=ch, note=note, velocity=max(1, min(127, int(vel+random.uniform(-5, 5)))))))
    ev.append((e, 0, mido.Message("note_off", channel=ch, note=note, velocity=0)))
C = {"Am": (57, 60, 64), "Dm": (57, 62, 65), "E": (56, 59, 64), "F": (57, 60, 65), "C": (55, 60, 64), "Bd": (59, 62, 65)}
R = {"Am": 45, "Dm": 38, "E": 40, "F": 41, "C": 36, "Bd": 47}
prog = "Am Am Dm E Am F Dm E Am Bd Am F Dm E Am F Dm C E Am Dm Am F E".split()
mel = {0: [(0,.5,76),(.5,.5,75),(1,.5,76),(1.5,1,72),(3,.5,71),(3.5,.5,72)], 1: [(0,1.5,69),(2,.5,71),(2.5,.5,72),(3,1,74)],
       2: [(0,.5,77),(.5,.5,76),(1,.5,77),(1.5,1,74),(3,1,72)], 3: [(0,1,71),(1,.5,68),(1.5,.5,71),(2,1.8,76)]}
def groove(b, c, acc=1.0, drums=True, m=True):
    ch = C[c]; r = R[c]
    for k, bt in enumerate((0, 1.5, 3)): n(2, b, bt, .6, r if k != 2 else r+7 if r < 42 else r-5, 96*acc)
    for bt in (.5, 1, 2, 2.5, 3.5):
        for x in ch: n(0, b, bt, .25, x+12, 66*acc)
    for bt in (0, 1.5, 3):
        for x in ch: n(1, b, bt, .35, x, 58*acc)
    if m:
        for (bt, d, x) in mel[b % 4]: n(1, b, bt, d*.9, x, 78*acc)
    if drums:
        for bt in range(4): n(9, b, bt+.5, .1, 42, 48)
        for bt in (0, 1.5, 3): n(9, b, bt, .1, 36, 78)
        for bt in (1, 2.5): n(9, b, bt, .1, 37, 62)
for b, c in enumerate(prog):
    if b < 8 or b in (19, 20, 21, 22): groove(b, c)
    elif b in (8, 9):
        for x in C[c]: n(6, b, 0, 4, x, 62)
        n(2, b, 0, 2, R[c], 90); n(2, b, 2, 2, R[c]-1 if b == 9 else R[c], 90)
        for k in range(8): n(0, b, k*.5, .2, C[c][k % 3]+12, 60+k*2)
    elif b < 14:
        k0 = b-10
        for k in range(8): n(2, b, k*.5, .4, R[c], 88+k0*4); n(0, b, k*.5, .2, C[c][k % 3]+12+(12 if k % 4 == 3 else 0), 72+k0*5)
        for x in C[c]: n(3, b, 0, 4, x+(12 if k0 > 1 else 0), 60+k0*8)
        for k in range(4): n(9, b, k, .1, 36, 84); n(9, b, k+.5, .1, 42, 58)
        n(9, b, 1, .1, 38, 66); n(9, b, 3, .1, 38, 74)
        if b == 13:
            for k in range(8): n(7, b, 2+k*.25, .25, 40, 60+k*7)
    elif b < 17:
        for x in C[c]: n(3, b, 0, 4, x, 50)
        for k, i in enumerate((0, 1, 2, 1)): n(4, b, k, 1.4, C[c][i]+12, 58)
        n(4, b, 0, 4, R[c]-(12 if R[c] > 43 else 0), 62); n(7, b, 0, .5, 33, 62); n(7, b, .75, .5, 33, 46)
    elif b == 17:
        for x in (*C[c], 72, 76): n(3, b, 0, 4, x, 76)
        for bt, d, x in ((0, 1.5, 67), (1.5, .5, 72), (2, 2, 76)): n(5, b, bt, d, x, 88)
        for k in range(8): n(7, b, k*.5, .4, 36, 60)
        n(9, b, 0, 1, 49, 62)
    elif b == 18:
        for x in C[c]: n(3, b, 0, 4, x, 54)
        for k, x in enumerate((76, 74, 71, 68)): n(4, b, k, 1.2, x, 62)
        n(2, b, 0, 3.5, 40, 70)
    else:  # 23: dominante que resuelve en el compas 0
        for k in range(8): n(0, b, k*.5, .2, C[c][k % 3]+12, 62+k*5); n(2, b, k*.5, .35, 40, 76+k*4)
        for x in C[c]: n(6, b, 0, 4, x+12, 66)
        for bt, d, x in ((0, 1, 71), (1, 1, 74), (2, 1, 76), (3, 1, 80)): n(1, b, bt, d*.9, x, 76)
tr = mido.MidiTrack(); mid.tracks.append(tr); tr.append(mido.MetaMessage("set_tempo", tempo=TEMPO))
last = 0
for t, _, m_ in sorted(ev, key=lambda x: (x[0], x[1])): tr.append(m_.copy(time=t-last)); last = t
mid.save(f"{tmp}/m.mid")
subprocess.run(["fluidsynth","-ni","-q","-g","0.7","-r",str(SR),"-F",f"{tmp}/m.wav","/usr/share/sounds/sf2/FluidR3_GM.sf2",f"{tmp}/m.mid"], check=True)
def load(p):
    b = subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","2","-ar",str(SR),"-f","f32le","-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, "<f4").reshape(-1, 2).astype("f8")
N = int(DUR*SR); mu = load(f"{tmp}/m.wav"); mus = np.zeros((N, 2)); a = mu[:N]; mus[:len(a)] = a
tail = mu[N:2*N]; mus[:len(tail)] += tail  # la cola de reverb vuelve al inicio
mus /= np.abs(mus).max()
# ── efectos
fx = np.zeros((N, 2)); cache = {}
def sfx(name, t, g=1.0, start=0.0, dur=None, fade=.08, fin=.004, sync=False, rate=1.0):
    if name not in cache:
        x = load(f"public/audio/sfx/{name}.mp3"); cache[name] = x/np.abs(x).max()
    x = cache[name]
    if start == "peak":  # arranca justo antes del golpe
        e = np.abs(x).max(1); start = max(0, np.argmax(e > .35)/SR-.01)
    x = x[int(start*SR):]
    if rate != 1: x = x[np.clip((np.arange(int(len(x)/rate))*rate).astype(int), 0, len(x)-1)]
    if dur: x = x[:int(dur*SR)]
    x = x.copy(); k = min(len(x), int(fade*SR)); x[-k:] *= np.linspace(1, 0, k)[:, None]; k = min(len(x), int(fin*SR)); x[:k] *= np.linspace(0, 1, k)[:, None]
    i = max(0, int(t*SR)); j = min(N, i+len(x)); fx[i:j] += x[:j-i]*g
P = "peak"
w = lambda i, k=0: W[i][k]
sfx("boom", 0, .6, P, 2); sfx("sizzle", .15, .3, P, 1.9, .5); sfx("tick", 0, .3, 0, 2); 
for t in (w("corre")-.14, w("corre",4)-.08, w("precios")-.1, w("leche",3), w("robo")-.1, w("entrega")-.08, w("cta")-.14): sfx("whoosh", t, .4, P, .6, .3)
sfx("boom", w("corre",1), .55, P, 1.5, .5); sfx("pop", w("corre",1), .4, P)
sfx("cash", w("corre",3), .5, P); sfx("bills", w("corre",2)+.1, .3, P, .8)
sfx("steps", w("corre",4), .5, 1, 1.6); sfx("bills", w("corre",5), .3, P, 1)
for t in (w("precios")+.35, w("precios",4), w("precios",5), w("precios",7)): sfx("label", t-.02, .65, P, .3); sfx("pop", t, .22, P, rate=1.3)
sfx("swipe", w("leche",2)-.05, .5, P); sfx("steps", w("leche",4), .3, 2, 1.1); sfx("keys", w("leche",8), .3, 0, .6)
sfx("cash", w("leche",10), .7, P); sfx("boom", w("leche",10), .4, P, 1.2, .5)
sfx("swipe", w("robo",3)+.2, .6, P); sfx("swipe", w("robo",3)+.5, .45, P, rate=1.25); sfx("pop", w("robo",7), .3, P); sfx("label", w("robo",12), .5, P, .3); sfx("cash", w("robo",12)+.1, .3, P)
for k in range(5): sfx("rip", w("banco")+.35+k*.18, .32, P, .3)
sfx("tick", w("banco"), .4, 0, 1.3); sfx("boom", w("banco",3)-.05, .5, P, 1.4, .5)
sfx("shutter", w("banco",7)+.12, .95, P, 1.6, .5); sfx("crowd", w("banco",7)+.2, .32, 20, 1.6, .5, .2)
sfx("rocket", w("dolar",3)-.1, .7, P, 4.6, 1.5); sfx("riser", w("dolar",5), .28, 0, 2.2, .3, .2); sfx("boom", w("dolar",8)+.6, .6, P, 1.8, .6)
for k in range(9): sfx("bills", w("julio")+.4+k*.12, .2, P, .3)
sfx("boom", w("julio",5), .75, P, 2, .6); sfx("cash", w("julio",5), .4, P)
sm = w("hambre",8)+.22
sfx("glass", sm-.06, .7, P, 3); sfx("boom", sm-.06, .4, P, .9, .5); sfx("crowd", sm-.1, .22, 40, 3.2, 1.2, .15); sfx("crowd", w("hambre",10)+.55, .3, 60, 1.2, .5, .1)
sfx("siren", w("sitio")-.1, .33, 5, 2.6, 1, .2); sfx("boom", w("sitio")+.05, .75, P, 2.5, 1)
sfx("crowd", w("alfonsin",3)-.1, .3, 70, 2.2, .5, .2)
sfx("rip", w("entrega",3), .55, P, .6); sfx("label", w("entrega",3)+.3, .5, P, .3); sfx("boom", w("entrega",3)+.3, .5, P, 1.3, .5)
for k in range(10): sfx("bills", w("x50")+.3+k*.2, .2, P, .3)
sfx("cash", w("x50",7), .55, P); sfx("boom", w("x50",7), .75, P, 1.8, .6)
sfx("pop", w("cta",8), .6, P); sfx("riser", w("cta",9), .3, 1.5, DUR-w("cta",9), .02, .3); sfx("tick", w("cta",9), .3, 0, 2.0); sfx("sizzle", w("cta",9)+.8, .2, P, 1)
# ── mezcla con ducking
_, v = wavfile.read("public/audio/voz.wav"); v = v.astype("f8")/32768; vo = np.zeros(N); vo[:min(N, len(v))] = v[:N]
h = int(.02*SR); e = np.sqrt(np.convolve(vo**2, np.ones(h)/h, "same")); g = 0.; duck = np.zeros(N//480+1)
for i in range(len(duck)):
    x = min(1, e[min(N-1, i*480)]/.08); g += (x-g)*(.35 if x > g else .04); duck[i] = g
duck = np.interp(np.arange(N), np.arange(len(duck))*480, duck)[:, None]
sad = np.interp(np.arange(N)/SR, [w("sitio")-.2, w("sitio"), w("sitio",3), w("alfonsin")-.2, w("alfonsin")+.3], [1, 1, 1.5, 1.5, 1])[:, None]
mix = vo[:, None]*1.0 + mus*.6*(1-.55*duck)*sad + fx*.5*(1-.3*duck)
wavfile.write(f"{tmp}/x.wav", SR, (mix/np.abs(mix).max()*.95*32767).astype("int16"))
wavfile.write(f"{tmp}/mu.wav", SR, (mus*.6*(1-.55*duck)*sad*32767).astype("int16"))
subprocess.run(["ffmpeg","-v","error","-y","-i",f"{tmp}/x.wav","-af","acompressor=threshold=-16dB:ratio=2.5:attack=8:release=120,loudnorm=I=-14:TP=-1.5:LRA=9","-ar",str(SR),"-t",str(DUR),"-c:a","aac","-b:a","256k","public/audio/mix.m4a"], check=True)
print("ok", DUR, "compas", BAR)
for s in (0, 10, 24, 31, 38, 47): 
    r = lambda z: 20*np.log10(np.sqrt((z[int(s*SR):int((s+3)*SR)]**2).mean())+1e-9)
    print(s, "voz %.1f musica %.1f fx %.1f" % (r(vo), r(mus*.6*(1-.55*duck)*sad), r(fx*.5)))
