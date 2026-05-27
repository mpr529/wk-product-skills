---
name: icons-for-prototypes
description: Use when designing or selecting icons for a prototype, matching icons to a typeface, building a brand logo with grids, fixing icon problems flagged by ui-mistake-catalog, or evaluating icon legibility at small sizes
---

# Icons for Prototypes

## Overview

Icons are part of the typography system — they should feel **drawn with the same pen** as the typeface. Pick (or design) icons whose stroke weight, corner treatment, terminal style, and proportions match the body font. For logos, the concept comes before the grid; the grid is a refinement tool, not a generator.

**Core principle:** One icon family per product. Same pen as the typeface. Concept before grid.

## The four goals of good icon design

Every icon decision should be checked against:

1. **Internal consistency** — every icon in the set looks like it came from the same designer (same stroke weight, same terminal style, same corner treatment, same density).
2. **Brand consistency** — icon style aligns with the brand archetype and the typeface.
3. **Recognizability / understandability** — the icon is identifiable in 1 second at the intended size.
4. **Design-specific considerations** — fits the product's grid, scale, and special needs (e.g. high-contrast for accessibility, animation hooks for motion identity).

## Match icons to typeface

This is the test for "same pen." Walk through these dimensions for both the typeface and the icons; they should track:

| Dimension       | Typeface example                              | Icon equivalent                                     |
| --------------- | --------------------------------------------- | --------------------------------------------------- |
| Vertical bars   | Straight? Angled? Curved? Thick / thin?       | Icon strokes show the same character               |
| Counters / apertures | Open or closed? Geometric or organic?   | Icon enclosed shapes follow the same logic         |
| Symmetry        | Sym / asym                                    | Icons match (sym icons read as "designed")         |
| Corners         | Curved, sharp, beveled, right-angle           | Icons use the same corner treatment                |
| Curves          | Convex / concave / organic / geometric        | Icon curves match                                  |
| Stroke contrast | High (Bodoni) / low (Helvetica) / none (Inter) | Icon stroke weight is uniform when typeface is, contrasted when typeface is |
| Stroke weight   | Thin / medium / thick                         | Icons share a single weight per family             |
| Terminals       | Vertical / horizontal / circular / angled     | Icons use matching terminal style                  |
| Proportions     | Tall / wide / square                          | Icons share aspect ratio across the set            |
| Size scale      | Display / text / caption                      | Icons have intended size; don't use display icons in caption-size contexts |

When pairing a humanist sans (Inter, Source Sans 3, IBM Plex Sans) with icons:

- ✅ Outlined icons with soft, slightly rounded corners and a single 1.5–2px stroke
- ❌ Sharp filled icons next to humanist sans (terminal mismatch)
- ❌ Mixed stroke weights (some 1px, some 2px, some 3px) — instant visual noise

## Icon system rules

- **One family per product.** Don't combine Material + Lucide + FontAwesome + custom in the same UI. Pick one and stay.
- **One stroke weight.** If the family has both 1.5px and 2px variants, pick one.
- **Filled OR outline, not both.** Some libraries provide pairs (e.g. outlined for default, filled for active state) — that pattern is OK if the rule is *systematic*. Random mixing is not.
- **Consistent grid.** Icons should ship on a single grid (typically 24×24 or 20×20). The visible mark inside the grid should fill roughly the same proportion across the family.
- **Size by role, not by importance.** Don't make an icon 32px to indicate it's "more important" — use color, a background pill, or position. Size variance within a context creates noise.
- **Use a semi-transparent background circle** behind an icon to give it more visual weight without changing the icon glyph size.
- **Icon ≈ x-height of the adjacent text.** Visually center the icon on the baseline + x-height midline of the text, not on the cap-height midline.

## Where to find icons that pair well

