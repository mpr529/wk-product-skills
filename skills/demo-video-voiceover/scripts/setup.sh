#!/usr/bin/env bash
# Installs ffmpeg (ffmpeg-static) and a faster-whisper venv into the tools folder. Safe to re-run.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
TOOLS="$(python3 -c "import sys; sys.path.insert(0, '$HERE'); from _ff import tools_dir; print(tools_dir())")"
mkdir -p "$TOOLS"
cd "$TOOLS"

if [ ! -x node_modules/ffmpeg-static/ffmpeg ] && ! command -v ffmpeg >/dev/null; then
  npm i --no-save --prefix "$TOOLS" ffmpeg-static@5 || true
  if [ ! -x node_modules/ffmpeg-static/ffmpeg ]; then
    echo "Could not install ffmpeg with npm (its download step may be blocked). Install it with: brew install ffmpeg" >&2
    exit 1
  fi
fi

if ! venv/bin/python -c "import faster_whisper" 2>/dev/null; then
  PY=$(command -v python3.12 || command -v python3.11 || command -v python3.10 || command -v python3)
  "$PY" -m venv venv
  venv/bin/pip install -q faster-whisper
fi

echo "tools:  $TOOLS"
echo "python: $TOOLS/venv/bin/python"
