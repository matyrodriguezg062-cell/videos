"""Genera la narración por escena con edge-tts y exporta tiempos por palabra.

Uso: python3 scripts/tts.py
Salida: public/voice/sNN.mp3 y src/data/narration.json
"""
import asyncio
import json
import pathlib
import subprocess

import os
import ssl

import edge_tts
import edge_tts.communicate as _ec

# Si hay un CA corporativo/proxy configurado, úsalo para verificar TLS.
_ca = os.environ.get("SSL_CERT_FILE")
if _ca:
    _ec.SSL_CTX = ssl.create_default_context(cafile=_ca)

ROOT = pathlib.Path(__file__).resolve().parent.parent
VOICE = "es-MX-JorgeNeural"
RATE = "+25%"
PITCH = "-2Hz"
GAP = 0.35  # silencio entre escenas (s)

SCENES = json.loads((ROOT / "scripts" / "script.json").read_text())


async def synth(idx, text):
    out = ROOT / "public" / "voice" / f"s{idx:02d}.mp3"
    out.parent.mkdir(parents=True, exist_ok=True)
    com = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH, boundary="WordBoundary")
    words = []
    with open(out, "wb") as f:
        async for chunk in com.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "text": chunk["text"],
                    "start": chunk["offset"] / 1e7,
                    "end": (chunk["offset"] + chunk["duration"]) / 1e7,
                })
    dur = float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "csv=p=0", str(out)]).decode().strip())
    return {"file": f"voice/s{idx:02d}.mp3", "duration": dur, "words": words}


async def main():
    t = 0.4  # pequeño respiro inicial
    scenes = []
    for i, s in enumerate(SCENES):
        r = await synth(i, s["text"])
        scenes.append({"id": s["id"], "start": t, **r, "highlight": s.get("highlight", []), "text": s["text"]})
        # avanzar hasta el final real de la voz (edge-tts deja ~0.7 s de silencio)
        t += r["words"][-1]["end"] + GAP
    total = t + 1.0
    data = {"total": total, "scenes": scenes}
    dst = ROOT / "src" / "data" / "narration.json"
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(json.dumps(data, ensure_ascii=False, indent=1))
    for s in scenes:
        print(f"{s['id']:<10} {s['start']:6.2f}s  dur {s['duration']:5.2f}s  words {len(s['words'])}")
    print(f"TOTAL {total:.2f}s")


asyncio.run(main())
