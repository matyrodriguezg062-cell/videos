import json, re, sys, soundfile as sf, numpy as np
segs=json.load(open("script.json")); imgs=json.load(open("picks.json"))
fps=30; t=0.35; out=[]; sfx=[]
extra_after={"s02":1.25,"s08":0.35,"s04":0.15}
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
    d=sf.info(f"vo/{s['id']}.wav").duration
    out.append({"id":s["id"],"start":round(t,3),"dur":round(d,3),"end":round(t+d,3),"words":words_timing(f"vo/{s['id']}.wav",s["cap"],t)})
    t+=d+0.32+extra_after.get(s["id"],0)
total=t+3.0
S={x["id"]:x for x in out}
def W(sid,word):
    for w in S[sid]["words"]:
        if word.lower() in w["w"].lower(): return w["s"]
    raise Exception(word)
marks={"sticker":W("s10","sticker")-0.1,"conocer":W("s10","conocerlo")}
split=W("s10","idea")-0.35
scenes=[]
ids=[x["id"] for x in out]
for i,sid in enumerate(ids):
    fr=0 if i==0 else S[sid]["start"]-0.12
    to=total if i==len(ids)-1 else S[ids[i+1]]["start"]-0.12
    if sid=="s10":
        scenes.append({"id":"s10a","img":imgs["s10a"],"from":fr,"to":split})
        scenes.append({"id":"s10b","img":imgs["s10b"],"from":split,"to":to})
    else:
        scenes.append({"id":sid,"img":imgs.get(sid,""),"from":fr,"to":to})
for sc in scenes:
    if sc["id"]!="s01": sfx.append({"name":"whoosh","t":round(sc["from"]-0.05,3),"vol":0.35})
def at(sid,dt,name="pop",vol=0.45): sfx.append({"name":name,"t":round(S[sid]["start"]+dt,3),"vol":vol})
at("s01",2.2); at("s01",3.0)
at("s02",1.3,"stamp",0.7); sfx.append({"name":"rimshot","t":round(S["s02"]["end"]+0.12,3),"vol":0.6})
for d in (0.4,2.2,3.4): at("s03",d)
for d in (1.1,1.8,2.5): at("s04",d,"tick",0.6)
for d in (1.1,1.8,2.5): at("s04",d,"pop",0.35)
at("s04",3.6)
for d in (1.0,2.9,3.2,3.5): at("s05",d)
at("s06",0.6,"stamp",0.6); at("s06",2.0,"stamp",0.6)
for i in range(5): at("s07",1.6+i*0.62,"tick",0.6)
at("s08",0.0,"scratch",0.35); at("s08",0.8); at("s08",1.5,"ding",0.35); at("s08",2.4)
for d in (0.8,1.9,3.1): at("s09",d)
for d in (0.9,2.4,3.0): at("s10",d)
sfx.append({"name":"pop","t":round(marks["conocer"],3),"vol":0.45})
sfx.append({"name":"stamp","t":round(marks["sticker"],3),"vol":0.55})
for d in (0.2,1.1,1.9): at("s11",d)
at("s11",5.0,"stamp",0.6)
tl={"fps":fps,"totalFrames":int(round(total*fps)),"segs":out,"sfx":sorted(sfx,key=lambda x:x["t"]),"scenes":scenes,"marks":marks}
json.dump(tl,open(sys.argv[1],"w"),ensure_ascii=False,indent=1)
print("total sec",round(total,2))
