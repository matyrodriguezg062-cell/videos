import numpy as np,soundfile as sf,torch,librosa,json,subprocess,glob,re,unicodedata,difflib
from chatterbox.vc import ChatterboxVC
from faster_whisper import WhisperModel
torch.set_num_threads(4); m=ChatterboxVC.from_local('w/cb','cpu'); se=m.s3gen.speaker_encoder
A=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4); T=json.load(open('vo/lines.json'))
nr=lambda s:re.sub('[^a-z ]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()).strip()
def emb(y): v=se.inference([torch.tensor(np.tile(y,4)[:48000])]); v=v[0] if isinstance(v,(tuple,list)) else v; return torch.nn.functional.normalize(v.flatten().float(),dim=0)
ref=emb(librosa.load('ref/me_clean.wav',sr=16000)[0]); best={}
def trim(y,thr=-48):
    f=int(.01*24000); e=np.array([np.sqrt(np.mean(y[i:i+f]**2)) for i in range(0,len(y)-f,f)]); k=np.where(e>e.max()*10**(thr/20*.75))[0]
    a,b=max(0,k[0]*f-960),min(len(y),(k[-1]+1)*f+1900); z=y[a:b].copy(); z[:240]*=np.linspace(0,1,240); z[-960:]*=np.linspace(1,0,960); return z
G=[[k for k in T if '_vos' in k],[k for k in T if '_jov' in k],[k for k in T if '_off' in k]]
for g in G:
    x=[np.zeros(6000)];pos={};n=6000
    for k in g: y=sf.read(f'v2/{k}.wav')[0]; y=y/np.abs(y).max()*.7; pos[k]=(n,n+len(y)); x+=[y,np.zeros(4800)]; n+=len(y)+4800
    sf.write('cat.wav',np.concatenate(x),24000)
    for seed in range(3):
        torch.manual_seed(seed); w=m.generate('cat.wav',target_voice_path='ref/me_clean.wav').squeeze().numpy()
        for k,(a,b) in pos.items():
            y=trim(w[a:b+2400]); y16=librosa.resample(y.astype('float32'),orig_sr=24000,target_sr=16000)
            t=' '.join(s.text for s in A.transcribe(np.pad(y16,8000),language='es')[0]); q=difflib.SequenceMatcher(None,nr(t),nr(T[k])).ratio(); s=float(ref@emb(y16))
            if k not in best or q+.5*s>best[k][0]: best[k]=(q+.5*s,q,s,t,y)
for k,(c,q,s,t,y) in sorted(best.items()):
    sf.write('x.wav',y,24000); f='asetrate=24000*1.13,aresample=48000,atempo=0.95' if 'jov' in k else 'aresample=48000'
    subprocess.run(['ffmpeg','-v','error','-y','-i','x.wav','-af',f,'-ar','48000',f'vo/{k}.wav']); print(k,'txt %.2f voz %.2f dur %.2f'%(q,s,len(y)/24000),t,flush=True)
