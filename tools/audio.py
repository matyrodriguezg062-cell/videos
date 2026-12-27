import numpy as np,soundfile as sf,os
from scipy.signal import butter,sosfilt,fftconvolve
from timeline import build,R
sr=48000; TL=build(); N=int(TL['frames']/30*sr)+sr; st={s['id']:s['start']/30 for s in TL['shots']}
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
        a,_=sf.read(f"{R}/vo/{l['id']}.wav"); a=flt(a,75); a=a/np.sqrt(np.mean(a[np.abs(a)>.02]**2))*.13; a=np.tanh(a*1.6)/1.6
        who=l['id'].split('_')[1]; t=s['start']/30+l['at']; put('vo',a,t,1,P[who])
        if who!='off': put('vo',fftconvolve(a,ir),t+.012,.11,-P[who])
# ---- music: electric piano, then beat for the sunrise walk
hz=lambda m:440*2**((m-69)/12)
def ep(m,d,v=1):
    n=int(d*sr); t=np.arange(n)/sr; f=hz(m); mod=np.sin(2*np.pi*f*14*t)*np.exp(-t/.05)*.25+np.sin(2*np.pi*f*t)*np.exp(-t/.6)*.9*v
    x=np.sin(2*np.pi*f*t+mod)*np.exp(-t/1.7)*np.minimum(1,t/.004); x*=np.minimum(1,(n-np.arange(n))/(.08*sr)); return x*v*(1+.12*np.sin(2*np.pi*4.6*t))
def pad(m,d):
    n=int(d*sr); t=np.arange(n)/sr; x=sum(((hz(m)*k*t)%1)*2-1 for k in(1,1.004,.996)); return flt(x,None,900)*np.minimum(1,t/.8)*np.minimum(1,(d-t)/.8)/3
bt=60/76; bar=4*bt
C=[(45,[60,64,67,71]),(41,[57,60,64,67]),(48,[59,64,67,74]),(43,[59,62,65,69])]
walk=st['s15']; t=0; i=0
# restaurant part ends on the bar line that lands on the walk
start=walk-np.ceil(walk/bar)*bar
t=start
while t<N/sr-2:
    b,ch=C[i%4]; W=t>=walk-.01; end=t>=st['s16']+2.0
    if not end:
        for k,m in enumerate(ch): 
            if t+k*.02>=0: put('mus',ep(m,bar,.7),t+k*.02,.075,(k-1.5)*.25)
        pat=[(1.5,2),(2.5,3),(3,1)] if not W else [(.5,1),(1,2),(1.5,3),(2,1),(2.5,2),(3,3),(3.5,2)]
        for bb,k in pat:
            if t+bb*bt>=0: put('mus',ep(ch[k]+(12 if W else 0),1.6,.45),t+bb*bt,.06,.35 if k%2 else -.35)
        for m in ch[:3]:
            if t>=0: put('mus',pad(m,bar+.5),t,.022 if not W else .04,.3*(m%3-1))
        if t>=0:
            n=int(bar*sr); q=np.arange(n)/sr; put('mus',np.sin(2*np.pi*hz(b-12 if b>45 else b)*q)*np.minimum(1,q/.01)*np.exp(-q/1.6),t,.13)
        if W:
            for k in range(4):
                n=int(.3*sr); q=np.arange(n)/sr
                if k%2==0: put('mus',np.sin(2*np.pi*(45*q+18*(1-np.exp(-q/.03))*.1*10*.12))*np.exp(-q/.11),t+k*bt,.33)
                else: put('mus',flt(nz(.18),700,7000)*env(int(.18*sr),.001,.05),t+k*bt,.10)
                for h in(0,.5): put('mus',flt(nz(.05),7000)*env(int(.05*sr),.001,.014),t+(k+h)*bt,.045 if h else .03,.3)
    t+=bar;i+=1
for m in(48,60,64,67,71,76): put('mus',ep(m,4,.8),st['s16']+ (0 if m<61 else .03),.07)
# ---- ambience: restaurant murmur + cutlery, then early street
n=int(walk*sr); mur=np.zeros(n)
for k in range(9):
    f=rng.uniform(180,900); x=sosfilt(butter(2,[f*.8,f*1.25],'bp',fs=sr,output='sos'),rng.standard_normal(n))
    m=np.interp(np.arange(n)/sr,np.arange(0,walk+1,.17),rng.random(len(np.arange(0,walk+1,.17)))**2.2); mur+=x*m
