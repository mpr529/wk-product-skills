---
name: layout-and-spacing
description: Use when arranging UI elements, fixing alignment or hierarchy problems flagged by ui-mistake-catalog, deciding density, applying shadows and elevation, or auditing whether a layout matches its productivity stance
---

# Layout and Spacing

## Overview

The bulk of "looking designed" is alignment, spacing, and lightening — not decoration. Beginning designers add lines, borders, backgrounds, and shadows where whitespace would do better. Strong layouts use *one* hierarchy mechanism per level, align everything, and match density to use frequency.

**Core principle:** Use whitespace before adding visual elements. Use one mechanism per hierarchy level. Always align.

## The six strategies of simplicity

When a layout feels cluttered, apply these in order. Each one is "less" rather than "more."

1. **Alignment** — get everything onto a grid. Orphaned elements are clutter even when correct.
2. **Spacing** — increase whitespace; remove lines and borders that whitespace replaces.
3. **Consistency** — same things look the same; different things look different. No accidental variation.
4. **Lightening** — reduce emphasis on supporting elements (lower opacity, smaller, lighter weight). Don't delete — quiet.
5. **Hiding** — collapse what isn't needed by default (progressive disclosure, secondary menus).
6. **Removing** — delete what isn't earning its place.

Try them top-down. Don't add color or decoration until you've exhausted simplicity.

## Always align

Every element on the screen has an alignment partner. If a "New" badge floats 14px off the card edge with no relationship to the grid, the badge is misaligned — even if it looks "casual." Align it to the card's edge, to the title baseline, or to the timestamp column. **Pick a relationship.**

Hierarchy comes from:

- **Size** — bigger reads as more important
- **Weight** — bolder reads as more important (use weight carefully — bold reflow!)
- **Color / contrast** — higher contrast against the background reads as more important
- **Vertical / horizontal order** — top and left read as more important than bottom and right

**Use one or two at a time, never all four.** Stacking all four creates noise, not hierarchy.

## Grouping rules

To make elements feel like one group:

1. **Same container** — strongest signal, but adds clutter. Use sparingly.
2. **Spatial proximity** — closer together = same group. Internal spacing < external spacing.
3. **Visual similarity** — same color / size / weight / shape = same group.
4. **Continuous alignment** — items in a continuous line read as related.

Prefer 2–4 over 1. Containers should be a last resort, not a default.

## Internal vs external spacing

For a group to read as a group, the spacing **within** the group must be tighter than the spacing **around** the group.

```
   well-formed group
┌─────────────────────────┐
│  ITEM   ITEM   ITEM     │  ← internal: 8–16px
└─────────────────────────┘
                            ← external: 32–80px to next group
```

A common mistake: internal 4px, external 8px — both feel tight; the eye doesn't perceive the items as a group separate from neighbors. The **ratio** of external-to-internal should be ≥ 2× to read as grouping.

## Productivity vs whitespace

Whitespace correlates inversely with productivity:

> The more often a page is used, the less whitespace it should have.
> The less often a page is used, the more whitespace it can have.

| Productivity stance       | Use-frequency  | Whitespace scale          | Example                                  |
| ------------------------- | -------------- | ------------------------- | ---------------------------------------- |
| Dense                     | Multiple per day | Tight; section 16–24px   | Trading dashboard, ops console, IDE      |
| Balanced                  | A few per week | Medium; section 24–48px  | Project tool, CMS, settings              |
| Spacious                  | Monthly or once | Generous; section 48–96px+ | Marketing site, signup flow, onboarding |

A daily-use ops tool with 80px section gaps is **mismatched** — the user has to scroll past whitespace they'll never read again. Match the spacing scale to the stance in `ui-intent.md`.

> "Double your whitespace" is good advice for **spacious** designs (most marketing sites are under-spaced). It's bad advice for **dense** designs.

## Sizing rules

- **Consistency first.** Default to consistent sizes. Vary only when a hierarchy needs to be expressed.
- **Geometric mean (volume).** When picking an "in-between" size between two acceptable extremes, the optimal is usually in the *bottom half* of the range — small differences look intentional, large differences look broken.
- **Large component, large range.** Big components can scale across a wider size range; small components should stay within a narrow size range.
- **Icons and text share a "pen."** Stroke thickness of icons should feel like the typeface's stroke. Use a semi-transparent circle behind icons to give them visual weight.

## Shadows and elevation

Defaults that work in 80% of cases:

```
box-shadow: 0 2px 4px rgba(0,0,0,0.20);
```

| Property   | Default | Notes                                                                      |
| ---------- | ------- | -------------------------------------------------------------------------- |
| X (offset) | 0       | Almost always. Light comes from straight up, not the side.                |
| Y (offset) | 2       | Positive. Light from the sky → shadow falls below. Increase for elevation.|
| Blur       | 4       | A little larger than Y. Increase with Y for higher elevation.             |
| Spread     | 0       | Not realistic. Use negative spread sparingly to imply the object is closer.|
| Opacity    | 20%     | 35–50% on dark backgrounds (dark backgrounds absorb shadow).               |

