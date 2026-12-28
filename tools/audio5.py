import numpy as np,soundfile as sf,os
from scipy.signal import butter,sosfilt,fftconvolve
from tl5 import build
R=os.path.dirname(os.path.abspath(__file__))
sr=48000; TL=build(); N=int(TL['frames']/24*sr)+sr; st={s['id']:s['start']/24 for s in TL['shots']}
hz=lambda m:440*2**((m-69)/12)
rng=np.random.default_rng(7)
bus={k:np.zeros((N,2)) for k in('vo','mus','sfx','amb')}
def flt(x,lo=None,hi=None,o=2):
    if lo: x=sosfilt(butter(o,lo,'hp',fs=sr,output='sos'),x,axis=0)
    if hi: x=sosfilt(butter(o,hi,'lp',fs=sr,output='sos'),x,axis=0)
    return x
def put(b,x,t,g=1,pan=0):
    i=int(t*sr)
    if x.ndim==1: x=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.414
    x=x[:max(0,N-i)]; bus[b][i:i+len(x)]+=x*g
env=lambda n,a,d:np.minimum(1,np.arange(n)/(a*sr))*np.exp(-np.arange(n)/(d*sr))
nz=lambda d:rng.standard_normal(int(d*sr))
# ---- voices, light room reverb inside the restaurant, dry for voice-over
ir=nz(.55)*np.exp(-np.arange(int(.55*sr))/(.11*sr)); ir=flt(ir,300,4500); ir/=np.sqrt((ir**2).sum())
P={'mozo':.18,'vos':-.12,'jov':.12,'off':0}
for s in TL['shots']:
    for l in s['lines']:
        a,_=sf.read(f"{R}/vo5/{l['id']}.wav"); a=flt(a,75); a=a/np.sqrt(np.mean(a[np.abs(a)>.02]**2))*.13; a=np.tanh(a*1.6)/1.6
        who=l['id'].split('_')[1]; t=s['start']/24+l['at']; put('vo',a,t,1,P[who])
        if who!='off': put('vo',fftconvolve(a,ir),t+.012,.11,-P[who])
walk=st['s15']
# ---- ambience: restaurant murmur + cutlery, then early street
n=int(walk*sr); mur=np.zeros(n)
for k in range(9):
    f=rng.uniform(180,900); x=sosfilt(butter(2,[f*.8,f*1.25],'bp',fs=sr,output='sos'),rng.standard_normal(n))
    m=np.interp(np.arange(n)/sr,np.arange(0,walk+1,.17),rng.random(len(np.arange(0,walk+1,.17)))**2.2); mur+=x*m
