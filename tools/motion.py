import cv2,numpy as np,os,sys,math
from rife import mid
from timeline import build,R
TL={s['id']:s for s in build()['shots']}; g=lambda n:cv2.imread(f'{R}/img/{n}.png')
def out(sid): os.makedirs(f'{R}/fr/{sid}',exist_ok=True); return lambda i,x:cv2.imwrite(f'{R}/fr/{sid}/{i:04d}.png',x)
def matte(a,b,reg,lo=20,hi=45,fillto=9999):
    d=cv2.GaussianBlur(np.abs(a-b).max(2),(0,0),1); al=np.clip((d-lo)/(hi-lo),0,1)*reg
    k=cv2.morphologyEx((al>.5).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); k[fillto:]=0
    k=cv2.copyMakeBorder(k,2,2,2,2,cv2.BORDER_REPLICATE); c,_=cv2.findContours(k,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); f=np.zeros(k.shape,np.float32)
    cv2.drawContours(f,[x for x in c if cv2.contourArea(x)>4000],-1,1,-1); f=cv2.GaussianBlur(cv2.erode(f,np.ones((3,3))),(0,0),1)[2:-2,2:-2]
    return f,al
def poly(sh,p): r=np.zeros(sh,np.float32); cv2.fillPoly(r,[np.int32(p)],1); return r
def sit():
    w=out('s05'); A,B,C=g('F0'),g('F1'),g('F'); n=TL['s05']['frames']//2
    seq=[A]*4+[mid(A,B,.15),mid(A,B,.4),mid(A,B,.75),B,B,mid(B,C,.2),mid(B,C,.5),mid(B,C,.8)]
    seq+=[C]*(n-len(seq)); [w(i,x) for i,x in enumerate(seq[:n])]
def legs():
    w=out('s04'); G,P=g('N').astype(np.float32),g('Np').astype(np.float32); h,W=G.shape[:2]
    f,al=matte(G,P,poly((h,W),[(700,0),(941,0),(941,1672),(650,1672),(480,1300),(430,1040),(650,1000),(690,400)]),fillto=1285)
    al=cv2.GaussianBlur(al,(0,0),2); al[:1240]=0; a=np.maximum(f,al)
    for i in range(TL['s04']['frames']//2):
        u=min(1,i/8); u=1-(1-u)**2; dx=300*(1-u); dy=-14*abs(math.sin(u*2*math.pi))
        M=np.float32([[1,0,dx],[0,1,dy]]); aa=cv2.warpAffine(a,M,(W,h),borderMode=cv2.BORDER_CONSTANT)[...,None]
        w(i,(P*(1-aa)+cv2.warpAffine(G,M,(W,h))*aa).astype(np.uint8))
def card():
    w=out('s10'); G,P=g('G').astype(np.float32),g('Gp').astype(np.float32); h,W=G.shape[:2]
    f,_=matte(G,P,poly((h,W),[(0,200),(200,230),(560,900),(690,900),(690,1190),(0,1190)]),25,50); n=TL['s10']['frames']//2
    for i in range(n):
        t=i/15; u=min(1,max(0,(t-.05)/.6)); u=1-(1-u)**3; M=np.float32([[1,0,-720*(1-u)],[0,1,-120*(1-u)]])
        aa=cv2.warpAffine(f,M,(W,h))[...,None]; S=cv2.warpAffine(cv2.GaussianBlur(f,(0,0),9),np.float32([[1,0,M[0,2]+8],[0,1,M[1,2]+14]]),(W,h))[...,None]*.28
        w(i,(P*(1-S)*(1-aa)+cv2.warpAffine(G,M,(W,h))*aa).astype(np.uint8))
def walk():
    os.makedirs(f'{R}/fr2/s15',exist_ok=True); w=lambda i,x:cv2.imwrite(f'{R}/fr2/s15/{i:04d}.png',x); J,P=g('J').astype(np.float32),g('Jp').astype(np.float32); h,W=J.shape[:2]
    a,_=matte(J,P,poly((h,W),[(400,765),(530,765),(600,900),(600,1120),(560,1300),(540,1545),(455,1545),(455,1428),(392,1425),(385,1250),(320,1210),(320,1050),(370,900)]))
    _,sh=matte(J,P,poly((h,W),[(395,1405),(545,1405),(545,1672),(225,1672)])); sh=cv2.GaussianBlur(sh,(0,0),3); q=(sh>.9)&(a<.01)
    ratio=np.median(J[q]/np.maximum(P[q],1),0); print('shadow ratio',ratio)
    cx=467.; F=np.float32([[-1,0,2*cx],[0,1,0]]); J2,a2=cv2.warpAffine(J,F,(W,h)),cv2.warpAffine(a,F,(W,h))
    on=lambda I,al:np.clip(P*(1-al[...,None])+I*al[...,None],0,255).astype(np.uint8)
    A3=lambda al:np.repeat((al*255).astype(np.uint8)[...,None],3,2)
    pose={0:(J,a),8:(J2,a2)}
    for q in range(1,8): pose[q]=(mid(on(J,a),on(J2,a2),q/8).astype(np.float32),mid(A3(a),A3(a2),q/8)[...,0]/255.)
    vx,vy=517.,868.; n=TL['s15']['frames']+TL['s16']['frames']
    for i in range(n):
        ph=(i%32)/32; z=math.exp(.07*i/30); bg=cv2.warpAffine(P,np.float32([[z,0,vx*(1-z)],[0,z,vy*(1-z)]]),(W,h))
        s=math.sin(ph*2*math.pi); k=1+.05*s; m=cv2.warpAffine(sh,np.float32([[k,0,440*(1-k)],[0,1,0]]),(W,h),borderMode=cv2.BORDER_REPLICATE)[...,None]; bg=bg*(1-m*(1-ratio))
        I,al=pose[round((.5-.5*math.cos(ph*2*math.pi))*8)]
        S=np.float32([[1,0,3*s],[0,1,7*(1-abs(s))]]); aa=cv2.warpAffine(al.astype(np.float32),S,(W,h))[...,None]
        w(i,np.clip(bg*(1-aa)+cv2.warpAffine(I,S,(W,h))*aa,0,255).astype(np.uint8))
for s in sys.argv[1:]: globals()[s]()
