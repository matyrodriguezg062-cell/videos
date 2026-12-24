#!/bin/bash
# Render final en 1080x1920 -> out/hiperinflacion-1989.mp4
set -e
B=${CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
npx remotion render src/index.ts Hiperinflacion1989 out/hiperinflacion-1989.mp4 --codec=h264 --crf=19 --pixel-format=yuv420p --color-space=bt709 --image-format=jpeg --jpeg-quality=92 --audio-bitrate=256k --concurrency=4 --log=error $([ -x "$B" ] && echo --browser-executable=$B)
