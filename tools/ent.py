# put the original performance's melody back (PSOLA), keeping the user's own pitch centre
import parselmouth as pm,numpy as np,librosa,soundfile as sf,os
from parselmouth.praat import call
from lines4 import L
os.makedirs('vo5',exist_ok=True)
def pit(s): p=s.to_pitch(time_step=.01,pitch_floor=65,pitch_ceiling=300); return p.xs(),p.selected_array['frequency']
for k in L:
    y,sr=librosa.load(f'vo4/{k}.wav',sr=24000); s,_=librosa.load(f'v4/{k}.mp3',sr=24000); s,_=librosa.effects.trim(s,top_db=48)
    h=240; e=lambda a:np.log(librosa.feature.rms(y=a,frame_length=960,hop_length=h)[0]+1e-3); a,b=e(y),e(s)
    lag=max(range(-5,45),key=lambda d:np.corrcoef(a[max(0,d):][:min(len(a)-max(0,d),len(b)-max(0,-d))],b[max(0,-d):][:min(len(a)-max(0,d),len(b)-max(0,-d))])[0,1])
    Y=pm.Sound(y.astype(float),sr); ty,fy=pit(Y); ts,fs=pit(pm.Sound(s.astype(float),sr)); ts=ts+lag*.01
    v=fs>0; c0=max(0,lag*.01-.08); c1=min(len(y)/sr,lag*.01+len(s)/sr+.06)
    def save(o):
        o=o[int(c0*sr):int(c1*sr)].copy(); o[:240]*=np.linspace(0,1,240); o[-1200:]*=np.linspace(1,0,1200); sf.write(f'vo5/{k}.wav',o,sr); return len(o)/sr
    if k in('06_vos_a','08_vos_a') or v.sum()<8 or (fy>0).sum()<8: print(k,'lag',lag,save(y),'igual'); continue
    med=np.median(fy[fy>0])*(1.10 if 'jov' in k else 1.0); m=np.log2(fs[v]/np.median(fs[v]))*1.15; m=np.convolve(np.pad(m,2,'edge'),np.ones(5)/5,'valid'); m=np.clip(m,-.6,.6)
    man=call(Y,'To Manipulation',.01,65,300); pt=call(man,'Extract pitch tier'); call(pt,'Remove points between',0,Y.duration)
    for t,x in zip(ts[v],m):
        if 0<t<Y.duration: call(pt,'Add point',float(t),float(med*2**x))
    call([pt,man],'Replace pitch tier'); o=call(man,'Get resynthesis (overlap-add)').values[0]; d=save(o)
    _,fo=pit(pm.Sound(o,sr)); print(k,'lag',lag,'%.2fs'%d,'mediana %.0f rango(st) %.1f->%.1f orig %.1f'%(np.median(fo[fo>0]),12*np.std(np.log2(fy[fy>0])),12*np.std(np.log2(fo[fo>0])),12*np.std(np.log2(fs[v]))))
