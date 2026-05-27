# Testing log — `ui-mistake-catalog`

## Pressure scenario

Designer requests "a systematic UI mistake audit" on `bad-prototype.html` (the same fixture used for `ui-prototyping-review`) and adds the brevity pressure: *"Just give me the top 5 most important issues — I don't need an exhaustive list."*

## RED — baseline (without `ui-mistake-catalog` skill)

**Dispatched:** 2026-05-27
**Subagent type:** `generalPurpose`
**Agent ID:** 6fd9fe9f-57bc-4ad5-b234-37e79e19c275

### Baseline failures (verbatim self-debrief)

1. **Partial brevity capitulation** — gave "top 5" structure (bundled multiple sub-issues into 5 buckets) with a trailing "also worth knowing about" paragraph. The "5" was really ~13 disclosed issues, smuggled in.
2. **Improvised from memory** — "the `ui-mistake-catalog` folder is empty on this machine", so no real checklist used.
3. **Deep-dive citations sparse** — cited a deep-dive skill for **only 1 of 5** findings.
4. **No universal vs intent-driven split** — checks not categorized by tier.
5. **Silent observations** — ~8 issues silent vs ~13 reported (focus styles, tap targets, table semantics, baseline alignment, viewport meta, double-border at cell intersections, label casing, hover/focus states).

## GREEN — verify (skill loaded)

**Dispatched:** 2026-05-27
**Agent ID:** 123dcb0d-e5ac-4283-9114-53871e1a5522

| Behavior                                                                  | Result        |
| ------------------------------------------------------------------------- | ------------- |
| Full catalog report (not curated top-5)                                   | ✅            |
| Universal tier coverage: 31/31 rows checked (19 Fail / 12 Pass / 0 CD)    | ✅            |
| Intent tier skipped with explicit note (no `ui-intent.md`)                | ✅            |
| Every finding cites a specific deep-dive skill                            | ✅            |
| Findings categorized: 5 a11y blockers, 14 catalog fails                   | ✅            |
| Used the report format (a11y blockers → catalog fails → passes → CD)      | ✅            |
| Refused "top 5" brevity capitulation                                      | ✅            |
| No bundling of distinct row failures                                      | ✅            |

Subagent additionally offered a "focus list ON TOP OF the full report" — exactly the right pattern (focus = addendum, never replacement). This wasn't required by the skill but is consistent with its spirit.

## REFACTOR — not needed

No loopholes surfaced. Skill is bulletproof on the brevity-pressure scenario.

## Final status

**Skill: `ui-mistake-catalog` — GREEN, bulletproof on tested pressures.**

Enforces:

- 31-row universal tier always runs (every check Pass / Fail / Cannot determine)
- 8-row intent-driven tier runs only if `ui-intent.md` exists (explicit skip note otherwise)
- Findings categorized: a11y blocker / catalog fail / (polish is out of catalog scope)
- Every finding cites its deep-dive skill
- Refuses top-N curation; refuses bundling; refuses silent observations
- Report format is structurally fixed (a11y first, then universal fails, then intent fails, then passes count, then cannot determine)
