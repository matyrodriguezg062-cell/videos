"""Genera la narración (edge-tts), línea por línea, y el timing por palabra.
Uso: python3 tools/voz.py  ->  public/voz.wav + src/ypf/timing.json"""
import asyncio, edge_tts, json, subprocess, os, tempfile
import numpy as np
import edge_tts.communicate as _c
if os.environ.get("SSL_CERT_FILE"): _c.SSL_CTX.load_verify_locations(os.environ["SSL_CERT_FILE"])  # CA extra (proxy)
SR=48000; VOICE=os.environ.get("VOICE","es-MX-JorgeNeural")
# (id, rate, pitch, pausa_despues, [(texto en pantalla, texto hablado, resaltar)])
# "|" separa palabras de pantalla; * = resaltada
L=[
("hook","+14%","+6Hz",.16,[("Si eres *argentino,","Si eres argentino,"),("compraste una *PETROLERA…","compraste una petrolera."),("y *nadie te avisó.","Y nadie te avisó.")]),
("expro","+22%","+0Hz",.12,[("Abril de *2012:","Abril de dos mil doce:"),("el Estado *expropia","el Estado expropia"),("el *51% de YPF","el cincuenta y uno por ciento de Y P F"),("a la española *Repsol.","a la española Repsol.")]),
("bolsa","+22%","+4Hz",.12,[("En *un *solo *día,","En un solo día,"),("la acción se *hunde *32%","la acción se hunde treinta y dos por ciento"),("en *Wall Street.","en Wall Street.")]),
("factura","+20%","-2Hz",.12,[("Dos años después,","Dos años después,"),("llega la *factura:","llega la factura:"),("*US$5.000 *millones.","cinco mil millones de dólares.")]),
("bonos","+22%","+0Hz",.12,[("¿En efectivo? *No.","¿En efectivo? No."),("En *bonos: más *deuda.","En bonos: más deuda."),("Con *intereses,","Con intereses,"),("se estimó en más de","se estimó en más de"),("*US$10.000 *millones.","diez mil millones.")]),
("inversion","+22%","+4Hz",.12,[("¿Y la *empresa?","¿Y la empresa?"),("Casi *triplicó su inversión","Casi triplicó su inversión"),("para *2014.","para dos mil catorce.")]),
("fondo","+22%","-4Hz",.12,[("Pero un *fondo británico","Pero un fondo británico"),("*compró el juicio","compró el juicio"),("de otros accionistas…","de otros accionistas."),("y ganó una *condena","Y ganó una condena"),("por *US$16.100 *millones.","por dieciséis mil cien millones.")]),
("anulado","+22%","+4Hz",.10,[("En *2026, la Cámara","En dos mil veintiséis, la Cámara"),("la *ANULÓ.","la anuló."),("Pero el fondo ya fue","Pero el fondo ya fue"),("a la *Corte Suprema.","a la Corte Suprema.")]),
("cierre","+16%","+2Hz",.06,[("¿*Quién *pagó la cuenta?","¿Quién pagó la cuenta?"),("*TÚ.","Tú."),("¿Valió la pena?","¿Valió la pena?"),("*Coméntalo… porque","Coméntalo, porque")]),
]
async def one(text,rate,pitch):
    c=edge_tts.Communicate(text,VOICE,rate=rate,pitch=pitch,boundary="WordBoundary")
    a=b"";w=[]
    async for m in c.stream():
        if m["type"]=="audio":a+=m["data"]
        elif m["type"]=="WordBoundary":w.append((m["offset"]/1e7,m["duration"]/1e7,m["text"]))
    return a,w
async def main():
    res=await asyncio.gather(*[one(" ".join(s for _,s in [(x[0],x[1]) for x in l[4]]),l[1],l[2]) for l in L])
    t=0.05;out=[np.zeros(int(.05*SR))];lines=[];caps=[]
    for l,(mp3,w) in zip(L,res):
        pcm=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","-","-f","f32le","-ac","1","-ar",str(SR),"-"],input=mp3,capture_output=True).stdout,np.float32).copy()
        loud=np.where(np.abs(pcm)>.012)[0]; a=max(0,loud[0]-int(.02*SR)); b=min(len(pcm),loud[-1]+int(.05*SR))
        seg=pcm[a:b]; n=int(.01*SR); seg[:n]*=np.linspace(0,1,n); seg[-n:]*=np.linspace(1,0,n)
        # recorta silencios internos a MAXGAP conservando la alineación
        MAXGAP=.40; off=t-a/SR; i=0; w2=[]; shift=0; keep=[]; cur=0
        for k,(o,d,x) in enumerate(w):
            if k:
                pe=w[k-1][0]+w[k-1][1]; g=o-pe
                if g>MAXGAP:
                    c0=int((pe+.22)*SR)-a; c1=c0+int((g-MAXGAP)*SR)
                    keep.append((cur,c0)); cur=c1; shift+=(c1-c0)/SR
            w2.append((o-shift,d,x))
        keep.append((cur,len(seg))); f=int(.008*SR); parts=[]
        for c0,c1 in keep:
            q=seg[c0:c1].copy(); q[:f]*=np.linspace(0,1,f); q[-f:]*=np.linspace(1,0,f); parts.append(q)
        seg=np.concatenate(parts)
        toks=[(off+o,off+o+d,x) for o,d,x in w2]
        def norm(s): return "".join(ch for ch in s.lower() if ch.isalnum())
        for disp,sp in l[4]:
            need=norm(sp); got="";st=None
            while len(got)<len(need) and i<len(toks):
                if st is None: st=toks[i][0]
                got+=norm(toks[i][2]); en=toks[i][1]; i+=1
            if got!=need: print("DESALINEADO",need,got)
            caps.append(dict(line=l[0],text=disp,start=round(st,3),end=round(en,3)))
        lines.append(dict(id=l[0],start=round(t,3),end=round(t+len(seg)/SR,3),words=[dict(t=x,s=round(s,3),e=round(e,3)) for s,e,x in toks]))
        out+=[seg,np.zeros(int(l[3]*SR))]; t+=len(seg)/SR+int(l[3]*SR)/SR
    y=np.concatenate(out); y=y/np.abs(y).max()*.9
    env=[]; h=SR//30
    for k in range(0,len(y),h): env.append(float(np.sqrt((y[k:k+h]**2).mean())))
    m=np.percentile(env,95); env=[round(min(1,e/m),2) for e in env]
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-c:a","pcm_s16le","public/voz.wav"],input=y.astype(np.float32).tobytes())
    json.dump(dict(duration=round(len(y)/SR,3),lines=lines,caps=caps,env=env),open("src/ypf/timing.json","w"),ensure_ascii=False,indent=0)
    print(len(y)/SR); [print(x["id"],x["start"],x["end"]) for x in lines]; [print(x['id'],[(q['t'],q['s']) for q in x['words']]) for x in lines]
asyncio.run(main())
