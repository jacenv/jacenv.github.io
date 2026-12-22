#!/bin/bash
# Web versions, written to public/media. The first 0.4s (the caption fading in) is
# trimmed so the opening frame is complete and doubles as the poster.
set -e
cd "$(dirname "$0")"
out=../../public/media
enc() { # layout, size, output name
  ffmpeg -v error -y -ss 0.4 -i "dist/yearning-demo-$1.mp4" -vf "scale=$2:flags=lanczos,fade=t=out:st=64.3:d=0.5:color=0xfcdcc8" \
    -c:v libx264 -preset slow -crf 23 -tune animation -pix_fmt yuv420p -movflags +faststart -an "$out/$3.mp4"
  ffmpeg -v error -y -i "$out/$3.mp4" -frames:v 1 -q:v 3 "$out/$3.jpg"
}
enc wide 1280:720 yearning-demo & a=$!
enc tall 720:1280 yearning-demo-tall & b=$!
wait $a; wait $b
ls -lh $out/yearning-demo*
