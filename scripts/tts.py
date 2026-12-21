"""Genera la narración por escena con Edge TTS y un timeline con tiempos por palabra.

Uso: python scripts/tts.py
Salida: public/audio/narracion.mp3 y src/timeline.json
"""
import asyncio
import json
import subprocess
import tempfile
from pathlib import Path

import os
import ssl

import edge_tts
import edge_tts.communicate as _comm

# Detrás de un proxy con CA propia: EDGE_TTS_CA=/ruta/ca.crt
if os.environ.get("EDGE_TTS_CA"):
    _comm.SSL_CTX = ssl.create_default_context(cafile=os.environ["EDGE_TTS_CA"])

ROOT = Path(__file__).resolve().parent.parent
GUION = json.loads((ROOT / "production" / "guion.json").read_text())
AUDIO_DIR = ROOT / "public" / "audio"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)


def duration(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)]
    )
    return float(out)


async def synth(text: str, out: Path):
    com = edge_tts.Communicate(
        text, GUION["voice"], rate=GUION["rate"], pitch=GUION["pitch"], boundary="WordBoundary"
    )
    words = []
    with out.open("wb") as f:
        async for chunk in com.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append(
                    {
                        "text": chunk["text"],
                        "start": chunk["offset"] / 1e7,
                        "end": (chunk["offset"] + chunk["duration"]) / 1e7,
                    }
                )
    return words


async def main():
    tmp = Path(tempfile.mkdtemp())
    gap = GUION["gapSeconds"]
    t = 0.35  # pequeño respiro inicial
    scenes = []
    wavs = []
    # silencio inicial
    lead = tmp / "lead.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", str(t), str(lead)], check=True)
    wavs.append(lead)
    for i, sc in enumerate(GUION["scenes"]):
        mp3 = tmp / f"{i:02d}.mp3"
        words = await synth(sc["text"], mp3)
        wav = tmp / f"{i:02d}.wav"
        pad = gap if i < len(GUION["scenes"]) - 1 else 1.6
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(mp3), "-af", f"areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur={pad}", "-ar", "48000", "-ac", "1", str(wav)],
            check=True,
        )
        d = duration(wav)
        scenes.append(
            {
                "id": sc["id"],
                "text": sc["text"],
                "keywords": sc["keywords"],
                "start": round(t, 3),
                "duration": round(d, 3),
                "words": [
                    {"text": w["text"], "start": round(t + w["start"], 3), "end": round(t + w["end"], 3)}
                    for w in words
                ],
            }
        )
        wavs.append(wav)
        t += d
        print(f"{sc['id']:12s} {d:5.2f}s  words={len(words)}")
    lst = tmp / "list.txt"
    lst.write_text("".join(f"file '{w}'\n" for w in wavs))
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-ar", "48000", "-ac", "1",
         str(AUDIO_DIR / "narracion.wav")],
        check=True,
    )
    total = duration(AUDIO_DIR / "narracion.wav")
    (ROOT / "src" / "timeline.json").write_text(
        json.dumps({"total": round(total, 3), "scenes": scenes}, ensure_ascii=False, indent=1)
    )
    print(f"TOTAL {total:.2f}s")


asyncio.run(main())
