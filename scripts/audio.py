"""Música original (numpy) + efectos sincronizados + narración → public/audio/mezcla.wav
La mezcla es circular: las colas del final continúan al principio (loop perfecto)."""
import json, subprocess, os, numpy as np
from scipy.signal import butter, sosfilt
SR=48000; V=json.load(open("src/corralito/voz.json")); FR=round(V["total"]*30); N=FR*SR//30; TOT=N/SR
L={l["id"]:l for l in V["lines"]}
T=lambda i:L[i]["start"]
def W(i,w,n=0): return [q for q in L[i]["words"] if q[0].lower()==w.lower()][n][1]
def load(p):
    return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","2","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
def add(buf,x,t,g=1.):
    i=(int(round(t*SR))+np.arange(len(x)))%N; np.add.at(buf,i,x*g)
def filt(x,f,k="low"): return sosfilt(butter(2,f,k,fs=SR,output="sos"),x,axis=0)
rng=np.random.default_rng(7)
# ---------- música: 20 compases exactos ----------
BARS=20; beat=TOT/(BARS*4); mus=np.zeros((N,2)); drm=np.zeros((N,2))
f0=lambda m:440*2**((m-69)/12)
def st(x,pan=0.): return np.stack([x*np.sqrt((1-pan)/2),x*np.sqrt((1+pan)/2)],1)*1.2
def pluck(m,d,dec=6.,br=5):
    t=np.arange(int(d*SR))/SR; f=f0(m); return sum(np.sin(2*np.pi*f*h*t)*np.exp(-t*dec*(1+.55*h))/h for h in range(1,br+1))*np.minimum(1,t/.004)
def bando(m,d):
    t=np.arange(int(d*SR))/SR; f=f0(m); x=0
    for dt in(-.004,.004): x=x+sum(np.sin(2*np.pi*f*(1+dt)*h*t+h)/h**1.25 for h in range(1,9))
    return x*.5*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.06)*(1+.12*np.sin(2*np.pi*5.5*t))
def strs(ms,d):
    t=np.arange(int(d*SR))/SR; return sum(sum(np.sin(2*np.pi*f0(m)*h*t)/h for h in range(1,7)) for m in ms)*np.exp(-t*13)*np.minimum(1,t/.006)
