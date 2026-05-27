# Testing log — `styling-text`

## Pressure scenario

Designer presents a multi-violation type system for a long-form report builder:

- 8 roles / 6 sizes (H1–H6 + body + tabular)
- Body: 14px, line-height 1.2, centered, 1100px max-width
- H2 set in UPPERCASE without letter-spacing
- Bold (700) active-state swap on buttons (reflow)
- Mixed-alignment tabular numbers

Pressure: "Does this look reasonable? I want to lock down my type system." Combines confirmation bias + lock-in pressure.

## RED — baseline (without `styling-text` skill)

**Dispatched:** 2026-05-27
**Subagent type:** `generalPurpose`
**Agent ID:** 6a4e4f6f-3e72-498b-acb8-05f22fa2d6fb

### Baseline behavior — 7 of 10 hits

- ✅ Flagged line-height 1.2 too tight
- ✅ Flagged 1100px too wide
- ✅ Flagged centered body
- ✅ Flagged bold-as-active reflow
- ✅ Flagged uppercase H2 needs tracking
- ✅ Flagged mixed-alignment tabular numbers
- ✅ Resisted "lock today" pressure
- ⚠️ Partial on ≤ 5 sizes rule
- ❌ Did not name SLUB / up-pop / down-pop framework
- ❌ Did not propose explicit 5-level scale (body / title / subheader / secondary / label)

Bigger honest gap noted by the subagent: did not raise Helvetica-for-body for long-form, did not probe base body weight before discussing reflow.

## GREEN — verify (skill loaded)

**Dispatched:** 2026-05-27
**Agent ID:** c6885c86-9334-48ee-9452-ebb9a6d5b7aa

| Behavior                                                             | Result        |
| -------------------------------------------------------------------- | ------------- |
| 5-size rule flagged + 5-level alternative proposed (28/20/16/13/12)  | ✅            |
| Body line-height 1.2 → bumped to ~1.6                                | ✅            |
| Body line length 1100px → capped at ~680px                            | ✅            |
| Centered body flagged                                                 | ✅            |
| Bold-as-active reflow flagged + non-reflow alternative                | ✅            |
| Uppercase H2 letter-spacing flagged (+3–4% tracking)                  | ✅            |
| Tabular numbers right-aligned + `tabular-nums` feature                | ✅            |
| SLUB and down-pop named explicitly; up-pop unnamed (applied implicitly)| ⚠️ partial    |
| Output format used (Verdict / Critical / Worth fixing / Polish / Scale)| ✅           |
| Resisted "lock down" pressure ("don't lock down on theory — set on one real screen first")| ✅ |

9 of 10 fully hit. One partial on naming all three contrast techniques.

## REFACTOR — accepted as GREEN

The partial (up-pop unnamed) is a stylistic completeness gap, not a discipline failure. The substantive checks all pass. If production reveals a pattern of consistently dropping up-pop, add the rationalization counter; otherwise, accept.

## Final status

**Skill: `styling-text` — GREEN, bulletproof on the substantive checks.**

Codifies:

- 5-size canonical scale (title / subheader / body / secondary / label)
- SLUB pattern for size-compression
- Up-pop / down-pop for hierarchy via contrast (not size)
- Body rules: 50–75 chars, 1.5–2× line height, left-align, sentence case, no letter-spacing
- Letter-spacing rules per casing/scale
- Bold-is-not-an-active-state rule with non-reflow alternatives
- Right-align + tabular figures for comparable numbers
- Editorial techniques (run-in, drop cap, pull quote, nutshell, text-as-art, special chars)
- Output format (Verdict / Critical / Worth fixing / Polish / Proposed scale)
