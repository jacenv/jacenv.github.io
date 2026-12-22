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
# The home page loop: no fade, because its last frame matches its first.
teaser() {
  ffmpeg -v error -y -ss 0.4 -i dist/yearning-demo-card.mp4 -c:v libx264 -preset slow -crf 25 -tune animation \
    -pix_fmt yuv420p -movflags +faststart -an "$out/yearning-teaser.mp4"
  ffmpeg -v error -y -i "$out/yearning-teaser.mp4" -frames:v 1 -q:v 3 "$out/yearning-teaser.jpg"
}
if [ "$1" = card ]; then teaser; ls -lh $out/yearning-teaser*; exit; fi
teaser & c=$!
enc wide 1280:720 yearning-demo & a=$!
enc tall 720:1280 yearning-demo-tall & b=$!
wait $a; wait $b; wait $c
ls -lh $out/yearning-*.mp4
