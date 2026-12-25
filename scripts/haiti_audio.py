"""Banda sonora: música original sintetizada + efectos + voz -> public/haiti/mix.mp3
uso: haiti_audio.py voice.wav carpeta_sfx"""
import json, pathlib, subprocess, sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
root=pathlib.Path(__file__).parent.parent; SR=48000; DUR=43.2; N=int(SR*DUR); rng=np.random.default_rng(7)
L={l["id"]:l for l in json.loads((root/"src/haiti-words.json").read_text())}
at=lambda l,w,n=0:[x["s"] for x in L[l]["words"] if x["w"]==w][n]
def filt(x,f,k="low"): return sosfilt(butter(2,f,k,fs=SR,output="sos"),x)
def add(b,x,t,g=1.,wrap=False):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    if i>=N: return
    n=min(len(x),N-i); b[i:i+n]+=x[:n]*g
    if wrap and n<len(x): b[:len(x)-n]+=x[n:]*g      # la cola entra por el inicio: bucle limpio
T=lambda d: np.arange(int(d*SR))/SR
hz=lambda m: 440*2**((m-69)/12)
def pluck(m,d=.9,b=.5):
    f=hz(m);t=T(d);x=sum(np.sin(2*np.pi*f*k*t+k)*np.exp(-t*(3+k*2.2))*b**(k-1)/k**.4 for k in range(1,8));return x*np.minimum(1,t/.003)
def bass(m,d=.55):
    t=T(d);f=hz(m);return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)))*np.exp(-t*4)*np.minimum(1,t/.004)
def strings(ms,d):
    t=T(d);x=np.zeros(len(t))
    for m in ms:
        for det in (-.08,.0,.09): x+=((hz(m+det)*t+rng.random())%1-.5)
    return filt(x,1500)*np.minimum(1,t/.35)*np.minimum(1,(d-t)/.35)/len(ms)/2
def drum(f0,d,n,sweep=.6):
    t=T(d);ph=2*np.pi*np.cumsum(f0*(1+sweep*np.exp(-t*35)))/SR
    return np.sin(ph)*np.exp(-t*(3.2/d))+n*filt(rng.normal(0,1,len(t)),2500)*np.exp(-t*60)
def shaker(): t=T(.07); return filt(rng.normal(0,1,len(t)),6500,"high")*np.sin(np.pi*t/.07)**2
low,hi,slap=drum(78,.42,.3),drum(205,.2,.4,.25),drum(330,.1,.9,.1)
music=np.zeros(N); B=.6; BAR=2.4
CH=dict(Dm=(50,[62,65,69]),A=(45,[61,64,69]),F=(53,[60,65,69]),C=(48,[60,64,67]),Bb=(46,[62,65,70]),Gm=(43,[62,67,70]))
prog="Dm A F C Dm Bb Gm A Dm Gm Dm A Dm Bb Gm Bb F A".split()
# por compás: (tambores 0-3, cuerdas, arpegio)
mode=[(1,.9,0),(2,.9,.5),(3,.8,1),(3,.8,1),(1,1,0),(2,1,.3),(2,1,.3),(2,1.1,.3),(1,.25,1),(1,.25,1),(1,.3,1),(2,.5,1),(3,.8,.5),(3,.9,.5),(0,1.1,.7),(1,1.1,.7),(3,.7,1),(2,.9,1)]
for b,(c,(dr,st,ar)) in enumerate(zip(prog,mode)):
    r,ch=CH[c]; t0=b*BAR
    add(music,strings(ch+[r+12],BAR+.35),t0,.55*st,True)
    for s in ([0,1.5,2,3.5] if dr>=2 else [0,2]): add(music,bass(r-12 if r>45 else r),t0+s*B,.5,True)
    if ar:
        for i in range(8): add(music,pluck([ch[0],ch[1],ch[2],ch[1]+12,ch[2],ch[1],ch[2],ch[0]+12][i]),t0+i*B/2,.13*ar*(1.25 if i%4==0 else 1),True)
    if dr>=1:
        for s in ([0,1.5,2.5] if dr>1 else [0,2.5]): add(music,low,t0+s*B,.75,True)
    if dr>=2:
        for s in (.75,1,2,3,3.25): add(music,hi,t0+s*B,.33,True)
    if dr>=3:
        for s in (.5,1.75,2.75,3.5,3.75): add(music,slap,t0+s*B,.25,True)
        for i in range(16): add(music,shaker(),t0+i*B/4,.16*(1.5 if i%4==2 else 1),True)
ir=rng.normal(0,1,int(1.1*SR))*np.exp(-T(1.1)*5.5); ir/=np.sqrt((ir**2).sum())
wet=fftconvolve(np.concatenate([music,music]),filt(ir,3500))[N:2*N]; music=music+.22*wet; music/=np.abs(music).max()

