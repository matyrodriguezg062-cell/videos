import torch,sys,json,time,numpy as np,cv2,os
from PIL import Image
from diffusers import LTXConditionPipeline,LTXVideoTransformer3DModel,AutoencoderKLLTXVideo,FlowMatchEulerDiscreteScheduler
from diffusers.pipelines.ltx.pipeline_ltx_condition import LTXVideoCondition
torch.set_num_threads(4); D=torch.bfloat16; F='w/ltx/ltx.safetensors'; C='Lightricks/LTX-Video-0.9.5'
def pipe():
    t=LTXVideoTransformer3DModel.from_single_file(F,config=C,subfolder='transformer',torch_dtype=D)
    v=AutoencoderKLLTXVideo.from_single_file(F,config=C,subfolder='vae',torch_dtype=D)
    s=FlowMatchEulerDiscreteScheduler.from_pretrained(C,subfolder='scheduler')
    p=LTXConditionPipeline(scheduler=s,vae=v,text_encoder=None,tokenizer=None,transformer=t); p.set_progress_bar_config(disable=True); return p
def run(p,emb,conds,W,H,N,seed,out,steps=(1000,993.7,987.5,981.2,975,909.4,725,421.9),noise=.0):
    c=[LTXVideoCondition(image=Image.open(f).convert('RGB').resize((W,H),Image.LANCZOS),frame_index=i,strength=s) for f,i,s in conds]
    e,m=emb; t=time.time()
    r=p(conditions=c,prompt_embeds=e.to(D),prompt_attention_mask=m,width=W,height=H,num_frames=N,frame_rate=24,timesteps=list(steps),guidance_scale=1,image_cond_noise_scale=noise,decode_timestep=.05,decode_noise_scale=.025,generator=torch.Generator().manual_seed(seed),output_type='np').frames[0]
    os.makedirs(out,exist_ok=True)
    for i,x in enumerate(r): cv2.imwrite(f'{out}/{i:04d}.png',(x[:,:,::-1]*255).round().astype(np.uint8))
    print(out,len(r),'%.0fs'%(time.time()-t),flush=True)
if __name__=='__main__':
    p=pipe(); e=torch.load('w/ltx/p_test.pt')['t']
    run(p,e,[('img2/Bp.png',0,1.0)],448,800,41,1,'lt/t1')
    run(p,e,[('img2/Bp.png',0,1.0)],576,1024,41,2,'lt/t2')
