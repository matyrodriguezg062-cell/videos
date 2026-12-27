# Single source of truth for shots and lines. Times in seconds; output fps 30, animation fps 15.
import json,soundfile as sf,os
R=os.path.dirname(os.path.abspath(__file__))
D=lambda k:sf.info(f'{R}/vo/{k}.wav').duration
# (shot id, image, lead-in, [(line, gap after)], tail) ; silent shots give a fixed duration in lead-in
S=[('s01','A',.9,[],0),
('s02','C',.15,[('01_mozo',0)],.2),
('s03','B',.2,[('02_vos_a',.12),('02_vos_b',0)],.12),
('s04','N',.2,[('02_vos_c',0)],.3),
('s05','F',1.5,[],0),
('s06','D',1.6,[('03_jov',0)],.2),
('s07','B',.12,[('04_vos',0)],.15),
('s08','E',.15,[('05_jov',0)],.2),
('s09','L',.3,[('06_vos_a',0)],.2),
('s09c','X',.12,[('06_vos_b',0)],.3),
('s09b','E',.8,[],0),
('s10','G',1.2,[],0),
('s11','H',1.1,[],0),
('s12','I',.12,[('07_jov',0)],.15),
('s13','L',.2,[('08_vos_a',0)],.15),
('s13b','X',.1,[('08_vos_b',0)],.35),
('s14','I',1.1,[],0),
('s15','J',.3,[('09_off_a',.15),('09_off_b',0)],.3),
('s16','P',3.3,[],0)]
def build():
    T=json.load(open(R+'/vo/lines.json')); t=0; out=[]
    for sid,img,lead,ls,tail in S:
        x=lead; L=[]
        for k,g in ls: L.append(dict(id=k,at=round(x,3),dur=round(D(k),3),text=T[k])); x+=D(k)+g
        f=round((x+tail)*15)*2 # even number of 30fps frames
        out.append(dict(id=sid,img=img,start=t,frames=f,lines=L)); t+=f
    return dict(fps=30,frames=t,shots=out)
if __name__=='__main__':
    d=build(); json.dump(d,open(R+'/timeline.json','w'),ensure_ascii=False,indent=1); print(d['frames']/30); [print(s['id'],s['start']/30,s['frames']/30) for s in d['shots']]
