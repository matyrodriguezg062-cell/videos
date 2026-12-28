import os,re,unicodedata,numpy as np,soundfile as sf
R=os.path.dirname(os.path.abspath(__file__))
V={'a':(72,0,0),'e':(46,0,3),'i':(22,0,7),'o':(50,8,0),'u':(20,12,0),'y':(18,0,4)}
def mouth(shot,t):
    o=p=g=0; env=0
    for l in shot['lines']:
        u=t-l['at']
        if not 0<=u<=l['dur']: continue
        a,sr=sf.read(f"{R}/vo5/{l['id']}.wav"); w=int(.045*sr); i=int(u*sr); pk=np.sqrt(np.mean(a**2))*1.6
        env=min(1,np.sqrt(np.mean(a[max(0,i-w):i+w]**2)+1e-9)/pk)
        s=''.join(c for c in unicodedata.normalize('NFD',l['text'].lower()) if c.isalpha()); s=re.sub('qu|gu(?=[ei])','k',s)
        W=[1.6 if c in 'aeiou' else .8 for c in s]; c=np.cumsum(W)/sum(W); k=int(np.searchsorted(c,min(.999,u/l['dur'])))
        ch=s[k]
        if ch in V: o,p,g=V[ch]
        elif ch in 'mbp': o,p,g=-6,0,0; env=1
        else:
            n=next((x for x in s[k:] if x in V),'e'); o,p,g=[z*.55 for z in V[n]]
    return np.array([o,p,g])*(env**.7),env
