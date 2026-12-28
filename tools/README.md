# Pipeline de "La cena" (estética PS2, movimiento generado)

No están en el repo: la muestra de voz, las voces, la canción ni la mezcla (`ref/`, `v4/`, `vo4/`, `vo5/`, `public/mix.wav`).

1. `lines4.py`: frases enteras en voz rioplatense (edge-tts) a `v4/`.
2. `vc7.py`: las pasa al timbre de la muestra propia (`ref/me_clean.wav`) y elige la toma que mejor conserva la entonación. `ent.py` le devuelve la melodía original a la frase. Resultado en `vo5/`, WAV 48 kHz mono.
3. `tl5.py`: duración de tomas a 24 fps, con cortes sobre medio beat de la canción (103,36 bpm). `exp5.py` la exporta a `src/timeline.json` a 48 fps.
4. `enc_t5.py prompts.json w/ltx/prompts.pt` y `shots.py <seed> <tomas>`: movimiento con LTX-Video a partir de los fotogramas de `img/` (se usan como PNG en `img3/`).
5. `lips.py <toma>:<seed>`: labios con LivePortrait (`lp.py`) sobre el clip ya animado.
6. `x5.py <toma>=<carpeta>`: 24 a 48 fps con RIFE. `x15.py` es la caminata (se frena en la placa) y `card.py` la tarjeta.
7. `audio5.py <segundo del drop>`: efectos, voces y canción (`ref/song.wav`), que baja en los diálogos.
8. `npx remotion render Cena out/la-cena.mp4`

En este entorno: `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`
