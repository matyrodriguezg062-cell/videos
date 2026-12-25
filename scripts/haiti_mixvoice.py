"""Une las frases, comprime pausas internas y deja marcas absolutas en src/haiti-words.json."""
import json, pathlib, subprocess, sys, numpy as np
from scipy.io import wavfile
src=pathlib.Path(sys.argv[1]); root=pathlib.Path(__file__).parent.parent
SR=48000; MAXGAP=.20; LINEGAP=.13; HEAD=.05
out=[np.zeros(int(HEAD*SR),np.float32)]; t=HEAD; lines=[]
for l in json.loads((src/"words.json").read_text()):
    raw=subprocess.run(["ffmpeg","-v","error","-i",src/f'{l["id"]}.mp3',"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout
    a=np.frombuffer(raw,np.float32)
    win=int(.01*SR); n=len(a)//win
    loud=np.sqrt((a[:n*win].reshape(n,win)**2).mean(1))>.006
    idx=np.flatnonzero(loud); keep=[]; # tramos con voz (con margen)
    segs=[]; s=p=idx[0]
    for i in idx[1:]:
        if i-p>MAXGAP*100: segs.append((s,p+1)); s=i
        p=i
    segs.append((s,p+1))
    m=MAXGAP/2; mp=[]; pos=0
    for k,(s,e) in enumerate(segs):
        x0=max(0,s*.01-(.03 if k==0 else m)); x1=min(len(a)/SR,e*.01+(.04 if k==len(segs)-1 else m))
        seg=a[int(x0*SR):int(x1*SR)].copy(); f=int(.006*SR); seg[:f]*=np.linspace(0,1,f); seg[-f:]*=np.linspace(1,0,f)
        out.append(seg); mp.append((x0,x1,pos)); pos+=len(seg)/SR
    def conv(x):
        for x0,x1,p0 in mp:
            if x<=x1: return round(t+p0+max(0,x-x0),3)
        return round(t+pos,3)
    lines.append({"id":l["id"],"text":l["text"],"start":round(t,3),"end":round(t+pos,3),"words":[{"w":w["w"],"s":conv(w["s"]),"e":conv(w["e"])} for w in l["words"]]})
    t+=pos; out.append(np.zeros(int(LINEGAP*SR),np.float32)); t+=LINEGAP
v=np.concatenate(out); v=v/np.abs(v).max()*.9
wavfile.write(sys.argv[2],SR,v)
(root/"src/haiti-words.json").write_text(json.dumps(lines,ensure_ascii=False,indent=1))
for l in lines: print(l["id"],l["start"],l["end"],[(w["w"],w["s"]) for w in l["words"]])
print("total",t)