**For higher elevation, multiply Y and Blur by the same factor (2 or 4). Don't change X.**

### Light from sky

Objects above are **lighter** than objects below. This is why:

- **Cards / dropdowns / popovers** are outdented — outer shadow, lighter than background.
- **Text inputs / select fields** are indented — inner shadow from the *top*, slightly *darker* background.

Using the same direction for both cards and inputs ("consistent shadows!") is a light-from-sky inversion. Inputs and cards live at *different* elevations relative to the page.

### Shadow consistency

Consistency matters less for shadows than for everything else. Take it easy on less-important shadows. A modal can have a big shadow; a card can have a subtle one — they aren't required to match.

### Active states

- Active = filled, color change, or border — **never** "bumped up 4px" — that reflows surrounding elements.
- Hover = subtle elevation increase OR background tint, not both.
- Don't animate elevation if components are tightly packed; the visual jitter is worse than the affordance.

## Line length

Body text should run at **50–75 characters per line** (~3 alphabets). At 16px body, that's roughly 600–700px. Wider columns lose reading rhythm; the eye can't reliably return to the next line.

For layouts: cap text columns at ~700px even if the screen is wider. Use the remaining horizontal space for secondary content, not for stretching the body.

## Output format when reviewing a layout

```markdown
## Verdict
<good / poor / partial — one sentence tying to the productivity stance>

## Productivity stance check
- Stated: <dense / balanced / spacious>
- Implied by layout: <dense / balanced / spacious>
- Match: <yes / mismatch — describe>

## Critical fixes
- <issue> — <fix>

## Reduce / lighten
- <issue> — <fix using one of the six simplicity strategies>

## Polish
- <shadow recipe, line length, etc.>

## Proposed adjustments
| Region | Internal spacing | External spacing | Hierarchy mechanism | Notes |
|--------|------------------|------------------|---------------------|-------|
| ... | | | | |
```

## Common rationalizations

| Excuse                                                            | Reality                                                                                                                  |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| "More whitespace = more premium"                                  | More whitespace = lower productivity. Match whitespace to use frequency.                                                  |
| "I'm using borders AND shadows AND backgrounds for emphasis"      | Pick one mechanism per hierarchy level. Stacking decoration creates noise, not clarity.                                  |
| "Consistent shadows everywhere — cards and inputs both"            | Cards live above the page; inputs live in the page. Their elevation is opposite. Their shadows should be opposite.       |
| "The 'New' badge looks more casual off-grid"                       | Off-grid reads as broken, not casual. Pick an alignment relationship — even informal layouts are aligned.                |
| "Active state pops with a 4px lift"                                | Reflow. Use background fill, border, or color change. Lift only when surrounding elements have room.                     |
| "I need 4 region background colors so users know where they are"   | Use one or none. Region position + heading is enough. Multi-color regions read as a children's app, not an ops tool.   |
| "Bigger shadows look more designed"                                | Modal-strength shadows on every card flatten the elevation system. Reserve big shadows for modal / overlay layers.       |
| "Internal 4px, external 8px — that's still hierarchy"              | Ratio matters more than absolute. External should be ≥ 2× internal to read as grouping.                                  |
| "Double your whitespace"                                           | Only on spacious designs. On dense designs (ops tools, trading, daily-use), more whitespace is *less* productive.        |

## Red flags — STOP

- Orphan elements that don't align to any other element on the page
- Stacking 3+ hierarchy mechanisms for the same level (border + shadow + background + divider + color)
- Internal spacing ≥ external spacing — no grouping signal
- Inputs and cards with the same shadow direction (light-from-sky inversion)
- Whitespace generous on a dense / daily-use surface (productivity-stance mismatch)
- Active state that reflows the layout (bump up, weight swap, padding change)
- Shadow defaults far outside the 0 / 2 / 4 / 0 / 20% baseline without a reason
- Body text columns wider than ~700px

**All of these mean: apply the six simplicity strategies in order, match spacing to productivity stance, pick one hierarchy mechanism per level.**

## Quick reference

| Question                              | Answer                                                              |
| ------------------------------------- | ------------------------------------------------------------------- |
| First move on cluttered layout?       | Align everything to a grid                                          |
| Cards or inputs?                      | Cards outdented (above page). Inputs indented (in page).            |
| Default shadow recipe?                 | `0 2px 4px rgba(0,0,0,0.2)`                                          |
| Hierarchy mechanisms?                 | Use 1–2 of {size, weight, color, order}, never all four              |
| Internal vs external spacing?         | External ≥ 2× internal for grouping                                  |
| Daily-use ops tool whitespace?        | Tight — sections 16–24px, not 80px                                  |
| Active state?                         | Color / fill / border — never a lift that reflows                   |
| Body text column width?               | ≤ ~700px at 16px body                                                |

## Bottom line

Align everything. One mechanism per level. Whitespace matches use frequency. Cards up, inputs in. Default shadow `0 2 4 0 20%`. Never let active state reflow.
