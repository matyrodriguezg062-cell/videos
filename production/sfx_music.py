import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 44100
OUT = "/home/user/videos/public/audio/"
rng = np.random.default_rng(7)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def env(n, a, d):
    t = np.arange(n)/SR; e = np.minimum(t/a, 1) if a > 0 else np.ones(n)
    return e*np.exp(-t/d)
def save(name, x, peak=0.9):
    x = x/ (np.max(np.abs(x))+1e-9)*peak
    if x.ndim == 1: x = np.stack([x, x], 1)
    wavfile.write(OUT+name+".wav", SR, (x*32767).astype(np.int16))
def T(s): return np.arange(int(s*SR))/SR

# whoosh: noise with sweeping bandpass via crossfade of bands
n = int(0.7*SR); t = T(0.7); noise = rng.standard_normal(n)
w = np.zeros(n)
for i, f in enumerate(np.geomspace(300, 4000, 12)):
    seg = bp(noise, f*0.7, f*1.3); c = np.exp(-((t-0.05*i-0.08)/0.09)**2); w += seg*c
save("whoosh", w*np.sin(np.pi*t/0.7)**0.5)
# impact boom
t = T(1.4); b = np.sin(2*np.pi*(45*t + 40*np.exp(-t*8)/8*0))*env(len(t), .003, .45)
b += 0.6*lp(rng.standard_normal(len(t)), 900)*env(len(t), .001, .08)
b += 0.5*np.sin(2*np.pi*90*t*(1-0.3*t))*env(len(t), .002, .2)
save("impact", np.tanh(b*1.8))
# pop
t = T(0.18); save("pop", np.sin(2*np.pi*(500+1400*np.exp(-t*40))*t)*env(len(t), .002, .04), .7)
# gavel: two wooden knocks
def knock(): t = T(0.25); return (np.sin(2*np.pi*180*t)+0.6*np.sin(2*np.pi*420*t)+0.4*bp(rng.standard_normal(len(t)),800,3000))*env(len(t),.001,.035)
g = np.zeros(int(0.6*SR)); k = knock(); g[:len(k)] += k; g[int(.22*SR):int(.22*SR)+len(k)] += k*0.9
save("gavel", g)
# stamp: thud + paper slap
t = T(0.5); s = np.sin(2*np.pi*70*t)*env(len(t), .001, .09) + 0.8*bp(rng.standard_normal(len(t)), 1500, 6000)*env(len(t), .001, .03)
save("stamp", s)
# ding (cash/bell)
t = T(1.5); d = sum(a*np.sin(2*np.pi*f*t)*env(len(t), .002, dd) for f, a, dd in [(1318, 1, .6), (2637, .4, .3), (3951, .2, .15)])
save("ding", d, .6)
# siren two-tone
t = T(2.2); f = np.where((t*2.2) % 1 < .5, 960, 770); ph = np.cumsum(f)/SR
si = np.sign(np.sin(2*np.pi*ph))*0.3 + np.sin(2*np.pi*ph); si = lp(si, 2500)*np.minimum(t/.3, 1)*np.minimum((2.2-t)/.4, 1)
save("siren", si, .5)
# crowd chant: noise formants with rhythmic swell (3 syllables)
t = T(3.2); cr = np.zeros(len(t))
for f in [500, 900, 1400, 2400]: cr += bp(rng.standard_normal(len(t)), f*.85, f*1.15)
am = 0.45 + 0.55*np.clip(np.sin(2*np.pi*t*2.4), 0, 1)**1.5
save("crowd", cr*am*np.minimum(t/.4, 1)*np.minimum((3.2-t)/.6, 1), .55)
# scribble / pen
t = T(0.8); sc = hp(rng.standard_normal(len(t)), 2500)*(0.4+0.6*np.abs(np.sin(2*np.pi*7*t)))
save("scribble", sc*np.sin(np.pi*t/.8), .35)
# riser
t = T(1.6); ri = sum(np.sin(2*np.pi*f*(1+t**2)*t) for f in [220, 330, 440]) + 0.5*hp(rng.standard_normal(len(t)), 3000)
save("riser", ri*(t/1.6)**2, .5)
# heartbeat-ish low thump
t = T(0.9); hb = np.zeros(len(t)); th = np.sin(2*np.pi*55*T(.2))*env(int(.2*SR), .005, .06)
hb[:len(th)] += th; hb[int(.25*SR):int(.25*SR)+len(th)] += th*.7
save("thump", hb)

