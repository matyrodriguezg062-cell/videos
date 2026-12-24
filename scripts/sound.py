"""Musica original (tango/milonga) + efectos sintetizados + mezcla con la voz -> public/audio/mix.wav"""
import json, os, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; R = np.random.default_rng(7)
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
T = json.load(open(root+"/src/rodrigazo/timing.json")); L = {l["id"]: l for l in T["lines"]}
S = lambda i: L[i]["start"]; E = lambda i: L[i]["end"]; W = lambda i, n: L[i]["words"][n]["s"]
D = round(T["duration"]*30)/30; N = int(D*SR)
tt = lambda d: np.arange(int(d*SR))/SR
def filt(x, lo=None, hi=None, o=2):
    if lo and hi: s = butter(o, [lo, hi], "band", fs=SR, output="sos")
    elif lo: s = butter(o, lo, "high", fs=SR, output="sos")
    else: s = butter(o, hi, "low", fs=SR, output="sos")
    return sosfilt(s, x)
noise = lambda d: R.standard_normal(int(d*SR))
env = lambda t, a, k: np.minimum(1, t/a)*np.exp(-t*k)
hz = lambda m: 440*2**((m-69)/12)
class Bus:
    def __init__(s): s.b = np.zeros((2, N))
    def add(s, x, t, g=1., pan=0., wrap=False):
        i = int(t*SR); l, r = g*np.cos((pan+1)*np.pi/4)*1.2, g*np.sin((pan+1)*np.pi/4)*1.2
        if wrap:
            ix = (i+np.arange(len(x))) % N; np.add.at(s.b[0], ix, x*l); np.add.at(s.b[1], ix, x*r); return
        a, b = max(0, i), min(N, i+len(x))
        if b > a: s.b[0, a:b] += x[a-i:b-i]*l; s.b[1, a:b] += x[a-i:b-i]*r
# ── instrumentos ──
def reed(m, d, a=.02):
    t = tt(d+.12); f = hz(m); y = 0
    for det in (-.0025, .0025):
        for h in range(1, 13): y = y + np.sin(2*np.pi*f*(1+det)*h*t+h)*(1/h**1.1)*(1. if h % 2 else .55)
    y *= np.minimum(1, t/a)*np.clip((d+.1-t)/.09, 0, 1)*(1+.12*np.sin(2*np.pi*5.5*t))
    return filt(y, hi=3400)*.12
def pluck(m, d=.5, k=7, b=5):
    t = tt(d); f = hz(m)
    return sum(np.sin(2*np.pi*f*h*t)*np.exp(-t*k*(1+.5*h))/h for h in range(1, b+1))*np.minimum(1, t/.003)*.4
def bass(m, d=.4):
    t = tt(d); f = hz(m)
    return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)*np.exp(-t*9)+.12*np.sin(6*np.pi*f*t)*np.exp(-t*20)))*env(t, .004, 4.5)*.5
def strs(ms, d):
    t = tt(d); y = 0
    for m in ms:
        for det in (-.004, 0, .0045): y = y+2*((hz(m)*(1+det)*t+R.random()) % 1)-1
    return filt(y, 180, 1900)*np.minimum(1, t/.25)*np.clip((d-t)/.25, 0, 1)*.05
def kick(): t = tt(.28); return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*32))))*np.exp(-t*13)
def snap(): t = tt(.16); return filt(noise(.16), 1200, 6500)*np.exp(-t*34)*.6
def shk(): t = tt(.06); return filt(noise(.06), lo=6500)*env(t, .008, 60)*.35
# ── musica: 26 compases exactos (loop perfecto) ──
mus = Bus(); BAR = D/26; B = BAR/8
CH = [(45,[57,60,64]),(43,[57,60,64]),(41,[57,60,65]),(40,[56,59,62]),(38,[57,62,65]),(45,[57,60,64]),(40,[56,59,64]),(40,[56,62,64])]
MEL = [76,None,75,76,81,None,79,77, 76,None,None,74,72,None,71,72, 77,None,76,77,81,None,79,77, 76,None,74,None,71,None,68,None,
       74,None,73,74,77,None,76,74, 72,None,71,72,76,None,None,None, 71,None,70,71,74,None,72,71, 68,None,71,None,76,None,None,None]
