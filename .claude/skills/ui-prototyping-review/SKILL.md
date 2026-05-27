---
name: ui-prototyping-review
description: Use when reviewing a UI prototype, evaluating visual craft, being asked "is this ready", preparing a prototype for stakeholder demo or handoff, or about to claim a prototype is done
---

# UI Prototyping Review

## Overview

This skill enforces a TDD-shaped review of UI prototypes: capture intent (RED), validate against a mistake catalog (GREEN), point at deep-dive references (REFACTOR).

**Core principle:** A prototype is not "ready" until the designer has articulated what it is supposed to do *and* the prototype passes the mistake catalog.

**Violating the letter of these rules is violating the spirit of these rules.**

## The Iron Law for UI

```
NO "READY" CLAIM WITHOUT BOTH:
  1. A ui-intent.md file articulating what this prototype is for
  2. A clean pass on ui-mistake-catalog (both universal AND intent-driven tiers)
```

Time pressure, sunk cost, authority, or designer confidence do not override this. If either is missing, the verdict is "not ready" with a concrete next step.

You **may** run universal/a11y catalog checks before `ui-intent.md` exists (they don't depend on intent). You **may not** claim "ready" without intent — even if universal checks all pass — because intent-driven checks cannot run without the artifact.

## Substrate question (must ask, do not assume)

Before evaluating anything, ask **explicitly**:

> "Am I reviewing HTML/CSS files, a Figma frame, a screenshot, or a live local dev server?"

Even if the file path makes it obvious, ask anyway in one sentence. The designer's answer often clarifies what tools you have ("HTML, but I can't run it — just read the file" vs. "live at localhost:8080") and whether dynamic states (hover, focus, dark mode) are in scope.

**Do not** state the substrate as an assertion ("I see this is HTML so…"). State and confirm: "I see this is HTML — is it served locally, or am I reviewing static files?"

## The Three Phases

### Phase 1 — RED: capture intent

**REQUIRED SUB-SKILL:** Use `ui-design-intentions` to produce `ui-intent.md`.

Check for an existing `ui-intent.md` first (alongside the prototype, or at a path the designer names). If none exists, load `ui-design-intentions` and run the quiz before the GREEN phase.

If the designer protests ("just give a gut check", "no time for that"), the quiz is ~5 minutes and produces a written artifact they can reuse for every future review. Run it.

If the designer flatly refuses to do the quiz, you may still run universal/a11y checks (Phase 2 tier 1) and report what you find, but your verdict **must** be "not ready — intent missing, cannot complete review." Do not claim ready under any circumstance without intent.

### Phase 2 — GREEN: run the catalog

**REQUIRED SUB-SKILL:** Use `ui-mistake-catalog` for the actual checks.

The catalog has two tiers:

- **Universal checks** — always run (contrast, alignment, line length, color-as-sole-indicator, font count, etc.)
- **Intent-driven checks** — run only if `ui-intent.md` exists (font matches archetype, density matches productivity stance, etc.)

Surface **every** flagged check. Do not curate findings for politeness, pace, or the designer's evident sunk cost. Silent observations help no one.

Use `squint-test` whenever the catalog flags a hierarchy or alignment concern. State what you actually see when squinting.

### Phase 3 — REFACTOR: point at deep-dives

Every catalog row names a deep-dive skill (`choosing-fonts`, `styling-text`, `color-for-prototypes`, `layout-and-spacing`, `icons-for-prototypes`, `complex-lists-tables`, or `wcag-accessibility-review-workiva`). Quote the skill name in your report so the designer knows exactly where to read.

Never describe a problem without naming the deep-dive skill for it.

## Categorize findings

Every finding is exactly one of:

- **A11y blocker** — fails WCAG (contrast, color-only indicators, missing semantic structure, focus/keyboard issues). **Must fix before sharing externally.** Time pressure does not soften an a11y blocker.
- **Catalog fail** — fails a universal or intent-driven catalog check that is not strictly a WCAG SC. Must fix or document an explicit acceptance in `ui-intent.md` ("we knowingly violate X because Y").
- **Polish** — improvements beyond the catalog. Optional.

**Lead the report with a11y blockers.** Then catalog fails. Then polish. Never bury a11y under "a few tweaks."

## The honest verdict

After running both phases, your verdict is exactly one of:

1. **Ready** — `ui-intent.md` exists, both catalog tiers pass, no a11y blockers. (Almost never on a first review.)
2. **Not ready — fixable in <time the designer has>** — list every blocker and catalog fail, point at deep-dives, give an honest time estimate per item.
3. **Not ready — recommend slipping the date** — there are more a11y blockers and catalog fails than can be fixed in the time available. Say this *first*, not buried under a rescue plan.
4. **Not ready — intent missing, cannot complete review** — designer declined the intent quiz; only universal checks ran. Re-review possible once intent exists.

If you find yourself drafting a rescue plan that minimizes the gaps to avoid recommending a slip, stop. Recommend the slip.

## Common Rationalizations

| Excuse                                              | Reality                                                                                                                  |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| "Time pressure, skip the intent quiz"               | Without intent, your review is guessing. The quiz is ~5 minutes and produces a reusable artifact.                         |
| "Just give me a quick gut check"                    | Gut checks miss what the catalog catches. Run it.                                                                        |
| "The designer says it looks good"                   | Their confidence is data, not a verdict. Run the catalog.                                                                |
| "I'll list the top issues to be helpful"            | Silent observations help no one. Surface every catalog hit.                                                              |
| "A11y is a separate review"                         | No. Contrast and color-only indicators are universal catalog checks. They go in this report.                             |
| "Most of it is fine, polish the rest"               | Color-only state and pure white/black aren't polish — they're failures. Don't reclassify a11y as polish.                  |
| "Recommend a rescue plan instead of a slip"         | A 90-minute rescue plan that leaves a11y blockers unfixed is worse than a one-day slip. Recommend the slip.              |
| "Intent is obvious from the screenshots"            | If it's obvious, the quiz takes 90 seconds. Write it down. Future reviews need the artifact.                              |
| "I've been doing this long enough to skip the list" | Experience improves the catalog, doesn't replace it.                                                                     |
| "The substrate is obvious from the file extension"  | Ask anyway. The answer often clarifies what tools you have and whether dynamic states are in scope.                       |
| "Universal checks passed, so it's basically ready"  | Without intent-driven checks, "ready" is unprovable. Verdict is "not ready — intent missing" until intent exists.        |

## Red Flags — STOP

- Asserting the substrate instead of asking
- Evaluating intent-driven catalog checks without an `ui-intent.md`
- Claiming "ready" without `ui-intent.md`
- Curating findings (mentioning a subset to be "kind")
- Soft-launching "ready with a few tweaks" when ≥ 1 a11y blocker exists
- Recommending a rescue plan instead of either a clean catalog pass or a date slip
- Describing problems without naming the deep-dive skill to read
- Skipping the squint test because "I can see it"
- Treating a11y as a separate review

**All of these mean: stop, load the missing sub-skill, run the phase, then report.**

## Quick reference

| Step                  | Skill                                          | Output                                |
| --------------------- | ---------------------------------------------- | ------------------------------------- |
| Identify substrate    | (this skill)                                   | Confirmed: HTML / Figma / screenshot / live |
| RED — capture intent  | `ui-design-intentions`                         | `ui-intent.md`                        |
| GREEN — run catalog   | `ui-mistake-catalog` (+ `squint-test` as used) | Findings: a11y / catalog / polish     |
| REFACTOR — deep dives | `choosing-fonts`, `styling-text`,              | Reading list per finding              |
|                       | `color-for-prototypes`, `layout-and-spacing`,  |                                       |
|                       | `icons-for-prototypes`, `complex-lists-tables`,|                                       |
|                       | `wcag-accessibility-review-workiva`            |                                       |
| Verdict               | (this skill)                                   | Ready / Not ready (fix) / Slip / Intent missing |

## Bottom line

Ask the substrate. Run the phases. Lead with a11y. Surface every finding. Name the deep-dive skill. If the catalog doesn't pass, the prototype is not ready — say so without softening.
