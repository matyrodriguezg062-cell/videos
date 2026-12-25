"""Narración: una toma por frase (edge-tts), silencios recortados, tiempos por palabra -> src/afjp/voz.json"""
import asyncio, json, os, subprocess, sys
import certifi
if os.path.exists("/root/.ccr/ca-bundle.crt"):
    certifi.where = lambda: "/root/.ccr/ca-bundle.crt"  # CA del proxy del entorno
import edge_tts, numpy as np
VOZ = "es-MX-JorgeNeural"; SR = 48000; MAXS = .18
# (escena, texto, rate, pitch, pausa posterior s)
L = [
 ("hook", "En 2008, el Estado argentino se quedó con los ahorros jubilatorios de millones de trabajadores.", "+23%", "+2Hz", .10),
 ("legal", "Y fue legal.", "+0%", "-6Hz", .20),
 ("raul", "Raúl aportaba cada mes a una cuenta a su nombre, en una AFJP: una administradora privada.", "+25%", "+4Hz", .14),
 ("comision", "Pero casi uno de cada tres pesos se iba en comisiones.", "+21%", "+0Hz", .14),
 ("crisis", "Y la crisis mundial hundió sus ahorros.", "+19%", "-3Hz", .16),
 ("congreso", "Entonces, el Congreso votó: las AFJP se terminan.", "+21%", "+2Hz", .10),
 ("traspaso", "Su cuenta desapareció, y más de 23 mil millones de dólares pasaron al Estado.", "+23%", "+4Hz", .16),
 ("promesa", "¿Perdió la jubilación? No. Le garantizaron una igual o mejor. Pero la plata ya no era suya.", "+23%", "+2Hz", .16),
 ("usos", "Ese fondo le prestó al Tesoro para cubrir gastos, financió rutas y hasta una central nuclear, y sus ganancias, la Asignación por Hijo.", "+25%", "+2Hz", .18),
 ("giro", "¿Lo más loco? Más de la mitad ya estaba prestada al Estado. Hoy, son casi ocho de cada diez pesos.", "+23%", "+4Hz", .14),
 ("espejo", "O sea: el Estado le debe... al propio Estado.", "+12%", "-3Hz", .18),
 ("cta", "¿Rescate o manotazo? Comenta. Y no olvides que...", "+21%", "+3Hz", .06),
]
async def tts(t, r, p):
    a = b""; w = []
    async for c in edge_tts.Communicate(t, VOZ, rate=r, pitch=p, boundary="WordBoundary").stream():
        if c["type"] == "audio": a += c["data"]
        elif c["type"] == "WordBoundary": w.append((c["text"], c["offset"]/1e7, (c["offset"]+c["duration"])/1e7))
    return a, w
async def main():
    out = [np.zeros(int(.04*SR), np.float32)]; t = .04; esc = []; pal = []
    for id, txt, r, p, gap in L:
        a, w = await tts(txt, r, p)
        x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","-","-f","f32le","-ac","1","-ar",str(SR),"-"], input=a, capture_output=True, check=True).stdout, np.float32)
        on = np.where(np.abs(x) > .012)[0]; i0 = max(0, on[0]-int(.02*SR)); i1 = min(len(x), on[-1]+int(.05*SR))
        # compacta silencios internos largos a MAXS y remapea los tiempos de palabra
        x = x[i0:i1].copy(); h = int(.01*SR); q = [np.abs(x[k:k+h]).max() < .010 for k in range(0, len(x), h)]
        keep = np.ones(len(x), bool); k = 0
        while k < len(q):
            j = k
            while j < len(q) and q[j]: j += 1
            if (j-k)*.01 > MAXS: keep[int(k*h+MAXS/2*SR):int(j*h-MAXS/2*SR)] = False
            k = max(j, k+1)
        nt = np.concatenate([[0], np.cumsum(keep)])/SR
        n0 = len(x); m = lambda s, nt=nt, n0=n0: float(nt[int(np.clip(s*SR-i0, 0, n0))])
        x = x[keep]; d = len(x)/SR; f = int(.008*SR); x[:f] *= np.linspace(0,1,f); x[-f:] *= np.linspace(1,0,f)
        esc.append(dict(id=id, ini=round(t,3), fin=round(t+d+gap,3), texto=txt))
        toks = txt.split()
        for q, s, e in w:
            n = len(q.split()); disp = " ".join(toks[:n]); toks = toks[n:]
            pal.append(dict(t=q, d=disp, i=round(t+m(s),3), f=round(t+m(e),3), e=id))
        out += [x, np.zeros(int(gap*SR), np.float32)]; t += (len(x)+int(gap*SR))/SR
    y = np.concatenate(out)
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ac","1","-ar",str(SR),"-i","-","public/afjp/voz.wav"], input=y.astype(np.float32).tobytes(), check=True)
    os.makedirs("src/afjp", exist_ok=True)
    json.dump(dict(dur=round(t,3), escenas=esc, palabras=pal), open("src/afjp/voz.json","w"), ensure_ascii=False, indent=1)
    print(t); [print(e["id"], e["ini"], e["fin"]) for e in esc]; print(" ".join(f'{p["t"]}@{p["i"]}' for p in pal))
asyncio.run(main())