# MUSIC ~62s, 88 bpm, D minor; brighter last section
DUR = 62.0; bpm = 88; beat = 60/bpm; N = int(DUR*SR); t = np.arange(N)/SR
mus = np.zeros((N, 2))
def note(m): return 440*2**((m-69)/12)
prog = [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]]  # Dm Bb F C
prog_end = [[46, 50, 53], [53, 57, 60], [48, 52, 55], [50, 53, 57, 62]]
bar = beat*4
for bi in range(int(DUR/bar)+1):
    t0 = bi*bar; ch = (prog_end if t0 > 49 else prog)[bi % 4]
    i0 = int(t0*SR); i1 = min(N, int((t0+bar+0.6)*SR))
    if i0 >= N: break
    tt = np.arange(i1-i0)/SR
    pad = np.zeros(len(tt))
    for m in ch:
        for det in (-0.12, 0.12):
            ph = 2*np.pi*note(m+12+det)*tt
            pad += np.sin(ph) + 0.3*np.sin(2*ph) + 0.15*np.sin(3*ph)
    pad *= np.minimum(tt/0.5, 1)*np.minimum((bar+0.6-tt)/0.6, 1)
    mus[i0:i1, 0] += pad*0.05; mus[i0:i1, 1] += pad*0.05
    # bass eighths
    for e in range(8):
        s0 = int((t0+e*beat/2)*SR); ln = int(beat/2*SR*0.9)
        if s0+ln >= N: break
        tb = np.arange(ln)/SR; f = note(ch[0]-12)
        bs = (np.sin(2*np.pi*f*tb)+0.4*np.sin(4*np.pi*f*tb))*env(ln, .005, .18)
        mus[s0:s0+ln] += (bs*0.16)[:, None]
    # arpeggio plucks (16ths) from bar 2 on
    if bi >= 2:
        arp = ch + [ch[1]+12, ch[2]]
        for e in range(16):
            s0 = int((t0+e*beat/4)*SR); ln = int(0.35*SR)
            if s0+ln >= N: break
            ta = np.arange(ln)/SR; f = note(arp[e % len(arp)]+24)
            pl = np.sin(2*np.pi*f*ta)*env(ln, .002, .08)*(1 if e % 4 == 0 else .6)
            pan = 0.5+0.35*np.sin(e)
            mus[s0:s0+ln, 0] += pl*0.035*(1-pan); mus[s0:s0+ln, 1] += pl*0.035*pan
    # kick on beats, from bar 1
    if bi >= 1:
        for e in range(4):
            s0 = int((t0+e*beat)*SR); ln = int(0.3*SR)
            if s0+ln >= N: break
            tk = np.arange(ln)/SR
            kk = np.sin(2*np.pi*(50+90*np.exp(-tk*30))*tk)*env(ln, .001, .12)
            mus[s0:s0+ln] += (kk*0.22)[:, None]
            if e in (1, 3):
                hh = hp(rng.standard_normal(int(.08*SR)), 7000)*env(int(.08*SR), .001, .02)
                s1 = int((t0+e*beat+beat/2)*SR)
                if s1+len(hh) < N: mus[s1:s1+len(hh)] += (hh*0.05)[:, None]
for c in range(2): mus[:, c] = lp(mus[:, c], 9000)
mus *= np.minimum(t/1.5, 1)[:, None]*np.minimum((DUR-t)/2.5, 1)[:, None]
mus = np.tanh(mus*1.4)
save("music", mus, .8)
print("ok")
