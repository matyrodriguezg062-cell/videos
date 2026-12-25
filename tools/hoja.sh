#!/bin/bash
# Hoja de contacto: tools/hoja.sh salida.png t1 t2 ... (segundos)
o=$1; shift; d=$(mktemp -d); b=${CHROME:-$(find /opt/pw-browsers/ -name chrome-headless-shell -type f 2>/dev/null | head -1)}
npx remotion bundle --out-dir=$d/b --log=error >/dev/null
printf '%s\n' "$@" | nl -v0 -w2 -nrz | xargs -P4 -L1 sh -c 'npx remotion still '$d'/b YPF '$d'/$0.png --frame=$(python3 -c "print(round($1*30))") --scale=0.4 --log=error '"${b:+--browser-executable=$b}"
ffmpeg -v error -y -pattern_type glob -i "$d/*.png" -vf "tile=${COLS:-5}x$(( ($#+${COLS:-5}-1)/${COLS:-5} ))" -frames:v 1 $o; rm -r $d
