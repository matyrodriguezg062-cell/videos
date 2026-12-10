"""Build timing.json (scenes, overlays, captions, sfx) from whisper word timestamps."""
import json, os, re, unicodedata

ROOT = os.path.dirname(os.path.abspath(__file__))
words = json.load(open(f"{ROOT}/audio/words.json"))
END_PAD = 1.3
DUR = round(words[-1]["end"] + END_PAD, 2)


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)


NW = [norm(w["word"]) for w in words]


def at(phrase, after=0.0, end=False):
    """time where `phrase` starts (or ends) in the narration, searching after `after` seconds."""
    toks = [norm(x) for x in phrase.split()]
    for i in range(len(NW) - len(toks) + 1):
        if words[i]["start"] + 1e-3 < after:
            continue
        if all(NW[i + j] == toks[j] or (len(toks[j]) > 3 and NW[i + j].startswith(toks[j])) for j in range(len(toks))):
            return words[i + len(toks) - 1]["end"] if end else words[i]["start"]
    raise SystemExit(f"phrase not found: {phrase!r} after {after}")


YEL, INK, RED, TEAL, WHITE, CREAM = [246, 196, 0], [20, 20, 20], [226, 82, 62], [24, 120, 120], [255, 255, 255], [246, 238, 222]

# ---- scenes ----
cuts = [
    (0, 0.0, "in", (0, -0.4)),
    (1, at("se les dice") - 0.1, "in", (0, 0.3)),
    (2, at("figuran") - 0.1, "out", (0.3, 0)),
    (3, at("son como el") - 0.1, "in", (0, -0.3)),
    (4, at("cuantos") - 0.1, "in", (0, 0.4)),
    (5, at("hagamos") - 0.1, "out", (0, -0.4)),
    (6, at("con esa") - 0.1, "in", (0, 0.3)),
    (7, at("ojo") - 0.1, "in", (0.3, 0)),
    (8, at("asi que") - 0.1, "in", (0, 0)),
]
scenes = []
for i, (img, st, z, pan) in enumerate(cuts):
    en = cuts[i + 1][1] if i + 1 < len(cuts) else DUR
    scenes.append({"img": img, "start": round(max(0, st), 3), "end": round(en, 3), "zoom": z, "pan": pan})
S = lambda i: scenes[i]["end"]

ov, sfx = [], []


def box(text, start, end, y, **kw):
    ov.append({"kind": "box", "text": text, "start": round(start, 3), "end": round(end, 3), "y": y, **kw})
    sfx.append(("pop", start, 0.35))


