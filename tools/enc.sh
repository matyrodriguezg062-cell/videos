cd "$(dirname "$0")"
for s in "$@"; do ffmpeg -v error -y -framerate 15 -i fr/$s/%04d.png -vf "scale=1080:1920:flags=lanczos" -c:v libx264 -crf 14 -preset fast -threads 2 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart /home/user/videos/public/shots/$s.mp4; done