def lvl(t):  # intensidad por tramo narrativo
    if t < S("ctx1")-.1: return 0
    if t < S("rod2"): return 1
    if t < S("sue")-.1: return 3
    if t < S("asc1")-.1: return 1
    if t < S("hue1")-.1: return 2
    if t < W("hue1", 4): return 1
    if t < S("cae"): return 3
    if t < S("inf1"): return 1
    if t < S("inf2"): return 3
    if t < S("cta")-.1: return 2
    if t < S("loop")-.1: return 2
    return 0
for b in range(26):
    root_, ch = CH[b % 8]; t0 = b*BAR
    mus.add(strs([c+(0 if lvl(t0) else -12) for c in ch], BAR+.2), t0, .8, wrap=True)
    for e in range(8):
        t = t0+e*B; v = lvl(t)
        if v == 0:
            if e % 2 == 0: mus.add(pluck(88 if e % 4 == 0 else 83, .12, 30, 2), t, .22, .3)  # tic-tac
            if e == 0: mus.add(bass(root_-12, 1.2), t, .5)
            continue
        if e in (0, 3, 6): mus.add(bass(root_ if e != 6 else root_+7 if v > 1 else root_), t, .62)   # 3-3-2
        if e in ((0, 3, 6) if v < 3 else (0, 2, 3, 5, 6)):
            for i, c in enumerate(ch): mus.add(reed(c, B*.55), t, .30+.07*v, -.35+.1*i)
        if v >= 2:
            m = MEL[(b % 8)*8+e]
            if m: mus.add(reed(m, B*1.5, .03), t, .34, .3); mus.add(pluck(m, .4), t, .16, .35)
            mus.add(shk(), t, .30 if e % 2 else .16, .4)
            if e in (0, 3, 6): mus.add(kick(), t, .5)
        if v >= 3 and e in (2, 6): mus.add(snap(), t, .5, -.1)
        if v == 1 and e % 2: mus.add(pluck(ch[e//2 % 3]+12, .3), t, .24, .25)
# ── efectos ──
fx = Bus()
def whoosh(d=.45, lo=350, hi=4200, up=True):
    n = noise(d); t = np.linspace(0, 1, len(n)); k = t if up else 1-t; y = 0
    for i, f in enumerate(np.geomspace(lo, hi, 7)): y = y+filt(n, f*.8, f*1.25)*np.exp(-((k*6-i)/1.1)**2)
    return y*np.sin(np.pi*t)**1.3*1.5
def boom(d=1.6): t = tt(d); return np.tanh(2.2*(np.sin(2*np.pi*(34*t+16*(1-np.exp(-t*9))))*np.exp(-t*3)+filt(noise(d), hi=900)*np.exp(-t*5)*1.6+filt(noise(d), lo=2500)*np.exp(-t*16)*.4))
def thud(): t = tt(.4); return np.tanh(2*(np.sin(2*np.pi*(52*t+7*(1-np.exp(-t*28))))*np.exp(-t*11)+filt(noise(.4), hi=700)*np.exp(-t*24)))
def popp(f=420): t = tt(.12); return np.sin(2*np.pi*(f*t+f*3*t*t))*env(t, .004, 28)
def ding(m=88, d=.9): t = tt(d); return sum(np.sin(2*np.pi*hz(m)*r*t)*np.exp(-t*q)*g for r, q, g in ((1, 5, 1), (2.76, 9, .45), (5.4, 14, .2)))*.6
def slide(f0, f1, d): t = tt(d); k = t/d; f = f0*(f1/f0)**k; return np.sin(2*np.pi*np.cumsum(f)/SR+.3*np.sin(2*np.pi*7*t))*np.minimum(1, t/.02)*np.clip((d-t)/.05, 0, 1)*.5
def steam(d): t = tt(d); return filt(noise(d), lo=3200)*np.linspace(.15, 1, len(t))**2*np.clip((d-t)/.03, 0, 1)*.4
def ring(d=.5): t = tt(d); return (np.sin(2*np.pi*1900*t)+np.sin(2*np.pi*2350*t))*(np.sin(2*np.pi*22*t) > 0)*np.clip((d-t)/.05, 0, 1)*.25
def tick(f=2200): t = tt(.03); return np.sin(2*np.pi*f*t)*np.exp(-t*160)
def growl(d=.8): t = tt(d); f = 62+14*np.sin(2*np.pi*3*t); return np.tanh(3*filt(2*((np.cumsum(f)/SR) % 1)-1+.4*noise(d), 60, 900)*(1+.7*np.sin(2*np.pi*27*t)))*np.sin(np.pi*np.clip(t/d, 0, 1))**.6*.6
def creak(d): t = tt(d); return filt((np.sin(2*np.pi*np.cumsum(55+30*t/d)/SR) > .92).astype(float), 300, 2600)*.9
def crowd(d):
    t = tt(d); y = 0
    for i in range(26):
        f = R.uniform(110, 300); ph = R.random()*6; am = np.clip(np.sin(2*np.pi*1.5*t+R.normal(0, .35)), 0, 1)
        y = y+(2*((f*t+.012*np.sin(2*np.pi*5*t+ph)*f/20) % 1)-1)*am
    return (filt(y, 450, 1100)+.6*filt(y, 1900, 2900)+filt(noise(d), 500, 2500)*1.2)*.09*np.minimum(1, t/.15)*np.clip((d-t)/.3, 0, 1)
def cricket(d): t = tt(d); return np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*28*t) > 0)*(np.sin(2*np.pi*1.3*t) > .3)*.05*np.clip((d-t)/.2, 0, 1)
A = fx.add
A(cricket(2.2), 0, .8, -.4); A(ding(76, 1.2), 0, .35, .3); A(cricket(1.7), S("loop"), .8, -.4); A(ding(76, 1.), W("loop", 5), .35, .3)
A(ring(), S("hook2")-.02, .55, .3); h = W("hook2", 2); A(slide(900, 180, .35), h-.12, .5, .3); A(popp(300), h, .7); A(thud(), h, .8)
A(whoosh(.3), S("hook3")-.18, .6); A(slide(500, 1100, .25), S("hook3"), .3); A(popp(520), W("hook3", 3), .7, .3); A(tick(900), W("hook3", 3)+.05, .5)
for k in ("ctx1", "sue", "gon", "cae", "inf2"): A(whoosh(.45), S(k)-.32, .75, -.2)
for k in ("ctx2", "naf", "asc1", "hue1", "inf1", "cta"): A(whoosh(.4, up=False), S(k)-.27, .7, .2)
A(thud(), W("ctx1", 1), .5); [A(tick(1500), W("ctx1", 3)+i*.05, .5) for i in range(5)]
x = E("ctx1"); t = tt(1.6); A(filt(2*((95*t) % 1)-1, hi=420)*np.sin(np.pi*t/1.6)*.35, S("ctx1")+.4, .6, 0)  # colectivo
A(popp(480), W("ctx2", 1), .5); b = W("ctx2", 4); A(steam(S("rod2")-b), b, .8, .1); [A(tick(500+80*(i % 3)), b+i*.11, .35, .2) for i in range(int((S("rod2")-b)/.11))]
A(popp(480), W("rod1", 3), .5, -.3); A(slide(200, 900, S("rod2")-W("rod1", 5)), W("rod1", 5), .22)
r = S("rod2"); A(boom(), r, 1.35); A(whoosh(.7, 200, 5000), r+.15, .9); [A(ding(90+i*2, .5), r+.25+i*.06, .22, -.6+.2*i) for i in range(6)]
n1, n2 = W("dol", 4), W("dol", 6); A(popp(600), n1-.2, .6); A(slide(260, 1500, n2+.2-n1), n1, .4); A(whoosh(.8, 200, 6000), n1, .8); A(ding(93), n2+.2, .7); A(thud(), n2+.2, .7)
a, n = W("naf", 1), W("naf", 5); [A(tick(1300+300*(i % 2)), a+i*.055, .5, .4) for i in range(int((n+.1-a)/.055))]; A(ding(88), n+.05, .7, .3); A(ding(95), n+.13, .5, .3); A(thud(), n, .7)
a, b, n = W("sue", 3), W("sue", 6), W("sue", 7); A(slide(300, 520, .4), S("sue"), .3); A(creak(max(.3, b-a-.1)), a, .5); A(boom(1.), b+.08, .8); A(thud(), n+.08, 1.); A(slide(700, 260, .3), n+.08, .35)
A(slide(180, 640, 1.2), S("asc1"), .25, -.4); A(ding(91, .8), W("asc1", 4), .6, -.4); [A(thud(), S("asc2")+.1+i*.42, .35, .3) for i in range(4)]; A(slide(420, 210, .5), W("asc2", 5)+.1, .3, .3)
m, e = W("gon", 6), W("gon", 9); [A(popp(R.uniform(300, 700)), S("gon")+.2+i*.085, .4, R.uniform(-.8, .8)) for i in range(int((m-S("gon")-.2)/.085))]
for q in (m, W("gon", 7), e-.05): A(tick(700), q, .9); A(ding(86, .5), q+.03, .55)
A(thud(), e, .8)
s0, st = S("hue1"), W("hue1", 4); [A(filt(noise(.09), 700, 3000)*np.exp(-tt(.09)*40), s0+i*.16, .5, .4*(-1)**i) for i in range(int((st-s0)/.16))]; A(slide(300, 50, .45), st, .7); A(boom(1.), st+.05, .7)
A(crowd(S("cae")-S("hue2")+.3), S("hue2")-.05, 1.5); [A(kick(), S("hue2")+i/3, .8) for i in range(int((S("cae")-S("hue2"))*3))]; A(popp(520), W("hue2", 4), .5)
f, n = W("cae", 1), W("cae", 5); A(tick(400), f, 1); A(thud(), f, .7); A(slide(1300, 170, .75), f+.12, .5); A(boom(.9), f+.75, .6); A(popp(440), n, .6); [A(tick(1800), S("cae")+i*.05, .25, -.4) for i in range(int((n-S("cae"))/.05))]
a, n = W("inf1", 4), W("inf1", 7); [A(thud(), S("inf1")+i*.19, .22, -.3) for i in range(int((a-S("inf1"))/.19))]; A(growl(.9), a, .7); A(slide(200, 1200, .75), n, .3); A(boom(), n+.75, 1.); A(growl(1.), n+.72, .7)
A(thud(), W("inf2", 3)+.5, .9, -.6); m, s = W("inf2", 4), W("inf2", 6); A(slide(240, 620, .3), m, .3, .4); A(boom(1.), s+.06, .8, .2); A(growl(.6), s+.2, .5, .2)
y0, y1 = S("inf3"), W("inf3", 8); [A(tick(1600), y0+(y1-y0)*i/16, .55) for i in range(17)]; A(popp(480), W("inf3", 2), .6); A(ding(84), y1, .4)
for i, q in enumerate((W("cta", 3), W("cta", 5), W("cta", 6)+.1)): A(popp(500+120*i), q, .7, (-.4, .4, -.4)[i]); A(ding(86+3*i, .4), q+.05, .3)
A(tick(600), S("loop")+.22, 1.2); A(growl(.9), S("loop")+.45, .35, -.3)
# ── mezcla ──
ir = noise(1.1)*np.exp(-tt(1.1)*6); ir = filt(ir, 300, 5000); ir /= np.sqrt((ir**2).sum())
def wet(b, g, loop=False):
    out = b.copy()
    for c in (0, 1):
        r_ = fftconvolve(b[c], np.roll(ir, c*211)); tail = r_[N:]; r_ = r_[:N]
        if loop: r_[:len(tail)] += tail
        out[c] += g*r_
    return out
M, F = wet(mus.b, .22, True), wet(fx.b, .14)
raw = subprocess.run(["ffmpeg","-v","error","-i",root+"/public/audio/voz.wav","-f","f32le","-ac","1","-ar",str(SR),"-"], stdout=subprocess.PIPE, check=True).stdout
v = np.zeros(N); q = np.frombuffer(raw, np.float32)[:N]; v[:len(q)] = q
rms = lambda x: np.sqrt((x[np.abs(x) > 1e-3]**2).mean())
v *= .16/rms(v); M *= .05/np.sqrt((M**2).mean()); F *= .5/np.abs(F).max()
e = filt(np.abs(v), hi=5); e = np.clip(e/np.percentile(e, 85), 0, 1)
mix = v + M*(1-.45*e) + F*(1-.35*e)
db = lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9)
print(f"voz {db(v):.1f} dB | musica {db(M*(1-.45*e)):.1f} | fx {db(F*(1-.35*e)):.1f}")
mix = np.tanh(mix*1.05)
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-","-af","loudnorm=I=-14:TP=-1.5:LRA=9","-ar",str(SR),"-t",f"{D:.4f}",root+"/public/audio/mix.wav"], input=mix.T.astype(np.float32).tobytes(), check=True)
