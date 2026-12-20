"""Generate per-scene narration (MP3) + word timings with edge-tts.

Usage: python3 scripts/tts.py
Writes public/voice/<id>.mp3 and src/data/narration.json
"""
import asyncio
import json
import pathlib
import subprocess

import os
import ssl

import edge_tts
import edge_tts.communicate

# Trust a custom CA bundle (e.g. behind a TLS-inspecting proxy) when SSL_CERT_FILE is set.
if os.environ.get("SSL_CERT_FILE"):
    edge_tts.communicate.SSL_CTX = ssl.create_default_context(cafile=os.environ["SSL_CERT_FILE"])

ROOT = pathlib.Path(__file__).resolve().parent.parent
cfg = json.loads((ROOT / "scripts/script.json").read_text())
out_audio = ROOT / "public/voice"
out_audio.mkdir(parents=True, exist_ok=True)
(ROOT / "src/data").mkdir(parents=True, exist_ok=True)


def duration(path: pathlib.Path) -> float:
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


async def scene(s):
    comm = edge_tts.Communicate(s["text"], cfg["voice"], rate=cfg["rate"], pitch=cfg["pitch"],
                                boundary="WordBoundary")
    words = []
    path = out_audio / f"{s['id']}.mp3"
    with open(path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 10_000  # 100ns -> ms
                words.append({"text": chunk["text"], "startMs": round(start),
                              "endMs": round(start + chunk["duration"] / 10_000)})
    return {"id": s["id"], "text": s["text"], "file": f"voice/{s['id']}.mp3",
            "durationMs": round(duration(path) * 1000), "words": words}


async def main():
    result = [await scene(s) for s in cfg["scenes"]]
    (ROOT / "src/data/narration.json").write_text(json.dumps(result, ensure_ascii=False, indent=1))
    for r in result:
        print(r["id"], r["durationMs"], "ms", len(r["words"]), "words:",
              " ".join(f"{i}:{w['text']}" for i, w in enumerate(r["words"])))
    print("total", sum(r["durationMs"] for r in result) / 1000, "s")


asyncio.run(main())
