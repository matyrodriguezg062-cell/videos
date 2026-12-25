"""Genera la narración línea por línea y los tiempos exactos de cada palabra."""
import asyncio, json, subprocess, re, sys, os
import certifi
# Detrás de un proxy corporativo, confiar en su CA (la verificación TLS sigue activa).
if os.environ.get('SSL_CERT_FILE'): certifi.where = lambda: os.environ['SSL_CERT_FILE']
import numpy as np, edge_tts
from scipy.io import wavfile
VOICE, SR = "es-MX-JorgeNeural", 48000
# id, texto hablado, silencio posterior (s), velocidad, tono
LINES = [
 ("hook","En este país mataban a una persona cada setenta y nueve minutos.",.09,"+23%","-4Hz"),
 ("origen","Y sus pandillas no nacieron aquí. Nacieron en Los Ángeles.",.11,"+24%","+0Hz"),
 ("guerra","Años ochenta: guerra civil. Setenta y cinco mil muertos.",.09,"+26%","-3Hz"),
 ("exilio","Miles huyen a California. Allí nace la Mara Salvatrucha y crece el Barrio Dieciocho.",.07,"+30%","+0Hz"),
 ("deporta","Acaba la guerra y Estados Unidos los deporta.",.07,"+28%","+0Hz"),
 ("maras","Las maras toman barrios enteros. Dos mil quince: seis mil seiscientos cincuenta y seis homicidios.",.13,"+30%","-2Hz"),
 ("plan","Dos mil diecinueve: Bukele lanza el Plan Control Territorial. Soldados a la calle. Los homicidios, que ya bajaban, siguen cayendo.",.07,"+33%","+0Hz"),
 ("pacto","Estados Unidos acusa a su gobierno de pactar con pandillas. Él lo niega.",.09,"+31%","-2Hz"),
 ("excepcion","Dos mil veintidós: ochenta y siete asesinatos en un fin de semana. Respuesta: régimen de excepción, más de noventa mil detenidos.",.11,"+32%","-2Hz"),
 ("resultado","¿Resultado? Ochenta y dos homicidios... en todo dos mil veinticinco.",.13,"+26%","+0Hz"),
 ("costo","¿El costo? Denuncias de inocentes presos y cientos de muertes bajo custodia.",.11,"+28%","-4Hz"),
 ("cta","¿Seguridad a cualquier precio? Comenta. Pero recuerda que...",.03,"+24%","+0Hz"),
]
MAXGAP = .16  # las pausas internas más largas se recortan a este valor
def tighten(x, w):
    """Recorta silencios internos y devuelve también las palabras re-sincronizadas."""
    h=int(.01*SR); q=np.array([np.abs(x[k:k+h]).max()<.012 for k in range(0,len(x),h)])
    cuts=[];k=0
    while k<len(q):
        if q[k]:
            m=k
            while m<len(q) and q[m]: m+=1
            extra=(m-k)*h-int(MAXGAP*SR)
            if extra>0 and k>0 and m<len(q): c=k*h+int(MAXGAP*SR*.5); cuts.append((c,c+extra))
            k=m
        else: k+=1
    fix=lambda s:s-sum(max(0,min(s,b/SR)-a/SR) for a,b in cuts)
    keep=np.ones(len(x),bool)
    for a,b in cuts: keep[a:b]=False
    return x[keep],[[t,fix(a),fix(b)] for t,a,b in w]
async def one(l):
    c=edge_tts.Communicate(l[1],VOICE,rate=l[3],pitch=l[4],boundary="WordBoundary"); a=b"";w=[]
    async for ch in c.stream():
        if ch["type"]=="audio": a+=ch["data"]
        elif ch["type"]=="WordBoundary": w.append([ch["text"],ch["offset"]/1e7,(ch["offset"]+ch["duration"])/1e7])
    return a,w
async def main():
    res=await asyncio.gather(*[one(l) for l in LINES])
    t=0.06; out=[np.zeros(int(t*SR),np.float32)]; lines=[]
    for l,(a,w) in zip(LINES,res):
        pcm=subprocess.run(["ffmpeg","-v","error","-i","-","-f","f32le","-ac","1","-ar",str(SR),"-"],input=a,capture_output=True,check=True).stdout
        x=np.frombuffer(pcm,np.float32).copy()
        env=np.abs(x)>0.012; i=np.argmax(env); j=len(x)-np.argmax(env[::-1])
        i=max(0,i-int(.02*SR)); j=min(len(x),j+int(.05*SR)); x=x[i:j]
        w=[[q[0],q[1]-i/SR,q[2]-i/SR] for q in w]; x,w=tighten(x,w)
        n=int(.008*SR); x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n)
        d=len(x)/SR
        lines.append(dict(id=l[0],text=l[1],start=round(t,3),end=round(t+d,3),
          words=[dict(t=q[0],s=round(max(t,t+q[1]),3),e=round(min(t+d,t+q[2]),3)) for q in w]))
        out+= [x,np.zeros(int(l[2]*SR),np.float32)]; t+=d+l[2]
    y=np.concatenate(out); y*=.89/np.abs(y).max()
    wavfile.write("public/audio/voz.wav",SR,(y*32767).astype(np.int16))
    json.dump(dict(duration=round(t,3),lines=lines),open("src/data/narration.json","w"),ensure_ascii=False,indent=1)
    print("total",t); [print(q["id"],q["start"],q["end"]) for q in lines]
asyncio.run(main())
