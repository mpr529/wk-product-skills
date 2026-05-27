---
name: styling-text
description: Use when styling text in a prototype — sizing, weight, casing, line height, line length, paragraph spacing, editorial layouts — or fixing text-styling problems flagged by ui-mistake-catalog
---

# Styling Text

## Overview

95% of the work in typography is styling, not choosing. Styling sets information architecture: which text is the title, which is supporting, which is a label. Use a small number of sizes plus contrast techniques (SLUB, up-pop, down-pop) to encode hierarchy without size proliferation.

**Core principle:** Hierarchy comes from contrast, not from a longer size scale.

## The 5-size rule

Use **at most 5 distinct font sizes** in an interface. The canonical scale:

| Role        | Typical size (web) | Use                                              |
| ----------- | ------------------ | ------------------------------------------------ |
| Title       | 24–32px            | Page or section title                            |
| Subheader   | 18–22px            | Sub-title, secondary heading                     |
| Body        | 14–16px            | Default reading size                             |
| Secondary   | 13–14px            | Supporting copy, captions, smaller body          |
| Label       | 11–13px            | Microcopy, table labels, badges                  |

If you find yourself needing a 6th size, you don't need a new size — you need a contrast technique. Apply SLUB or up-pop / down-pop instead.

## SLUB pattern

**S**maller **L**ighter **U**ppercase **B**old (or any subset).

Use SLUB when you need a label or sub-marker that should clearly subordinate to its neighbor without taking a different size slot.

Example:

```
Quarterly review
LAST UPDATED 28 MAR 2026
```

The label is smaller, lighter (lower opacity or thinner weight), uppercase, and bolder. The combined effect makes it visually distinct *and* visually subordinate.

## Up-pop and down-pop

Two techniques to push hierarchy in opposite directions without changing size.

**Up-pop:** make a thing louder
- Larger, bolder, uppercase, higher contrast / opacity, special character before or after, color (theme color)

**Down-pop:** make a thing quieter
- Smaller, sentence case, regular weight (not thin — thin reads as quirky), 70% opacity

Use up-pop on **titles** and **primary KPI values**. Use down-pop on **labels**, **timestamps**, and **secondary metadata**.

A common pattern:

- Up-pop: `$1,234,567` (large bold theme color)
- Down-pop: `revenue · last 30 days` (small, lower opacity, en-dot separator, sentence case)

## Body text rules

For text the user actually reads:

| Rule                                              | Why                                                                                                  |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Line length 50–75 characters (~3 alphabets)       | Eye fatigue on long lines; lost place returning to next line                                         |
| Line height **1.5–2×** font size                  | Letter and ascender spacing for comfortable scan; tighter than 1.5 looks cramped at body sizes        |
| Line height grows as line length grows            | Short lines tolerate 1.4; long lines need 1.6–1.8                                                     |
| **Left-align, never center, beyond 2–3 lines**     | Jagged left edge breaks reading rhythm; eye must hunt for each line start                             |
| Sentence case for body                            | Caps are 13–18% slower to read in long-form (eye reads word shapes, caps blur shapes)                 |
| **No letter-spacing on body**                      | Letter-spacing assumes uppercase or display use; body needs the designer's intended spacing           |
| Paragraph spacing slightly less than 2× line height| Visible separation without being mistaken for a section break                                         |

## Letter-spacing rules

| Setting       | Body | Uppercase labels | Display titles |
| ------------- | ---- | ---------------- | -------------- |
| Default       | 0    | +1% to +5%       | -1% to -3% (negative tracking on big titles) |

Why negative tracking on big titles: at large sizes the letterforms have more space between them than the human eye expects; tightening makes the title feel set instead of scattered.

## Bold ≠ active state

**Never** swap regular → bold to indicate active / selected state. Bold glyphs are wider than regular — text reflows, surrounding elements jitter, focus jumps. Use one of these instead:

- Color change (theme color on the active item)
- Background fill / pill behind the active item
- Underline or border at the bottom edge
- Icon swap (filled vs outline)

If bold is the right typographic move, use bold *consistently* for that role across all states — not as an active marker.

## Right-align comparable numbers

When the user is comparing values down a column, right-align and use **tabular** (monospaced) figures so the digits stack:

```
$    1,234.56
$  234,567.00
$       42.00
```

Tabular figures are an OpenType feature (`font-feature-settings: 'tnum'` or the variant `lining-tabular`). Most modern faces include them.

