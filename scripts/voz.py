"""Genera la narración (edge-tts) línea por línea con tiempos por palabra.
Uso: pip install edge-tts numpy && python3 scripts/voz.py"""
import asyncio, json, os, subprocess, certifi
# Respeta el CA del sistema/proxy si está configurado (la verificación TLS sigue activa)
if os.environ.get('SSL_CERT_FILE'): certifi.where=lambda: os.environ['SSL_CERT_FILE']
import edge_tts
V="es-MX-JorgeNeural"
# id, texto, rate, pitch, pausa posterior (s)
L=[
("hook1","Tenías diez mil dólares en el banco.","+12%","-2Hz",.05),
("hook2","Te devolvieron menos de la mitad.","+10%","-4Hz",.05),
("hook3","¡Y fue legal!","+0%","+4Hz",.25),
("ley","Argentina, dos mil uno. Por ley, un peso valía un dólar.","+18%","+0Hz",.05),
("maquina","Y sin dólares, no se podían imprimir pesos.","+18%","+0Hz",.05),
("deuda","¿La salida? Vivir de prestado.","+14%","+3Hz",.12),
("mega1","Junio: el megacanje.","+12%","+2Hz",.02),
("mega2","Cambiaron casi treinta mil millones en bonos, por deuda más larga... ¡y más cara!","+20%","+0Hz",.12),
("corrida","La gente olió el peligro, y corrió al banco.","+20%","+3Hz",.05),
("corralito1","Diciembre: ¡el corralito!","+8%","+4Hz",.03),
("corralito2","Solo podías sacar doscientos cincuenta por semana.","+18%","-1Hz",.12),
("estallido","El país estalló: cinco presidentes en once días.","+16%","+3Hz",.12),
("pesif1","Y faltaba lo peor: la pesificación.","+10%","-4Hz",.05),
("pesif2","Tus dólares pasaron a pesos, a uno cuarenta. Pero en la calle, el dólar rozó los cuatro.","+20%","+0Hz",.12),
("leccion","Primero, deuda. Después, devaluación y emisión.","+14%","-1Hz",.05),
("factura","¿Y quién pagó la cuenta? El que ahorró.","+10%","-3Hz",.15),
("cta","Sígueme, y recuerda cómo empieza siempre:","+12%","+2Hz",.03),
]
async def one(i,l):
    c=edge_tts.Communicate(l[1],V,rate=l[2],pitch=l[3],boundary="WordBoundary"); a=b"";w=[]
    async for e in c.stream():
        if e["type"]=="audio": a+=e["data"]
        elif e["type"]=="WordBoundary": w.append([e["text"],e["offset"]/1e7,(e["offset"]+e["duration"])/1e7])
    open(f"/tmp/v{i}.mp3","wb").write(a); return w
async def main(): return await asyncio.gather(*[one(i,l) for i,l in enumerate(L)])
import numpy as np
W=asyncio.run(main()); SR=48000; t=0.0; out=[]; js=[]
for i,(l,w) in enumerate(zip(L,W)):
    x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"/tmp/v{i}.mp3","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32)
    nz=np.where(np.abs(x)>.012)[0]; a=max(0,nz[0]-int(.02*SR)); b=min(len(x),nz[-1]+int(.06*SR))
    x=x[a:b]; off=a/SR
    # comprime pausas internas largas para sostener el ritmo
    q=np.abs(x)<.012; cuts=[]; k=0
    while k<len(q):
        if q[k]:
            e=k
            while e<len(q) and q[e]: e+=1
            if e-k>.26*SR and k>0 and e<len(q): cuts.append((k+int(.13*SR),e-int(.09*SR)))
            k=e
        else: k+=1
    keep=np.ones(len(x),bool)
    for c in cuts: keep[c[0]:c[1]]=False
    def rm(z):
        z-=off; return round(float(t+max(0,z-sum(max(0,min(z,c[1]/SR)-c[0]/SR) for c in cuts))),3)
    x=x[keep]
    js.append(dict(id=l[0],text=l[1],start=round(t,3),end=round(t+len(x)/SR,3),words=[[q,rm(s+.05),rm(e+.05)] for q,s,e in w]))
    out+= [x,np.zeros(int(l[4]*SR),np.float32)]; t+=len(x)/SR+int(l[4]*SR)/SR
y=np.concatenate(out); subprocess.run(["ffmpeg","-y","-v","error","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-af","highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,equalizer=f=3500:t=q:w=1:g=2.5,loudnorm=I=-16:TP=-1.5","-ar","48000","public/voz/narracion.wav"],input=y.tobytes())
json.dump(dict(total=round(t,3),lines=js),open("src/corralito/voz.json","w"),ensure_ascii=False,indent=1)
for j in js: print(j["start"],j["end"],j["id"],[(q[0],q[1]) for q in j["words"]])
print("TOTAL",t)
