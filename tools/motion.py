import cv2,numpy as np,os,sys,math
from rife import mid
from timeline import build,R
TL={s['id']:s for s in build()['shots']}; g=lambda n:cv2.imread(f'{R}/img/{n}.png')
def out(sid): os.makedirs(f'{R}/fr/{sid}',exist_ok=True); return lambda i,x:cv2.imwrite(f'{R}/fr/{sid}/{i:04d}.png',x)
def sit():
    w=out('s05'); A,B,C=g('F0'),g('F1'),g('F'); n=TL['s05']['frames']//2
    seq=[A]*10+[mid(A,B,.2),mid(A,B,.75)]+[B]*3+[mid(B,C,.25),mid(B,C,.7)]
    seq+=[C]*(n-len(seq)); [w(i,x) for i,x in enumerate(seq)]
def menu():
    w=out('s06'); D,M,E=g('D'),g('M'),g('E')
    for k,x in enumerate([mid(D,M,.25),mid(D,M,.75),M,M,mid(M,E,.3),mid(M,E,.75),E,E]): 
        if not os.path.exists(f'{R}/fr/s06/{15+k:04d}.png'): w(15+k,x)
def card():
    w=out('s10'); G,P=g('G').astype(np.float32),g('Gp').astype(np.float32); h,W=G.shape[:2]
    d=np.abs(G-P).max(2); hard=np.zeros((h,W),np.float32)
    cv2.fillPoly(hard,[np.int32([(0,125),(40,170),(75,265),(88,318),(145,350),(162,392),(160,430),(180,480),(298,472),(331,549),(154,577),(141,522),(118,500),(82,452),(62,472),(25,462),(12,420),(18,360),(0,335)])*2],1)
    near=cv2.dilate(hard,np.ones((151,151))); a=np.clip((cv2.GaussianBlur(d,(0,0),2)-28)/45,0,1)*near; a[:,560:]*=(np.arange(W-560)<130)
    a=np.maximum(a,cv2.GaussianBlur(hard,(0,0),1.5))[...,None]; n=TL['s10']['frames']//2
    for i in range(n):
        t=i/15; u=min(1,max(0,(t-.2)/.85)); u=1-(1-u)**3; dx,dy=-700*(1-u),-150*(1-u)
        M=np.float32([[1,0,dx],[0,1,dy]]); L=cv2.warpAffine(G,M,(W,h)); aa=cv2.warpAffine(a,M,(W,h))[...,None]
        w(i,(P*(1-aa)+L*aa).astype(np.uint8))
def walk():
    w=out('s15'); J,P=g('J').astype(np.float32),g('Jp').astype(np.float32); h,W=J.shape[:2]
    # sprite by difference against the clean plate, limited to the character + shadow area
    d=cv2.GaussianBlur(np.abs(J-P).max(2),(0,0),1.2); reg=np.zeros((h,W),np.float32)
    cv2.fillPoly(reg,[np.int32([(200,385),(265,385),(275,430),(300,500),(300,570),(275,590),(275,775),(262,836),(120,836),(195,690),(190,600),(160,610),(158,560),(172,460),(205,440)])*2],1)
    a=np.clip((d-26)/34,0,1)*reg; b=(a>.5).astype(np.uint8); b=cv2.morphologyEx(b,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8))
    body=np.zeros_like(reg); cv2.rectangle(body,(310,770),(590,1540),1,-1); c,_=cv2.findContours((b*body).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    f=np.zeros_like(reg); cv2.drawContours(f,c,-1,1,-1); a=np.maximum(a,cv2.GaussianBlur(cv2.erode(f,np.ones((3,3))),(0,0),1))
    sh=a.copy(); sh[:1330]=0; sh=cv2.morphologyEx(sh,cv2.MORPH_CLOSE,np.ones((61,5),np.uint8),borderType=cv2.BORDER_REPLICATE); a=np.maximum(a,sh)
    cx=462.0; n=TL['s15']['frames']//2+TL['s16']['frames']//2
    F=np.float32([[-1,0,2*cx],[0,1,0]]); J2,a2=cv2.warpAffine(J,F,(W,h)),cv2.warpAffine(a,F,(W,h))
    on=lambda I,al:np.clip(P*(1-al[...,None])+I*al[...,None],0,255).astype(np.uint8)
    A3=lambda al:np.repeat((al*255).astype(np.uint8)[...,None],3,2)
    pose={0:(J,a),4:(J2,a2)}
    for q in(1,2,3): pose[q]=(mid(on(J,a),on(J2,a2),q/4).astype(np.float32),mid(A3(a),A3(a2),q/4)[...,0]/255.)
    vx,vy=526.,742.
    for i in range(n):
        ph=(i%16)/16; z=math.exp(.055*i/15); bg=cv2.warpAffine(P,np.float32([[z,0,vx*(1-z)],[0,z,vy*(1-z)]]),(W,h))
        I,al=pose[round((.5-.5*math.cos(ph*2*math.pi))*4)]
        S=np.float32([[1,0,3*math.sin(ph*2*math.pi)],[0,1,7*(1-abs(math.sin(ph*2*math.pi)))]])
        aa=cv2.warpAffine(al.astype(np.float32),S,(W,h))[...,None]
        w(i,np.clip(bg*(1-aa)+cv2.warpAffine(I,S,(W,h))*aa,0,255).astype(np.uint8))
for s in sys.argv[1:]: globals()[s]()
