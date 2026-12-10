# Qué son los ñoquis y cuánto le cuestan al Estado (9:16, ~59 s)

Video explicativo estilo Vox, vertical 1080x1920.

- `img/` — 9 imágenes generadas con Higgsfield (GPT Image 2.6, calidad low, generaciones ilimitadas: 0 créditos)
- `audio/narration_raw.mp3` — narración porteña (Higgsfield Seed Audio 1.0, ilimitado); se acelera 4 % al mezclar
- `audio/words.json` — tiempos por palabra (faster-whisper) usados para sincronizar
- `sfx/` — música de fondo y efectos (catálogo Epidemic Sound vía Higgsfield)
- `plan.py` → `timing.json` (escenas, textos, subtítulos, efectos)
- `render.py` → video sin audio; `mix.py` → mezcla con ducking + `build/noquis_9x16.mp4`

Regenerar: `ffmpeg -i audio/narration_raw.mp3 -af atempo=1.04 -ar 48000 audio/narration.wav && python3 plan.py && python3 render.py && python3 mix.py`
