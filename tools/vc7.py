# whole phrases, no stitching or time-stretch; pick takes that keep the original intonation
import numpy as np,soundfile as sf,torch,librosa,re,unicodedata,difflib,os
from chatterbox.vc import ChatterboxVC
from faster_whisper import WhisperModel
from lines4 import L
torch.set_num_threads(4); os.makedirs('vo4',exist_ok=True); m=ChatterboxVC.from_local('w/cb','cpu'); se=m.s3gen.speaker_encoder
A=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
nr=lambda s:re.sub('[^a-z ]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()).strip()
def emb(y): v=se.inference([torch.tensor(np.tile(y,4)[:48000])]); v=v[0] if isinstance(v,(tuple,list)) else v; return torch.nn.functional.normalize(v.flatten().float(),dim=0)
def f0(y): return librosa.pyin(y,fmin=60,fmax=350,sr=16000)[0]
ref=emb(librosa.load('ref/me_clean.wav',sr=16000)[0])
for k,(_,_,txt) in L.items():
    s,_=librosa.load(f'v4/{k}.mp3',sr=24000); s,_=librosa.effects.trim(s,top_db=48); s=np.concatenate([np.zeros(7200),s/np.abs(s).max()*.8,np.zeros(9600)]); sf.write('cat.wav',s,24000)
    fs=f0(librosa.resample(s,orig_sr=24000,target_sr=16000)); best=None
    for seed in range(4):
        torch.manual_seed(seed); y=m.generate('cat.wav',target_voice_path='ref/me_clean.wav').squeeze().numpy(); y16=librosa.resample(y,orig_sr=24000,target_sr=16000).astype('float32')
        fy=f0(y16); n=min(len(fs),len(fy)); q=~np.isnan(fs[:n])&~np.isnan(fy[:n]); c=float(np.corrcoef(np.log(fs[:n][q]),np.log(fy[:n][q]))[0,1]) if q.sum()>5 else 0
        t=' '.join(x.text for x in A.transcribe(y16,language='es')[0]); tx=difflib.SequenceMatcher(None,nr(t),nr(txt)).ratio(); sp=float(ref@emb(librosa.effects.trim(y16,top_db=40)[0])); sc=tx+.4*c+.4*sp
        if best is None or sc>best[0]: best=(sc,tx,c,sp,np.nanstd(fs),np.nanstd(fy),t,y)
    y,_=librosa.effects.trim(best[7],top_db=44); y[:120]*=np.linspace(0,1,120); y[-480:]*=np.linspace(1,0,480); sf.write(f'vo4/{k}.wav',y,24000)
    print('%s dur %.2f txt %.2f enton %.2f voz %.2f rango %.0f->%.0f |%s'%(k,len(y)/24000,*best[1:6],best[6]),flush=True)
