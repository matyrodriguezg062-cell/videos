"""Genera la narracion frase por frase y src/hiper/timeline.json con tiempos por palabra.
Uso: python3 scripts/narracion.py   (requiere edge-tts y ffmpeg)"""
import asyncio, json, os, re, ssl, subprocess, sys
import edge_tts, edge_tts.communicate as c

CA = os.environ.get("SSL_CERT_FILE") or "/root/.ccr/ca-bundle.crt"
if os.path.exists(CA):
    c.SSL_CTX = c._SSL_CTX = ssl.create_default_context(cafile=CA)
VOICE = os.environ.get("VOICE", "es-MX-JorgeNeural")
OUT = "public/audio"
# id, texto hablado, subtitulo (mismo numero de palabras salvo reemplazos), rate, pitch, pausa posterior (s)
L = [
 ("hook",   "¡Tu sueldo se derretía antes de la cena!", "+10%", "+4Hz", .28),
 ("corre",  "Argentina, 1989. Ramón cobra... y sale corriendo al supermercado.", "+16%", "+0Hz", .10),
 ("precios","Porque los precios cambian varias veces por día.", "+16%", "+0Hz", .12),
 ("leche",  "Agarra una leche, y antes de llegar a la caja, ¡ya cuesta más!", "+16%", "+2Hz", .15),
 ("robo",   "Hay gente que roba del carrito ajeno, solo para pagar el precio viejo.", "+16%", "+0Hz", .25),
 ("banco",  "¿Qué pasó? En febrero, el Banco Central deja de vender dólares.", "+14%", "+0Hz", .10),
 ("dolar",  "Y el dólar explota: de 17 australes, a más de 1800, en el mismo año.", "+14%", "+3Hz", .22),
 ("julio",  "En julio, los precios se triplican, ¡en un solo mes!", "+12%", "+2Hz", .30),
 ("hambre", "Y cuando el sueldo ya no compra comida, estallan los saqueos.", "+10%", "-2Hz", .22),
 ("sitio",  "Estado de sitio. Unos catorce muertos.", "+2%", "-5Hz", .45),
 ("alfonsin","El presidente Alfonsín, símbolo del regreso de la democracia, no resiste más.", "+14%", "-1Hz", .15),
 ("entrega","Entrega el poder cinco meses antes.", "+10%", "+0Hz", .28),
 ("x50",    "Ese año, los precios se multiplicaron por cincuenta.", "+12%", "+0Hz", .28),
 ("cta",    "¿Y a ti, cuánto te dura el sueldo? Comenta. Porque en 1989...", "+12%", "+2Hz", .05),
]
async def one(i, t, r, p):
    com = edge_tts.Communicate(t, VOICE, rate=r, pitch=p, boundary="WordBoundary")
    w = []
    with open(f"{OUT}/_{i}.mp3", "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                w.append([ch["offset"]/1e7, (ch["offset"]+ch["duration"])/1e7, ch["text"]])
    return w
def pcm(path):
    import numpy as np
    b = subprocess.run(["ffmpeg","-v","error","-i",path,"-ac","1","-ar","48000","-f","f32le","-"],capture_output=True,check=True).stdout
    return np.frombuffer(b, "<f4")
async def main():
    import numpy as np
    from scipy.io import wavfile
    sr = 48000; t = 0.05; parts = [np.zeros(int(sr*t))]; tl = []
    for i, txt, r, p, gap in L:
        w = await one(i, txt, r, p)
        a = pcm(f"{OUT}/_{i}.mp3"); os.remove(f"{OUT}/_{i}.mp3")
        env = np.abs(a) > .012; k = np.flatnonzero(env)
        s, e = max(0, k[0]-int(.02*sr)), min(len(a), k[-1]+int(.06*sr))
        a = a[s:e]
        toks = txt.split(); 
        if len(toks) != len(w): print("AVISO", i, len(toks), [x[2] for x in w], file=sys.stderr)
        words = [{"t": round(t+x[0]-s/sr,3), "e": round(t+x[1]-s/sr,3), "w": toks[j] if len(toks)==len(w) else x[2]} for j,x in enumerate(w)]
        tl.append({"id": i, "start": round(t,3), "end": round(t+len(a)/sr,3), "words": words})
        parts += [a, np.zeros(int(gap*sr))]; t += len(a)/sr + int(gap*sr)/sr
    full = np.concatenate(parts); full = full/np.abs(full).max()*.9
    wavfile.write(f"{OUT}/voz.wav", sr, (full*32767).astype("int16"))
    n = int(len(full)/sr*30); env = [float(np.sqrt((full[int(j*sr/30):int((j+1)*sr/30)]**2).mean())) for j in range(n)]
    m = max(env)
    json.dump({"duration": round(t,3), "lines": tl, "env": [round(x/m,2) for x in env]}, open("src/hiper/timeline.json","w"), ensure_ascii=False, indent=0)
    print("duracion", t)
    for x in tl: print(x["id"], x["start"], x["end"], " ".join(f'{y["w"]}@{y["t"]}' for y in x["words"]))
asyncio.run(main())