mur=mur/np.std(mur)*.012; f=np.ones(n); f[-int(.25*sr):]=np.linspace(1,0,int(.25*sr)); f[:sr//3]=np.linspace(.2,1,sr//3); put('amb',mur*f,0)
for t0 in(.5,3.1,7.5,10.2,14.1,17.3,21.6,25.6,29.9):
    q=np.arange(int(.35*sr))/sr; F=rng.uniform(2600,4300); put('amb',sum(np.sin(2*np.pi*F*r*q)*np.exp(-q/(.05/r)) for r in(1,1.51,2.27)),t0,.007,rng.uniform(-.8,.8))
w=flt(nz(N/sr-walk),150,700); put('amb',w/np.std(w)*.010*np.minimum(1,np.arange(len(w))/(.4*sr)),walk)
for t0,F in((walk+.7,3100),(walk+2.9,3500),(walk+4.6,3000)):
    for j in range(3): q=np.arange(int(.09*sr))/sr; put('amb',np.sin(2*np.pi*(F*q+2600*q*q*(-1)**j))*np.sin(np.pi*q/.09),t0+j*.13,.012,.6)
# ---- foley
def step(t,g=.2,pan=0,hard=0):
    x=flt(nz(.12),60,900 if not hard else 2200)*env(int(.12*sr),.002,.03); put('sfx',x,t,g,pan); q=np.arange(int(.1*sr))/sr; put('sfx',np.sin(2*np.pi*75*q)*np.exp(-q/.025),t,g*.8,pan)
def cloth(t,d,g): n=int(d*sr); put('sfx',flt(nz(d),900,5000)*np.sin(np.pi*np.arange(n)/n)**2,t,g,.4)
def thud(t,g,f=95): q=np.arange(int(.25*sr))/sr; put('sfx',np.sin(2*np.pi*f*q)*np.exp(-q/.05)+flt(rng.standard_normal(len(q)),200,2500)*np.exp(-q/.018)*.7,t,g,.2)
step(.9,.12,-.3);step(1.35,.16,-.1)
a=st['s04']
for k in range(4): step(a+.05+k*.42,.10+.045*k,.7-.1*k)
q=np.arange(int(.3*sr))/sr; put('sfx',flt((((210*q+30*q*q)%1)*2-1)+rng.standard_normal(len(q))*.6,150,1600)*np.sin(np.pi*q/.3)**.6,st['s05']+.55,.05,.5)
cloth(st['s05']+.75,.7,.05); thud(st['s05']+1.3,.16)
thud(st['s06']+1.38,.22,130); cloth(st['s06']+1.0,.35,.05)
cloth(st['s10']+.3,.75,.10); thud(st['s10']+1.05,.08,180)
def whoosh(t,d,g): 
    n=int(d*sr); u=np.arange(n)/n; x=nz(d); put('sfx',flt(x,300,3500)*u**2*np.minimum(1,(1-u)*12),t,g)
whoosh(st['s11']-.25,.3,.10); q=np.arange(int(1.2*sr))/sr
for m in(76,83): put('sfx',np.sin(2*np.pi*hz(m)*q)*np.exp(-q/.35)*np.minimum(1,q/.005),st['s11']+.12,.035)
whoosh(walk-.5,.55,.12)
t=walk+.1; k=0
while t<st['s16']: step(t,.13,(-1)**k*.15,1); t+=8/15; k+=1
def blip(t,F,g=.05): q=np.arange(int(.09*sr))/sr; put('sfx',np.sign(np.sin(2*np.pi*F*q))*np.exp(-q/.03),t,g)
whoosh(st['s16']-.2,.25,.12); thud(st['s16']+.02,.28,60); blip(st['s16']+1.0,660,.03); blip(st['s16']+1.7,880,.035); blip(st['s16']+1.79,1320,.035)
bus['sfx']=flt(bus['sfx'],None,11000)
# ---- duck music under voice, fade, soft limit
e=np.abs(bus['vo']).max(1); e=sosfilt(butter(1,4,'lp',fs=sr,output='sos'),e); duck=1/(1+9*np.clip(e,0,1)); 
mix=bus['vo']*1.25+bus['mus']*duck[:,None]*.62+bus['sfx']+bus['amb']
T=int(TL['frames']/30*sr); mix=mix[:T]; mix[-int(.8*sr):]*=np.linspace(1,0,int(.8*sr))[:,None]
sf.write(R+'/mix_raw.wav',mix/np.abs(mix).max()*.9,sr)
for k,b in bus.items(): print(k,20*np.log10(np.sqrt(np.mean(b[:T]**2))+1e-9))