mur=mur/np.std(mur)*.012; f=np.ones(n); f[-int(.25*sr):]=np.linspace(1,0,int(.25*sr)); f[:sr//3]=np.linspace(.2,1,sr//3); put('amb',mur*f,0)
for t0 in(.4,3.3,6.3,9.7,12.9,16.0,19.7,22.5):
    q=np.arange(int(.35*sr))/sr; F=rng.uniform(2600,4300); put('amb',sum(np.sin(2*np.pi*F*r*q)*np.exp(-q/(.05/r)) for r in(1,1.51,2.27)),t0,.007,rng.uniform(-.8,.8))
w=flt(nz(N/sr-walk),150,700); put('amb',w/np.std(w)*.010*np.minimum(1,np.arange(len(w))/(.4*sr)),walk)
for t0,F in((walk+.7,3100),(walk+2.9,3500),(walk+4.6,3000)):
    for j in range(3): q=np.arange(int(.09*sr))/sr; put('amb',np.sin(2*np.pi*(F*q+2600*q*q*(-1)**j))*np.sin(np.pi*q/.09),t0+j*.13,.012,.6)
# ---- foley
def step(t,g=.2,pan=0,hard=0):
    x=flt(nz(.12),60,900 if not hard else 2200)*env(int(.12*sr),.002,.03); put('sfx',x,t,g,pan); q=np.arange(int(.1*sr))/sr; put('sfx',np.sin(2*np.pi*75*q)*np.exp(-q/.025),t,g*.8,pan)
def cloth(t,d,g): n=int(d*sr); put('sfx',flt(nz(d),900,5000)*np.sin(np.pi*np.arange(n)/n)**2,t,g,.4)
def thud(t,g,f=95): q=np.arange(int(.25*sr))/sr; put('sfx',np.sin(2*np.pi*f*q)*np.exp(-q/.05)+flt(rng.standard_normal(len(q)),200,2500)*np.exp(-q/.018)*.7,t,g,.2)
a=st['s04']; step(a+.02,.16,.6,1); step(a+.28,.2,.5,1); step(a+.53,.17,.4,1)
q=np.arange(int(.25*sr))/sr; put('sfx',flt((((210*q+30*q*q)%1)*2-1)+rng.standard_normal(len(q))*.6,150,1600)*np.sin(np.pi*q/.25)**.6,st['s05']+.45,.05,.5)
cloth(st['s05']+.45,.5,.06); thud(st['s05']+.95,.17)
cloth(st['s06a']+.05,.25,.05); cloth(st['s06a']+.45,.3,.05); thud(st['s06a']+.75,.22,130)
cloth(st['s10']+.05,.55,.11); thud(st['s10']+.62,.08,180)
def whoosh(t,d,g): 
    n=int(d*sr); u=np.arange(n)/n; x=nz(d); put('sfx',flt(x,300,3500)*u**2*np.minimum(1,(1-u)*12),t,g)
whoosh(st['s11']-.25,.3,.10); q=np.arange(int(1.2*sr))/sr
for m in(76,83): put('sfx',np.sin(2*np.pi*hz(m)*q)*np.exp(-q/.35)*np.minimum(1,q/.005),st['s11']+.12,.035)
whoosh(walk-.5,.55,.12)
t=walk+.1; k=0
while t<st['s16']: step(t,.13,(-1)**k*.15,1); t+=8/15; k+=1
def blip(t,F,g=.05): q=np.arange(int(.09*sr))/sr; put('sfx',np.sign(np.sin(2*np.pi*F*q))*np.exp(-q/.03),t,g)
whoosh(st['s16']-.2,.25,.12); thud(st['s16']+.02,.28,60); blip(st['s16']+1.2,880,.02)
bus['sfx']=flt(bus['sfx'],None,11000)
# ---- the user's song: drop lands on the sneakers walking in, ducked under every line
import sys
song,_=sf.read(R+'/ref/song.wav'); DROP=float(sys.argv[1]); off=DROP-st['s04']; mus=np.zeros((N,2))
if off>=0: a=song[int(off*sr):]; mus[:min(N,len(a))]=a[:N]
else: k=int(-off*sr); a=song[:N-k]; mus[k:k+len(a)]=a
g=np.ones(N)
for s in TL['shots']:
    for l in s['lines']: a=s['start']/24+l['at']; g[int(max(0,a-.05)*sr):int((a+l['dur']+.05)*sr)]=.10 if 'off' in l['id'] else .2
g=sosfilt(butter(1,5,'lp',fs=sr,output='sos'),g); g[:int(.2*sr)]=np.maximum(g[:int(.2*sr)],0)
v=bus['vo']*1.3; f=.5*np.sqrt(np.mean(v[np.abs(v).max(1)>.02]**2))/np.sqrt(np.mean(mus**2))*1.55
mix=v+mus*(g*f)[:,None]+bus['sfx']*.9+bus['amb']*.6
T=int(TL['frames']/24*sr); mix=mix[:T]; mix[-int(.9*sr):]*=np.linspace(1,0,int(.9*sr))[:,None]
sf.write(R+'/mix_raw.wav',mix/np.abs(mix).max()*.9,sr); print('offset',off,'ganancia',f)
