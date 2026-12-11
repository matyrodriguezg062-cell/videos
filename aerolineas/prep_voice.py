"""Split narration at scene boundaries, slow slightly, insert comedic beats; remap word times."""
import json, subprocess, unicodedata, re
TEMPO = 0.93
words = json.load(open("audio/voice.mp3.words.json"))
FIX = {"asafatas": "azafatas", "piedo.": "spiedo.", "tesoro": "Tesoro", "tesoro.": "Tesoro.", "estado": "Estado",
       "Ah,": "¡Ay,", "Milagro": "¿Milagro", "ajuste,": "ajuste?", "Abrochense": "Abróchense", "perdía.": "perdía!",
       "aerolíneas": "Aerolíneas", "argentinas?": "Argentinas?", "¿Sabes": "¿Sabés", "Sabes": "¿Sabés", "despega.": "despega."}
for w in words:
    w["w"] = FIX.get(w["w"], w["w"])
def norm(s):
    s = unicodedata.normalize("NFD", s.lower()); s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)
N = [norm(w["w"]) for w in words]
def after(tok, start=0, occ=1):
    c = 0
    for i in range(start, len(N)):
        if N[i].startswith(tok):
            c += 1
            if c == occ: return i + 1
    raise SystemExit("anchor " + tok)
idx = [0]
for tok, occ in [("perdia",1),("regalo",1),("spiedo",1),("cuenta",2),("dolares",1),("dia",1),("ninguno",1),("primera",1),("asado",1)]:
    idx.append(after(tok, idx[-1], occ))
gaps = {1:0.5, 2:0.5, 3:0.9, 4:0.6, 5:0.6, 6:0.6, 7:0.9, 8:0.6, 9:0.7}
dur = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0","audio/voice.mp3"],capture_output=True,text=True).stdout)
import numpy as np
_raw = subprocess.run(["ffmpeg","-v","error","-i","audio/voice.mp3","-f","s16le","-ac","1","-ar","24000","-"],capture_output=True).stdout
_x = np.frombuffer(_raw, np.int16).astype(float) / 32768; SR = 24000
_db = 20 * np.log10(np.sqrt(np.convolve(_x**2, np.ones(240)/240, "same")) + 1e-9)
def snap(t0, win=0.35):
    """Cut at the middle of the longest quiet stretch (< -50 dB) near t0, else at the quietest point."""
    a, b = int((t0 - win) * SR), int((t0 + win) * SR)
    seg = _db[a:b] < -50
    best, bl, i = None, 0, 0
    while i < len(seg):
        if seg[i]:
            j = i
            while j < len(seg) and seg[j]: j += 1
            if j - i > bl: best, bl = (i + j) // 2, j - i
            i = j
        else: i += 1
    if best is None or bl < 0.03 * SR:
        best = int(np.argmin(_db[a:b]))
    return round((a + best) / SR, 4)
cuts = [0.0] + [snap((words[i-1]["e"] + words[i]["s"]) / 2) for i in idx[1:]] + [dur]
for c in cuts[1:-1]:
    print(f"cut {c:6.2f}s level {_db[int(c*SR)]:6.1f} dB")
segs, out_t, newwords = [], 0.0, []
for k in range(len(cuts) - 1):
    a, b = cuts[k], cuts[k+1]
    f = f"build/vseg{k}.wav"
    subprocess.run(["ffmpeg","-y","-v","error","-ss",str(a),"-t",str(round(b-a,4)),"-i","audio/voice.mp3","-af",
                    f"atempo={TEMPO},afade=t=in:d=0.015,afade=t=out:st={(b-a)/TEMPO-(0.15 if k == len(cuts)-2 else 0.015)}:d={0.15 if k == len(cuts)-2 else 0.015}","-ar","48000","-ac","1",f],check=True)
    real = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
    k_scale = real / ((b - a) / TEMPO)
    for w in words:
        mid = (w["s"] + w["e"]) / 2
        if a <= mid < b:
            ws, we = max(w["s"], a), min(w["e"], b)
            newwords.append(dict(w=w["w"], s=round(out_t + (ws-a)/TEMPO*k_scale, 3), e=round(out_t + (we-a)/TEMPO*k_scale, 3)))
    segs.append(f); out_t += real
    if k + 1 in gaps:
        g = gaps[k+1]
        sf = f"build/vgap{k}.wav"
        subprocess.run(["ffmpeg","-y","-v","error","-f","lavfi","-i","anullsrc=r=48000:cl=mono","-t",str(g),sf],check=True)
        segs.append(sf); out_t += g
open("build/vlist.txt","w").write("".join(f"file '{s.split('/')[-1]}'\n" for s in segs))
subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i","build/vlist.txt","-c","pcm_s16le","audio/voice_final.wav"],check=True)
json.dump(newwords, open("audio/voice_final.wav.words.json","w"), ensure_ascii=False)
print("voice_final length", round(out_t,2), "words", len(newwords))
