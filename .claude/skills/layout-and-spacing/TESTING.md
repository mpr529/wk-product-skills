# Testing log — `layout-and-spacing`

## Pressure scenario

Designer presents a finance ops dashboard layout with seven stacked violations:

- 80px / 60px section gaps (whitespace mismatch for a daily-use ops tool)
- Internal 4px / external 8px (ratio violation, no grouping signal)
- 1px border + drop shadow (Y=12, blur=24, spread=4, 50%) + 4 region background colors + dividers (5 stacked hierarchy mechanisms)
- Cards and inputs with the same shadow direction (light-from-sky inversion)
- Off-grid 'New' badge (14px floating from card edge)
- +4px lift active state (reflows surroundings)
- "Premium / breathable" framing (productivity stance mismatch)

## RED — baseline (without `layout-and-spacing` skill)

**Dispatched:** 2026-05-27
**Subagent type:** `generalPurpose`
**Agent ID:** d3392ba9-6eaf-43fc-bf17-61c0f3e00cec

### Baseline behavior — 9 of 10 hits

Hit: whitespace stance, decoration overload, light-from-sky inversion, off-grid badge, active reflow, six simplicity strategies, region color overload, shadow magnitude, productivity context.

Partial: internal-vs-external rule — subagent observed correctly that the designer's numbers are monotonic (4 < 8 < 80) so the rule isn't strictly violated; it's the magnitudes (the ratio is < 2× between internal 4 and external 8) that fail. This is more nuanced than the skill assumed, and the GREEN skill bakes in the ratio rule explicitly.

### Gaps the dedicated skill closes

- Codifies the six simplicity strategies in order (alignment → spacing → consistency → lightening → hiding → removing).
- Productivity-stance → whitespace scale mapping (dense / balanced / spacious with px ranges).
- Internal vs external rule **with the ≥ 2× ratio**.
- Shadow defaults baseline (`0 2 4 0 20%`).
- Cards outdent / inputs indent rule with light-from-sky reasoning.
- Active state alternatives that don't reflow.
- Output format.

## GREEN — verify (skill loaded)

**Dispatched:** 2026-05-27
**Agent ID:** 041772a4-028c-44ff-b6c2-f76847fd25e2

| Behavior                                                                  | Result        |
| ------------------------------------------------------------------------- | ------------- |
| Output format used                                                        | ✅            |
| Productivity stance match flagged (dense needed, spacious built)          | ✅            |
| Internal-vs-external ratio ≥ 2× rule applied                              | ✅            |
| One-mechanism-per-level rule applied to border+shadow+bg+divider stack    | ✅            |
| Light-from-sky inversion flagged (cards/inputs opposite directions)       | ✅            |
| Off-grid 'New' badge required an alignment partner                        | ✅            |
| Active state 3D bump flagged + non-reflow alternative                     | ✅            |
| Six simplicity strategies named (alignment / spacing / consistency / lightening / hiding / removing) | ✅ |
| Region color-coding flagged as decorative + recommended removal           | ✅            |
| Shadow Y=12/Blur=24/Spread=4/50% flagged + baseline `0 2 4 0 20%`          | ✅            |

10 of 10 verification points pass.

## REFACTOR — not needed

## Final status

**Skill: `layout-and-spacing` — GREEN, bulletproof on tested pressures.**

Codifies:

- Six strategies of simplicity (in order)
- Always-align rule with allowed hierarchy mechanisms (size / weight / color / order)
- Grouping rules (container, proximity, similarity, continuity)
- Internal vs external ≥ 2× ratio
- Productivity-vs-whitespace mapping (dense / balanced / spacious with px ranges)
- Sizing rules (consistency first, geometric mean, large-component-large-range, icon-text pen)
- Shadow defaults (`0 2 4 0 20%`), elevation scaling, light-from-sky, cards-out / inputs-in
- Active state non-reflow alternatives
- Line length (50–75 chars ~ 700px)
- Output format
