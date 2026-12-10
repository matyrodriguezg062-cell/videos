"""Genera src/inflacion/timing.ts: inicio/fin de cada frase y "cues" (momentos
exactos de palabras clave) en el audio final, a partir de tiempos medidos en la
toma original (bloques de habla separados por pausas) y del mapa de tighten.py.

Uso: python3 scripts/timing.py public/voice/narracion.wav.map.json narracion_rapida
"""
import json, sys

# Tiempos medidos en cada toma (bloques de habla entre pausas, verificados frase por frase).
TAKES = {
    # toma 1: speech_rate +12 (104 s, lenta)
    "narracion_original": dict(
        SEGS=[(0.48, 10.77), (11.67, 24.55), (25.46, 34.67), (35.52, 39.55), (40.28, 50.39),
              (51.28, 59.85), (60.49, 64.95), (65.63, 80.63), (81.19, 92.71), (93.51, 103.72)],
        CUES={"cobrabas": 2.2, "y2017": 13.39, "y2018": 18.22, "y2019": 21.67, "y2022": 25.46,
              "y2023": 32.51, "maquinita": 35.52, "comprando": 42.77, "ensalada": 47.66,
              "solomes": 56.90, "motosierra": 60.49, "deficit": 62.58, "chau": 63.91,
              "y2024": 67.11, "y2025": 70.78, "mensual": 76.0, "ahora": 81.8, "pero": 96.01,
              "parrilla": 101.01}),
    # toma 2: speech_rate +50 (65 s) — la que se usa
    "narracion_rapida": dict(
        SEGS=[(0.30, 5.93), (7.83, 15.27), (15.82, 21.37), (22.12, 23.62), (24.12, 31.71),
              (32.51, 38.41), (38.92, 41.94), (42.59, 50.46), (50.96, 57.84), (58.61, 65.20)],
        CUES={"cobrabas": 1.6, "y2017": 8.98, "y2018": 11.66, "y2019": 13.71, "y2022": 15.82,
              "y2023": 20.14, "maquinita": 22.12, "comprando": 26.38, "ensalada": 29.9,
              "solomes": 35.80, "motosierra": 38.92, "deficit": 40.40, "chau": 41.24,
              "y2024": 43.46, "y2025": 45.56, "mensual": 48.27, "ahora": 51.4, "pero": 60.23,
              "parrilla": 64.3}),
}
TAKE = TAKES[sys.argv[2]]
SEGS, CUES = TAKE["SEGS"], TAKE["CUES"]

m = json.load(open(sys.argv[1]))


def tmap(t):
    for p in m["pieces"]:
        if t <= p["a"]:
            return p["n"]
        if t <= p["b"]:
            return p["n"] + (t - p["a"]) / m["tempo"]
    return m["total"]


segs = [(round(tmap(a - 0.04), 3), round(tmap(b + 0.04), 3)) for a, b in SEGS]
cues = {k: round(tmap(v), 3) for k, v in CUES.items()}
with open("src/inflacion/timing.ts", "w") as f:
    f.write("// Generado por scripts/timing.py — no editar a mano.\n")
    f.write(f"export const AUDIO_TOTAL = {m['total']:.3f};\n")
    f.write("export const SEG_TIMES: [number, number][] = " + json.dumps(segs) + ";\n")
    f.write("export const CUES: Record<string, number> = " + json.dumps(cues, indent=1) + ";\n")
for i, (a, b) in enumerate(segs):
    print(f"{i+1:02d} {a:6.2f}-{b:6.2f}")
print("total", round(m["total"], 2))
