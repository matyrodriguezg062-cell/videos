"""Música original (sintetizada, 20 compases = 45 s, loop perfecto) + efectos + voz -> public/afjp/mezcla.wav
Uso: python3 scripts/audio.py <carpeta con los .mp3 de efectos>  (los efectos son de Epidemic Sound y no se versionan)"""
import json, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt
SR = 48000; DUR = 45.0; N = int(SR*DUR); B = DUR/80; rng = np.random.default_rng(8)
V = json.load(open("src/afjp/voz.json")); FX = sys.argv[1].rstrip("/")
def w(e, p, n=0): return [q["i"] for q in V["palabras"] if q["e"] == e and q["t"].lower() == p.lower()][n]
ini = {e["id"]: e["ini"] for e in V["escenas"]}
def leer(f, ch=2):
    return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac",str(ch),"-ar",str(SR),"-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, ch).astype(float)
def filt(x, f, t): return sosfilt(butter(2, f, t, fs=SR, output="sos"), x, axis=0)
def pon(bus, x, t, g=1.0, pan=0.0):  # circular: las colas del final caen en el principio
    if x.ndim == 1: x = np.stack([x*np.sqrt(.5*(1-pan)), x*np.sqrt(.5*(1+pan))], 1)*1.414
    np.add.at(bus, (int(t*SR)+np.arange(len(x))) % N, x*g)
hz = lambda m: 440*2**((m-69)/12)
env = lambda n, a, d: np.minimum(1, np.arange(n)/(a*SR))*np.exp(-np.arange(n)/(d*SR))
def pizz(m, d=.55):
    n = int(d*SR); p = int(SR/hz(m)); b = filt(rng.uniform(-1, 1, p*3), 3800, "low")[-p:]; y = np.zeros(n)
    for k in range(0, n, p):
        s = b[:min(p, n-k)]; y[k:k+len(s)] = s; b = .5*(b+np.roll(b, 1))*.992
    return y/np.abs(y).max()*env(n, .002, .22)
def marimba(m):
    n = int(.6*SR); t = np.arange(n)/SR; f = hz(m)
    return (np.sin(6.283*f*t)*np.exp(-t/.18)+.35*np.sin(6.283*f*3.93*t)*np.exp(-t/.045))*np.minimum(1, t/.002)
def bajo(m, d):
    n = int(d*SR); t = np.arange(n)/SR; f = hz(m)
    return np.tanh(1.8*(np.sin(6.283*f*t)+.35*np.sin(12.566*f*t)))*np.minimum(1, t/.006)*np.minimum(1, (d-t)/.03)*np.exp(-t/.7)
def cuerda(ms, d):
    n = int(d*SR); t = np.arange(n)/SR; y = np.zeros((n, 2))
    for m in ms:
        for c, dt in ((0, -.05), (1, .05), (0, .02), (1, -.02)):
            f = hz(m+dt); y[:, c] += 2*((t*f+rng.random()) % 1)-1
    return filt(y, 1500, "low")*np.minimum(1, np.minimum(t/.25, (d-t)/.2))[:, None]/len(ms)
