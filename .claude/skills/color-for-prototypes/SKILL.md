---
name: color-for-prototypes
description: Use when choosing a palette, building color variations, designing dark mode, fixing color problems flagged by ui-mistake-catalog, or deciding whether to add color at all
---

# Color for Prototypes

## Overview

Start with grayscale. Add color only where it conveys meaning (interactive, branded, semantic, or hierarchical). Build the entire interface from variations on as few base colors as possible — palettes are popular but variations are more useful.

**Core principle:** Color is purposeful or it is noise. Default to fewer hues and more variations.

## The grayscale-first method

Build the prototype in grayscale + images + one theme color (or none) before adding any palette. Reasons:

- Forces you to solve hierarchy through size, weight, density, and isolation — not color
- Reveals where color is actually needed vs. where it's decorative
- Gives a clean baseline that adding color cannot make worse

**Grayscale technique checklist:**

- Reduced importance = reduced opacity (not lighter gray)
- Add a **just-barely-perceptible amount of theme color** to your darks and lights — never use pure `#000` or pure `#FFF`
- Use elevation (lighter is foreground, darker is background; light comes from the sky)
- Use blocks of slightly different background colors to break up the page
- Add a subtle border to help the eye distinguish similar-luminance regions
- Run the squint test on the grayscale before adding color

Many many many successful designs are grayscale + images + pops of color. Start there.

## HSB intuition (use HSB, not RGB, for variations)

Human-friendly color space:

- **Hue (H):** position on the color wheel (0–360°)
- **Saturation (S):** richness from gray (0%) to purest possible color (100%)
- **Brightness (B):** from black (0%) to brightest possible (100%)

Black and white are not opposite in HSB:

- Black: B=0%, any H, any S (vector down)
- White: B=100%, S=0%, any H (vector up and left)
- To darken a saturated color toward "black": decrease B and increase S (down and right)

**Keep saturation modest for UI (20–60%).** Control contrast via brightness, not saturation. High saturation reads as alarm or signage; low saturation reads as professional.

## Six techniques for color variations

Build an entire interface from variations on one base color using these techniques (any combination):

1. **Opacity** — layer low-opacity white on the color (lighter variation if background is light) or low-opacity color on white. Quick, simple, automatically blends with parent background.

2. **Just-barely-colored** — for darker, low-saturation variations. Pick a near-gray with a faint tint of the base hue. Reads as "elegant gray with personality."

3. **Pick by hand** — for mid-tones and quick flexibility. Open a color picker, type or eyeball values. Useful when techniques 1 and 2 don't get you where you want.

4. **Blend modes** — apply a black or white overlay at medium opacity with `Soft Light` or `Overlay` blend mode for richer, higher-saturation variations. **Soft Light most of the time** — `Overlay` over a sub-50%-brightness color is just black. Adjust opacity as needed.

