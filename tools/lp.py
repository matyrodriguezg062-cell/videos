import sys,os,time,json
R=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,R+'/LP')
import numpy as np,cv2,torch
from src.config.inference_config import InferenceConfig
from src.live_portrait_wrapper import LivePortraitWrapper
from src.utils.camera import get_rotation_matrix
CROP={'B':(463,472,600),'C':(457,300,560),'D':(441,470,600),'E':(441,470,600),'I':(441,470,600),'L':(367,441,560),'X':(545,730,1150)}
def wrap(threads=4):
    torch.set_num_threads(threads)
    w=R+'/w/liveportrait/'
    c=InferenceConfig(flag_force_cpu=True,flag_use_half_precision=False,
      checkpoint_F=w+'base_models/appearance_feature_extractor.pth',checkpoint_M=w+'base_models/motion_extractor.pth',
      checkpoint_G=w+'base_models/spade_generator.pth',checkpoint_W=w+'base_models/warping_module.pth',
      checkpoint_S=w+'retargeting_models/stitching_retargeting_module.pth')
    return LivePortraitWrapper(c)
class Rig:
    def __init__(s,W,name,flip=False):
        s.W=W; im=cv2.imread(f'{R}/img/{name}.png'); cx,cy,sz=CROP[name]
        s.im=im; s.sz=sz; s.M=np.float32([[512/sz,0,256-cx*512/sz],[0,512/sz,256-cy*512/sz]])
        s.Mi=cv2.invertAffineTransform(s.M)
        crop=cv2.warpAffine(im,s.M,(512,512),flags=cv2.INTER_AREA if sz>512 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        I=W.prepare_source(cv2.resize(crop,(256,256),interpolation=cv2.INTER_AREA)[:,:,::-1])
        s.i=W.get_kp_info(I); s.f=W.extract_feature_3d(I)
        s.xs=W.transform_keypoint(s.i); s.R0=get_rotation_matrix(s.i['pitch'],s.i['yaw'],s.i['roll'])
        m=np.zeros((512,512),np.float32); cv2.rectangle(m,(50,50),(462,462),1,-1); m=cv2.GaussianBlur(m,(0,0),18)
        s.m=cv2.warpAffine(m,s.Mi,(im.shape[1],im.shape[0]))[...,None]
        s.dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
        s.base=s._gen(s.xs) # neutral reconstruction, to keep source detail through a residual
        s.res=im.astype(np.float32)-s.paste(s.base)
    def _gen(s,xd):
        return s.W.parse_output(s.W.warp_decode(s.f,s.xs,xd)['out'])[0][:,:,::-1]
    def paste(s,o): return cv2.warpAffine(o,s.Mi,(s.im.shape[1],s.im.shape[0]),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    def frame(s,p,body=None):
        g=lambda k:float(p.get(k,0))
        d=s.i['exp'].clone(); 
        ex,ey=g('ex'),g('ey')
        d[0,11,0]+=ex*(.0007 if ex>0 else .001); d[0,15,0]+=ex*(.001 if ex>0 else .0007)
        b=-ey/2; d[0,11,1]+=-.001*ey-.001*b; d[0,13,1]+=b*.0003; d[0,15,1]+=-.001*ey-.001*b; d[0,16,1]+=b*.0003
        sm=g('smile')
        for k,a,v in((20,1,-.01),(14,1,-.02),(17,1,.0065),(17,2,.003),(13,1,-.00275),(16,1,-.00275),(3,1,-.0035),(7,1,-.0035)): d[0,k,a]+=sm*v
        e=g('brow')
        if e>0: d[0,1,1]+=e*.001; d[0,2,1]-=e*.001
        else: d[0,1,0]-=e*.001; d[0,2,0]+=e*.001; d[0,1,1]+=e*.0003; d[0,2,1]-=e*.0003
        d[0,19,0]+=g('pout')
        v=g('purse'); d[0,14,1]+=v*.001; d[0,3,1]-=v*.0005; d[0,7,1]-=v*.0005; d[0,17,2]-=v*.0005
        v=g('grin'); d[0,20,2]-=v*.001; d[0,20,1]-=v*.001; d[0,14,1]-=v*.001
        v=g('open'); d[0,19,1]+=v*.001; d[0,19,2]+=v*.0001; d[0,17,1]-=v*.0001
        bl=g('blink') # 0..1
        if bl>0: # eye module needs landmark ratios: assume open ratio .35
            de=s.W.retarget_eye(s.xs,torch.tensor([[.35,.35,.35*(1-bl)]]).float())
        else: de=0
        Rn=get_rotation_matrix(s.i['pitch']+g('pitch'),s.i['yaw']+g('yaw'),s.i['roll']+g('roll'))
        x=s.i['scale'][...,None]*(s.i['kp']@Rn+d)+torch.cat([s.i['t'][:,None,:2],torch.zeros(1,1,1)],-1)
        x=x+de
        x=s.W.stitching(s.xs,x)
        o=s._gen(x)
        # carry the source's fine detail along with the motion
        G=lambda a:cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_BGR2GRAY)
        fl=cv2.GaussianBlur(s.dis.calc(G(o),G(s.base),None),(0,0),4)*(s.sz/512)
        H,W=s.im.shape[:2]; fl=cv2.warpAffine(fl,s.Mi,(W,H)); gy,gx=np.mgrid[0:H,0:W].astype(np.float32)
        res=cv2.remap(s.res.astype(np.float32),gx+fl[...,0],gy+fl[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        body=s.im if body is None else body
        out=body*(1-s.m)+(s.paste(o)+res)*s.m
        return np.clip(out,0,255).astype(np.uint8),o
if __name__=='__main__':
    W=wrap(); W.inference_cfg.flag_use_half_precision=True; W.inference_ctx=lambda:torch.autocast('cpu',dtype=torch.bfloat16); rows=[]
    T=[{},{'open':72},{'purse':12,'open':20},{'blink':1},{'smile':1},{'yaw':10,'pitch':-5},{'brow':25}]
    for n in sys.argv[1:]:
        r=Rig(W,n); t=time.time(); rows.append(np.hstack([cv2.resize(cv2.warpAffine(r.frame(p)[0],r.M,(512,512)),(300,300)) for p in T])); print(n,(time.time()-t)/len(T),r.i['yaw'],r.i['pitch'],flush=True)
    cv2.imwrite(R+'/t.jpg',np.vstack(rows))
