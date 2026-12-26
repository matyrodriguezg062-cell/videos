"""Partitura original (re menor) + mezcla final.
Uso: python tools/musica.py <carpeta_sfx>  ->  public/audio/mezcla.m4a"""
import json, os, subprocess, sys, tempfile
import mido, numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); SR = 48000
D = json.load(open(R+"/src/lepanto/words.json")); TOT = D["total"]
S = {s["id"]: s["s"] for s in D["segs"]}; E = {s["id"]: s["e"] for s in D["segs"]}
A = lambda seg, w: next(x["s"] for x in D["words"] if x["seg"] == seg and x["w"].lower().startswith(w))
BARS = 22; BAR = TOT/BARS; Q = BAR/4
SF = next(p for p in ("/usr/share/sounds/sf2/FluidR3_GM.sf2",) if os.path.exists(p))
ev = []  # (t, canal, nota, vel, dur)
N = lambda t, c, n, v, d: ev.append((t, c, n, v, d))
P = {0: 48, 1: 45, 2: 43, 3: 60, 4: 52, 5: 47, 6: 116, 7: 0, 8: 46, 10: 73}  # cuerdas, pizz, contrabajo, trompa, coro, timbal, taiko, piano, arpa, flauta
Dm, Bb, F, C, Gm, Am = (50,53,57), (46,53,58), (53,57,60), (48,55,60), (55,58,62), (45,52,57); As = (45,52,61)
prog = [Dm,Bb, Dm,Gm,Dm,As, Dm,Bb,F,C, Dm,Gm,As, Dm,Bb,Gm, F,Bb,C, Dm,Bb,As]
def level(t):
    if t < S["poi1"]: return 1.0
    if S["gir1"]-.06 <= t < S["gir2"]: return 0
    if S["gir2"] <= t < S["hoy1"]: return .3
    if S["hoy1"] <= t < S["hoy2"]: return .55
    if S["hoy2"] <= t < S["fin1"]: return .45
    if S["fin1"] <= t < S["cta1"]: return .25
    if t >= S["cta1"]: return .85
    if t >= S["vie3"]: return 1.0
    return .72
