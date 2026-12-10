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
cuts = [0.0] + [round((words[i-1]["e"] + words[i]["s"]) / 2, 3) for i in idx[1:]] + [dur]
segs, out_t, newwords = [], 0.0, []
for k in range(len(cuts) - 1):
    a, b = cuts[k], cuts[k+1]
    f = f"build/vseg{k}.wav"
    subprocess.run(["ffmpeg","-y","-v","error","-i","audio/voice.mp3","-ss",str(a),"-to",str(b),"-af",
                    f"atempo={TEMPO},afade=t=in:d=0.01,afade=t=out:st={(b-a)/TEMPO-0.02}:d=0.02","-ar","48000","-ac","1",f],check=True)
    for w in words:
        if a <= w["s"] < b:
            newwords.append(dict(w=w["w"], s=round(out_t + (w["s"]-a)/TEMPO, 3), e=round(out_t + (min(w["e"],b)-a)/TEMPO, 3)))
    segs.append(f); out_t += (b - a) / TEMPO
    if k + 1 in gaps:
        g = gaps[k+1]
        sf = f"build/vgap{k}.wav"
        subprocess.run(["ffmpeg","-y","-v","error","-f","lavfi","-i","anullsrc=r=48000:cl=mono","-t",str(g),sf],check=True)
        segs.append(sf); out_t += g
open("build/vlist.txt","w").write("".join(f"file '{s.split('/')[-1]}'\n" for s in segs))
subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i","build/vlist.txt","-c","pcm_s16le","audio/voice_final.wav"],check=True)
json.dump(newwords, open("audio/voice_final.wav.words.json","w"), ensure_ascii=False)
print("voice_final length", round(out_t,2), "words", len(newwords))
