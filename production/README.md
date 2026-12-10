# ¿Cuánto necesitás para vivir solo en Buenos Aires?

Video vertical de 60 s (1080×1920, 30 fps) al estilo Vox: collage de papel, subrayado amarillo,
tickets con los números, subtítulos palabra por palabra y ranking final.

- **Imágenes**: Higgsfield (GPT Image 2.6), 7 escenas, prompts en `prompts.json`.
- **Voz**: Higgsfield Seed Audio, locutor con tonada porteña. Guion y números en `guion.md`.
- **Música y efectos**: sintetizados en `build_timeline.py` (sin licencias de terceros).
- **Composición**: Remotion, `src/vox/`. Composición `CuantoNecesitasCABA`.

## Datos

Alquiler: mediana de 2 ambientes por barrio según Mob (septiembre 2026).
Expensas y "lo básico" (súper, servicios, celular, SUBE) son estimaciones redondeadas y así lo aclara
el video en pantalla.

## Regenerar

```console
npm ci
python3 production/build_timeline.py   # recorta pausas de la voz, arma timeline.json y mix.wav
npx remotion render CuantoNecesitasCABA out/cuanto-necesitas-caba.mp4
```

`build_timeline.py` necesita `numpy` y `ffmpeg`. Si cambiás la locución, actualizá
`production/words_raw.json` (marcas de tiempo por palabra, de Whisper) antes de correrlo.
