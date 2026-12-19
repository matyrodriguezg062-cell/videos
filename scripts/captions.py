"""Alinea los tiempos de edge-tts con el texto original (puntuación) y arma páginas de subtítulos."""
import json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
script = {s["id"]: s["text"] for s in json.loads((ROOT/"src/script.json").read_text())}
timings = json.loads((ROOT/"src/timings.json").read_text())
# Números leídos en palabras -> cifras en pantalla
MERGE = {"ochocientos veinticinco euros.": "825 €.", "dos mil veintiséis,": "2026,", "Treinta y un meses": "31 meses"}
# Palabras clave resaltadas (en amarillo)
KEY = {"meme", "tonto", "registro", "archivó", "nazis", "825", "trucada", "siete", "absolvió", "sátira",
       "libertad", "incendiar", "31", "odio", "Insultar", "Burlarse", "Incitar", "opinión", "delito", "límite", "policía"}
out = {}
for t in timings:
    toks = script[t["id"]].split()
    assert len(toks) == len(t["words"]), (t["id"], len(toks), len(t["words"]))
    words = [{"text": tok, "startMs": w["startMs"], "endMs": w["endMs"]} for tok, w in zip(toks, t["words"])]
    i = 0; merged = []
    while i < len(words):
        for k, v in MERGE.items():
            n = len(k.split())
            if " ".join(x["text"] for x in words[i:i+n]) == k:
                merged.append({"text": v, "startMs": words[i]["startMs"], "endMs": words[i+n-1]["endMs"]}); i += n; break
        else:
            merged.append(words[i]); i += 1
    for w in merged:
        bare = re.sub(r"[^\wáéíóúñü€]", "", w["text"], flags=re.I)
        w["key"] = bare in KEY or bare.rstrip("€") in KEY
    # Páginas: máx ~26 caracteres totales por página (2 líneas cortas), corte en puntuación fuerte
    pages, cur = [], []
    for w in merged:
        cur.append(w)
        txt = " ".join(x["text"] for x in cur)
        if len(txt) > 20 or re.search(r"[.?:!]$|[.?!]»$", w["text"]):
            pages.append(cur); cur = []
    if cur: pages.append(cur)
    out[t["id"]] = [{"startMs": p[0]["startMs"], "endMs": p[-1]["endMs"], "words": p} for p in pages]
(ROOT/"src/captions.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
for k, v in out.items(): print(k, [" ".join(w["text"] for w in p["words"]) for p in v])
