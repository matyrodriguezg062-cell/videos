"""Música + efectos sintetizados (originales) y mezcla final -> public/mezcla.wav"""
import json, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; B=json.load(open("src/ypf/beats.json")); T=json.load(open("src/ypf/timing.json"))
N=int(B["fin"]*SR); rng=np.random.default_rng(7)
def tt(d): return np.arange(int(d*SR))/SR
def filt(x,kind,f,o=2): return sosfilt(butter(o,f,kind,fs=SR,output="sos"),x)
def nz(d): return rng.normal(size=int(d*SR))
def hz(m): return 440*2**((m-69)/12)
def ad(d,a=.004,c=6): t=tt(d); return np.minimum(1,t/a)*np.exp(-c*t)*np.minimum(1,(d-t)/.01)
def st(x,pan=0): return np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.2
class Bus:
    def __init__(s): s.b=np.zeros((N,2))
    def add(s,x,at,g=1,pan=0,wrap=False):
        x=st(x,pan)*g if x.ndim==1 else x*g; i=int(at*SR)
        if i<0: x=x[-i:]; i=0
        e=min(N,i+len(x)); s.b[i:e]+=x[:e-i]
        if wrap and i+len(x)>N: r=x[N-i:]; s.b[:len(r)]+=r
# ---------- música: 80 pulsos exactos => el loop cierra a tempo ----------
M=Bus(); beat=B["fin"]/80; bar=4*beat
def pluck(m,d=.5,br=.5):
    n=int(SR/hz(m)); buf=filt(rng.uniform(-1,1,n*4),"low",2500+4000*br)[-n:]; L=int(d*SR); out=np.empty(L); k=0
    while k<L:
        e=min(n,L-k); out[k:k+e]=buf[:e]; buf=.4965*(buf+np.roll(buf,1)); k+=n
    return out*np.minimum(1,(d-tt(d)[:L])/.05)/ (np.abs(out).max()+1e-9)
def bass(m,d): t=tt(d); f=hz(m); return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t))*ad(d,.006,3.2)
def fuelle(ms,d):  # acorde tipo bandoneón
    t=tt(d); x=sum(sum(np.sin(2*np.pi*hz(m)*dt*k*t+k)/k for k in range(1,9)) for m in ms for dt in(.9975,1.0025)); e=np.minimum(1,t/.05)*np.minimum(1,(d-t)/.12)
    return filt(x,"low",2200)*e*(1+.12*np.sin(2*np.pi*5.5*t))/len(ms)/3
kick=(lambda t:np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*32))))*np.exp(-t*11))(tt(.35))
clap=filt(nz(.18),"band",[900,3600])*ad(.18,.001,26); shk=filt(nz(.07),"high",6500)*ad(.07,.004,50)
Am,Dm,E7,F,C,G=(57,60,64),(57,62,65),(56,59,62),(57,60,65),(55,60,64),(55,59,62)
prog=[Am,Am,Dm,E7, Am,Dm,E7,Am, Dm,E7,Am, F,C, Am,Dm,E7, Am,E7,Dm,E7]
root={Am:33,Dm:38,E7:40,F:41,C:36,G:43}
def sect(i): t=i*bar; return "luz" if B["inversion"]-.6<=t<B["fondo"]-.6 else "sombra" if B["fondo"]-.6<=t<B["anulado"]-.6 else "n"
for i,ch in enumerate(prog):
    t0=i*bar; r=root[ch]; s=sect(i)
    for b,m,d in((0,r,.42),(1.5,r+7,.3),(2,r+12 if s=="luz" else r,.36),(3,r+7,.36)): M.add(bass(m,d),t0+b*beat,.34,0,True)
    for b in (0,2) if s!="sombra" else (0,1.5,2,3.5): M.add(kick,t0+b*beat,.42,0,True)
    for b in(1,3): M.add(clap,t0+b*beat,.13,.1,True)
    for b in range(8): M.add(shk,t0+b*beat/2,.09 if b%2 else .05,.45,True)
    ar=[0,1,2,1,0,2,1,2]
    for b in range(8):
        if s=="sombra" and b%2: continue
        m=ch[ar[b]]+12+(12 if s=="luz" and b in(3,7) else 0); M.add(pluck(m,.45,.7),t0+b*beat/2,.17,-.5 if b%2 else .5,True)
    for b,d in((.5,.22),(2.5,.22)) if s!="sombra" else ((0,1.9),(2,1.9)): M.add(fuelle(ch,d*(1 if d<1 else beat)),t0+b*beat,.10,-.2,True)
mel=[(0,76),(1,77),(1.5,76),(2.5,72),(4,74),(5,76),(5.5,74),(6.5,71)]
for i in(0,4,8,11,16):
    for b,m in mel: M.add(pluck(m,.7,1),i*bar+b*beat,.13,.15,True)
