"""Build timeline.json from whisper word timestamps of the narration."""
import json, unicodedata, re, sys

LEAD = 0.5  # seconds of silence before voice starts
words = json.load(open("audio/voice_final.wav.words.json"))
voice_len = float(sys.argv[1])

def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)

FIX = {"sabes": "¿Sabés", "aerolineas": "Aerolíneas", "argentinas?": "Argentinas?"}
for w in words:
    w["s"] += LEAD; w["e"] += LEAD
    n = norm(w["w"])
    if n == "sabes":
        w["w"] = w["w"].replace("Sabes", "Sabés").replace("sabes", "sabés")
    w["w"] = w["w"].replace("aerolíneas", "Aerolíneas").replace("argentinas", "Argentinas").replace("tesoro", "Tesoro")

N = [norm(w["w"]) for w in words]

def after(token, start=0, occ=1):
    c = 0
    for i in range(start, len(N)):
        if N[i].startswith(token):
            c += 1
            if c == occ:
                return i + 1
    raise SystemExit(f"anchor not found: {token}")

idx = [0]
idx.append(after("perdia"))
idx.append(after("regalo", idx[-1]))
idx.append(after("spiedo", idx[-1]))
idx.append(after("cuenta", idx[-1], 2))
idx.append(after("dolares", idx[-1]))
idx.append(after("dia", idx[-1]))
idx.append(after("ninguno", idx[-1]))
idx.append(after("primera", idx[-1]))
idx.append(after("asado", idx[-1]))
print("scene word idx", idx)

DUR = round(LEAD + voice_len + 1.75, 2)
starts = [0.0] + [round(words[i]["s"] - 0.08, 2) for i in idx[1:]]
ends = starts[1:] + [DUR]

def wt(token, start=0, exact=False):
    for i in range(start, len(N)):
        if (N[i] == token) if exact else N[i].startswith(token):
            return words[i]["s"]
    return None

YEL, COR, TEAL, WHITE = [255, 214, 10], [235, 87, 70], [22, 128, 128], [255, 255, 255]
spec = [
    dict(img="s0.png", move="up", title="¿QUÉ VOLABA MÁS ALTO?"),
    dict(img="s1.png", move="in", title="1950: NACE LA LÍNEA DE BANDERA"),
    dict(img="s2.png", move="out", title="AÑOS 90: PRIVATIZACIÓN", title_color=COR, title_tc=WHITE),
    dict(img="s3.png", move="in", title="2008: VUELVE AL ESTADO", title_color=TEAL, title_tc=WHITE),
    dict(img="s4.png", move="up", title="LO QUE PUSO EL TESORO (2008-2023)", title_size=72, source="Fuente: transferencias del Tesoro Nacional, 2008-2023",
         numbers=[dict(at=1.2, **{"from": 0, "to": 8000}, prefix="US$ ", suffix=" M", y=760, count_time=1.6,
                       label="¡más de 8 mil millones de dólares!", color=COR)]),
    dict(img="s5.png", move="side", title="¿CUÁNTO POR AÑO?", source="Promedio aprox. 2008-2023",
         numbers=[dict(at=0.2, **{"from": 0, "to": 500}, prefix="≈ US$ ", suffix=" M", y=620, label="por año", color=TEAL, rot=-3, size=120),
                  dict(at=None, **{"from": 0, "to": 1.5}, dec=1, prefix="US$ ", suffix=" M", y=1080, label="¡POR DÍA!", color=COR, rot=3, size=140)]),
    dict(img="s6.png", move="side", title="= 5 DEPTOS EN PALERMO… POR DÍA", title_size=80),
    dict(img="s7.png", move="in", title="¿POR QUÉ?", title_size=110),
    dict(img="s8.png", move="up", title="2024: NÚMEROS EN AZUL", title_color=TEAL, title_tc=WHITE, source="Fuente: resultados informados por la empresa, 2024"),
    dict(img="s9.png", move="in", title="¿PRIVATIZAR O NO?", title_size=100, title_color=COR, title_tc=WHITE),
]
scenes = []
for k, s in enumerate(spec):
    s["start"], s["end"] = starts[k], ends[k]
    scenes.append(s)
# second number in scene 5 appears when "millón" is said
t_millon = wt("millon", idx[5], exact=True)
scenes[5]["numbers"][1]["at"] = round(t_millon - scenes[5]["start"], 2)
cuenta_t = wt("cuenta", idx[3])

sfx = []
for k in range(1, len(scenes)):
    sfx.append(dict(f="whoosh.mp3", t=scenes[k]["start"] - 0.15, v=0.25))
sfx += [
    dict(f="jet.mp3", t=0.0, v=0.30, ss=40.0, d=3.5),
    dict(f="fail.mp3", t=words[idx[3] - 1]["e"] + 0.05, v=0.45),
    dict(f="applause.mp3", t=wt("aplausos", idx[3]), v=0.35),
    dict(f="cash.mp3", t=cuenta_t, v=0.5),
    dict(f="cash.mp3", t=scenes[4]["start"] + 1.2, v=0.5),
    dict(f="cash.mp3", t=t_millon, v=0.55),
    dict(f="ding.mp3", t=scenes[9]["start"], v=0.45),
]
# captions: chunk words (max 4, break after punctuation)
chunks, cur = [], []
for i, w in enumerate(words):
    cur.append(i)
    if len(cur) == 4 or re.search(r"[.,?!…:]$", w["w"]) or i + 1 in idx:
        chunks.append(cur); cur = []
if cur: chunks.append(cur)

json.dump(dict(duration=DUR, lead=LEAD, scenes=scenes, words=words, chunks=chunks, sfx=sfx),
          open("timeline.json", "w"), ensure_ascii=False, indent=1)
for s in scenes: print(s["start"], s["end"], s["title"])
print("DUR", DUR)
