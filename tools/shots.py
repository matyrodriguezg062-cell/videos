import torch,sys
from ltx import pipe,run
from tl5 import build
F={s['id']:s['frames'] for s in build()['shots']}
C={'s01':[('A',0)],'s02':[('C',0),('C2',16)],'s03':[('B',0)],'s04':[('N',24)],'s05':[('F0',0),('F',32)],'s06a':[('D',0),('E',32)],'s06b':[('E',0)],'s07':[('B',0),('B2',16),('B2',40)],'s08':[('E',0)],'s09':[('L',0)],'s09c':[('X',0)],'s09b':[('E',0)],
's10':[('G0',0),('G',16)],'s11':[('H',0)],'s12':[('I',0)],'s13':[('L',0),('L2',16)],'s13b':[('X',0)],'s14':[('I',0)],'s15':[('J',0)]}
if __name__=='__main__':
    E=torch.load('w/ltx/prompts.pt'); p=pipe(); seed=int(sys.argv[1])
    for s in sys.argv[2:]:
        n=max(33,-(-(F[s]-1)//8)*8+1); W,H=512,896
        run(p,E[s],[(f'img3/{i}.png',k,1.0) for i,k in C[s]],W,H,n,seed,f'lt/{s}_{seed}')
