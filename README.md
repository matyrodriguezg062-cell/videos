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

## Lepanto, Poitiers y Viena (short 9:16)

Composición `Lepanto`: animación 2D vectorial con cortes, subtítulos y efectos ligados a los tiempos por palabra de la narración (`src/lepanto/words.json`).

| Paso | Comando |
| --- | --- |
| Voz + tiempos | `python tools/voz.py` (requiere `edge-tts numpy scipy`) |
| Música + mezcla | `python tools/musica.py <carpeta_sfx>` (requiere `mido`, `fluidsynth`, `fluid-soundfont-gm`) |
| Render | `npx remotion render Lepanto out/lepanto.mp4 --crf 19` |

Los efectos sueltos no se versionan por licencia; sí la mezcla final (`public/audio/mezcla.m4a`).
