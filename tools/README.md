# Pipeline de "La cena" (estilo PS2)

1. `tts.py`: voces rioplatenses (edge-tts) en `vo/`. Recortar silencios y pasar a WAV 48 kHz mono.
2. `timeline.py`: duración de tomas y líneas. Genera `timeline.json` (copiar a `src/`).
3. `faces.py <tomas>`: boca, ojos y cabeza con LivePortrait (`lp.py`). Necesita el repo en `LP/` y los pesos en `w/liveportrait/`.
4. `motion.py sit menu card walk`: poses intermedias con RIFE (`w/rife.onnx`), tarjeta y caminata.
5. `audio.py`: música y efectos sintetizados, y mezcla con las voces.
6. Los cuadros `fr/<toma>/%04d.png` se codifican a 15 fps en `public/shots/<toma>.mp4`.
7. `npx remotion render Cena out/la-cena.mp4`

`img/` contiene los fotogramas base de cada toma.

En este entorno: `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`