def bombo(): n = int(.35*SR); t = np.arange(n)/SR; return np.sin(6.283*(48*t+9*(1-np.exp(-t/.03))))*np.exp(-t/.12)
def chas(): n = int(.18*SR); return filt(rng.uniform(-1, 1, n), [900, 5200], "band")*env(n, .001, .05)*2
def hat(d=.03): n = int(.1*SR); return filt(rng.uniform(-1, 1, n), 7500, "high")*env(n, .001, d)
Am, F, Dm, E7, CM, G = (57,60,64), (53,57,60), (50,53,57), (52,56,59), (48,52,55), (55,59,62)
AC = [Am,Am,E7, CM,G,Am, Dm, Am,E7, F,E7, CM,G, Am,F,CM, Dm,F, E7,E7]
#      hook   sello raul/comis crisis congreso traspaso promesa usos   giro   espejo/loop
NIV= [ 1,1,2,   3,3,3,  0,   2,2,  4,4,   2,2,  4,4,3,  1,3,   2,1]
mus = np.zeros((N, 2))
for b, (ac, nv) in enumerate(zip(AC, NIV)):
    t0 = b*4*B; r = ac[0] if ac[0] < 54 else ac[0]-12
    pon(mus, cuerda([m for m in ac]+[ac[0]-12], 4*B+.15), t0, .085 if nv != 0 else .16)
    for k in range(8):
        t = t0+k*B/2
        if nv >= 1: pon(mus, pizz([ac[0],ac[2],ac[1]+12,ac[2],ac[0]+12,ac[2],ac[1]+12,ac[2]][k]+12), t, .17 if k % 2 == 0 else .11, -.35)
        if nv >= 3 and k in (0,3,4,6): pon(mus, marimba([ac[2]+12,0,0,ac[1]+24,ac[0]+24,0,ac[2]+12,0][k]), t, .13, .4)
        if nv >= 1: pon(mus, hat(.02 if k % 2 == 0 else .035), t, .05 if nv < 2 else .075, .25)
        if nv >= 2 and k in (0,3,4,7): pon(mus, bajo(r-12, B*.48), t, .24)
        if nv == 4 and k % 2: pon(mus, hat(.012), t+B/4, .05, -.25)
    if nv in (0, 1): pon(mus, bajo(r-12, B*2.6), t0, .26)
    for k in range(4):
        if nv >= 2 and k in ((0, 2) if nv < 4 else (0,1,2,3)): pon(mus, bombo(), t0+k*B, .42)
        if nv >= 3 and k in (1, 3): pon(mus, chas(), t0+k*B, .2, .05)
        if nv == 1: pon(mus, bombo(), t0+k*B, .13 if k else .24)
    if b in (7, 8): [pon(mus, chas(), t0+q*B, .1) for q in (0,.75,1,1.75,2,2.5,2.75,3,3.25,3.5,3.75)]   # redoble del Congreso
    if b == 6:
        n = int(4*B*SR); t = np.arange(n)/SR; f = 330*np.exp(-t*.75); y = np.sin(6.283*np.cumsum(f)/SR)*np.minimum(1, t/.1)*np.minimum(1, (4*B-t)/.2)
        pon(mus, filt(y, 1800, "low"), t0, .07)
# reverb corta para pegar el conjunto
ir = rng.normal(0, 1, (int(.9*SR), 2))*np.exp(-np.arange(int(.9*SR))/(.22*SR))[:, None]; ir = filt(ir, 4500, "low")
M = np.fft.irfft(np.fft.rfft(mus, axis=0)*np.fft.rfft(ir, N, axis=0), N, axis=0); mus += M/np.abs(M).max()*np.abs(mus).max()*.16

fx = np.zeros((N, 2)); cache = {}
def s(nom, t, g=.4, d=None, pico=True, vel=1.0):
    if nom not in cache:
        x = leer(f"{FX}/{nom}.mp3"); cache[nom] = x/np.abs(x).max()
    x = cache[nom]
    if vel != 1: i = np.arange(0, len(x)-1, vel); x = x[i.astype(int)]
    m = np.abs(x).max(1); on = max(0, int(np.argmax(m > .05))-int(.003*SR))
    pk = int(np.argmax(m)) if pico else on
    x = x[on:]; pk -= on
    if d: x = x[:int(d*SR)].copy(); f = min(len(x), int(.12*SR)); x[-f:] *= np.linspace(1, 0, f)[:, None]
    pon(fx, x, t-min(pk, len(x)-1)/SR if t-pk/SR > 0 or True else t, g)