# ---------- efectos ----------
S=Bus()
def sweep(f0,f1,d,c=2): t=tt(d); f=f0*(f1/f0)**(t/d); return np.sin(2*np.pi*np.cumsum(f)/SR)
def whoosh(d=.34):
    n=nz(d); t=tt(d)/d; lo=filt(n,"band",[300,1400]); hi=filt(n,"band",[1400,6000]); e=np.sin(np.pi*t)**2; return (lo*(1-t)+hi*t)*e*.9
def boom(d=.9): t=tt(d); return np.tanh(2.2*np.sin(2*np.pi*(38*t+7*(1-np.exp(-t*26))))*np.exp(-t*5.5)+filt(nz(d),"low",900)*np.exp(-t*20)*1.4)
def pop(f=420): return sweep(f,f*2.4,.09)*ad(.09,.002,24)
def bell(m,d=1.1): t=tt(d); f=hz(m); return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*c) for k,a,c in((1,1,4),(2.76,.5,7),(5.4,.25,11)))*np.minimum(1,t/.002)/1.5
def paper(d=.5): t=tt(d); g=filt(np.abs(nz(d)),"low",26); return filt(nz(d),"band",[1800,8000])*np.clip(g*3-1.6,0,2)*np.minimum(1,(d-t)/.08)
def wood(f=310): t=tt(.3); return (np.sin(2*np.pi*f*t)*np.exp(-t*34)+.7*np.sin(2*np.pi*f*2.3*t)*np.exp(-t*50)+filt(nz(.3),"band",[700,3500])*np.exp(-t*90))
def glass(): 
    x=filt(nz(.7),"high",3500)*np.exp(-tt(.7)*16)
    for _ in range(14): a=int(rng.uniform(0,.35)*SR); y=bell(rng.uniform(95,112),.3)*rng.uniform(.1,.4); x[a:a+len(y)]+=y[:len(x)-a]
    return x