# 0 hook
box("COBRAR POR NO HACER NADA", at("cobra"), S(0), 330, size=84)
box("(NO, TU CUÑADO NO)", at("y no"), S(0), 560, size=56, bg=WHITE, rot=-3)
sfx.append(("scratch", at("y no") - 0.05, 0.55))
# 1 definition
box("ÑOQUI", at("noquis"), S(1), 290, size=150, bg=CREAM)
box("DÍA 29 = DÍA DE COBRO", at("porque"), S(1), 500, size=66)
sfx.append(("cash", at("cobrar") - 0.1, 0.55))
# 2 ghost
box("EN LA PLANILLA: SÍ", at("figuran"), S(2), 320, size=72, bg=TEAL, fg=WHITE)
box("EN LA OFICINA: NUNCA", at("nadie"), S(2), 500, size=72, bg=RED, fg=WHITE)
sfx.append(("whoosh", at("nadie") - 0.15, 0.45))
# 3 wifi joke
box("EL WIFI DE LA REPARTICIÓN", at("wifi"), S(3), 330, size=72)
ov.append({"kind": "stamp", "text": "NO ANDA", "start": at("no anda"), "end": S(3), "y": 980, "size": 130})
sfx.append(("trombone", at("anda", end=True) - 0.05, 0.42))
# 4 how many
box("¿CUÁNTOS HAY?", at("cuantos"), at("5") - 0.05, 320, size=90)
box("ENTRE 5% Y 7% SERÍAN FANTASMAS", at("5"), S(4), 320, size=74)
box("DE ~4.000.000 DE EMPLEADOS PÚBLICOS", at("4 millones"), S(4), 560, size=58, bg=WHITE)
box("Estimación citada por el diario La Nación", at("4 millones"), S(4), 1760, size=34, bg=WHITE, maxw=1000)
# 5 the math
ov.append({"kind": "counter", "from": 0, "to": 200000, "suffix": " ÑOQUIS", "start": at("200000 noquis"), "end": S(5), "y": 280, "size": 92, "count_dur": 1.0})
sfx.append(("pop", at("200000 noquis"), 0.35))
box("× $1.000.000 POR MES", at("si cada"), S(5), 460, size=66, bg=WHITE)
t_big = at("son 200000")
ov.append({"kind": "counter", "from": 0, "to": 200_000_000_000, "prefix": "$", "start": t_big, "end": S(5), "y": 680, "size": 92, "count_dur": 1.3, "bg": RED, "fg": WHITE})
box("POR MES", t_big + 0.6, S(5), 850, size=60)
sfx.append(("cash", t_big + 1.1, 0.6))
ov.append({"kind": "stamp", "text": "+$2,6 BILLONES AL AÑO", "start": at("aguinaldo"), "end": S(5), "y": 1130, "size": 78, "bg": INK, "rot": -4})
sfx.append(("cash", at("26"), 0.6))
# 6 what it could pay
box("ESCUELAS", at("escuelas"), S(6), 300, size=78, rot=-3)
box("HOSPITALES", at("hospitales"), S(6), 500, size=78, bg=WHITE, rot=2)
box("RUTAS SIN POZOS", at("rutas"), S(6), 700, size=78, bg=TEAL, fg=WHITE, rot=-2)
# 7 fairness
sfx.append(("scratch", at("ojo") - 0.08, 0.5))
box("LA MAYORÍA DE LOS ESTATALES SÍ LABURA", at("ojo"), S(7), 330, size=66, bg=TEAL, fg=WHITE)
box("A LOS ÑOQUIS LOS PAGAMOS TODOS", at("el problema"), S(7), 600, size=70, bg=RED, fg=WHITE)
# 8 outro
box("EL 29, PLATA ABAJO DEL PLATO", at("asi que"), S(8), 320, size=66, bg=WHITE)
box("VOS, AL MENOS, TUS ÑOQUIS TE LOS COCINASTE", at("acordate"), S(8), 560, size=70)
sfx.append(("whoosh", at("acordate") - 0.15, 0.4))

# ---- captions: groups of up to 3 words, break on punctuation ----
FIX = {"noquis": "ñoquis", "noqui": "ñoqui"}
caps, cur = [], []
for w in words:
    txt = w["word"].strip()
    k = norm(txt)
    for a, b in FIX.items():
        if k == a:
            txt = re.sub(a, b, txt, flags=re.I)
    cur.append({**w, "word": txt})
    if len(cur) >= 3 or re.search(r"[.,?!:;…]$", txt):
        caps.append(cur)
        cur = []
if cur:
    caps.append(cur)
captions = []
for i, g in enumerate(caps):
    st = g[0]["start"]
    en = caps[i + 1][0]["start"] if i + 1 < len(caps) else g[-1]["end"] + 0.4
    en = min(en, g[-1]["end"] + 0.6)
    captions.append({"text": re.sub(r"(?<!\d)[.,]|[.,](?!\d)|[¿?¡!:;…]", "", " ".join(x["word"] for x in g)), "start": round(st, 3), "end": round(en, 3)})

json.dump({"duration": DUR, "scenes": scenes, "overlays": ov, "captions": captions,
           "sfx": [{"name": n, "t": round(t, 3), "vol": v} for n, t, v in sfx]},
          open(f"{ROOT}/timing.json", "w"), ensure_ascii=False, indent=1)
print("duration", DUR, "scenes", [(s["img"], s["start"]) for s in scenes])
