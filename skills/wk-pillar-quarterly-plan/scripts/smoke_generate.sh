#!/usr/bin/env bash
# Smoke test for generate.js — no Workiva brand assets required.
# Skips cleanly when node or pptxgenjs is unavailable so CI stays green.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_DIR="$(dirname "${SCRIPT_DIR}")"

if ! command -v node >/dev/null 2>&1; then
  echo "smoke_generate: skip — node not found" >&2
  exit 0
fi

if ! node -e "require('pptxgenjs')" >/dev/null 2>&1; then
  echo "smoke_generate: skip — pptxgenjs not resolvable (set NODE_PATH)" >&2
  exit 0
fi

for command in zip unzip; do
  if ! command -v "${command}" >/dev/null 2>&1; then
    echo "smoke_generate: ${command} is required for structural verification" >&2
    exit 1
  fi
done

SMOKE_ROOT="$(mktemp -d)"
trap 'rm -rf "${SMOKE_ROOT}"' EXIT

PQP_ASSETS_DIR="${SMOKE_ROOT}/assets" \
PQP_DATA="${SKILL_DIR}/references/example_pillar_data.json" \
PQP_OUT="${SMOKE_ROOT}/pillar_plan.pptx" \
  node "${SCRIPT_DIR}/generate.js"

test -s "${SMOKE_ROOT}/pillar_plan.pptx"
PQP_OUT="${SMOKE_ROOT}/pillar_plan.pptx" \
PQP_GROUPED="${SMOKE_ROOT}/pillar_plan_grouped.pptx" \
  node "${SCRIPT_DIR}/group.js"

test -s "${SMOKE_ROOT}/pillar_plan_grouped.pptx"
unzip -tq "${SMOKE_ROOT}/pillar_plan_grouped.pptx"
SLIDES="$(
  unzip -Z1 "${SMOKE_ROOT}/pillar_plan_grouped.pptx" |
    awk '/^ppt\/slides\/slide[0-9]+\.xml$/ { count++ } END { print count + 0 }'
)"
SHAPE_GROUPS="$(
  unzip -p "${SMOKE_ROOT}/pillar_plan_grouped.pptx" 'ppt/slides/slide*.xml' |
    awk '{ count += gsub(/<p:grpSp>/, "") } END { print count + 0 }'
)"
# 6 slides: cover, plan, three initiative-detail slides, coverage.
# 6 shape groups: one per plan BAR. The example pillar has six capabilities, one
# of which (TPMO-1107) has neither an EAP nor a GA date and so draws no bar; of the
# remaining five, TPMO-403 splits its EAP/GA pair across two columns. 5 - 1 + 1 = 6.
test "${SLIDES}" -eq 6
test "${SHAPE_GROUPS}" -eq 6
echo "smoke_generate: OK (${SLIDES} slides, ${SHAPE_GROUPS} groups)"
