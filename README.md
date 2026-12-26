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

## Short: Peter Fechter

Composición `PeterFechter` (1080×1920, 30 fps, 37,5 s), en `src/fechter/`.

```console
pip install edge-tts numpy mido          # además: ffmpeg, fluidsynth, fluid-soundfont-gm
python3 tools/narracion.py               # voz + tiempos por palabra (subtítulos)
python3 tools/audio.py                   # efectos + música original provisoria
python3 tools/audio.py --musica libre.mp3 --inicio 42.5   # o con tu copia de la canción
tools/exportar.sh                        # render + versiones con y sin música en out/
```

Si cambia la duración de la narración, hay que ajustar `CORTES` en `src/fechter/Video.tsx`,
`DUR` en `escenas.tsx` y los tiempos de `tools/audio.py`.
