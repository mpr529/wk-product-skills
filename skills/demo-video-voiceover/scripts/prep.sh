#!/usr/bin/env bash
# prep.sh SOURCE WORKDIR
# Normalizes to 1920x1080 at 30 fps (clean.mp4), extracts 16 kHz mono audio (audio.wav), makes contact
# sheets every 2 s (sheets/sNN.png, labels are source seconds), and transcribes the rough narration.
set -euo pipefail
SRC="$1"; W="$2"
HERE="$(cd "$(dirname "$0")" && pwd)"
FF="$(python3 -c "import sys; sys.path.insert(0, '$HERE'); from _ff import ffmpeg; print(ffmpeg())")"
TOOLS="$(python3 -c "import sys; sys.path.insert(0, '$HERE'); from _ff import tools_dir; print(tools_dir())")"
FONT="$(python3 -c "import sys; sys.path.insert(0, '$HERE'); from _ff import font; print(font())")"
mkdir -p "$W/sheets"

"$FF" -i "$SRC" 2>&1 | grep -E "Duration|Video:" || true
"$FF" -y -loglevel error -i "$SRC" \
  -vf "fps=30,scale=1920:1080:force_original_aspect_ratio=decrease:flags=lanczos,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0xF3F4F6,format=yuv420p" \
  -c:v libx264 -crf 18 -c:a aac -b:a 192k "$W/clean.mp4"
"$FF" -y -loglevel error -i "$W/clean.mp4" -vn -ac 1 -ar 16000 "$W/audio.wav"
"$FF" -y -loglevel error -i "$W/clean.mp4" \
  -vf "fps=1/2,scale=384:216,drawtext=fontfile=$FONT:text='%{eif\:t\:d}':x=6:y=6:fontsize=24:fontcolor=white:box=1:boxcolor=black@0.7,tile=5x5" \
  "$W/sheets/s%02d.png"
ls "$W/sheets"
"$TOOLS/venv/bin/python" "$HERE/transcribe.py" "$W/audio.wav" "$W/transcript.json" 2>/dev/null
