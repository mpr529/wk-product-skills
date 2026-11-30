#!/usr/bin/env bash
set -euo pipefail

# Workiva credentials provisioned by `wk login` do not survive environment
# snapshots, so refresh them on every boot. Safe to rerun.
unset HOMEBREW_GITHUB_API_TOKEN 2>/dev/null || true
mkdir -p ~/.docker
export PATH="$HOME/.wk/bin:$PATH"

wk login --github "$(gh auth token)" || { echo "wk login failed" >&2; exit 1; }