fx=np.zeros(N); S={}
def load(n):
    raw=subprocess.run(["ffmpeg","-v","error","-i",f"{sys.argv[2]}/{n}.mp3","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout
    a=np.frombuffer(raw,np.float32).copy(); on=np.flatnonzero(np.abs(a)>.12*np.abs(a).max())[0]; a=a[max(0,on-240):]; return a/np.abs(a).max()
def sfx(n,t,g,d=None,fo=.15,skip=0):
    if n not in S: S[n]=load(n)
    a=S[n][int(skip*SR):]
    if d: a=a[:int(d*SR)].copy(); k=min(len(a),int(fo*SR)); a[-k:]*=np.linspace(1,0,k)
    add(fx,a,t,g)
def blip(f=600,d=.09): t=T(d); return np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t*38)*np.minimum(1,t/.002)
def clack(): t=T(.12); return (filt(rng.normal(0,1,len(t)),1800)*np.exp(-t*70)*2+np.sin(2*np.pi*170*t)*np.exp(-t*45))
W=at
sfx("chain",0,.35,1.0); sfx("coins",.1,.32,1.5); sfx("whoosh",1.58,.35,.5)
sfx("slam",2.76,.35,.6); sfx("slam",W("hook","libre")+.08,.32,.5); sfx("boom",W("hook","libre")+.2,.35,1.0)
sfx("boom",W("rev","1804"),.6,2); sfx("chain",W("rev","Haití"),.6,1.0); sfx("rock",W("rev","Haití")+.03,.35,1.0)
sfx("whoosh",W("rev","los")-.1,.35,.5); sfx("crowd",W("rev","los"),.22,2.2,.4)
sfx("cannon",W("rev","vencieron")+.22,.55,1.6,.6); sfx("whoosh",W("rev","vencieron")+.45,.35,.7)
sfx("paper",W("rev","fundaron")-.05,.22,.8); sfx("crowd",W("rev","fundaron")-.1,.34,1.7,.35,3)
sfx("whoosh",W("fleet","Pero")-.12,.3,.5); sfx("boom",W("fleet","volvió"),.7,2.2); sfx("boom",W("fleet","1825"),.35,1.5)
for i in range(14): add(fx,blip(380+i*45),W("fleet","catorce")-.1+i*.75/14,.24)
for r in (0,1):
    for i in range(8): add(fx,clack(),W("fleet","quinientos")-.1+i*.13+r*.07,.32)
sfx("cannonfar",W("fleet","rodearon")+.1,.4,1.0,.4)
sfx("paper",W("demand","Paguen")-.12,.4,.6); sfx("slam",W("demand","Paguen")+.05,.35,.6)
for i in range(18): add(fx,blip(900+i*22,.04),W("demand","ciento")+i*.068,.1)
sfx("kaching",W("demand","francos"),.25,.8); sfx("fuse",W("demand","o")-.05,.2,.6,.05); sfx("cannon",W("demand","guerra")+.36,.85,1.8,1.0)
sfx("coins",W("why","Para"),.35,1.5); sfx("whoosh",W("why","por")-.1,.25,.5)
sfx("slam",W("why","tierras")+.14,.4,.5); sfx("boom",W("why","personas"),.7,1.8); sfx("chain",W("why","personas")+.12,.4,1.2); sfx("slam",W("why","esclavizaban")+.12,.5,.7)
sfx("slam",W("loan","tenía")-.1,.25,.4); sfx("poof",W("loan","ese")-.15,.18,.8)
sfx("whoosh",W("loan","Así")-.1,.25,.5); sfx("coins",W("loan","prestado")+.05,.45,1.0); sfx("slam",W("loan","bancos")+.1,.4,.6); sfx("kaching",W("loan","franceses"),.4,1.3)
sfx("whoosh",W("years","Una")-.12,.25,.5); sfx("rock",W("years","otra")+.1,.8,1.6)
for i in range(1): sfx("clock",W("years","Terminó")-.05,.4,1.75)
for y in (.385,.61): sfx("poof",W("years","Terminó")-.1+(W("years","1947")+.95-W("years","Terminó"))*y,.22,.5)
sfx("kaching",W("years","1947")+.75,.22,.8); sfx("slam",W("years","ciento")+.05,.7,1.0); sfx("boom",W("years","ciento")+.05,.4,1.2)
for w in ("escuelas","caminos","hospitales"): sfx("poof",W("cost",w)+.26,.36,.7); sfx("coins",W("cost",w)+.38,.2,.5)
sfx("coins",W("cost","costo"),.24,2.0,.4); sfx("boom",W("cost","veintiún")+.62,.8,2.0); sfx("kaching",W("cost","veintiún")+.62,.3,1.2)
add(fx,blip(620,.1),W("cta","pobre")-.03,.3); sfx("slam",W("cta","sí")+.08,.25,.4); add(fx,blip(760,.12),W("cta","cuéntale"),.35); sfx("whoosh",42.9,.35,.29,.05)

sr,v=wavfile.read(sys.argv[1]); v=v.astype(np.float64)[:N]; v=np.pad(v,(0,N-len(v)))
v=filt(v,85,"high"); e=np.sqrt(filt(v**2,6).clip(0)); duck=1-.5*np.clip(e/.09,0,1)
m=v*.95+music*.38*duck+fx*.52*(1-.22*np.clip(e/.09,0,1))
m=np.tanh(m*1.05)
for n,x in dict(musica=music*.38*duck,voz=v*.95,fx=fx*.52).items(): print(n,"rms dB",round(20*np.log10(np.sqrt((x**2).mean())),1))
tmp=pathlib.Path(sys.argv[2]).parent/"mix.wav"; wavfile.write(tmp,SR,(m/max(1,np.abs(m).max())).astype(np.float32))
f="loudnorm=I=-14:TP=-1.5:LRA=11"
p=subprocess.run(["ffmpeg","-hide_banner","-i",tmp,"-af",f+":print_format=json","-f","null","-"],capture_output=True,text=True).stderr
j=json.loads(p[p.rindex("{"):])
subprocess.run(["ffmpeg","-y","-v","error","-i",tmp,"-af",f"{f}:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true","-ar","48000","-b:a","256k",root/"public/haiti/mix.mp3"],check=True)
