#!/usr/bin/env bash
# scripts/assemble-titanic.sh <frames-dir> <fps> <out.mp4>
# JPEG frames + narration (assets/audio/titanic-voice.mp3) + procedural SFX (tools/make_sfx_titanic.py) -> H.264/AAC mp4.
set -euo pipefail
FRAMES=${1:?frames dir}; FPS=${2:-30}; OUT=${3:-out/tragedi-titanic.mp4}
cd "$(dirname "$0")/.."
mkdir -p "$(dirname "$OUT")" out
N=$(ls "$FRAMES"/f*.jpg | wc -l); echo "frames found: $N"
python3 tools/make_sfx_titanic.py engine/film/titanic-cues.json engine/film/titanic-timeline.json out/sfx-titanic.wav
SFXV=${SFX_VOLUME:-0.35}   # 0 = no sfx
ffmpeg -v error -y -framerate "$FPS" -i "$FRAMES/f%05d.jpg" -i assets/audio/titanic-voice.mp3 -i out/sfx-titanic.wav \
  -filter_complex "[1:a]aresample=44100,volume=1.0[v];[2:a]volume=${SFXV}[s];[v][s]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.97[a]" \
  -map 0:v -map "[a]" -c:v libx264 -crf 20 -maxrate 10M -bufsize 20M -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$OUT"
echo "done -> $OUT"
