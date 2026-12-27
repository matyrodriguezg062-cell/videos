# Pipeline de "La cena" (3D estilo cinemática, luz de día)

1. `tts.py`: voces rioplatenses (edge-tts) en `vo/`. Recortar silencios y pasar a WAV 48 kHz mono.
   `voz.py` las convierte al timbre de una muestra propia (Chatterbox VC, `ref/me_clean.wav`). Ni la muestra, ni `vo/`, ni `public/mix.wav` están en el repo.
2. `timeline.py`: duración de tomas y líneas. Genera `timeline.json` (copiar a `src/`).
3. `faces.py <tomas>`: boca, ojos y cabeza con LivePortrait (`lp.py`). Necesita el repo en `LP/` y los pesos en `w/liveportrait/`.
4. `motion.py sit legs card walk`: poses intermedias con RIFE (`w/rife.onnx`), tarjeta y caminata.
5. `audio.py`: música y efectos sintetizados, y mezcla con las voces.
6. `x2.py <tomas>`: interpola de 15 a 30 fps y codifica en `public/shots/<toma>.mp4`.
7. `npx remotion render Cena out/la-cena.mp4`

`img/` contiene los fotogramas base de cada toma.

En este entorno: `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`
