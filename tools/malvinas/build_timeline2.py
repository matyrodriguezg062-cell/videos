import json, re, sys, soundfile as sf, numpy as np
segs=json.load(open("v2/script.json")); imgs=json.load(open("v2/picks.json"))
fps=30; t=0.35; out=[]; sfx=[]
extra_after={"s02":1.25,"s03":0.5,"s06":1.1,"s07":0.3,"s09":0.5}
def words_timing(path,cap,start):
    # use energy envelope to find speech regions; distribute words by char length within voiced time
    x,sr=sf.read(path); x=x if x.ndim==1 else x.mean(1)
    hop=int(sr*0.01); e=np.array([np.sqrt(np.mean(x[i:i+hop]**2)) for i in range(0,len(x)-hop,hop)])
    voiced=e>max(e.max()*0.04,1e-4)
    # cumulative voiced time
    cum=np.cumsum(voiced)*0.01; total=cum[-1]
    ws=cap.split(); L=np.array([len(re.sub(r'\W','',w))+1.5 for w in ws],float); edges=np.concatenate([[0],np.cumsum(L)/L.sum()*total])
    def tat(v):  # voiced-time -> real time
        idx=np.searchsorted(cum,v); return idx*0.01
    return [{"w":w,"s":round(start+tat(edges[i]),3),"e":round(start+tat(edges[i+1]),3)} for i,w in enumerate(ws)]
for s in segs:
    d=sf.info(f"v2/vo/{s['id']}.wav").duration
    out.append({"id":s["id"],"start":round(t,3),"dur":round(d,3),"end":round(t+d,3),"words":words_timing(f"v2/vo/{s['id']}.wav",s["cap"],t)})
    t+=d+0.42+extra_after.get(s["id"],0)
total=max(t+2.6,60.0)
S={x["id"]:x for x in out}
marks={}
scenes=[]
ids=[x["id"] for x in out]
for i,sid in enumerate(ids):
    fr=0 if i==0 else S[sid]["start"]-0.12
    to=total if i==len(ids)-1 else S[ids[i+1]]["start"]-0.12
    scenes.append({"id":sid,"img":imgs[sid],"from":fr,"to":to})
for sc in scenes:
    if sc["id"]!="s01": sfx.append({"name":"whoosh","t":round(sc["from"]-0.05,3),"vol":0.35})
def at(sid,dt,name="pop",vol=0.45): sfx.append({"name":name,"t":round(S[sid]["start"]+dt,3),"vol":vol})
at("s01",1.2); at("s01",2.0)
at("s02",2.2,"stamp",0.7); sfx.append({"name":"rimshot","t":round(S["s02"]["end"]+0.12,3),"vol":0.6})
at("s03",0.5); at("s03",2.6,"ding",0.35)
for k in range(8): at("s03",2.73+k*0.1,"tick",0.35)
at("s04",2.4)
for d in (4.3,4.8,5.3): at("s04",d)
for d in (0.9,2.4,4.1): at("s05",d,"tick",0.6); at("s05",d,"pop",0.3)
at("s06",0.7); at("s06",1.8); at("s06",2.8); sfx.append({"name":"rimshot","t":round(S["s06"]["end"]+0.12,3),"vol":0.6})
at("s07",1.6,"stamp",0.7); at("s07",2.8)
at("s08",0.9); at("s08",3.0); at("s08",4.1)
at("s09",2.2); at("s09",3.2,"ding",0.3)
at("s10",0.4); at("s10",2.2,"stamp",0.55); at("s10",3.6)
tl={"fps":fps,"totalFrames":int(round(total*fps)),"segs":out,"sfx":sorted(sfx,key=lambda x:x["t"]),"scenes":scenes,"marks":marks}
json.dump(tl,open(sys.argv[1],"w"),ensure_ascii=False,indent=1)
print("total sec",round(total,2))
