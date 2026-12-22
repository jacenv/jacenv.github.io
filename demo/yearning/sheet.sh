#!/bin/bash
# Contact sheet of dist/stills: ./sheet.sh wide|tall
cd "$(dirname "$0")/dist"
if [ "$1" = tall ]; then w=300; grid=7x2; elif [ "$1" = card ]; then w=900; grid=2x3; else w=640; grid=3x5; fi
ffmpeg -v error -y -pattern_type glob -i "stills/$1-*.png" -vf "scale=$w:-2,tile=$grid:padding=6:color=white" -frames:v 1 "sheet-$1.png"