5. **Accessible color generator** — use [Learn UI Design's accessible color generator](https://learnui.design/tools/accessible-color-generator.html) to derive variations that hit specific contrast ratios.

6. **Modify hue toward luminosity peaks/valleys** — for a *lighter* variation, shift the hue toward the nearest luminosity peak (yellow, cyan, magenta). For a *darker* variation, shift toward the nearest valley (red, green, blue). Makes gradients more interesting and adds contrast in text-on-color situations.

## Three levels of pop

For an element to "pop" using color:

| Level | Pattern                                                    | Use                                            |
| ----- | ---------------------------------------------------------- | ---------------------------------------------- |
| Low   | Colored text or icon on white                              | Inline emphasis, link, supporting accent       |
| Med   | Dark text or icon on a tinted (low-saturation) shape on white | Tag, pill, secondary button, callout         |
| High  | White text or icon on a saturated dark colored shape on white | Primary button, key callout, status banner    |

If you need a fourth level, you don't need more colors — you need to vary size, weight, or background contrast.

## Four palette archetypes

When a single brand color isn't enough (semantic colors, multi-product palette), pick the archetype that matches the brand:

| Archetype  | Saturation/Brightness                                | Vibe                                  | Goes with                                  |
| ---------- | ----------------------------------------------------- | ------------------------------------- | ------------------------------------------ |
| Primary    | Crayon colors, on-the-nose hues                       | Classic, neutral, friendly, colorful  | Clean & simple, friendly, techie           |
| Muted      | Desaturated; orangey-red, yellowy-green               | Casual, interesting, quirky, vintage  | Clean & simple, quirky                     |
| Playful    | Pinkish red, golden yellow, blues/greens skewing toward each other | Bright, cheerful           | Clean & simple, friendly                   |
| Vibrant    | High brightness AND saturation; very pinkish red, yellowish green | Sporty, neon, fresh         | Clean & simple, friendly, techie           |

For **professional / daily-use / enterprise** products, default to **muted** — it stays out of the user's way over long sessions.

## Color usage rules (always)

- **Never use `#000000`** for text — use a slightly tinted dark gray with a hint of the theme color. Pure black is unnatural and overpowers everything else.
- **Never use `#FFFFFF`** for body backgrounds — use an off-white with a hint of theme color. Pure white causes eye fatigue.
- **Never use color as the sole indicator** of state, category, or selection. Always pair with an icon, label, position, weight, or shape. (~8% of male users are red/green colorblind.)
- **Never use saturated semantic colors at full strength** (`#FF0000`, `#00FF00`, `#FFFF00`). Pull them toward the muted archetype unless brand explicitly requires high alarm.
- **Saturated yellow on white fails contrast** — `#FFFF00` body text on `#FFFFFF` is roughly 1.07:1 contrast. Always pair high-saturation yellow with a darker background or use a deeper amber.

## Dark mode is a separate palette

Dark mode is **not** an inversion of light mode. It is a sibling palette with different rules.

- **Reduce saturation of accents.** Saturated colors look glowing or radioactive on dark.
- **Darken AND saturate background colors and interactive elements.** It's OK to skew the background hue (e.g. toward blue with a teal/green brand).
- **Things "above" the page should still be lighter** than the background — but only a few percent brighter, not stark contrasts.
- **Invert text by importance, not position** — high-importance text gets high contrast (light), supporting text gets lower contrast (still readable).
- **Avoid pure white text on pure black background** — too much contrast causes halation in low light.
- **Make dividers gentler** — they read as too-strong on dark mode.
- Always run the squint test in dark mode separately.

## Resolving color clashes

When two colors with similar luminance read as muddy or vibrating:

- Adjust hue: toward RGB primaries reduces luminance, toward CMY (cyan/magenta/yellow) increases luminance
- Lower saturation of one of them
- Add white space between them (a thin border, padding)

## Gradients

- **Use HCL color space**, not RGB, when picking gradient stops. RGB has a gray "dead zone" through its core; HCL avoids it.
- Banding in multi-stop gradients comes from luminance peaks across the gradient — verify with a luminance plot
- For two-stop gradients with very different hues, add a third stop to bend away from gray
- Use the [Learn UI Design Gradient Generator](https://learnui.design/tools/gradient-generator.html)

## Output format when reviewing a palette

```markdown
## Verdict
<good / poor / partial — one sentence>

## Palette archetype detected
<primary / muted / playful / vibrant> vs requested <archetype implied by ui-intent.md or context>

## Critical fixes (a11y or sole-indicator failures)
- <issue> — <fix>

## Saturation / brightness fixes
- <issue> — <fix>

## Dark mode plan
<if planned> rules satisfied / violated:
- <list>

## Proposed palette
| Token | Light | Dark | Notes |
|-------|-------|------|-------|
| ... | | | |
```

## Common rationalizations

| Excuse                                                             | Reality                                                                                                                  |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| "Pure black and pure white look clean"                             | They look harsh. Slightly tinted darks and lights look professional and cause less eye fatigue.                          |
| "Saturated colors are bold and modern"                             | Saturated colors are loud. In a daily-use product they fatigue the user. Use muted unless brand explicitly requires.    |
| "Color is intuitive — green = ok, red = bad"                        | Intuitive ≠ accessible. ~8% of male users can't reliably distinguish red and green. Add icon, label, or position.        |
| "Dark mode is just inverted light mode"                            | Inversion makes saturated colors glow. Dark mode needs reduced saturation and tweaked elevation rules.                   |
| "More palette colors = richer system"                              | More palette colors = harder consistency, more contrast traps, and more work. Variations on one base scale further.      |
| "I'll add color first, hierarchy second"                           | Reverses the order. Build hierarchy in grayscale; add color where it conveys meaning.                                    |
| "Yellow is fine, it's a warning color"                             | Pure yellow on white fails contrast. Use a deep amber (`#B45309`-ish) for warnings, or pair with a darker background.   |
| "These are the 'right' brand colors, no need to verify contrast"   | Brand color picks are made before tokens. Always verify each text-on-color pair against WCAG 4.5:1 (small) and 3:1 (large)|

## Red flags — STOP

- Pure `#000000` text or pure `#FFFFFF` page background
- Fully saturated semantic colors (`#00FF00`, `#FF0000`, `#FFFF00`, `#00FFFF`) in a daily-use product
- Color used as the sole indicator of state, category, or selection
- Dark mode planned as "invert the light palette"
- Yellow text on a light background without verifying contrast
- Adding palette colors before exploring variations on a single base color
- Adding color before the grayscale version passes the squint test

**All of these mean: rebuild from grayscale, pick an archetype, derive variations using the six techniques.**

## Quick reference

| Question                                            | Answer                                                                  |
| --------------------------------------------------- | ----------------------------------------------------------------------- |
| Where to start a palette?                           | Grayscale + theme color. Add palette only when needed.                  |
| What color space for variations?                    | HSB intuition; HCL for gradients                                        |
| UI saturation default?                              | 20–60%                                                                  |
| Is `#000000` ever OK?                                | No. Use a tinted dark gray.                                             |
| Is `#FFFFFF` ever OK?                                | Backgrounds: prefer slightly tinted off-white. Foregrounds on dark: yes.|
| Color as state indicator?                           | Always pair with icon / label / shape / position.                       |
| Dark mode strategy?                                 | Treat as a sibling palette; reduce accent saturation; lighter-above-darker rule still applies. |
| Need more colors?                                   | First try variations on existing base. Only add if a real new role needs one. |

## Bottom line

Grayscale first. Variations over palettes. Muted for daily-use. Never pure black or white. Color is never the sole indicator. Dark mode is a separate palette, not an inversion.
