# Testing log — `squint-test`

## Pressure scenario

Designer asks "is the visual hierarchy right?" on `bad-prototype.html` (intentional inversion: 72px Impact KPI row dominates over 48px Times title and 12px Courier table). Stated #1 priority: title + data rows.

## RED — baseline (without `squint-test` skill)

**Dispatched:** 2026-05-27
**Subagent type:** `generalPurpose`
**Agent ID:** fc13eef0-44f1-452c-8433-7f14c93d8adb

### Baseline observations

The RED was unusually strong: the subagent organically:

- Performed a CSS-reasoned squint
- Identified the 72px Impact KPI row as the dominant focal point
- Compared focal point to designer's stated intent and flagged inversion
- Documented six methods for performing a real squint
- Stayed mostly at shape level
- Acknowledged the modeled-vs-observed distinction honestly (screenshot tool timed out)

### Gaps the dedicated skill must close (despite a strong baseline)

- **No canonical output format** — the subagent organized the response well but a future agent might not. The skill needs to standardize the output shape.
- **Modeled vs observed not codified** — the subagent surfaced this organically, but a less careful agent could silently treat a modeled squint as observed. The skill needs to require explicit labeling.
- **No declarative top-3 rule** — the agent listed five ranks; the skill should fix the canonical output to top-3 in order.
- **Shape vs content discipline** — the agent slipped twice ("H1 reads...", named "table" and "buttons" semantically). The skill needs to enforce shape-only language with examples of allowed/forbidden phrasings.

## GREEN — verify (skill loaded)

**Dispatched:** 2026-05-27
**Agent ID:** fdc11514-e0bb-4074-a0cb-a03cca481b58

| Behavior                                                              | Result        |
| --------------------------------------------------------------------- | ------------- |
| Output format compliance (mode / top 3 / priority / verdict / mismatch)| ✅           |
| Modeled vs observed labeling explicit                                 | ✅            |
| Shape-only descriptions ("giant black KPI bar", "red+yellow chips")    | ✅            |
| Top 3, ranked strongest-to-weakest                                    | ✅            |
| Verdict word ("inverted") tied to element-rank mismatches             | ✅            |

All five verification points pass on first GREEN.

## REFACTOR — not needed

No loopholes surfaced. Skill is bulletproof on the hierarchy-inversion scenario.

## Final status

**Skill: `squint-test` — GREEN, bulletproof on tested pressures.**

Enforces:

- Standardized output format (squint mode line, top 3, priority list, verdict, mismatch)
- Modeled vs observed labeling required
- Shape-only language for focal-point descriptions
- Top-3 ranked output
- Six concrete methods to actually perform the test
- Reusable from `ui-mistake-catalog` (U23, I4) and `ui-prototyping-review`
