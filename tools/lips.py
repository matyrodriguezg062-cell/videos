# lip sync on top of moving footage: every frame is its own source, only lips are re-driven
import sys,os,cv2,torch,numpy as np,json
from lp import wrap,get_rotation_matrix,R
import faces5 as F
from tl5 import build
TL={s['id']:s for s in build()['shots']}
C={'s02':(457,300,560),'s03':(463,455,600),'s07':(463,455,600),'s06b':(441,455,640),'s08':(441,455,640),'s12':(441,455,640),'s09':(367,441,560),'s13':(367,441,560),'s09c':(480,730,1000),'s13b':(480,730,1000)}
LIP=[6,12,14,17,19,20]
def run(W,sid,src,out):
    S=TL[sid]; k=512/941; cx,cy,sz=[v*k for v in C[sid]]; os.makedirs(out,exist_ok=True)
    M=np.float32([[512/sz,0,256-cx*512/sz],[0,512/sz,256-cy*512/sz]]); Mi=cv2.invertAffineTransform(M)
    m=np.zeros((512,512),np.float32); cv2.rectangle(m,(50,50),(462,462),1,-1); m=cv2.GaussianBlur(m,(0,0),18)
    dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); G=lambda a:cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_BGR2GRAY)
    e0=None; prev=np.zeros(3); w=0
    n=len(os.listdir(src))
    for i in range(min(S['frames'],n)):
        im=cv2.imread(f'{src}/{i:04d}.png'); t=i/24; h,wd=im.shape[:2]
        talk=any(l['at']-.12<=t<=l['at']+l['dur']+.12 for l in S['lines']); w=min(1,w+.34) if talk else max(0,w-.34)
        if w<=0 and e0 is not None: cv2.imwrite(f'{out}/{i:04d}.png',im); continue
        crop=cv2.warpAffine(im,M,(512,512),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        I=W.prepare_source(cv2.resize(crop,(256,256),interpolation=cv2.INTER_AREA)[:,:,::-1]); q=W.get_kp_info(I)
        if e0 is None: e0=q['exp'].clone()
        if w<=0: cv2.imwrite(f'{out}/{i:04d}.png',im); continue
        f=W.extract_feature_3d(I); xs=W.transform_keypoint(q)
        mo,env=F.mouth(S,t+.02); mo=.75*mo+.25*prev; prev=mo; o,p,g=mo*w
        d=q['exp'].clone(); d[0,LIP]=(1-w)*d[0,LIP]+w*e0[0,LIP]
        d[0,14,1]+=p*.001; d[0,3,1]-=p*.0005; d[0,7,1]-=p*.0005; d[0,17,2]-=p*.0005
        d[0,20,2]-=g*.001; d[0,20,1]-=g*.001; d[0,14,1]-=g*.001
        d[0,19,1]+=o*.001; d[0,19,2]+=o*.0001; d[0,17,1]-=o*.0001
        Rm=get_rotation_matrix(q['pitch'],q['yaw'],q['roll'])
        x=q['scale'][...,None]*(q['kp']@Rm+d)+torch.cat([q['t'][:,None,:2],torch.zeros(1,1,1)],-1); x=W.stitching(xs,x)
        gen=lambda z:W.parse_output(W.warp_decode(f,xs,z)['out'])[0][:,:,::-1]
        a,b=gen(x),gen(xs); fl=cv2.GaussianBlur(dis.calc(G(a),G(b),None),(0,0),4)
        gy,gx=np.mgrid[0:512,0:512].astype(np.float32); res=cv2.remap(crop.astype(np.float32)-b,gx+fl[...,0],gy+fl[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        z=np.clip(a+res,0,255).astype(np.float32); mm=cv2.warpAffine(m,Mi,(wd,h))[...,None]
        cv2.imwrite(f'{out}/{i:04d}.png',np.clip(im*(1-mm)+cv2.warpAffine(z,Mi,(wd,h),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)*mm,0,255).astype(np.uint8))
    print('labios',sid,flush=True)
if __name__=='__main__':
    W=wrap(4); W.inference_cfg.flag_use_half_precision=True; W.inference_ctx=lambda:torch.autocast('cpu',dtype=torch.bfloat16)
    for a in sys.argv[1:]: s,seed=a.split(':'); run(W,s,f'lt/{s}_{seed}',f'ld/{s}')
