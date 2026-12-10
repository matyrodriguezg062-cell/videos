"""Alinea los segmentos del guion con la narración (una sola toma).

Uso: python3 scripts/align.py public/voice/narracion.mp3

1. Detecta silencios con ffmpeg (silencedetect).
2. Estima dónde empieza cada segmento por proporción de caracteres.
3. Ajusta cada corte al silencio más cercano y reescribe start/dur en
   src/inflacion/segments.ts.
"""
import re
import subprocess
import sys

SEG_FILE = "src/inflacion/segments.ts"


def silences(path, noise="-32dB", d=0.18):
    out = subprocess.run(
        ["ffmpeg", "-i", path, "-af", f"silencedetect=n={noise}:d={d}", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    dur = float(subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
        capture_output=True, text=True).stdout)
    if len(ends) < len(starts):
        ends.append(dur)
    return list(zip(starts, ends)), dur


def main(path):
    src = open(SEG_FILE, encoding="utf-8").read()
    texts = re.findall(r'text: "(.*?)"', src)
    sil, total = silences(path)
    speech_start = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    speech_end = sil[-1][0] if sil and sil[-1][1] >= total - 0.05 else total
    inner = [s for s in sil if s[0] > speech_start + 0.1 and s[1] < speech_end - 0.1]

    weights = [len(t) + 12 for t in texts]  # +12: pausa típica entre frases
    W = sum(weights)
    cuts = [speech_start]
    acc = 0
    used = set()
    for w in weights[:-1]:
        acc += w
        guess = speech_start + (speech_end - speech_start) * acc / W
        # silencio más cercano (preferimos los largos), sin reutilizar
        best = min(
            (i for i in range(len(inner)) if i not in used and (inner[i][0] + inner[i][1]) / 2 > cuts[-1]),
            key=lambda i: abs((inner[i][0] + inner[i][1]) / 2 - guess) - 0.8 * (inner[i][1] - inner[i][0]),
        )
        used.add(best)
        cuts.append(inner[best][1] - 0.05)  # arranca justo antes de la siguiente frase
    ends = []
    for k in range(len(texts)):
        if k < len(texts) - 1:
            nxt = cuts[k + 1] + 0.05
            # fin de la frase = inicio del silencio que precede a la siguiente
            prev_sil = [s for s in inner if abs(s[1] - nxt) < 0.01]
            ends.append(prev_sil[0][0] if prev_sil else nxt)
        else:
            ends.append(speech_end)

    for k, t in enumerate(texts):
        print(f"{k+1:02d} {cuts[k]:6.2f} → {ends[k]:6.2f} ({ends[k]-cuts[k]:5.2f}s)  {t[:60]}")
    print(f"total voz: {total:.2f}s")

    # reescribe start/dur en orden
    it = iter(zip(cuts, ends))

    def rep(m):
        s, e = next(it)
        return f"start: {s:.2f},\n    dur: {e - s:.2f},"

    src = re.sub(r"start: [\d.]+,\n    dur: [\d.]+,", rep, src)
    open(SEG_FILE, "w", encoding="utf-8").write(src)


if __name__ == "__main__":
    main(sys.argv[1])