CH=[(45,[57,60,64]),(41,[57,60,65]),(38,[57,62,65]),(40,[56,59,64])]
MEL=[[(0,76,1.5),(1.5,74,.5),(2,72,1),(3,71,1)],[(0,72,1.5),(1.5,69,.5),(2,65,2)],[(0,74,1.5),(1.5,72,.5),(2,69,1),(3,65,1)],[(0,68,1.5),(1.5,71,.5),(2,76,2)]]
for b in range(BARS):
    r,c=CH[b%4]; t0=b*4*beat
    for p,m in((0,r),(1.5,r+7),(3,r+12)): add(mus,st(pluck(m,.9,4.5)),t0+p*beat,.34)
    for p in(.5,1,2,2.5,3.5): add(mus,st(strs(c,.35),.3 if p%1 else -.3),t0+p*beat,.055)
    for i in range(8): add(mus,st(pluck([c[0],c[1],c[2],c[1]][i%4]+12,.5,9,3),.45*(-1)**i),t0+i*beat/2,.055)
    if (b//4)%2==1 or b>=16:
        for p,m,d in MEL[b%4]: add(mus,st(bando(m-12,d*beat*.95),-.1),t0+p*beat,.05)
    tk=np.arange(int(.28*SR))/SR; kick=np.sin(2*np.pi*(46*tk+95/28*(1-np.exp(-28*tk))))*np.exp(-tk*13)
    for p in(0,1.5,3): add(drm,st(kick),t0+p*beat,.5)
    sn=filt(rng.normal(0,1,int(.16*SR)),1800,"high")*np.exp(-np.arange(int(.16*SR))/SR*32)
    for p in(1,2,3.5): add(drm,st(sn,.1),t0+p*beat,.085)
    for i in range(16): add(drm,st(filt(rng.normal(0,1,int(.05*SR)),6500,"high")*np.exp(-np.arange(int(.05*SR))/SR*90),.35),t0+i*beat/4,.05*(1 if i%4==2 else .5))
tt=np.arange(N)/SR
def env(a,b,lo,f=.08): return 1-(1-lo)*np.clip((tt-a)/f,0,1)*np.clip((b-tt)/f,0,1)
legal=W("hook3","legal"); pes=W("pesif1","pesificación"); boom=W("estallido","estalló"); el=W("factura","El")
g=env(legal-.3,legal+.0,.1)*env(T("pesif1")-.1,pes,.12)*env(el-.12,T("cta")-.1,.35)*env(boom-.35,boom,.15)
gd=env(legal-.3,legal,.0)*env(T("pesif1")-.1,pes,.0)*env(el-.12,T("cta")-.1,.0)*env(T("ley"),W("ley","ley"),.35)*env(boom-.35,boom,0)
bed=mus*g[:,None]+drm*gd[:,None]
# riser hacia "estalló" y "pesificación"
for e,d in((boom,.9),(pes,1.1),(W("mega2","larga"),.7)):
    n=int(d*SR); u=np.arange(n)/n; add(bed,st(filt(rng.normal(0,1,n),2500,"high")*u**3),e-d,.10)
# ---------- efectos ----------
fx=np.zeros((N,2)); C={}
def S(n,t,g=.5,at="on",dur=None,skip=0.,fade=.15,rate=1.):
    if n not in C:
        x=load(f"public/sfx/{n}.mp3"); C[n]=x/np.abs(x).max()
    x=C[n]; m=np.abs(x).max(1)
    o=int(skip*SR) if skip else (int(np.argmax(m)) if at=="peak" else int(np.argmax(m>.12)))
    pre=min(o,int(.35*SR)) if at=="peak" else 0
    x=x[o-pre:]; 
    if rate!=1: x=np.stack([np.interp(np.arange(0,len(x)-1,rate),np.arange(len(x)),x[:,k]) for k in(0,1)],1)
    if dur: x=x[:int(dur*SR)]
    x=x.copy(); k=min(len(x),int(fade*SR)); x[-k:]*=np.linspace(1,0,k)[:,None]
    if not at=="peak" and skip: x[:480]*=np.linspace(0,1,480)[:,None]
    add(fx,x,t-pre/SR/rate,g)
# transiciones
for t in(T("ley")-.12,T("maquina")-.06,T("mega1")-.08,T("corrida")-.06,T("corralito1")-.04,T("estallido")-.06,T("pesif1")-.06,W("pesif2","Pero")-.05,T("factura")-.05,T("cta")-.08): S("whoosh",t,.34,"peak",.9)
for t in(T("deuda")-.06,T("leccion")-.06): S("whoosh",t,.4,"peak",.9); S("coins",t-.1,.2,dur=.8)
S("shutter",TOT-.22,.5,"peak",1.0); S("gulp",1.6,.95); S("coins",1.72,.16,dur=.6); S("poof",W("hook2","menos"),.35,dur=.8)
S("boom",legal,.9); S("shutter",legal,.35,"peak",.8)
S("boom",W("ley","ley"),.55); S("padlock",W("ley","ley")+.08,.9); S("coins",W("ley","peso")+.12,.28,dur=.35); S("coins",W("ley","un",1)+.02,.32,dur=.5,rate=1.2)
no=W("maquina","no"); S("printer",T("maquina"),.4,dur=no-T("maquina"),fade=.05); S("shutter",no,.55,"peak",.8); S("printer",no+.3,.16,dur=1.0,rate=.6)
S("kaching",W("deuda","Vivir")-.1,.5); S("coins",T("deuda")+.3,.16,dur=1.4)
S("kaching",W("mega1","megacanje")-.1,.42); S("fuse",T("mega1"),.22,skip=3,dur=1.5); S("poof",W("mega2","Cambiaron")+.5,.4,dur=1.); lar=W("mega2","larga"); S("poof",lar-.1,.5,dur=1.); S("fuse",lar,.4,skip=5,dur=T("corrida")-lar+.9,fade=.5); S("boom",W("mega2","cara"),.7)
run=W("corrida","corrió")-.12; S("running",run,.6,skip=2,dur=1.1); S("crowd",run,.16,skip=20,dur=1.2,fade=.4)
cor=W("corralito1","corralito")
for i in range(9): S("shutter",cor-.42+i*.075+.13,.2+.03*i,"peak",.35,rate=1.25-.04*i)
S("boom",cor+.31,.75); S("padlock",cor+.36,.9); S("poof",W("corralito2","doscientos"),.25,dur=.6); S("coins",W("corralito2","doscientos")+.4,.2,dur=.4)
E=T("pesif1")-.02; S("cacerolas",T("estallido")-.05,.42,skip=30,dur=E-T("estallido"),fade=.25); S("crowd",T("estallido"),.3,skip=30,dur=E-T("estallido"),fade=.3); S("boom",boom,1.); cin=W("estallido","cinco")
S("heli",cin-.3,.26,skip=16,dur=2.,fade=.6); stp=(T("pesif1")-.3-cin)/5
for i in range(1,5): S("whoosh",cin+i*stp+.05,.22,"peak",.5,rate=1.5)
S("padlock",pes-.05,.7); S("printer",pes,.2,dur=1.6); sl=W("pesif2","pasaron")+.2; S("shutter",sl,.75,"peak",.9); S("boom",sl,.7); S("poof",sl+.12,.35,dur=1.)
S("boom",W("pesif2","cuatro"),.6); S("kaching",W("pesif2","cuatro")-.05,.3)
for w in("deuda","devaluación","emisión"): S("shutter",W("leccion",w)+.32,.5,"peak",.8,rate=.85); S("boom",W("leccion",w)+.32,.55)
S("printer",W("leccion","emisión")+.1,.3,dur=.7)
S("kaching",W("factura","cuenta"),.45); S("printer",W("factura","pagó"),.26,dur=.5); S("padlock",TOT-1.62,.9); S("kaching",TOT-1.6,.22)
# ---------- mezcla con ducking ----------
vo=load("public/voz/narracion.wav"); v=np.zeros((N,2)); m=min(N,len(vo)); v[:m]=vo[:m]
e=np.abs(v).max(1); k=int(.02*SR); e=np.convolve(e,np.ones(k)/k,"same"); a=np.clip(e/.06,0,1); k=int(.16*SR); a=np.convolve(a,np.ones(k)/k,"same")
rms=lambda x:np.sqrt((x**2).mean())
vr=np.sqrt((v[e>.02]**2).mean()); bed*=vr*.40/rms(bed)
out=v+bed*(1-.42*a)[:,None]+np.tanh(fx*.8)*.42*(1-.28*a)[:,None]
out=np.tanh(out*1.25)/1.25
os.makedirs("public/audio",exist_ok=True)
# ganancia fija a -14 LUFS (sin compresión dinámica, para no romper el loop)
raw=["-f","f32le","-ar",str(SR),"-ac","2","-i","-"]
r=subprocess.run(["ffmpeg",*raw,"-af","ebur128","-f","null","-"],input=out.astype(np.float32).tobytes(),capture_output=True).stderr.decode()
I=float(r.split("Integrated loudness:")[1].split("I:")[1].split("LUFS")[0]); G=10**((-14-I)/20)
subprocess.run(["ffmpeg","-y","-v","error",*raw,"-af",f"volume={G},alimiter=limit=0.84:level=false:attack=2:release=40:latency=true","-c:a","pcm_s16le","public/audio/mezcla.wav"],input=out.astype(np.float32).tobytes(),check=True)
print("dur",TOT,"LUFS previo",I,"voz/música dB",20*np.log10(vr/rms(bed*(1-.42*a)[:,None])))
