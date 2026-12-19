"""Genera la narración por escena con edge-tts y exporta tiempos por palabra."""
import asyncio, json, subprocess, sys
from pathlib import Path
import os, ssl
import edge_tts
import edge_tts.communicate as _c
# Confía en el CA del entorno si existe (proxy corporativo); si no, usa el de certifi.
_ca = os.environ.get("SSL_CERT_FILE")
if _ca:
    _c.SSL_CTX = ssl.create_default_context(cafile=_ca)

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = json.loads((ROOT / "src" / "script.json").read_text())
OUT = ROOT / "public" / "audio"
VOICE = "es-MX-JorgeNeural"
RATE = "+12%"

async def gen(scene):
    words = []
    path = OUT / f"vo_{scene['id']}.mp3"
    com = edge_tts.Communicate(scene["text"], VOICE, rate=RATE, pitch="-2Hz", boundary="WordBoundary")
    with open(path, "wb") as f:
        async for chunk in com.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({"text": chunk["text"],
                              "startMs": chunk["offset"] / 10000,
                              "endMs": (chunk["offset"] + chunk["duration"]) / 10000})
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                         "-of", "csv=p=0", str(path)]).decode())
    return {"id": scene["id"], "file": f"audio/vo_{scene['id']}.mp3", "durationMs": dur * 1000, "words": words}

async def main():
    res = [await gen(s) for s in SCRIPT]
    (ROOT / "src" / "timings.json").write_text(json.dumps(res, ensure_ascii=False, indent=1))
    for r in res:
        print(r["id"], round(r["durationMs"]), len(r["words"]))

asyncio.run(main())
