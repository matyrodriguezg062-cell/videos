"""Genera la narracion (edge-tts) y src/rodrigazo/timing.json con el tiempo de cada palabra.
Sintaxis del guion: {hablado|mostrado} cambia el subtitulo; *palabra* la resalta."""
import asyncio, json, re, subprocess, sys, os, tempfile, unicodedata
import certifi, numpy as np
if os.environ.get("SSL_CERT_FILE"):  # respeta el CA del entorno (proxy); edge-tts solo mira certifi
    certifi.where = lambda: os.environ["SSL_CERT_FILE"]
import edge_tts
VOICE = "es-MX-JorgeNeural"
SR = 48000
# id, pausa posterior (s), rate, pitch, texto
LINES = [
 ("hook1", .10, "+12%", "+0Hz", "Anoche, tu sueldo valía *{cien dólares|100 dólares}*."),
 ("hook2", .10, "+6%",  "-4Hz", "Hoy vale *{treinta y ocho|38}*."),
 ("hook3", .28, "+12%", "+4Hz", "¡Y no gastaste *ni un peso*!"),
 ("ctx1",  .08, "+18%", "+0Hz", "Argentina, junio de *{mil novecientos setenta y cinco|1975}*."),
 ("ctx2",  .08, "+18%", "+0Hz", "Gobierna *Isabel Perón*, y la economía es una *olla a presión*."),
 ("rod1",  .06, "+16%", "+0Hz", "Su nuevo ministro, *Celestino Rodrigo*, decide destaparla..."),
 ("rod2",  .35, "+4%",  "+6Hz", "¡De *golpe*!"),
 ("dol",   .10, "+18%", "+4Hz", "El *dólar* salta de {diez|10} a *{veintiséis pesos|26 pesos}*."),
 ("naf",   .15, "+18%", "+2Hz", "La *nafta* sube más de *{ciento setenta por ciento|170%}*."),
 ("sue",   .15, "+16%", "-2Hz", "¿Y el sueldo? Le ponen un *techo*: *{treinta y ocho por ciento|38%}*."),
 ("asc1",  .05, "+16%", "+2Hz", "Los precios suben en *ascensor*..."),
 ("asc2",  .15, "+6%",  "-4Hz", "y el sueldo, por la *escalera*."),
 ("gon",   .20, "+20%", "+2Hz", "La gente *vacía las góndolas*, porque mañana todo cuesta *más*."),
 ("hue1",  .06, "+16%", "+0Hz", "Y entonces pasa lo impensado:"),
 ("hue2",  .15, "+16%", "+4Hz", "la primera *huelga general* contra un gobierno *peronista*."),
 ("cae",   .15, "+16%", "+0Hz", "Rodrigo *cae*, en menos de *{cincuenta días|50 días}*."),
 ("inf1",  .15, "+18%", "+2Hz", "Pero ese año, la *inflación* llega al *{trescientos treinta y cinco por ciento|335%}*."),
 ("inf2",  .06, "+12%", "-2Hz", "El ministro se fue. La inflación *se quedó*:"),
 ("inf3",  .20, "+18%", "+0Hz", "más de *{cien por ciento|100%}* anual, casi todos los años, hasta *{mil novecientos noventa y uno|1991}*."),
 ("cta",   .10, "+18%", "+3Hz", "¿En tu casa vivieron el Rodrigazo? *¡Cuéntalo* en los *comentarios!*"),
 ("loop",  .12, "+12%", "-2Hz", "Porque todo puede cambiar en *una noche*..."),
]
norm = lambda s: "".join(c for c in unicodedata.normalize("NFD", s.lower()) if c.isalnum())
def parse(t):
    """-> tokens [{say, show, hi}] uno por unidad de subtitulo"""
    out, hi = [], False
    for m in re.finditer(r"\*|\{([^|]+)\|([^}]+)\}([^\s*]*)|[^\s*{]+", t):
        if m[0] == "*":
            hi = not hi
        elif m[1]:
            out.append(dict(say=m[1]+m[3], show=m[2]+m[3], hi=hi))
        elif not norm(m[0]) and out:
            out[-1]["show"] += m[0]; out[-1]["say"] += m[0]
        else:
            out.append(dict(say=m[0], show=m[0], hi=hi))
    return out
SEM = asyncio.Semaphore(4)
async def synth(line, voice):
  async with SEM:
    return await _synth(line, voice)
async def _synth(line, voice):
    id_, gap, rate, pitch, t = line
    toks = parse(t)
    com = edge_tts.Communicate(" ".join(x["say"] for x in toks), voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    audio, wb = b"", []
    async for c in com.stream():
        if c["type"] == "audio": audio += c["data"]
        elif c["type"] == "WordBoundary": wb.append((c["offset"]/1e7, (c["offset"]+c["duration"])/1e7, norm(c["text"])))
    pcm = subprocess.run(["ffmpeg","-v","error","-i","-","-f","f32le","-ac","1","-ar",str(SR),"-"], input=audio, stdout=subprocess.PIPE, check=True).stdout
    x = np.frombuffer(pcm, np.float32).copy()
    # alinear por caracteres
    chars = []
    for a, b, w in wb:
        n = max(1, len(w))
        chars += [(a+(b-a)*i/n, a+(b-a)*(i+1)/n) for i in range(len(w))]
    need = sum(len(norm(k["say"])) for k in toks)
    assert need == len(chars), (id_, need, len(chars), wb)
    p = 0
    for k in toks:
        n = len(norm(k["say"])); k["s"], k["e"] = chars[p][0], chars[p+n-1][1]; p += n
    loud = np.where(np.abs(x) > .012)[0]
    a, b = max(0, loud[0]-int(.02*SR)), min(len(x), loud[-1]+int(.05*SR))
    return dict(id=id_, gap=gap, x=x[a:b], off=a/SR, toks=toks)
async def main(voice):
    res = await asyncio.gather(*[synth(l, voice) for l in LINES])
    t, lines, buf = 0.0, [], []
    for r in res:
        d = len(r["x"])/SR
        lines.append(dict(id=r["id"], start=round(t,3), end=round(t+d,3), words=[
            dict(t=k["show"], hi=k["hi"], s=round(max(t,t+k["s"]-r["off"]),3), e=round(t+k["e"]-r["off"],3)) for k in r["toks"]]))
        buf += [r["x"], np.zeros(int(r["gap"]*SR), np.float32)]; t += len(buf[-2])/SR + len(buf[-1])/SR
    x = np.concatenate(buf); 
    here = os.path.join(os.path.dirname(__file__), "..")
    x.astype(np.float32).tofile(os.path.join(tempfile.gettempdir(), "voz.f32"))
    json.dump(dict(duration=round(len(x)/SR,3), lines=lines), open(os.path.join(here,"src/rodrigazo/timing.json"),"w"), ensure_ascii=False, indent=1)
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i",os.path.join(tempfile.gettempdir(),"voz.f32"),
      "-af","highpass=f=75,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3500:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=6:release=90:makeup=2",
      os.path.join(here,"public/audio/voz.wav")], check=True)
    for l in lines: print(f'{l["start"]:6.2f} {l["end"]:6.2f} {l["id"]:6}', " ".join(w["t"] for w in l["words"]))
    print("total", len(x)/SR)
asyncio.run(main(sys.argv[1] if len(sys.argv)>1 else VOICE))
