---
name: squint-test
description: Use when validating visual hierarchy, checking whether the most important thing is the loudest, before claiming a layout is clear, or whenever ui-mistake-catalog flags a hierarchy or alignment row
---

# Squint Test

## Overview

Blur the prototype until letterforms dissolve into shapes. List the top 3 visual focal points in order of strength. Compare that ordering to the stated priority list in `ui-intent.md` (or to the designer's stated intent if no doc exists). If the orderings disagree, the hierarchy is wrong.

**Core principle:** Hierarchy is decided by ink mass, not by HTML tag depth.

## Method (pick one)

- **DevTools:** `document.body.style.filter = 'blur(6px)'` in the console.
- **CSS injection:** temporarily add `body { filter: blur(6px); }`.
- **Photo blur:** screenshot → Preview / Figma / Photoshop → Gaussian blur ~8–12px.
- **Thumbnail:** scale a screenshot to ~200px wide.
- **Distance:** stand 8–10 feet from the monitor.
- **Physical squint:** narrow eyes until letters dissolve into bars.

Any one is enough. Different methods converge on the same result.

## Required output

State the result in this exact shape:

```markdown
**Squint mode:** observed (real blur of rendered pixels) | modeled (CSS-reasoned, no rendered blur)

**Top 3 visual focal points (strongest → weakest):**
1. <shape description: size + density + position + saturation>
2. <shape description>
3. <shape description>

**Stated priority (from ui-intent.md or the designer):**
1. <#1>
2. <#2>
3. <#3>

**Verdict:** match | inverted | partial mismatch
**Mismatched elements:** <element X landed rank N instead of rank M, because <reason in terms of size/weight/density/saturation>>
```

**Modeled vs observed:** if you cannot actually blur the rendered output (no live URL, screenshot tool failed, Figma not accessible), state **modeled** explicitly. Modeled squints reason from CSS / layer properties; they are useful but inferior to observed squints. Never silently treat a modeled squint as observed.

## Stay at shape level

Describe blocks of visual mass, not what the content says. Allowed:

- "A massive horizontal bar of three giant black chunks"
- "Two small saturated red-and-yellow rectangles"
- "A thin gridded rectangle with two tiny color dots"

Not allowed in the squint description:

- "The H1 title 'Q4 Sales Analytics Dashboard 2026'"
- "The KPI for revenue growth"

Reading the content is what you're trying to bypass. The squint is about visual weight independent of meaning.

## Hierarchy weight, in plain language

The eye is pulled by `size × weight × density × saturation × isolation`:

- **Size** — pixel area of the element.
- **Weight** — how thick the strokes are (Impact at 72px lays down 2–3× the ink of Times at 72px).
- **Density** — clustered tight elements read as one mass; spaced elements read as separate.
- **Saturation** — vivid color is louder than gray, regardless of size.
- **Isolation** — a small element on a quiet field can outpull a large element in a busy zone.

If a small saturated button outpulls the title in the squint, that is a hierarchy fail even though the title is "bigger."

## When to use

- During `ui-mistake-catalog` Phase 2 — runs whenever U23 or I4 fails.
- During `ui-prototyping-review` Phase 3 — to confirm a hierarchy fix held.
- During `ui-design-intentions` — to test against rough sketches before the prototype exists.
- Anytime someone says "the most important thing should be the loudest" — that is the squint test.

## Common rationalizations

| Excuse                                          | Reality                                                                                        |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| "I can see the hierarchy without squinting"     | What you see is content + layout. The squint removes content. They are different views.        |
| "The H1 is the biggest, so the title is #1"     | HTML tag depth ≠ visual weight. Impact 72px will outpull Times 48px every time.                |
| "I'll skip the squint, the answer is obvious"   | If it's obvious, the squint takes 5 seconds and confirms it. Run it.                            |
| "Modeled squint is fine, no need to render"     | Render when you can. Modeled is a fallback, not a default. Mark it as modeled in the output.    |
| "The buttons are small, ignore them"            | Color saturation ignores area. Saturated color blocks pull regardless of size. Include them.   |

## Red flags — STOP

- Reasoning from HTML tags or font sizes alone, without listing visual blocks
- Treating a modeled squint as observed in the output
- Skipping the comparison to the stated priority list
- Naming content semantics ("the title") in the focal-point list instead of shapes
- Reporting only one focal point — the test is top **3**, ranked

**All of these mean: re-run the squint, list shapes only, mark observed/modeled, compare to intent.**

## Bottom line

Blur. List 3 shapes. Compare to the priority list. Match or inverted — say which.
