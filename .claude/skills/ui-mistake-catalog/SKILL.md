---
name: ui-mistake-catalog
description: Use when running a systematic UI mistake check on a prototype, during the GREEN phase of ui-prototyping-review, or when an exhaustive visual craft audit is requested
---

# UI Mistake Catalog

## Overview

The test suite for UI prototyping. A two-tier checklist of common visual-craft mistakes drawn from Learn UI Design fundamentals. Every prototype is checked against the universal tier; prototypes with a `ui-intent.md` are also checked against the intent-driven tier.

**Core principle:** Run every check. Surface every finding. Name the deep-dive skill per row.

**Violating the letter of these rules is violating the spirit of these rules.**

## The Iron Law for the Catalog

```
NO CURATED RESULTS. NO UN-CITED FINDINGS.
```

- Run **every** universal check. Report every check that fails.
- Run **every** intent-driven check if `ui-intent.md` exists. Skip the tier (with one explicit note) if it doesn't.
- For each failing check, name the deep-dive skill the designer should read.
- Do **not** collapse the report into a "top N" unless the designer ALSO gets the full list.

Brevity pressure is a rationalization. The catalog is small enough to surface in full.

## When to use

- `ui-prototyping-review` Phase 2 (GREEN).
- A designer asks "what's wrong with this prototype?" / "do a UI audit" / "systematic mistake check."
- Pre-handoff review where every finding matters.

## When NOT to use

- The designer asked a narrow targeted question ("is this color right?"). Use the relevant domain skill directly.
- WCAG conformance audit — use `wcag-accessibility-review-workiva` for SC-by-SC output.

## How to use the catalog

1. **Confirm substrate** (HTML / Figma / screenshot / live). Inspect with appropriate tools.
2. **Run universal checks** — every row below. For each row, mark Pass / Fail / Cannot determine.
3. **Check for `ui-intent.md`.** If absent, note this explicitly and skip the intent-driven tier.
4. **Run intent-driven checks** against the artifact, row by row.
5. **Output findings** in the report format below.
6. **Run `squint-test`** if any hierarchy or alignment row failed.

## The catalog — Universal tier (always run)

Every check is one row. `Pass | Fail | Cannot determine`. Deep-dive skill cited per row.

### Contrast and color

| #  | Check                                                                   | Deep-dive                            |
| -- | ----------------------------------------------------------------------- | ------------------------------------ |
| U1 | Body text ≥ 4.5:1 contrast against its background                       | `wcag-accessibility-review-workiva`  |
| U2 | Large text (≥ 18pt regular or ≥ 14pt bold) and icons ≥ 3:1 contrast     | `wcag-accessibility-review-workiva`  |
| U3 | Color is **never** the sole indicator of state, status, or category     | `color-for-prototypes`               |
| U4 | No pure `#000000` background or pure `#FFFFFF` against pure `#000000`   | `color-for-prototypes`               |
| U5 | Disabled text is gray, not a hue                                        | `color-for-prototypes`               |
| U6 | Color is used purposefully, not decoratively                            | `color-for-prototypes`               |
| U7 | Light comes from the sky — elevated elements are lighter than their bg  | `layout-and-spacing`                 |

### Typography — choosing

| #   | Check                                                                | Deep-dive                |
| --- | -------------------------------------------------------------------- | ------------------------ |
| U8  | ≤ 2 typefaces in use (unless explicitly editorial)                   | `choosing-fonts`         |
| U9  | Body font is from a text/book category (legibility-first)            | `choosing-fonts`         |
| U10 | Icons feel "drawn with the same pen" as the typeface                 | `icons-for-prototypes`   |

### Typography — styling

| #   | Check                                                                | Deep-dive       |
| --- | -------------------------------------------------------------------- | --------------- |
| U11 | ≤ 5 distinct font sizes (body / title / subheader / secondary / label)| `styling-text` |
| U12 | Body line length ~50–75 characters (3 alphabets)                     | `styling-text`  |
| U13 | Body line height 1.5×–2× font size                                   | `styling-text`  |
| U14 | No centered text running > 2–3 lines                                 | `styling-text`  |
| U15 | Body text uses sentence case (uppercase only for short labels)       | `styling-text`  |
| U16 | Bold is **not** used as the only marker of an active state (reflow) | `styling-text`  |
| U17 | Digit-for-digit comparable numbers are right-aligned and monospaced  | `styling-text`  |
| U18 | Letter-spacing is applied to uppercase, not body                     | `styling-text`  |

### Layout and spacing

| #   | Check                                                                | Deep-dive            |
| --- | -------------------------------------------------------------------- | -------------------- |
| U19 | Everything is aligned to a grid (no orphan elements)                 | `layout-and-spacing` |
| U20 | Internal spacing in a group < external spacing to other groups       | `layout-and-spacing` |
| U21 | No decorative lines / borders that don't separate meaning            | `layout-and-spacing` |
| U22 | Shadows follow light-from-sky (Y > 0, X near 0)                      | `layout-and-spacing` |
| U23 | Visual hierarchy survives the squint test                            | `squint-test`        |

### Icons

| #   | Check                                                                | Deep-dive              |
| --- | -------------------------------------------------------------------- | ---------------------- |
| U24 | Icons share a single style family (filled OR outline, not both)      | `icons-for-prototypes` |
| U25 | Icons share consistent stroke weight                                 | `icons-for-prototypes` |
| U26 | Icons clear the 16px favicon test (still legible at small sizes)     | `icons-for-prototypes` |

### Lists and tables

