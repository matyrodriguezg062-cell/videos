"""Genera la narración (voz neural es-MX) y los tiempos por palabra.
Uso: python3 tools/narracion.py   (requiere: pip install edge-tts, ffmpeg)
Si hay un proxy con CA propia, se toma de SSL_CERT_FILE."""
import asyncio, json, os, re, subprocess, tempfile
import certifi
if os.environ.get("SSL_CERT_FILE"):
    certifi.where = lambda: os.environ["SSL_CERT_FILE"]
import edge_tts

VOZ = "es-MX-JorgeNeural"
# (id, texto, rate, pitch, silencio posterior en s)
LINEAS = [
    ("hook", "Tenía dieciocho años... y lo dejaron desangrarse a la vista de todos.", "+4%", "-6Hz", .30),
    ("berlin", "Berlín, 1962. Peter Fechter, albañil, vive encerrado detrás de un muro.", "+10%", "-2Hz", .22),
    ("plan", "El 17 de agosto, él y su amigo Helmut corren hacia la libertad.", "+14%", "+2Hz", .25),
    ("salto", "¡Helmut logra saltar!", "+10%", "+8Hz", .30),
    ("paso", "Peter está a un paso...", "-4%", "-2Hz", .25),
    ("disparo", "y los guardias del régimen comunista disparan.", "+4%", "-6Hz", 1.05),
    ("cae", "Cae del lado oriental. Pide ayuda durante casi una hora.", "+0%", "-6Hz", .30),
    ("nadie", "Nadie cruza.", "-10%", "-10Hz", .75),
    ("crimen", "Su único crimen fue querer ser libre.", "-4%", "-4Hz", 1.7),
    ("cta", "Compártelo, para que nadie olvide su nombre.", "+6%", "+0Hz", .25),
    ("loop", "Porque Peter Fechter...", "+0%", "-4Hz", .12),
]

async def tts(txt, rate, pitch, out):
    palabras, audio = [], b""
    async for c in edge_tts.Communicate(txt, VOZ, rate=rate, pitch=pitch, boundary="WordBoundary").stream():
        if c["type"] == "audio": audio += c["data"]
        elif c["type"] == "WordBoundary":
            palabras.append([c["text"], c["offset"] / 1e7, (c["offset"] + c["duration"]) / 1e7])
    open(out, "wb").write(audio)
    return palabras

async def main():
    d = tempfile.mkdtemp()
    res = await asyncio.gather(*[tts(t, r, p, f"{d}/{i}.mp3") for i, t, r, p, _ in LINEAS])
    t, segs, partes = 0.0, [], []
    SR = 48000
    for (i, txt, _, _, gap), pal in zip(LINEAS, res):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{d}/{i}.mp3", "-ar", str(SR), "-ac", "1", "-f", "s16le", "-"], capture_output=True, check=True).stdout
        ini, fin = max(0, pal[0][1] - .05), pal[-1][2] + .14
        a, b = int(ini * SR) * 2, int(fin * SR) * 2
        clip = raw[a:b]
        dur = len(clip) / 2 / SR
        # las palabras con puntuación original, para los subtítulos
        orig = re.findall(r"\S+", txt)
        segs.append(dict(id=i, ini=round(t, 3), fin=round(t + dur, 3), texto=txt, orig=orig,
                         palabras=[dict(t=w, ini=round(t + x - ini, 3), fin=round(t + y - ini, 3)) for w, x, y in pal]))
        partes.append(clip + b"\0\0" * int(gap * SR)); t += len(partes[-1]) / 2 / SR
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af",
        "highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,loudnorm=I=-16:TP=-2:LRA=9", "-ar", str(SR), "public/audio/voz.wav"], input=b"".join(partes), check=True)
    json.dump(dict(dur=round(t, 3), segs=segs), open("src/fechter/tiempos.json", "w"), ensure_ascii=False, indent=1)
    print("total", t)
    for s in segs: print(s["id"], s["ini"], s["fin"], [(p["t"], p["ini"]) for p in s["palabras"]], len(s["orig"]))
asyncio.run(main())
