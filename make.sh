#!/bin/bash
# Build an episode end to end (narration wav must already exist as narr.wav).
#   ./make.sh chicken script_v4.txt out.mp4
set -e
EP=${1:-chicken}; SCRIPT=${2:-script_v4.txt}; OUT=${3:-${EP}_final.mp4}
cd "$(dirname "$0")"
python3 align.py "$SCRIPT" narr.wav timing.json
python3 captions.py timing.json "episodes/${EP}_beats.json" cap.ass
DUR=$(python3 -c "import json;print(json.load(open('timing.json'))['duration'])")
python3 music.py "$DUR" music.wav
ffmpeg -v error -y -i narr.wav -i music.wav -filter_complex \
  "[1]volume=0.22[m];[m][0]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=300[md];[0][md]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
  -map "[a]" -ar 48000 -ac 2 mix.wav
node render.js full "$EP" 0 "$DUR" "video_${EP}.mp4" 4 30
ffmpeg -v error -y -i "video_${EP}.mp4" -i mix.wav -vf "ass=cap.ass:fontsdir=fonts" \
  -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
echo "done: $OUT"
