"""Música original (MIDI -> FluidSynth). 20 compases exactos = bucle perfecto."""
import json, subprocess, numpy as np, mido
from scipy.io import wavfile
D=round(json.load(open("src/data/narration.json"))["duration"]*30)/30; BARS=20; BPM=BARS*4*60/D; TPB=480
ch=dict(gtr=(0,24,92),piz=(1,45,96),str=(2,48,70),bass=(3,38,96),taiko=(4,116,112),choir=(5,52,58),mar=(6,12,92),pno=(7,0,84),cello=(8,42,92),drm=(9,0,96))
ev=[]
def n(c,b,p,l,v):  # canal, tiempo en negras, nota, duración, velocidad
    ev.append((int(b*TPB),1,ch[c][0],p,int(v))); ev.append((int((b+l)*TPB)-6,0,ch[c][0],p,0))
Dm,Bb,Gm,A,F,C=[50,53,57],[46,50,53],[43,46,50],[45,49,52],[53,57,60],[48,52,55]
prog=[Dm,Dm,Gm,A, Dm,Bb, Dm,A, Dm,Bb,Gm, Dm,A, Dm,Bb,A, F,C, Gm,A]
for i,c in enumerate(prog):
    b=i*4; r=c[0]; hot=i in(2,3,6,7,8,9,10,13,14,15); lite=i in(16,17); sad=i==18; hook=i<2; sneaky=i in(11,12)
    if lite:   # la misma calle, de día
        for k in range(8): n("mar",b+k*.5,[c[0],c[1],c[2],c[0]+12][[0,2,1,3,2,3,1,2][k]]+12,.45,74+10*(k%2==0))
        for p in c: n("str",b,p+12,4,58)
        n("bass",b,r-12 if r>45 else r,1.4,74); n("bass",b+2,r-12 if r>45 else r,1.4,68)
        for k in range(4): n("drm",b+k+.5,42,.2,48)
        n("drm",b,36,.3,76); n("drm",b+2,36,.3,70); n("drm",b+3,37,.3,58); continue
    if sad:
        for p in c: n("pno",b,p+12,3.8,62)
        n("pno",b+1,c[2]+24,1,56); n("pno",b+2,c[1]+24,1,52); n("pno",b+3,c[0]+24,1,50)
        n("cello",b,r,4,74); [n("choir",b,p+12,4,50) for p in c]; continue
    seq=[0,2,1,2,3,2,1,2]; ar=[c[0],c[1],c[2],c[0]+12]
    for k in range(16):
        if hook and k%2: continue
        v=(92 if k%4==0 else 66)+(8 if hot else 0)
        n("piz" if not i in(4,5) else "gtr",b+k*.25,ar[seq[k%8]]+12,.22,v if not sneaky else v*.78)
    for p in c: n("str",b,p+(12 if hot else 0),4,74 if hot else 52)
    low=r-12 if r>45 else r
    for k in ([0,.75,1.5,2,2.75,3.5] if hot else [0,1.5,2.5]): n("bass",b+k,low,.45,96 if hot else 78)
    for k,v in ([(0,112),(.75,76),(1.5,96),(2,88),(2.75,80),(3.25,92),(3.5,100)] if hot else [(0,104),(2.5,76)]): n("taiko",b+k,38 if k in(0,2) else 45,.4,v)
    if hot or i in(4,5):
        for k in range(8): n("drm",b+k*.5,42,.1,54 if k%2 else 74)
        n("drm",b,36,.3,108); n("drm",b+2.5,36,.3,94); n("drm",b+1,38 if hot else 39,.3,96); n("drm",b+3,38 if hot else 39,.3,102)
    if hot: n("cello",b,r,4,84)
    if i in(3,7,10,12,15,19): # redoble hacia la siguiente sección
        for k in range(8): n("taiko",b+3+k/8,41,.1,60+k*8)
for b in(0,8,24,32,52,64): n("drm",b,49,2,92)
ev.sort(key=lambda e:(e[0],e[1])); m=mido.MidiFile(ticks_per_beat=TPB); tr=mido.MidiTrack(); m.tracks.append(tr)
tr.append(mido.MetaMessage("set_tempo",tempo=mido.bpm2tempo(BPM)))
for c,p,v in ch.values():
    if c!=9: tr.append(mido.Message("program_change",channel=c,program=p))
    tr.append(mido.Message("control_change",channel=c,control=7,value=v)); tr.append(mido.Message("control_change",channel=c,control=91,value=62))
last=0
for t,on,c,p,v in ev: tr.append(mido.Message("note_on" if on else "note_off",channel=c,note=p,velocity=min(127,v),time=t-last)); last=t
m.save("assets/musica.mid")
subprocess.run(["fluidsynth","-ni","-g","0.6","-r","48000","-F","/tmp/mus.wav","/usr/share/sounds/sf2/FluidR3_GM.sf2","assets/musica.mid"],check=True,capture_output=True)
sr,x=wavfile.read("/tmp/mus.wav"); x=x.astype(np.float32)/32768; N=round(D*sr)
y=np.zeros((N,2),np.float32); y[:min(N,len(x))]=x[:N]; tail=x[N:2*N]; y[:len(tail)]+=tail  # la cola reverbera sobre el inicio
wavfile.write("assets/musica.wav",sr,y/np.abs(y).max()*.8); print("bpm",round(BPM,2),"dur",D)
