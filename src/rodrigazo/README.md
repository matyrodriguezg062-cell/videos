# El Rodrigazo de 1975 (short 9:16, ~54 s)

Animación vectorial 2D hecha en código (Remotion + SVG). Todo se ancla al tiempo de cada palabra de la narración.

| Archivo | Qué hace |
|---|---|
| `scripts/voice.py` | Guion + voz (edge-tts) → `public/audio/voz.wav` y `timing.json` |
| `scripts/sound.py` | Música y efectos sintetizados + mezcla a -14 LUFS → `public/audio/mix.wav` |
| `kit.tsx` | Personajes articulados, cámara multiplano, luces, humo |
| `scenesA.tsx`, `scenesB.tsx` | Escenas |
| `Video.tsx` | Montaje, transiciones, subtítulos |
| `scripts/stills.mjs` | Hoja de contactos: `node scripts/stills.mjs out/hoja.jpg 0,3.5,14.9` |

Si cambia el guion: `npm run voz && npm run sonido && npm run render`
(Python: `pip install edge-tts certifi numpy scipy`; requiere ffmpeg).

## Datos usados
- Dólar comercial de 10 a 26 pesos (+160 %). «100 → 38 dólares» es ese mismo salto: 10/26 = 38 %.
- Nafta: +172 % a +181 % según la fuente; se dice «más de 170 %».
- Tope inicial a los aumentos salariales: 38 %.
- Huelga general de 48 h (7 y 8 de julio de 1975), la primera contra un gobierno peronista.
- Rodrigo: 44 a 49 días en el cargo según la fuente; se dice «menos de 50».
- Inflación de 1975: 335 % (diciembre a diciembre; el promedio anual es menor, cerca de 183 %).
- Más de 100 % anual en casi todos los años hasta 1991.
