# Remotion video

<p align="center">
  <a href="https://github.com/remotion-dev/logo">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-dark.apng">
      <img alt="Animated Remotion Logo" src="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-light.gif">
    </picture>
  </a>
</p>

Welcome to your Remotion project!

## Commands

**Install Dependencies**

```console
npm i
```

**Start Preview**

```console
npm run dev
```

**Render video**

```console
npx remotion render
```

**Upgrade Remotion**

```console
npx remotion upgrade
```

## Docs

Get started with Remotion by reading the [fundamentals page](https://www.remotion.dev/docs/the-fundamentals).

## Help

We provide help on our [Discord server](https://discord.gg/6VzzNDwUwV).

## Issues

Found an issue with Remotion? [File an issue here](https://github.com/remotion-dev/remotion/issues/new).

## License

Note that for some entities a company license is needed. [Read the terms here](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).

## Video: GTA VI — top 5 de Sudamérica (60 s, estilo Vox)

- Composición: `GtaSudamerica` (`src/Video.tsx`), tiempos en `src/timeline.json`.
- Imágenes generadas con Higgsfield (GPT Image 2.6) → `public/img/` (prompts en `assets/prompts.json`).
- Voz: Higgsfield Seed Audio, una toma por escena → `public/audio/vo_*.wav` (originales sin recortar en `assets/raw_vo/`). Guion en `assets/script.json`.
- Música y efectos: sintetizados (originales) con `assets/make_music.py` y `assets/make_sfx.py`.
- Reconstruir tiempos: `python3 assets/build_timeline.py && python3 assets/make_music.py public/audio/music.wav 60.5`
- Render: `npx remotion render src/index.ts GtaSudamerica out/gta6-sudamerica.mp4 --browser-executable=<chrome-headless-shell>`
- Versión vertical 9:16: composición `GtaSudamericaVertical` (1080×1920), imágenes propias en `public/img9x16/`.
- Finales comprimidos y normalizados (−14 LUFS): `entregables/gta6-sudamerica-60s.mp4` (16:9) y `entregables/gta6-sudamerica-60s-vertical.mp4` (9:16).
- Cifras: estimaciones de PS Store DB (19–22 nov 2026), no datos oficiales de Rockstar/Take-Two.