## Editorial techniques

For reading-heavy contexts (long-form prose, reports, articles):

| Technique     | What it is                                                       | When                                         |
| ------------- | ---------------------------------------------------------------- | -------------------------------------------- |
| Run-in        | First few words of a paragraph SLUB-styled to grab attention      | Section opener, key paragraph                |
| Drop cap      | Large initial letter that pushes body text aside                 | Article opener (use sparingly)               |
| Pull quote    | Quote in larger / accent typography, breaking the column         | Key insight, mid-section punch               |
| Nutshell      | Subtitle-like one-line summary under the title                    | Article opener, after the title              |
| Text-as-art   | Big titles that are visual elements, with parallax or imagery     | Hero sections, transitions between content   |
| Special chars | `← → · « » – —` for visual punctuation                            | Anywhere lists or labels need visual rhythm  |

Editorial techniques are how you bring brand into long-form text without violating the 5-size rule.

## Output format when reviewing a type system

```markdown
## Verdict
<good / poor / partial — one sentence>

## Critical fixes (high impact)
- <rule violated> — <fix>

## Worth fixing
- <rule violated> — <fix>

## Polish
- <rule violated> — <fix>

## Proposed scale
| Role | Size | Weight | Casing | Other |
|------|------|--------|--------|-------|
| Title | … | … | … | … |
| ... | | | | |
```

Always propose an alternative scale when rejecting a system. Rejection without alternative is unhelpful.

## Common rationalizations

| Excuse                                                          | Reality                                                                                                                  |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| "I need 7 sizes because I have 7 levels of information"          | You have 7 levels because you don't have hierarchy techniques. Use 5 sizes + SLUB + up-pop / down-pop.                   |
| "Centered body looks more designed"                              | Centered body breaks reading. Left-align always; center only for short labels and headings ≤ 2 lines.                    |
| "Tight line-height looks crisper"                                | Tight = harder to read. 1.5–2× is the eye-fatigue floor for body. Use 1.4 only at very short line lengths.               |
| "Wider columns mean less scrolling"                              | Wider columns mean reading abandonment. Cap at ~75 characters (≈ 600–700px at 16px body).                                 |
| "Bold for active is intuitive"                                   | Bold reflows the layout. Use color, fill, underline, or icon swap. If bold is "right," use it consistently across states.|
| "Uppercase headings look authoritative"                          | Uppercase needs letter-spacing (+1–5%) and is hard to read at long lengths. Use it for labels only.                       |
| "Tabular figures are a designer-y detail no one notices"          | They are exactly the detail users notice when comparing values down a column. Apply them; cost is one CSS property.       |
| "I can confirm this system in one pass"                           | Type systems are best validated with real content at real sizes. Set 1–2 actual screens before locking.                   |

## Red flags — STOP

- > 5 distinct font sizes in an interface (excluding font-size variants for the same role at different breakpoints)
- Body line-height < 1.4
- Body line length > ~75 characters (~700px at 16px body)
- Centered body text running > 2–3 lines
- Bold used as the only marker of an active state
- Comparable numbers not right-aligned with tabular figures
- Uppercase body text or uppercase headings without letter-spacing
- Letter-spacing applied to body text
- Pure black `#000000` body text (use a slightly tinted dark gray)

**All of these mean: stop, apply the relevant rule, propose a corrected scale or pattern.**

## Quick reference

| Question                            | Answer                                                                  |
| ----------------------------------- | ----------------------------------------------------------------------- |
| How many font sizes?                | ≤ 5                                                                     |
| Body line height?                   | 1.5–2× (use 1.5 for short lines, 1.7+ for long lines)                   |
| Body line length?                   | 50–75 characters (~600–700px at 16px)                                   |
| Body alignment?                     | Left                                                                    |
| Active state marker?                | Color, fill, underline, icon — **not** bold                             |
| Comparable numbers?                 | Right-aligned, tabular figures                                          |
| Need a 6th level?                   | Use SLUB or up-pop / down-pop — not a new size                          |
| Editorial body content?             | Add run-in, drop cap, pull quote, nutshell, special characters          |

## Bottom line

Five sizes. Hierarchy from contrast (SLUB, up-pop, down-pop). Body left-aligned at 50–75 characters with 1.5–2× line height. Numbers right-aligned tabular. Bold is not an active state.