for b in range(BARS):
    T = b*BAR; ch = prog[b]
    for i in range(16):  # ostinato de cuerdas graves
        t = T+i*Q/4; L = level(t)
        if L == 0: continue
        pat = [0,0,2,0, 1,0,2,0, 0,0,2,1, 2,1,0,1][i]
        if L > .5: N(t, 0, ch[pat], int(52+42*L+(14 if i%4==0 else 0)), Q/4*.7); N(t, 2, ch[0]-12, int(50+40*L), Q/4*.7) if i%2==0 else 0
        elif i%2 == 0: N(t, 1 if t < S["hoy2"] or t >= S["fin1"] else 8, ch[(i//2)%3]+12, int(66+(12 if i%4==0 else 0)), Q/2)
    L = level(T+.05)
    if L > .5:
        for k, v in [(0,118),(1.5,84),(2,104),(3,80),(3.5,96)]:
            if level(T+k*Q) > .5: N(T+k*Q, 6, 45, int(v*min(1,.55+L*.45)), .5)
        N(T, 5, ch[0]-12, int(92*L), BAR*.8)
        d = min(BAR, S["gir1"]-.08-T) if T < S["gir1"] else BAR
        for n in ch: N(T, 3, n, int(50+30*L), d*.95)
        if L > .9: [N(T, 4, n+12, 74, d*.95) for n in ch]
    elif S["hoy2"]-1 <= T < S["fin1"]:
        for k, n in enumerate([12,16,19,24]): N(T+k*Q, 10, ch[0]+n if ch[0] > 50 else ch[0]+12+n, 60, Q*.95)
        [N(T, 0, n, 48, BAR) for n in ch]
    elif L > 0: [N(T, 7, n+(12 if i else 0), 54, BAR) for i, n in enumerate(ch)]
for t in (S["poi1"], S["lep1"], S["vie1"], S["hoy1"]): N(t, 5, 38, 118, 1.2); [N(t, 3, n, 104, .7) for n in (50,57,62)]
for k in range(16): N(S["vie3"]+k*(E["vie3"]-S["vie3"])/16, 5, 45, 50+k*4, .12)
for k in range(24): N(TOT-1.9+k*1.9/24, 5, 45, 36+k*3, .1)
mid = mido.MidiFile(ticks_per_beat=1000); tr = mido.MidiTrack(); mid.tracks.append(tr); tr.append(mido.MetaMessage("set_tempo", tempo=1_000_000))
for c, p in P.items(): tr.append(mido.Message("program_change", channel=c, program=p))
ms = sorted([(t, 1, c, n, v) for t, c, n, v, d in ev if t < TOT]+[(t+d, 0, c, n, 0) for t, c, n, v, d in ev if t < TOT])
last = 0
for t, on, c, n, v in ms:
    k = int(t*1000); tr.append(mido.Message("note_on", channel=c, note=n, velocity=max(0, min(127, v)), time=k-last)); last = k
tmp = tempfile.mkdtemp(); mid.save(tmp+"/m.mid")
subprocess.run(["fluidsynth","-ni","-q","-g","0.6","-r",str(SR),"-F",tmp+"/m.wav",SF,tmp+"/m.mid"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
def load(p):
    b = subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","2","-ar",str(SR),"-f","f32le","pipe:1"], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2).copy()
n = int(round(TOT*SR)); m = load(tmp+"/m.wav"); mus = np.zeros((n, 2)); k = min(n, len(m)); mus[:k] = m[:k]
tail = m[n:n+SR*2]; mus[:len(tail)] += tail  # la cola entra en el inicio: loop sin corte
i0, i1 = int((S["gir1"]-.05)*SR), int((S["gir2"]-.05)*SR); f = int(.05*SR); mus[i0:i0+f] *= np.linspace(1, .05, f)[:, None]; mus[i0+f:i1] *= .05
mus /= np.sqrt(np.mean(mus**2)); mus *= .085
fx = np.zeros((n, 2)); folder = sys.argv[1]; cache = {}
def sfx(name, t, g=1., dur=None, skip=0., pan=0., fade=.08, rate=1.):
    a = cache.setdefault(name, load(f"{folder}/{name}.mp3"))
    on = np.argmax(np.abs(a).max(1) > .02*np.abs(a).max()) if skip == 0 else int(skip*SR); a = a[on:]
    if rate != 1: a = a[(np.arange(int(len(a)/rate))*rate).astype(int)]
    if dur: a = a[:int(dur*SR)].copy(); q = min(len(a)//2, int(fade*SR)); a[-q:] *= np.linspace(1,0,q)[:,None]
    a = a/np.abs(a).max()*g*np.array([1-max(0,pan), 1+min(0,pan)]); i = max(0, int(t*SR)); e = min(n, i+len(a)); fx[i:e] += a[:e-i]
for t in (0, .32, .56): sfx("clash", t, .42); sfx("boom", t, .5)
sfx("shout", .1, .22, 1.2); sfx("boom", S["hook2"], .5)
sfx("page", A("hook3","peleando"), .5, rate=.8); sfx("page", A("hook3","peleando")+.2, .45, rate=.6); sfx("whoosh", S["hook3"]-.25, .3)
for a in ("poi1","lep1","vie1","hoy1"): sfx("whoosh", S[a]-.42, .34); sfx("boom", S[a]+.02, .55)
for a, w in (("poi1","poitiers"),("lep1","lepanto"),("vie1","viena")): sfx("boom", A(a, w), .5, rate=1.15)
sfx("horn", S["poi1"]+.5, .2, 1.6); sfx("gallop", S["poi2"]-.1, .34, 1.4)
fr = A("poi2","frena"); sfx("clash", fr+.05, .5); sfx("boom", fr+.05, .45); sfx("page", A("poi2","llegado")-.15, .4); sfx("gallop", A("poi2","llegado"), .18, 1.4, skip=3)
sfx("pop", S["poi3"], .4); sfx("pop", A("poi3","saqueo"), .4, rate=1.2); sfx("pop", S["poi4"], .4, rate=.8)
sfx("sea", S["lep1"]-.1, .16, S["lep4"]-S["lep1"], fade=.4)
h = A("lep2","chocan"); sfx("cannon", h, .6, 2.2); sfx("clash", h+.05, .4, rate=.7); sfx("cannon", h+.55, .35, 1.8, pan=.5); sfx("cannon", S["lep2"]+.2, .2, 1.2, pan=-.6)
sfx("shout", A("lep3","gana")-.05, .34, 1.1)
b = S["lep4"]-.06; [sfx("hammer", b+(j+.35)/3.4, .32, .25) for j in range(8)]
sfx("cannon", S["vie1"]+.8, .2, 1.4, pan=-.4); [sfx("cannon", S["vie2"]+.1+j*.28, .38, 1.1, pan=(-.6,.6,.3)[j]) for j in range(3)]
sfx("whoosh", A("vie3","alados")-.2, .4); so = A("vie3","sobieski"); sfx("horn", S["vie3"]+.1, .2, 1.4); sfx("gallop", so-.05, .6, S["gir1"]-so, fade=.02); sfx("shout", so, .3, 1.7); sfx("gallop", so, .3, S["gir1"]-so, skip=5, fade=.02)
sfx("scratch", S["gir1"]-.08, .5); sfx("pop", S["gir1"]+.12, .35)
for a, w in (("gir2","tártaros"),("gir3","húngaros")): sfx("whoosh", A(a, w)-.4, .26); sfx("pop", A(a, w), .4)
sfx("protest", S["hoy1"], .17, S["hoy2"]-S["hoy1"], skip=4, fade=.3); sfx("market", S["hoy2"]-.05, .16, S["fin1"]-S["hoy2"], skip=5, fade=.3); sfx("page", S["hoy2"]-.15, .35)
for j in range(6): sfx("pop", S["hoy2"]+.1+j*.09, .16, rate=.9+j*.08)
sfx("ding", A("hoy2","alianzas"), .22); sfx("ding", S["fin1"], .18, rate=.8)
sfx("whoosh", S["fin2"]-.2, .28); sfx("boom", A("fin2","no"), .6); sfx("ding", S["cta1"], .4); sfx("pop", S["cta1"]+.12, .3)
sfx("book", S["cta2"]-.02, .45); sfx("page", S["cta2"]+.15, .4); sfx("whoosh", TOT-.62, .5, rate=.8)
v = load(R+"/public/audio/voz.wav")[:n]; v = np.pad(v, ((0, n-len(v)), (0, 0))); v *= .2/np.sqrt(np.mean(v[np.abs(v).max(1) > .02]**2))
env = uniform_filter1d(maximum_filter1d(np.abs(v).max(1)[::48], 220), 120); env = np.interp(np.arange(n), np.arange(len(env))*48, np.clip(env/.2, 0, 1))[:, None]
mix = v+mus*(1-.42*env)+fx*(1-.38*env)
wavfile.write(tmp+"/x.wav", SR, mix.astype(np.float32))
subprocess.run(["ffmpeg","-v","error","-y","-i",tmp+"/x.wav","-af","volume=-0.6dB,alimiter=limit=0.84:attack=2:release=60:level=0","-ar",str(SR),"-c:a","aac","-b:a","256k",R+"/public/audio/mezcla.m4a"], check=True)
db = lambda a: round(20*np.log10(np.sqrt(np.mean(a**2))+1e-9), 1)
print("rms voz", db(v), "musica", db(mus*(1-.42*env)), "fx", db(fx*(1-.38*env)))
