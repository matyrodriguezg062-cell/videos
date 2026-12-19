"""Generate per-scene narration with word timings (edge-tts) -> public/audio + src/data/timeline.json"""
import asyncio, json, subprocess, sys
from pathlib import Path
import os, ssl
import edge_tts
import edge_tts.communicate as _ec
# Honour a custom CA bundle (e.g. corporate/agent proxy) if SSL_CERT_FILE is set
if os.environ.get("SSL_CERT_FILE"):
    _ec.SSL_CTX = ssl.create_default_context(cafile=os.environ["SSL_CERT_FILE"])

ROOT = Path(__file__).resolve().parent.parent
cfg = json.loads((ROOT / "scripts/narration.json").read_text())
OUT = ROOT / "public/audio"
GAP = 0.30  # seconds of air after the last spoken word of each scene

def dur(p):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(p)]).decode())

async def gen(scene):
    c = edge_tts.Communicate(scene["text"], cfg["voice"], rate=cfg["rate"], pitch=cfg["pitch"], boundary="WordBoundary")
    mp3 = OUT / f"vo_{scene['id']}.mp3"
    words = []
    with open(mp3, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                s = ch["offset"] / 1e7
                words.append({"text": ch["text"], "start": round(s, 3), "end": round(s + ch["duration"] / 1e7, 3)})
    return mp3, words

async def main():
    only = set(sys.argv[1:])
    tl = []
    t = 0.0
    for sc in cfg["scenes"]:
        mp3, words = await gen(sc)
        d = min(dur(mp3), words[-1]["end"] + 0.05)  # ignore TTS trailing silence
        tl.append({"id": sc["id"], "text": sc["text"], "start": round(t, 3), "audioDuration": round(d, 3), "duration": round(d + GAP, 3), "words": words})
        print(f"{sc['id']:14s} {d:6.2f}s  words={len(words)}")
        t += d + GAP
    (ROOT / "src/data/timeline.json").write_text(json.dumps({"total": round(t + 1.2, 3), "scenes": tl}, ensure_ascii=False, indent=1))
    print("TOTAL", round(t + 1.2, 2))

asyncio.run(main())
