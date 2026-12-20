# ¿Protestan contra el capitalismo desde un iPhone?

Short vertical (9:16, 1080×1920, 30 fps, ~59 s) in 2D cartoon storytelling style, made entirely in code with [Remotion](https://www.remotion.dev): original SVG characters and sets, a virtual camera, captions synced word by word, Latin American Spanish TTS narration, and synthesized music and sound effects.

## Story (8 scenes)

| # | Scene | Narration (summary) | Visuals |
|---|---|---|---|
| 1 | `hook` | He shouts against capitalism… streaming from a $1,000 phone | Close-up shouting into a megaphone → zoom out reveals a live stream → $1,000 tag |
| 2 | `leo` | Meet Leo: activist, idealist… perfect customer | Name card, labels, "CLIENTE PERFECTO" stamp |
| 3 | `brands` | Global café, multinational sneakers, apps that monetize every like | Cup + globe with pins, sneakers + corporate tower, likes → coins → platform |
| 4 | `phone` | Hundreds of suppliers, dozens of countries, mines, factories, ships | Exploded phone, grid of factories, globe with routes, into the pocket |
| 5 | `hater` | Internet's verdict: hypocrite! | Comment flood, gavel, "¡HIPÓCRITA!" |
| 6 | `twist` | Does using the system forbid criticizing it? Tu quoque fallacy; traffic analogy | Freeze/rewind, cracking prohibition sign, fallacy card, traffic jam |
| 7 | `factory` | The market turns rebellion into product, with barcodes | "MERCADO S.A." machine swallows the fist, conveyor belt, barcode stamping |
| 8 | `ending` | Almost nobody lives outside the market; the question is what you do with the phone | Glass "MERCADO" dome, night bench, phone that organizes people, end card |

## Structure

```
scripts/script.json     narration script per scene (edit here)
scripts/tts.py          TTS (edge-tts, es-MX-JorgeNeural) → public/voice/*.mp3 + src/data/narration.json (word timings)
scripts/timeline.py     scene durations from the timings → src/data/timeline.json
scripts/audio.py        synthesizes music (public/music/bed.mp3) and SFX (public/sfx/*.wav)
scripts/stills.mjs      renders frames for review;  scripts/sheet.py builds a contact sheet
src/components/         Leo (rigged character), props, scenery, camera, captions, SFX
src/scenes/             one file per scene; every animation is keyed to the narration's words
```

Every scene uses `wordFrames(id)`: the frame where each word starts. That keeps animation, SFX and captions in sync with the voice. If the script changes, regenerate and everything moves with it.

## Regenerate and render

```console
npm i
pip install edge-tts numpy scipy pillow
python3 scripts/tts.py          # behind a TLS-inspecting proxy: SSL_CERT_FILE=<ca-bundle> python3 scripts/tts.py
python3 scripts/timeline.py
python3 scripts/audio.py
npx remotion studio             # preview
npx remotion render CapitalismoDesdeUnIphone out/capitalismo-desde-un-iphone.mp4 --crf=18
```

If Remotion can't download its Chrome, add `--browser-executable=/path/to/chrome-headless-shell`.

Fonts: Fredoka and Permanent Marker (SIL Open Font License), vendored in `public/fonts`.
