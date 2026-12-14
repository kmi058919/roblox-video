#!/bin/bash
# Build an episode end to end. Needs narr_<ep>.wav, script_<ep>.txt,
# episodes/<ep>.js and episodes/<ep>_beats.json.
#   ./make.sh chicken      -> chicken_final.mp4
#   ./make.sh tortoise tortoise_sketch_final.mp4 tortoise_sketch
#       (3rd arg: another scene for the same narration; uses episodes/<scene>.js and <scene>_beats.json)
set -e
EP=${1:-chicken}; OUT=${2:-${EP}_final.mp4}; SC=${3:-$EP}
cd "$(dirname "$0")"
python3 align.py "script_${EP}.txt" "narr_${EP}.wav" "timing_${EP}.json"
python3 captions.py "timing_${EP}.json" "episodes/${SC}_beats.json" "cap_${SC}.ass"
DUR=$(python3 -c "import json;print(json.load(open('timing_${EP}.json'))['duration'])")
python3 music.py "$DUR" "music_${EP}.wav"
ffmpeg -v error -y -i "narr_${EP}.wav" -i "music_${EP}.wav" -filter_complex \
  "[1]volume=0.22[m];[m][0]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=300[md];[0][md]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
  -map "[a]" -ar 48000 -ac 2 "mix_${EP}.wav"
node render.js full "$SC" 0 "$DUR" "video_${SC}.mp4" 4 30
ffmpeg -v error -y -i "video_${SC}.mp4" -i "mix_${EP}.wav" -vf "ass=cap_${SC}.ass:fontsdir=fonts" \
  -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
echo "done: $OUT"