agarra = w("hook", "se"); hit = w("legal", "legal")+.02
s("boom", 0.10, .34, 2.0); s("swoosh", agarra-.15, .42); s("monedas", agarra+.05, .45, pico=False); s("swoosh", w("hook","con")+.35, .3, vel=.8); s("pop", w("hook","ahorros")+.05, .3)
s("boom", hit, .62, 2.2); s("mazo", hit, .5)
for i, d in enumerate((.35,.75,1.1,1.45,1.75)): s("monedas", ini["raul"]+d+.3, .26, .5, vel=1+.05*i)
s("pop", w("raul","nombre"), .3); s("swoosh", w("raul","en")+.25, .42); s("ding", w("raul","AFJP"), .22, 1.2); s("pop", w("raul","AFJP")+.97, .28)
for i, t in enumerate((w("comision","uno"), w("comision","uno")+.28, w("comision","tres"))): s("monedas", t, .24, .35, vel=.9+.15*i)
s("swoosh", w("comision","se")+.1, .3); s("caja", w("comision","comisiones"), .45)
s("trueno", ini["crisis"]+.12, .5, 1.9); s("silbato", w("crisis","hundió")+.1, .24); s("boom", w("crisis","hundió")+.5, .42, 1.2); s("monedas", w("crisis","hundió")+.5, .4, pico=False)
s("pop", w("congreso","votó"), .32); s("swoosh", w("congreso","AFJP")-.05, .28); s("mazo", w("congreso","terminan")+.05, .75); s("boom", w("congreso","terminan")+.06, .36, 1.2)
s("pop", w("traspaso","desapareció"), .55, vel=.7); s("succion", w("traspaso","más")+.9, .3, 2.6); s("frasco", w("traspaso","más")-.1, .22, 2.6, pico=False); s("caja", w("traspaso","dólares")+.1, .42)
s("ding", w("promesa","No."), .22, 1.0); s("papel", w("promesa","garantizaron"), .3); s("pop", w("promesa","igual"), .22); s("pop", w("promesa","mejor"), .25, vel=1.15); s("papel", w("promesa","plata")+.2, .4); s("boom", w("promesa","suya"), .36, 1.2)
s("frasco", ini["usos"]+.1, .13, 6.2, pico=False); s("swoosh", ini["usos"]+.6, .32); s("pop", w("usos","Tesoro")-.05, .3); s("caja", w("usos","gastos"), .3); s("swoosh", w("usos","financió")+.1, .32); s("pop", w("usos","rutas")-.05, .3); s("pop", w("usos","nuclear"), .3, vel=.85); s("swoosh", w("usos","ganancias"), .32); s("ding", w("usos","Asignación"), .24, 1.4)
s("puerta", w("giro","Más"), .5); s("riser", w("giro","Más")-.15, .22, 2.2)
for i in range(6): s("papel", w("giro","mitad")-.15+i*(w("giro","prestada")-w("giro","mitad")+.2)/6, .18, .3)
s("boom", w("giro","Hoy")+.02, .36, 1.2); s("papel", w("giro","ocho")+.1, .32, .4); s("papel", w("giro","ocho")+.28, .36, .5); s("ding", w("giro","ocho")+.35, .2, 1.2)
s("pop", w("espejo","le"), .28); s("swoosh", w("espejo","al")+.05, .32); s("pop", w("espejo","al")+.08, .28, vel=1.15); s("papel", w("espejo","propio"), .3); s("boom", w("espejo","propio")+.3, .3, 1.0)
s("pop", ini["cta"], .32); s("pop", w("cta","manotazo"), .36, vel=.8); s("ding", w("cta","Comenta"), .28, 1.3); s("riser", DUR-.02, .26, 1.6)
for e in ("raul","comision","congreso","traspaso","promesa","usos","giro","espejo","cta"): s("swoosh", ini[e]-.06, .3)

voz = leer("public/afjp/voz.wav", 1)[:, 0]; voz = np.pad(voz, (0, max(0, N-len(voz))))[:N]
voz = filt(voz, 85, "high"); voz = voz+.35*filt(voz, 3200, "high")
e = np.sqrt(sosfiltfilt(butter(1, 8, "low", fs=SR, output="sos"), voz**2).clip(0)); lv = np.median(e[e > .02]); g = np.where(e > 1.3*lv, (e/(1.3*lv)+1e-9)**-.45, 1); voz = voz*g
voz *= .125/np.sqrt((voz[e > .02]**2).mean())
lvl = lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9)
mus *= 10**((-27.5-lvl(mus))/20)
duck = 1-.42*np.clip(sosfiltfilt(butter(1, 3, "low", fs=SR, output="sos"), (e > .02).astype(float)), 0, 1)
fx *= .55
mix = mus*(duck*1.45)[:, None]+fx*(.55+.45*duck)[:, None]+voz[:, None]
print("voz", lvl(voz), "musica", lvl(mus*(duck*1.45)[:, None]), "fx", lvl(fx), "pico", np.abs(mix).max())
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ac","2","-ar",str(SR),"-i","-","-af","volume=1.1dB,alimiter=limit=0.84:attack=3:release=60:level=false:latency=true","-c:a","pcm_s16le","public/afjp/mezcla.wav"], input=mix.astype(np.float32).tobytes(), check=True)
