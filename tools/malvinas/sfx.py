import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
sr=44100; rng=np.random.default_rng(3)
def env(n,a=0.005,r=0.2):
    t=np.arange(n)/sr; e=np.minimum(1,t/a)*np.exp(-t/r); return e
def bp(x,lo,hi): return sosfilt(butter(2,[lo,hi],btype='band',fs=sr,output='sos'),x)
def lp(x,f): return sosfilt(butter(2,f,btype='low',fs=sr,output='sos'),x)
def hp(x,f): return sosfilt(butter(2,f,btype='high',fs=sr,output='sos'),x)
def norm(x,p=0.9): return x/np.max(np.abs(x))*p
def save(n,x): sf.write(f"sfx/{n}.wav",norm(x).astype(np.float32),sr)
# whoosh: noise with sweeping bandpass
n=int(0.45*sr); noise=rng.standard_normal(n); out=np.zeros(n); blk=512
for i in range(0,n,blk):
    f=300+3500*np.sin(np.pi*i/n)**2
    out[i:i+blk]=bp(noise[i:i+blk],f*0.6,f*1.4)
shape=np.sin(np.pi*np.arange(n)/n)**2
save("whoosh",lp(out*shape,6000))
# pop
t=np.arange(int(0.12*sr))/sr; f=900*np.exp(-t*30)+300
save("pop",np.sin(2*np.pi*np.cumsum(f)/sr)*env(len(t),0.001,0.03))
# stamp thud
t=np.arange(int(0.35*sr))/sr
thud=np.sin(2*np.pi*np.cumsum(120*np.exp(-t*8)+50)/sr)*env(len(t),0.001,0.08)
slap=hp(rng.standard_normal(len(t)),1500)*env(len(t),0.0005,0.015)
save("stamp",thud+0.6*slap)
# ding
t=np.arange(int(1.0*sr))/sr
d=sum(a*np.sin(2*np.pi*f*t) for f,a in [(1318,1),(2637,.4),(3951,.15)])*env(len(t),0.002,0.35)
save("ding",d)
# rimshot ba-dum-tss
def drum(f0,dur,dec):
    t=np.arange(int(dur*sr))/sr
    return np.sin(2*np.pi*np.cumsum(f0*(1+np.exp(-t*40)))/sr)*env(len(t),0.001,dec)+0.3*bp(rng.standard_normal(len(t)),1000,5000)*env(len(t),0.001,0.03)
out=np.zeros(int(1.4*sr))
for start,x in [(0,drum(180,0.25,0.08)),(0.17,drum(130,0.3,0.1))]:
    s=int(start*sr); out[s:s+len(x)]+=x
c=int(0.38*sr); L=int(1.0*sr); cym=hp(rng.standard_normal(L),5000)*env(L,0.001,0.35)
out[c:c+L]+=0.7*cym
save("rimshot",out)
# tick (typewriter)
t=np.arange(int(0.03*sr)); save("tick",hp(rng.standard_normal(len(t)),2500)*env(len(t),0.0003,0.006))
# record scratch
n=int(0.5*sr); t=np.arange(n)/sr; f=800+600*np.sin(2*np.pi*6*t)
x=bp(rng.standard_normal(n),500,4000)*(0.5+0.5*np.sin(2*np.pi*np.cumsum(f)/sr))*env(n,0.005,0.25)
save("scratch",x)
print("ok")
