import sys,os,math,json,numpy as np,cv2,soundfile as sf,re,unicodedata
from lp import wrap,Rig,R
from timeline import build
TL={s['id']:s for s in build()['shots']}
V={'a':(72,0,0),'e':(46,0,3),'i':(22,0,7),'o':(50,8,0),'u':(20,12,0),'y':(18,0,4)}
def mouth(shot,t):
    o=p=g=0; env=0
    for l in shot['lines']:
        u=t-l['at']
        if not 0<=u<=l['dur']: continue
        a,sr=sf.read(f"{R}/vo/{l['id']}.wav"); w=int(.045*sr); i=int(u*sr); pk=np.sqrt(np.mean(a**2))*1.6
        env=min(1,np.sqrt(np.mean(a[max(0,i-w):i+w]**2)+1e-9)/pk)
        s=''.join(c for c in unicodedata.normalize('NFD',l['text'].lower()) if c.isalpha()); s=re.sub('qu|gu(?=[ei])','k',s)
        W=[1.6 if c in 'aeiou' else .8 for c in s]; c=np.cumsum(W)/sum(W); k=int(np.searchsorted(c,min(.999,u/l['dur'])))
        ch=s[k]
        if ch in V: o,p,g=V[ch]
        elif ch in 'mbp': o,p,g=-6,0,0; env=1
        else:
            n=next((x for x in s[k:] if x in V),'e'); o,p,g=[z*.55 for z in V[n]]
    return np.array([o,p,g])*(env**.7),env
bl=lambda t,ts:max([max(0,1-abs(t-b)/.1) for b in ts]+[0])
ease=lambda t,a,b:(lambda x:x*x*(3-2*x))(min(1,max(0,(t-a)/(b-a))))
def acting(sid,t,e):
    s=math.sin; p=dict(yaw=1.2*s(t*1.1),pitch=.9*s(t*1.7+1)-1.8*e,roll=.8*s(t*.9+2)); b=[]
    def q(**k):
        for a,v in k.items(): p[a]=p.get(a,0)+v
    if sid=='s02': b=[.05]; q(brow=16*ease(t,.1,.4),roll=4*ease(t,.1,.5),smile=.25,pitch=2)
    if sid=='s03': b=[.75]; q(pitch=5*(ease(t,.15,.3)-ease(t,.35,.55)),yaw=4*ease(t,.6,1.0),smile=.3*ease(t,.8,1.3))
    if sid=='s06': r=1-ease(t,1.0,1.25); q(ey=-10*r,pitch=5*r,ex=3*s(t*8)*r,brow=18*ease(t,.55,.85)-6*ease(t,1.35,1.6),yaw=-3*ease(t,1.2,1.5),smile=.35*ease(t,2.2,2.6)); b=[1.15]
    if sid=='s07': b=[.08]; q(smile=.5,pitch=-2,roll=-4*ease(t,.1,.5),brow=8*ease(t,.1,.4))
    if sid=='s08': b=[.06]; q(brow=22*ease(t,.05,.35),yaw=-4*ease(t,.1,.5),pitch=-3*ease(t,.1,.5),smile=.45*ease(t,.7,1.2))
    if sid=='s09': b=[.12]; q(yaw=6*s(max(0,min(1,(t-.2)/.6))*2*math.pi))
    if sid=='s09c': b=[.35]; q(smile=.35*ease(t,.7,1.5),pitch=3*ease(t,.1,.5)-2*ease(t,.9,1.3),yaw=2)
    if sid=='s09b': b=[.3]; q(brow=20*ease(t,.2,.5),pitch=-3*ease(t,.2,.6))
    if sid=='s12': b=[.06]; q(roll=-5*ease(t,.1,.5),pitch=-2,brow=6)
    if sid=='s13': b=[.1]; q(pitch=5*(ease(t,.15,.3)-ease(t,.4,.6)),smile=.3)
    if sid=='s13b': b=[.2]; q(smile=.55*ease(t,.4,1.2),roll=-2*ease(t,.2,.8))
    if sid=='s14': d=ease(t,.15,.45); q(ey=-9*d,pitch=5*d,smile=.9*ease(t,.35,.8)); b=[.15]
    p['blink']=bl(t,b); return p
_c={}
def key(a,b,u):
    from rife import mid
    im=lambda n:cv2.imread(f'{R}/img/{n}.png')
    if (a,b,u) not in _c: _c[(a,b,u)]=im(a) if u<=0 else im(b) if u>=1 else mid(im(a),im(b),u)
    return _c[(a,b,u)]
def body(sid,i): # hand poses: list of (first frame, a, b) moves, each 4 frames long
    P={'s02':('C',[(1,'C2')]),'s07':('B',[(1,'B2')]),'s13':('L',[(2,'L2')]),'s06':('M',[(1,'D'),(16,'M'),(20,'E')])}
    if sid not in P: return None
    cur,mv=P[sid]
    for f,n in mv:
        if i<f: break
        if i<f+3: return key(cur,n,(.2,.5,.8)[i-f])
        cur=n
    return key(cur,cur,0)
def run(sid,W):
    S=TL[sid]; img=S['img']; r=Rig(W,img); os.makedirs(f'{R}/fr/{sid}',exist_ok=True)
    prev=np.zeros(3)
    for i in range(S['frames']//2):
        t=i/15; rr=r
        m,e=mouth(S,t+.03); m=.7*m+.3*prev; prev=m
        fn=f'{R}/fr/{sid}/{i:04d}.png'
        if os.path.exists(fn) and os.path.getsize(fn)>5e5 and cv2.imread(fn) is not None: continue
        p=acting(sid,t,e); p['open'],p['purse'],p['grin']=map(float,m)
        cv2.imwrite(f'{R}/fr/{sid}/{i:04d}.png',r.frame(p,body(sid,i))[0]); 
    open(f'{R}/fr/{sid}.ok','w'); print('done',sid,flush=True)
if __name__=='__main__':
    W=wrap(4); import torch; W.inference_cfg.flag_use_half_precision=True; W.inference_ctx=lambda:torch.autocast('cpu',dtype=torch.bfloat16)
    for s in sys.argv[1:]: run(s,W)