| #   | Check                                                                | Deep-dive               |
| --- | -------------------------------------------------------------------- | ----------------------- |
| U27 | Each list item has a clear distinguisher                             | `complex-lists-tables`  |
| U28 | Separators (space / line / card) match content complexity            | `complex-lists-tables`  |
| U29 | Tables remove non-actionable columns                                 | `complex-lists-tables`  |
| U30 | Tables truncate or reformat very long fields                         | `complex-lists-tables`  |
| U31 | Tables consolidate sparse columns                                    | `complex-lists-tables`  |

## The catalog — Intent-driven tier (requires `ui-intent.md`)

| #   | Check                                                                                          | Deep-dive                                    |
| --- | ---------------------------------------------------------------------------------------------- | -------------------------------------------- |
| I1  | Font matches the brand archetype declared in `ui-intent.md`                                    | `choosing-fonts`                             |
| I2  | Palette matches the brand archetype (primary / muted / playful / vibrant)                      | `color-for-prototypes`                       |
| I3  | Density matches the productivity-vs-whitespace stance                                          | `layout-and-spacing`                         |
| I4  | The top of the squint hierarchy matches the #1 priority in `ui-intent.md`                      | `squint-test` + `layout-and-spacing`         |
| I5  | Dark mode (if planned) reduces saturation and respects "lighter above darker"                  | `color-for-prototypes`                       |
| I6  | List distinguisher matches the primary task from `ui-intent.md`                                | `complex-lists-tables`                       |
| I7  | Reading-load = editorial → editorial techniques present (run-in / pull quote / drop cap / etc.)| `styling-text`                               |
| I8  | Constraints honored (design system tokens, required typefaces, a11y floor)                     | `wcag-accessibility-review-workiva` + others |

## Report format

Output findings in this exact structure. **Do not abbreviate or curate.**

```markdown
# UI Catalog Audit — <prototype name>

**Substrate:** <HTML / Figma / screenshot / live>
**Intent doc:** <path to ui-intent.md, or "MISSING — intent-driven tier skipped">

## A11y blockers (must fix before sharing externally)
- **U#** — <one-line description of failure> → see `<deep-dive-skill>`
- ...

## Catalog fails (universal tier)
- **U#** — <one-line description> → see `<deep-dive-skill>`
- ...

## Catalog fails (intent-driven tier)
- **I#** — <one-line description, including which intent field it violated> → see `<deep-dive-skill>`
- ...

## Passes
Counted only. (e.g. "31 of 39 universal checks pass.")

## Cannot determine
- **U#** — <why> (e.g. "No live server access — cannot verify contrast with computed colors.")
- ...
```

A11y blockers are universal checks U1–U7, plus any U-row whose failure violates a WCAG SC for this prototype. Lead with them.

## Categorization

Every flagged check is one of:

- **A11y blocker** — WCAG failure (U1–U7, plus any other row whose failure also violates a SC). Must fix before sharing externally.
- **Catalog fail** — universal or intent-driven failure not directly mapping to a WCAG SC. Must fix or be explicitly accepted in `ui-intent.md`.
- **Polish** — improvements beyond the catalog (the catalog does not enumerate these; they live in the deep-dive skills).

## Common Rationalizations

| Excuse                                              | Reality                                                                                                                  |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| "Just give the top 5"                               | The catalog is short. Surface every fail. Top-N is curation; curation hides problems.                                    |
| "I don't want to overwhelm the designer"            | Designers are overwhelmed by re-doing work three weeks from now because a check was skipped. Surface every fail.          |
| "Some of these are obvious to skip"                 | If they're obvious, they're fast to verify. Verify and report Pass / Fail. Do not skip.                                  |
| "Several rows are similar; I'll bundle"             | Each row is a distinct rule. Report each separately so the designer can prioritize per-row, not per-bundle.              |
| "No `ui-intent.md`, so skip everything"             | Universal tier always runs. Only the intent-driven tier is skipped — note it explicitly.                                  |
| "I'll cite the deep-dive only for the big ones"     | Every row cites its deep-dive. The designer must know where to read for **each** failing check.                          |
| "I noticed a few extras, I'll mention them in prose"| Add them to the report. Silent observations are how the catalog grows out of date.                                       |
| "Brevity is kindness"                               | Kindness is enabling the designer to fix everything once instead of finding gaps in the next review.                     |

## Red Flags — STOP

- Reporting "top N" without also reporting the full list
- Bundling multiple distinct row failures into one bullet
- Failing to name the deep-dive skill for any reported finding
- Reporting findings without categorizing them (a11y / catalog / polish)
- Skipping a universal row because "it's fine, I can tell"
- Running the intent-driven tier without checking that `ui-intent.md` exists
- Trusting `Cannot determine` as a final answer — always state what would resolve it

**All of these mean: rerun the catalog row by row, restructure the report to the required format, and re-submit.**

## Quick reference

| Step                              | Action                                                                |
| --------------------------------- | --------------------------------------------------------------------- |
| Open the prototype                | Confirm substrate; load with appropriate tool                         |
| Universal tier                    | Run U1–U31 in order; mark Pass / Fail / Cannot determine              |
| Check for `ui-intent.md`          | If absent, note in report and skip intent tier                        |
| Intent-driven tier                | Run I1–I8 against the artifact                                        |
| Hierarchy / alignment fails       | Run `squint-test` to confirm                                          |
| Build report                      | Use the report format; lead with a11y blockers                        |
| Cite deep-dives                   | Every finding names its skill                                         |

## Bottom line

Every row. Every finding. Every deep-dive skill named. No top-N. No bundling. No silent observations.
