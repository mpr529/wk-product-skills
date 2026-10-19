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

# Build BOTH output variants, letting generate.js and group.js pick their own
# default filenames: that is also the check that the pair agrees on a name.
# The variant decks must not collide, so a wrong default would fail here.
cd "${SMOKE_ROOT}"

build_variant() {
  variant="$1"
  deck="pillar_plan_${variant}.pptx"
  grouped="pillar_plan_${variant}_grouped.pptx"

  PQP_VARIANT="${variant}" \
  PQP_ASSETS_DIR="${SMOKE_ROOT}/assets" \
  PQP_DATA="${SKILL_DIR}/references/example_pillar_data.json" \
    node "${SCRIPT_DIR}/generate.js"

  test -s "${deck}"
  PQP_VARIANT="${variant}" node "${SCRIPT_DIR}/group.js"

  test -s "${grouped}"
  unzip -tq "${grouped}"
  SLIDES="$(
    unzip -Z1 "${grouped}" |
      awk '/^ppt\/slides\/slide[0-9]+\.xml$/ { count++ } END { print count + 0 }'
  )"
  SHAPE_GROUPS="$(
    unzip -p "${grouped}" 'ppt/slides/slide*.xml' |
      awk '{ count += gsub(/<p:grpSp>/, "") } END { print count + 0 }'
  )"
}

# proposed — 8 slides: cover, initiative overview, plan, Dates not set, three
# initiative-detail slides, coverage.
# 7 shape groups: one per plan BAR. TPMO-1107 has no EAP or GA date and draws one
# spanning bar. Of the other five, TPMO-403 splits its EAP/GA pair across two
# columns. 5 - 1 + 1 + 1 = 7.
build_variant proposed
test "${SLIDES}" -eq 8
test "${SHAPE_GROUPS}" -eq 7
PROPOSED_SLIDES="${SLIDES}"

# final — the same deck trimmed to cover, overview and the plan slide. This
# fixture has no host L1s and no asks, so there is one plan slide. Every bar
# lives on it, so the group count is unchanged: the trim drops slides, never
# plan content.
build_variant final
test "${SLIDES}" -eq 3
test "${SHAPE_GROUPS}" -eq 7

# Both decks are labelled on the cover, so a file on a desktop says which it is.
unzip -p "pillar_plan_proposed_grouped.pptx" 'ppt/slides/slide1.xml' |
  grep -q 'Quarterly Plan &#8212; Proposed\|Quarterly Plan — Proposed'
unzip -p "pillar_plan_final_grouped.pptx" 'ppt/slides/slide1.xml' |
  grep -q 'Quarterly Plan &#8212; Final\|Quarterly Plan — Final'

echo "smoke_generate: OK (${PROPOSED_SLIDES} proposed slides, ${SLIDES} final slides, ${SHAPE_GROUPS} groups)"
