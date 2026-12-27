import onnxruntime as o,numpy as np,cv2,os
R=os.path.dirname(os.path.abspath(__file__))
so=o.SessionOptions(); so.intra_op_num_threads=int(os.environ.get('T','4'))
S=o.InferenceSession(R+'/w/rife.onnx',so)
def mid(a,b,t):
    h,w=a.shape[:2]; H,W=-(-h//64)*64,-(-w//64)*64
    p=lambda x:(cv2.copyMakeBorder(x,0,H-h,0,W-w,cv2.BORDER_REPLICATE)[:,:,::-1].transpose(2,0,1)[None]/255).astype(np.float32)
    r=S.run(None,{'img0':p(a),'img1':p(b),'timestep':np.array([t],np.float32)})[0][0]
    return (np.clip(r.transpose(1,2,0)[:h,:w,::-1],0,1)*255).astype(np.uint8)