- [Lucide](https://lucide.dev/) — outlined, 1.5–2px, neutral. Pairs with most humanist and geometric sans.
- [Phosphor](https://phosphoricons.com/) — six weights including a duotone; pairs with many typefaces.
- [Material Symbols](https://fonts.google.com/icons) — three styles (Outlined / Rounded / Sharp); the Rounded set pairs with humanist sans, Sharp with geometric, Outlined is the most neutral.
- [Tabler Icons](https://tabler-icons.io/) — outlined, 1.5px, geometric. Pairs with techie / geometric sans (Inter, IBM Plex Sans).
- [Heroicons](https://heroicons.com/) — Tailwind's set, outlined and solid pairs.
- [The Noun Project](https://thenounproject.com/) — broad library, but harder to enforce internal consistency. Use only if a single contributor's set covers your needs.

## Logo design — 7 steps (in order)

Logos and product marks follow a different process from interface icons. Use this order.

### Step 1: Concept before grid

**The mistake:** open Illustrator / Figma, turn on a grid, and try to discover a logo inside the geometry. The results are technically tidy and emotionally empty.

**The order:** sketch the concept first (paper, marker, fast iteration). Refine the shapes you like. *Then* use the grid to build the final mark with precision.

Quote that summarizes this: "A grid refines a strong idea. It does not create one."

### Step 2: Pick the grid that fits the idea

- Angular / techy concepts → square or modular grid
- Soft / friendly concepts → circular grid
- Editorial / serif concepts → custom proportion grid

The concept tells you which grid to use, not the other way around.

### Step 3: Define your base unit

Choose one element as the core unit of measurement:

- x-height of the wordmark's key letter
- width of the main stroke
- diameter of the smallest circle in the mark
- internal gap between two key shapes

Then express every other distance as a multiple of that unit:

- Space between icon and wordmark = 2 units
- Minimum clear space = 3 units
- Icon height = 5 units, wordmark height = 3 units

Simple ratios work best: **1:2, 1:3**, or the golden ratio at **1:1.618**. Avoid proportions like 1:1.347 — nobody can reproduce them without a calculator.

**Golden ratio is a tool, not a destination.** The Apple logo's curves don't match a strict golden ratio (measurements range 1.53–1.73 across the mark). It works because it was refined until it looked right, not because it conformed to a single number.

### Step 4: Build from grid intersections

Turn on Snap to Grid. Draw basic shapes — circles, rectangles, diagonal guides. Use their intersections as anchor points; corners land on intersections; curves are arcs of circles already in the layout.

Use boolean operations (Union, Subtract, Intersect) to produce one clean unified mark, not a stack of overlapping paths.

### Step 5: Correct everything optically

**Optical correction is the craft. The grid does not do it for you.**

Typical corrections:

- A mathematically-centered circle often looks slightly low; shift it up a few percent
- An 'O' set to the same height as 'H' will appear smaller — give it slight **overshoot** (every serious type foundry does this)
- Horizontal strokes of the same width as vertical strokes often look heavier; reduce horizontal weight slightly

Trust your eyes more than the numbers. That is not a shortcut — that is the craft.

### Step 6: Run the favicon test (and the full size range)

A logo must work at all sizes it will appear. Test at four sizes before treating any logo as final:

- **16 × 16** (favicon)
- **32 × 32** (toolbar / OS tray)
- **120 × 120** (small app icon)
- **1024 × 1024** (master artwork)

If the 16×16 version is an unreadable blob, the logo fails a basic requirement. Strokes need to be thick enough to survive small screens and motion blur. Closed shapes animate better than open ones.

**Testing only at 1024 and downscaling** misses every problem the small sizes reveal.

### Step 7: Document the system

The grid stops being your private construction tool and becomes part of the brand's operating manual. Document:

- The construction grid with key measurements labeled
- The base unit definition
- Clear space rules
- Lockup proportions (icon + wordmark spacing)
- Minimum sizes for print and digital

Reference: Paul Rand's IBM Graphic Standards Manual is the benchmark.

## Motion identity (when logos animate)

Most brand touchpoints today are animated — app launches, loading screens, social stories. When the logo animates, the construction becomes visible in sequence:

- **Build-in:** the logo assembles itself from basic shapes. A circular grid makes this obvious.
- **Mask reveal:** wipe / iris reveal along a construction axis. Works best when the logo has clear horizontal, vertical, or diagonal lines.
- **Morph (icon ↔ full lockup):** simplified icon expands to the full mark. Only works smoothly when both versions share grid DNA.
- **Idle loop:** subtle pulse / breathing / rotation when at rest. Works when the animation pivots from the geometric center the grid defined.

A logo built on a clean grid animates naturally. A logo built without a grid usually needs significant After Effects work before it can move convincingly.

## Output format when reviewing icons / a logo

```markdown
## Verdict
<good / poor / partial — one sentence>

## Icon system
- Family selected: <name> + variant
- Stroke weight: <single value>
- Style: <outlined / filled / paired>
- Typeface pairing: <pass / fail and why>

## Logo (if reviewing one)
- Concept-first: <yes / no>
- Grid chosen: <square / modular / circular / custom>
- Base unit: <defined / undefined>
- Optical correction: <applied / not applied>
- Favicon test: <pass at 16/32/120/1024 / fails at X>

## Critical fixes
- <issue> — <fix>

## Polish
- <issue> — <fix>
```

## Common rationalizations

| Excuse                                                            | Reality                                                                                                                  |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| "I picked the best icon from each library"                         | Cross-library mixing produces visible inconsistency. Pick one family.                                                    |
| "Different stroke weights add visual interest"                     | Different stroke weights add visual noise. Pick one weight.                                                              |
| "Important icons should be bigger"                                  | Importance comes from color, position, or background — not icon size variation within a context.                         |
| "Filled icons look more substantial"                                | Filled icons can be substantial, *systematically*. Random mixing of filled and outlined is the problem.                  |
| "Let me start with a grid and discover the logo"                    | Inverted. Sketch the concept first, refine, then build on a grid. Grids refine ideas; they don't create them.            |
| "Golden ratio for everything — it's the standard"                   | Tool, not destination. Pick ratios you can reproduce. Refine by eye.                                                     |
| "I'll center the 'O' at the same height as the 'H' for consistency" | Mathematical centering looks visually wrong. The 'O' needs overshoot. Optical correction is the craft.                   |
| "I tested the logo at 1024×1024 only"                               | Missing the 16/32/120 sizes hides the problems users actually see. Run the full size range.                              |
| "I'll match icons to brand later"                                   | "Later" never comes. Pick the icon family with the typeface, not after.                                                 |

## Red flags — STOP

- Mixed icon libraries within a single product
- Multiple stroke weights within an icon set
- Filled and outlined icons without a systematic rule for when each is used
- Icon size variation for "importance" within the same context
- Logo built grid-first (no concept sketch step)
- Mathematically-centered logo elements without optical correction
- Logo tested only at master size (no 16/32/120 verification)
- Strict golden-ratio enforcement on every measurement
- Icons that don't share the typeface's stroke character, terminals, or corners

**All of these mean: pick one family, one weight, sketch concept-first, run the favicon test, optically correct.**

## Quick reference

| Question                                       | Answer                                                              |
| ---------------------------------------------- | ------------------------------------------------------------------- |
| How many icon families per product?             | One                                                                 |
| How many stroke weights?                        | One                                                                 |
| Icon size for emphasis?                          | No — use color, background pill, or position                       |
| Logo start: grid or concept?                     | Concept. Grid refines.                                              |
| Golden ratio for everything?                     | No. Tool, not destination.                                          |
| Optical correction?                              | Always. Trust your eye over the grid.                               |
| Logo test sizes?                                 | 16, 32, 120, 1024                                                   |
| Icons pair with Inter / IBM Plex / humanist sans? | Outlined, 1.5–2px stroke, soft corners (Lucide, Tabler, Phosphor, Material Outlined) |

## Bottom line

One icon family. One stroke weight. Same pen as the typeface. Concept before grid. Optical correction always. Favicon test always.
