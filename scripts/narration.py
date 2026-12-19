"""Genera la narración por escena (edge-tts, es-MX) y src/data/timeline.json
con duraciones y subtítulos palabra por palabra."""
import asyncio, json, ssl, subprocess, os, re
import edge_tts
import edge_tts.communicate as _c

CA = "/root/.ccr/ca-bundle.crt"
if os.path.exists(CA):
    _c.SSL_CTX = ssl.create_default_context(cafile=CA)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE = "es-MX-JorgeNeural"
RATE = "+16%"
FPS = 30
PAD_BEFORE = 0.1  # s de aire antes de cada frase
PAD_AFTER = 0.3   # s de aire después

# (id, texto narrado, reemplazos para subtítulos, palabras a resaltar)
SEGMENTS = [
    ("postal", "Autos clásicos, fachadas de colores y música en cada esquina. La Habana de postal.",
     [], ["postal"]),
    ("gira", "Pero gira la cámara una sola calle… y todo cambia.",
     [], ["gira", "cambia"]),
    ("rey", "Él es Rey. Gana el salario medio estatal: seis mil novecientos treinta pesos al mes.",
     [("seis mil novecientos treinta pesos", "6.930 pesos")], ["Rey", "6.930 pesos"]),
    ("dolares", "En el mercado informal, eso son unos trece dólares. Menos que la cena de un turista.",
     [("trece dólares", "13 dólares")], ["13 dólares", "cena"]),
    ("luz", "Y la luz… Hasta septiembre de 2026, la red eléctrica de todo el país colapsó ocho veces.",
     [("ocho veces", "8 veces")], ["luz", "8 veces"]),
    ("reuters", "Un vecino le contó a Reuters: esta vez ni nos dimos cuenta de que todo el sistema había colapsado, porque ya estábamos en apagón.",
     [], ["Reuters", "apagón"]),
    ("nbc", "Otros, a NBC News: apagones de hasta treinta horas, comida que se echa a perder y cocinas de carbón.",
     [("treinta horas", "30 horas")], ["NBC", "30 horas", "carbón"]),
    ("exodo", "Por eso tantos se van. Un demógrafo cubano estima que la población cayó casi un veinticuatro por ciento en cuatro años.",
     [("veinticuatro por ciento", "24 %"), ("cuatro años", "4 años")], ["van", "24 %"]),
    ("giro", "Y aquí el giro: la postal y el apagón no están en dos países distintos. Están en la misma calle.",
     [], ["giro", "misma", "calle"]),
    ("final", "La próxima vez que veas la foto perfecta… mira lo que queda detrás.",
     [], ["detrás"]),
]


def norm(w):
    return re.sub(r"[^\wáéíóúñü%-]", "", w.lower())


def apply_replacements(words, reps):
    """Fusiona secuencias de palabras en un solo token con texto de pantalla."""
    for phrase, display in reps:
        target = [norm(p) for p in phrase.split()]
        n = len(target)
        for i in range(len(words) - n + 1):
            if [norm(w["text"]) for w in words[i:i + n]] == target:
                merged = {"text": display, "start": words[i]["start"], "end": words[i + n - 1]["end"]}
                words[i:i + n] = [merged]
                break
        else:
            raise SystemExit(f"Reemplazo no encontrado: {phrase}")
    return words


async def synth(seg_id, text):
    out = os.path.join(ROOT, "public", "audio", f"vo_{seg_id}.mp3")
    comm = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary")
    words = []
    with open(out, "wb") as f:
        async for ch in comm.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                s = ch["offset"] / 1e7
                words.append({"text": ch["text"], "start": s, "end": s + ch["duration"] / 1e7})
    dur = float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]).strip())
    return words, dur


async def main():
    timeline, t = [], 0.0
    for seg_id, text, reps, hl in SEGMENTS:
        words, dur = await synth(seg_id, text)
        # reponer puntuación final del texto original al token correspondiente
        words = apply_replacements(words, reps)
        spoken = words[-1]["end"]  # edge-tts deja ~0.7 s de silencio al final del mp3
        tail = 1.6 if seg_id == SEGMENTS[-1][0] else PAD_AFTER
        total = PAD_BEFORE + spoken + tail
        frames = round(total * FPS)
        hl_norm = {norm(h) for h in hl}
        timeline.append({
            "id": seg_id,
            "text": text,
            "audio": f"audio/vo_{seg_id}.mp3",
            "startFrame": round(t * FPS),
            "durationInFrames": frames,
            "voOffsetFrames": round(PAD_BEFORE * FPS),
            "words": [{
                "text": w["text"],
                "startMs": round((t + PAD_BEFORE + w["start"]) * 1000),
                "endMs": round((t + PAD_BEFORE + w["end"]) * 1000),
                "highlight": norm(w["text"]) in hl_norm,
            } for w in words],
        })
        t += frames / FPS
        print(f"{seg_id:8s} {dur:5.2f}s  -> {frames} frames")
    data = {"fps": FPS, "totalFrames": round(t * FPS), "voice": VOICE, "segments": timeline}
    with open(os.path.join(ROOT, "src", "data", "timeline.json"), "w") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print(f"TOTAL {t:.2f}s")

asyncio.run(main())
