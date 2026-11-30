#!/usr/bin/env bash
set -euo pipefail

# Activate Node.js 24 (required by package.json engines.node: ^24.0.0).
# The Cloud Agent default image provides nvm; install the LTS if missing.
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
# shellcheck source=/dev/null
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
nvm use 24 >/dev/null 2>&1 || nvm install 24
nvm alias default 24 >/dev/null
export PATH="$NVM_BIN:$PATH"

# Enable corepack so pnpm matches package.json#packageManager.
corepack enable
corepack prepare pnpm@11.27.1 --activate

# Install the Workiva wk CLI. The committed .npmrc points to Workiva
# Artifactory, which requires the credentials that `wk login` provisions.
# On Cloud Agent VMs (hostname `cursor`) the installer authenticates via gh.
if [ ! -x "$HOME/.wk/bin/wk" ]; then
  wk_installer="$(mktemp)"
  curl -fsSL --retry 3 -o "$wk_installer" https://h.inf.workiva.net/s/wk-backend/install.sh
  bash "$wk_installer"
  rm -f "$wk_installer"
fi
export PATH="$HOME/.wk/bin:$PATH"

touch "$HOME/.bashrc"
for line in \
  'export PATH="$HOME/.wk/bin:$PATH"' \
  '[ -f "$HOME/.wk/profile" ] && source "$HOME/.wk/profile"'; do
  grep -qxF "$line" "$HOME/.bashrc" || echo "$line" >> "$HOME/.bashrc"
done

# ~/.wk/profile sets NPM_CONFIG_USERCONFIG to ~/.wk/config/npm.toml so pnpm
# authenticates against Artifactory.
mkdir -p ~/.docker && wk login --github "$(gh auth token)" || { echo "wk login failed" >&2; exit 1; }
set +u
# shellcheck source=/dev/null
source ~/.wk/profile
set -u

pnpm install --frozen-lockfile