def rumble(d): t=tt(d); return filt(nz(d),"low",170)*3*(t/d)**1.2*np.minimum(1,(d-t)/.08)
def tick(): return filt(nz(.03),"band",[2500,7000])*ad(.03,.0005,170)
def slide(d,a=900,b=170): t=tt(d); return (sweep(a,b,d)+.2*sweep(a*2,b*2,d))*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.03)
def flutter(d): t=tt(d); return filt(nz(d),"band",[500,2600])*np.clip(np.sin(2*np.pi*17*t),0,1)*np.sin(np.pi*t/d)
def sting(ms,d=.8): t=tt(d); return np.tanh(1.6*sum(filt(((hz(m)*t)%1)*2-1,"low",1600) for m in ms)/len(ms))*np.exp(-t*3.4)*np.minimum(1,t/.006)
def cash(at,g=.3): S.add(tick(),at,g); S.add(wood(900),at+.02,g*.6); S.add(bell(88,.9),at+.08,g*.55); S.add(bell(93,.9),at+.11,g*.5)
for k in("expro","bolsa","factura","bonos","interes","inversion","fondo","anulado","corte","cierre","pena","porque"): S.add(whoosh(),B[k]-.17,.34,rng.uniform(-.4,.4))
for k in("aviso","repsol","efectivo","condena","tu"): S.add(whoosh(.2),B[k]-.1,.22)
f=B["impacto"]
S.add(slide(f-.1,1500,260),.1,.13); S.add(boom(),f,.7); S.add(pop(300),B["vendido"],.2); cash(B["vendido"]+.45,.2)
S.add(paper(.5),B["aviso"]+.05,.35); S.add(sting((57,60,63,66)),B["avisoPum"]-.08,.30)
S.add(pop(),B["expro"]+.12,.25); S.add(paper(.3),B["expro"]+.4,.25)
S.add(sweep(180,620,.36)*np.sin(np.pi*tt(.36)/.36),B["estira"],.2); S.add(whoosh(.4),B["tiron"],.35); S.add(boom(.6),B["tiron"]+.4,.5); S.add(boom(.5),B["pct"],.5); S.add(bell(76,.7),B["pct"],.18)
S.add(sting((53,56,59)),B["llora"],.28)
for i in range(6): S.add(pop(500+90*i),B["bolsa"]+.2+i*.2,.10)
S.add(slide(.5,1300,150),B["cae"],.24); S.add(boom(),B["cae"]+.5,.85); S.add(glass(),B["cae"]+.5,.34); S.add(boom(.6),B["pct32"],.45)
S.add(filt(nz(1.4),"band",[350,1500])*np.sin(np.pi*tt(1.4)/1.4)*(1+.5*np.sin(2*np.pi*6*tt(1.4))),B["cae"]+.25,.14)
for i in range(9): S.add(tick(),B["factura"]+i*.12,.4)
for k in(.3,.75): S.add(paper(.3),B["factura"]+k,.3)
S.add(wood(170),B["llega"],.7); S.add(paper(.6),B["llega"]+.03,.5); cash(B["monto"],.42); S.add(boom(.6),B["monto"],.5)
S.add(pop(240),B["efectivo"]+.15,.3); S.add(flutter(1.0),B["no"]-.45,.3); S.add(sweep(230,130,.4)*ad(.4,.01,4),B["no"],.3)
for i in range(12): S.add(tick(),B["bonos"]+.1+i*.13,.35,-.4); S.add(paper(.13),B["bonos"]+.14+i*.13,.3,.4)
S.add(boom(.5),B["deuda"],.5)
S.add(rumble(B["diez"]-B["interes"]+.1),B["interes"],.7); 
for i in range(16): S.add(tick(),B["interes"]+i*.17,.2,.3)
S.add(sweep(300,900,B["diez"]-B["interes"])*np.linspace(0,1,int((B["diez"]-B["interes"])*SR))**2,B["interes"],.09); S.add(boom(),B["diez"]+.08,.75); S.add(sting((52,55,58)),B["diez"]+.08,.25)
for i in range(3): S.add(boom(.2),B["inversion"]+.1+i*.22,.25)
S.add(pop(),B["triplico"]-.45,.3)
for i,m in enumerate((69,72,76,81,84)): S.add(bell(m,.8),B["triplico"]+.72+i*.11,.09)
S.add(filt(nz(1.0),"band",[300,1800])*ad(1.0,.1,2),B["triplico"]+.8,.08)
for i in range(4): S.add(bass(28+(i%2),.3),B["fondo"]+.02+i*.17,.75)
S.add(filt(nz(.6),"band",[400,2500])*ad(.6,.02,6),B["compra"]-.38,.4); S.add(boom(.5),B["compra"]-.38,.5); S.add(whoosh(.4),B["compra"]+.15,.3); cash(B["compra"]+.6,.3)
for o in(0,): S.add(wood(240),B["martillo"]+o,1.0); S.add(boom(.4),B["martillo"]+o,.5)
S.add(slide(.18,900,200),B["dieciseis"]-.06,.2); S.add(boom(1.1),B["dieciseis"]+.14,1.0); S.add(sting((45,48,51,57)),B["dieciseis"]+.14,.32)
S.add(pop(),B["anulado"]+.12,.25); S.add(boom(.5),B["sello"],.8); S.add(wood(140),B["sello"],.7)
for i,m in enumerate((72,76,79,84)): S.add(bell(m,.9),B["sello"]+.08+i*.07,.18)
thr=filt(nz(1.5),"low",420)*np.exp(-tt(1.5)*2.4)*3; S.add(thr,B["corte"]+.15,.3); S.add(thr,B["suprema"],.5)
for i in range(6): S.add(wood(120),B["corte"]+.1+i*.24,.18)
S.add(bell(81,.8),B["cierre"]+.6,.16); S.add(paper(.3),B["cierre"]+.2,.25); S.add(boom(),B["tu"],.9); S.add(sting((57,61,64,69),1.0),B["tu"],.26)
S.add(pop(380),B["comenta"],.4); S.add(pop(520),B["comenta"]+.14,.4); S.add(slide(.45,1900,1500),B["fin"]-.45,.05)
# reverb corta y mezcla con ducking por la voz
def verb(x,d=.9,g=.18): ir=nz(d)*np.exp(-tt(d)*7); ir/=np.sqrt((ir**2).sum()); return x+g*np.stack([fftconvolve(x[:,c],np.roll(ir,c*331))[:N] for c in(0,1)],1)
raw=subprocess.run(["ffmpeg","-v","error","-i","public/voz.wav","-f","f32le","-ac","1","-"],capture_output=True).stdout
v=np.zeros(N); r=np.frombuffer(raw,np.float32)[:N]; v[:len(r)]=r
v=filt(v,"high",85); v=v+.25*filt(v,"high",3200)
e=np.sqrt(np.maximum(1e-12,filt(np.abs(v)**2,"low",20,1))); gr=np.minimum(1,(.14/np.maximum(e,1e-4))**.45); v=v*np.clip(gr,.45,1.0); v/=np.abs(v).max()
env=np.minimum(1,filt(np.abs(v),"low",3.5,1)*5); mu=verb(M.b,.8,.15); mu/=np.abs(mu).max(); sf=verb(S.b); sf/=max(1,np.abs(sf).max())
mix=st(v)*.78+mu*(.40-.25*env)[:,None]+sf*(.60-.27*env)[:,None]
mix=np.tanh(mix*1.05)
for n,x in(("mezcla",mix),):
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-","-af","loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000","-t",str(N/SR),"-c:a","pcm_s16le",f"public/{n}.wav"],input=x.astype(np.float32).tobytes())
def rms(x,m): return 20*np.log10(np.sqrt((x[m]**2).mean()))
m=env>.6; print("voz-música dB",rms(st(v)*.78,m)-rms(mu*(.40-.25*env)[:,None],m),"voz-sfx dB",rms(st(v)*.78,m)-rms(sf*(.60-.27*env)[:,None],m))
