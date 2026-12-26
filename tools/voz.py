"""Genera la narración por frases (edge-tts), recorta silencios y exporta los tiempos por palabra.
Uso: python tools/voz.py  ->  public/audio/voz.wav + src/lepanto/words.json"""
import asyncio, json, os, subprocess, tempfile
import certifi
if os.environ.get("SSL_CERT_FILE"): certifi.where = lambda: os.environ["SSL_CERT_FILE"]
import edge_tts, numpy as np
from scipy.io import wavfile
VOICE = "es-MX-JorgeNeural"; SR = 48000
# id, texto, velocidad, tono, pausa posterior (s)
SEG = [
 ("hook1", "¡Tres batallas!", "+12%", "-4Hz", .16),
 ("hook2", "Miles de muertos.", "+14%", "-6Hz", .18),
 ("hook3", "Y siglos después, Europa sigue peleando por ellas.", "+24%", "+0Hz", .24),
 ("poi1", "732: Poitiers.", "+20%", "-3Hz", .14),
 ("poi2", "Carlos Martel frena a un ejército omeya llegado de Al-Ándalus.", "+26%", "+0Hz", .14),
 ("poi3", "¿Invasión o saqueo?", "+20%", "+4Hz", .10),
 ("poi4", "Todavía se discute.", "+24%", "+0Hz", .22),
 ("lep1", "1571: Lepanto.", "+24%", "-3Hz", .14),
 ("lep2", "Más de cuatrocientos barcos chocan en un solo día.", "+26%", "+2Hz", .14),
 ("lep3", "La Liga Santa gana...", "+22%", "+2Hz", .10),
 ("lep4", "pero los otomanos rehacen su flota en menos de un año.", "+26%", "+0Hz", .22),
 ("vie1", "1683: Viena.", "+24%", "-3Hz", .14),
 ("vie2", "Dos meses de asedio...", "+22%", "-2Hz", .10),
 ("vie3", "hasta que los húsares alados de Sobieski cargan colina abajo.", "+26%", "+3Hz", .30),
 ("gir1", "Pero no era tan simple.", "+14%", "-3Hz", .16),
 ("gir2", "Con Sobieski luchaban tártaros musulmanes.", "+24%", "+0Hz", .12),
 ("gir3", "Y aliados a los otomanos, húngaros cristianos.", "+24%", "+0Hz", .24),
 ("hoy1", "Hoy, unos ven en ellas una Europa que resistió.", "+24%", "+0Hz", .14),
 ("hoy2", "Otros recuerdan siglos de comercio, alianzas y mezcla.", "+24%", "+0Hz", .24),
 ("fin1", "Las batallas terminaron.", "+18%", "-3Hz", .12),
 ("fin2", "La pelea por contarlas, no.", "+16%", "-3Hz", .24),
 ("cta1", "Comenta cuál falta...", "+22%", "+3Hz", .12),
 ("cta2", "porque para encender este debate, bastaron...", "+22%", "+0Hz", .06),
]
async def one(s):
    c = edge_tts.Communicate(s[1], VOICE, rate=s[2], pitch=s[3], boundary="WordBoundary"); a = b""; w = []
    async for x in c.stream():
        if x["type"] == "audio": a += x["data"]
        elif x["type"] == "WordBoundary": w.append([x["text"], x["offset"]/1e7, (x["offset"]+x["duration"])/1e7])
    p = subprocess.run(["ffmpeg","-v","error","-i","pipe:0","-ac","1","-ar",str(SR),"-f","f32le","pipe:1"], input=a, capture_output=True, check=True).stdout
    return np.frombuffer(p, np.float32), w
async def main():
    res = await asyncio.gather(*[one(s) for s in SEG])
    out = [np.zeros(int(.04*SR))]; t = .04; words = []; segs = []
    for s, (a, w) in zip(SEG, res):
        env = np.convolve(np.abs(a), np.ones(480)/480, "same"); on = np.where(env > .006)[0]
        i, j = max(0, on[0]-int(.015*SR)), min(len(a), on[-1]+int(.04*SR))
        c = a[i:j].copy(); f = 240; c[:f] *= np.linspace(0,1,f); c[-f:] *= np.linspace(1,0,f)
        d = len(c)/SR
        for k, x in enumerate(w):
            words.append({"seg": s[0], "w": x[0], "s": round(t+max(0,x[1]-i/SR),3), "e": round(t+min(d,x[2]-i/SR),3)})
        segs.append({"id": s[0], "text": s[1], "s": round(t,3), "e": round(t+d,3)})
        out += [c, np.zeros(int(s[4]*SR))]; t += (len(c)+int(s[4]*SR))/SR
    a = np.concatenate(out); root = os.path.join(os.path.dirname(__file__), "..")
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        wavfile.write(tmp.name, SR, a.astype(np.float32))
        subprocess.run(["ffmpeg","-v","error","-y","-i",tmp.name,"-af","highpass=f=75,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3500:t=q:w=1:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,alimiter=limit=0.9","-ar",str(SR),"-ac","1",root+"/public/audio/voz.wav"], check=True)
    json.dump({"total": round(t,3), "segs": segs, "words": words}, open(root+"/src/lepanto/words.json","w"), ensure_ascii=False, indent=0)
    print("total", round(t,2)); [print(x["id"], x["s"], x["e"]) for x in segs]
asyncio.run(main())
