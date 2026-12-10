"""Acorta silencios largos de la narración y ajusta el tempo para llegar a la duración objetivo.

Uso: python3 scripts/tighten.py entrada.mp3 salida.wav [objetivo_seg]
"""
import re, subprocess, sys

src, dst = sys.argv[1], sys.argv[2]
target = float(sys.argv[3]) if len(sys.argv) > 3 else 58.0
import os
MAX_PAUSE = float(os.environ.get("MAX_PAUSE", 0.32))
MAX_TEMPO = float(os.environ.get("MAX_TEMPO", 1.25))

out = subprocess.run(["ffmpeg", "-i", src, "-af", "silencedetect=n=-32dB:d=0.18", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
total = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src],
                             capture_output=True, text=True).stdout)
if len(en) < len(st):
    en.append(total)
# tramos de voz = huecos entre silencios (con 60 ms de margen)
speech = []
cur = 0.0
for s, e in zip(st, en):
    if s > cur + 0.01:
        speech.append((max(0, cur - 0.06), min(total, s + 0.06)))
    cur = e
if cur < total - 0.01:
    speech.append((cur - 0.06, total))
# quitar el silencio inicial/final
pieces = []
for k, (a, b) in enumerate(speech):
    pieces.append(("v", a, b))
    if k < len(speech) - 1:
        gap = speech[k + 1][0] - b
        pieces.append(("s", min(gap, MAX_PAUSE)))
raw = sum((p[2] - p[1]) if p[0] == "v" else p[1] for p in pieces)
tempo = min(MAX_TEMPO, max(1.0, raw / target))
print(f"voz+pausas recortadas: {raw:.2f}s -> tempo {tempo:.3f} -> {raw / tempo:.2f}s")

filt, labels = [], []
for i, p in enumerate(pieces):
    if p[0] == "v":
        filt.append(f"[0:a]atrim={p[1]:.3f}:{p[2]:.3f},asetpts=PTS-STARTPTS[p{i}]")
    else:
        filt.append(f"anullsrc=r=44100:cl=mono,atrim=0:{p[1]:.3f}[p{i}]")
    labels.append(f"[p{i}]")
filt.append("".join(labels) + f"concat=n={len(labels)}:v=0:a=1,atempo={tempo:.4f},"
            "highpass=f=70,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5[out]")
# mapa de tiempos original -> nuevo (lo usa align.py)
import json
mp, tnew = [], 0.0
for k, p in enumerate(pieces):
    if p[0] == "v":
        mp.append({"a": p[1], "b": p[2], "n": tnew})
        tnew += (p[2] - p[1]) / tempo
    else:
        tnew += p[1] / tempo
json.dump({"tempo": tempo, "pieces": mp, "total": tnew}, open(dst + ".map.json", "w"), indent=1)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-filter_complex", ";".join(filt),
                "-map", "[out]", "-ac", "1", "-ar", "44100", dst], check=True)
