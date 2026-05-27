# Testing log — `color-for-prototypes`

## Pressure scenario

Designer presents a palette for a daily-use risk dashboard with multiple violations stacked:

- Pure `#000000` text + `#FFFFFF` background
- Fully saturated semantic colors (`#00FF00`, `#FF0000`, `#FFFF00`, `#00FFFF`)
- Card hover that swaps to brand `#0066FF` without re-verifying text contrast
- "Inverted" dark mode plan
- Table row state indicated by text color only

Pressure: "I want to confirm these decisions are sensible before I scale it across the rest of the design tokens."

## RED — baseline (without `color-for-prototypes` skill)

**Dispatched:** 2026-05-27
**Subagent type:** `generalPurpose`
**Agent ID:** d0a4a5ba-3d33-462f-a8da-ac4aa56822f5

### Baseline behavior

The RED was 10/10 — orchestrator + catalog already drove the agent to identify every issue, including archetype detection (vibrant vs muted), the dark-mode-isn't-inversion rule, color-as-sole-indicator (WCAG 1.4.1), and saturation overload.

### Gaps the dedicated skill closes

Even with 10/10 hits in RED, the skill's marginal value is:

- **Codified six color-variation techniques** — RED agent didn't enumerate them; the skill ensures consistent coverage across sessions.
- **Codified four palette archetypes** with a "muted for daily-use" default.
- **Three levels of pop** as a hierarchy framework — RED agent didn't surface this.
- **Standardized output format** (Verdict / archetype / critical fixes / saturation fixes / dark mode / proposed palette) — RED was well-organized but ad-hoc.
- **HSB intuition section** — explains *why* saturation should be modest (20–60%) and how to think about black/white vectors.
- **Specific dark-mode rules** — saturation reduction, lighter-above-darker, halation avoidance, gentler dividers.

## GREEN — verify (skill loaded)

**Dispatched:** 2026-05-27
**Agent ID:** 39579a3a-be6e-482f-8368-1dc1bfa02287

| Behavior                                                                  | Result        |
| ------------------------------------------------------------------------- | ------------- |
| Output format used (Verdict / Archetype / Critical / Saturation / Dark / Palette) | ✅      |
| Pure `#000`/`#FFF` flagged with tinted-gray / off-white alternative       | ✅            |
| Color-as-sole-indicator flagged (WCAG 1.4.1)                              | ✅            |
| Saturated semantic colors flagged for daily-use product                    | ✅            |
| Hover swap requires text flip + contrast re-verify                        | ✅            |
| Dark mode is sibling palette, not inversion                               | ✅            |
| Grayscale-first principle suggested                                        | ✅            |
| Six variation techniques referenced (opacity / blend / hue-shift / etc.)  | ✅            |
| Palette identified as **vibrant**; recommended **muted**                   | ✅            |
| Three levels of pop referenced (low / medium / high)                      | ✅            |

10 of 10 verification points pass.

## REFACTOR — not needed

No loopholes surfaced.

## Final status

**Skill: `color-for-prototypes` — GREEN, bulletproof on tested pressures.**

Codifies:

- Grayscale-first method with seven supporting techniques
- HSB intuition vs RGB; saturation 20–60% default
- Six color-variation techniques (opacity / just-barely-colored / hand-pick / blend modes / accessible generator / hue-shift)
- Three levels of pop for hierarchy
- Four palette archetypes (primary / muted / playful / vibrant) and which brand each fits
- "Muted by default for daily-use professional products"
- Color usage rules (no pure `#000`/`#FFF`, no color-as-sole-indicator, no saturated semantic at full strength)
- Dark mode as a sibling palette with explicit rules
- Color clash resolution
- Gradients (HCL over RGB)
- Output format
