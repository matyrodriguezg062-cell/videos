# 24 fps; every cut lands on a half beat of the song (103.36 bpm)
import json,soundfile as sf,math
from lines4 import L
HB=60/103.36/2; T={k:v[2] for k,v in L.items()}; T['02_vos']='Sí. Viene tarde.'; T['01_mozo']='¿Espera a alguien?'; T['09_off_b']='Escribime DEMO.'
D=lambda k:sf.info(f'vo5/{k}.wav').duration
S=[('s01',.8,[],0),('s02',.15,[('01_mozo',0)],.15),('s03',.12,[('02_vos',0)],.1),('s04',.35,[('02_vos_c',0)],.0),('s05',1.7,[],0),('s06a',1.4,[],0),('s06b',.1,[('03_jov',0)],.1),
('s07',.15,[('04_vos',0)],.05),('s08',.15,[('05_jov',0)],.2),('s09',.2,[('06_vos_a',0)],.05),('s09c',.08,[('06_vos_b',0)],.1),('s09b',.87,[],0),('s10',1.1,[],0),('s11',1.1,[],0),('s12',.12,[('07_jov',0)],.1),
('s13',.2,[('08_vos_a',0)],.05),('s13b',.08,[('08_vos_b',0)],.2),('s14',1.1,[],0),('s15',.3,[('09_off_a',.1),('09_off_b',0)],.2),('s16',3.4,[],0)]
def build():
    b=0;o=[]
    for s,lead,ls,tail in S:
        x=lead;q=[]
        for k,g in ls: q.append(dict(id=k,at=round(x,3),dur=round(D(k),3),text=T[k])); x+=D(k)+g
        n=max(1,math.ceil((x+tail)/HB-.25)); a=round(b*HB*24); b+=n; e=round(b*HB*24); o.append(dict(id=s,start=a,frames=e-a,lines=q))
    return dict(fps=24,frames=e,shots=o)
if __name__=='__main__':
    d=build(); json.dump(d,open('timeline.json','w'),ensure_ascii=False,indent=1); print(d['frames']/24); print([(s['id'],s['frames']) for s in d['shots']],[s['start']/24 for s in d['shots'] if s['id'] in('s04','s05','s15','s16')])
