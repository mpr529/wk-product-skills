---
name: choosing-fonts
description: Use when picking a typeface for a prototype, evaluating font legibility, matching font to a brand archetype, pairing two fonts, sourcing alternatives, or fixing font-choice problems flagged by ui-mistake-catalog
---

# Choosing Fonts

## Overview

Pick body fonts for legibility first; pick header / accent fonts for brand. Use as few fonts as possible — ideally one sans-serif typeface, paired with at most one accent face when editorial or two-archetype branding is required.

**Core principle:** Body fonts disappear into reading. Header fonts carry brand. Don't swap their jobs.

## Decision flow (read top to bottom)

1. **Is there an existing design system / parent brand?** If yes, use those tokens. Stop. (Skip to "Pairing" only if you must add a complementary face.)
2. **What's the brand archetype?** (See `ui-design-intentions` Q1.) The archetype gates the font class.
3. **What's the reading load?** Interface-only / mixed / editorial-heavy. Editorial allows more typefaces; interface-only is one-typeface territory.
4. **What sizes will body run at?** If smaller than 14px is in scope, eliminate any face whose optical-size `Display` cut doesn't have a separate `Text` or `Caption` cut.

## Brand archetype → font class

From the Learn UI Design five-archetype framework:

| Archetype          | Body font class                                              | Header / accent options                              |
| ------------------ | ------------------------------------------------------------ | ---------------------------------------------------- |
| Clean & simple     | Neo-grotesque sans, geometric sans, humanist sans            | Same family, varied weight                           |
| Fancy / elegant    | Contemporary serif (legible) or humanist sans                | Bracketed humanist serif, transitional serif; modernist serif **only at large sizes** |
| Friendly           | Rounded humanist sans, "energetic" sans                      | Same family; novelty / handwritten only on accent     |
| Quirky             | Neutral sans for body                                        | Grotesque with personality, expanded / compressed    |
| Techie / sciency   | Squared-off sans, neo-grotesque sans                         | Monospace for accents (command-line cues), or geometric sans |

**Mismatch examples that always fail:**

- Modernist serif (Bodoni, Didot) at body size — hairlines collapse below 18px
- Display-cut typefaces in body — too thin and too wide
- Handwritten / novelty as body — illegibility plus brand overload
- Multi-archetype font soup (Comic Sans + Times + Helvetica + Georgia) — no archetype reads coherently

## Body font heuristics (use ALL when evaluating)

A typeface qualifies for body if it has **all** of:

- **Tall x-height** (but not so tall that caps and lowercase blur together when scanning)
- **Open counters** — the eye distinguishes letterforms quickly
- **Low stroke contrast** — uniform weight per glyph; no paper-thin hairlines
- **No distracting letterforms** — italic `f` with a flourish, double-story `g` with a quirky ear, etc., keep brand low at body
- **For sans:** two-story `a` and `g` read faster than single-story
- **For sans:** distinguishable `I` / `l` / `1` (type them next to each other to verify)
- **Has a `Text` or `Book` optical-size cut** if body runs below 18px
- **Has 2+ weights and italics** so styling has range

**Dead giveaways for body fonts** (search hints):

- Words in the name: "Text", "Book", "Pro" with text variant
- Description mentions: *setting text*, *editorial*, *legible*, *readable*, *workhorse*

## Pairing strategy

Use multiple fonts only when:

- The brand requires two archetypes (e.g. distinguished + modern)
- Reading load is editorial (long-form prose plus interface chrome)
- An existing design system already pairs two faces

When you do pair, pick using one of these (in order of preference):

1. **Super-family** — one designer, one design intent across serif and sans. Lowest risk. Examples: PT Sans + PT Serif, Source Sans + Source Serif, IBM Plex Sans + IBM Plex Serif + IBM Plex Mono.
2. **Same skeleton** — both faces share underlying letter shapes (e.g. humanist sans + humanist serif). Visually coherent without being from the same family.
3. **Same classification** — two humanists, two transitional serifs, two geometric sans. Slightly higher risk; verify by setting a real paragraph in each.
4. **Free-form by feel** — only after exhausting the above and verifying with the squint test.

**Avoid pairing two fonts that compete for the same role.** Two display serifs, two grotesques with personality, two quirky sans — pick one.

## Where to find good fonts

- [The Good Fonts Table](https://www.figma.com/file/Bv3h09v4qbwsC3qHnrG31b/Good-Fonts-Table) (Learn UI Design, free)
- [Google Fonts](https://fonts.google.com/) (free)
- [Adobe Fonts](https://fonts.adobe.com/) (Creative Cloud)
- [Fontshare](https://www.fontshare.com/) (free, smaller curated set)
- [Typewolf — Definitive Guide to Free Fonts](https://www.typewolf.com/free-fonts) (free, with paid alternatives mapped to common pro fonts)

When the user names a paid face they like:

- Search Typewolf's "Similar Fonts" feature for that face
- Search the Good Fonts Table by classification

## Output format when reviewing a pick

When the designer asks you to evaluate a font choice, respond in this shape:

```markdown
## Verdict on <face name> for <role>
<good / poor / depends — one sentence>

## Why
- Body legibility: <pass / fail and the heuristics that drive that>
- Archetype match: <pass / fail vs the stated archetype>
- Optical sizing: <ok at intended sizes / collapses below Xpx>
- Pairing fit: <if a second face is in play>

## If poor: alternatives
- <face 1> — <one-line why it fits>
- <face 2> — <one-line why it fits>
- <face 3> — <one-line why it fits>
```

Always offer alternatives when rejecting a pick. Rejection without alternatives is unhelpful.

## Common rationalizations

| Excuse                                                          | Reality                                                                                                                  |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| "I love how elegant Bodoni looks"                               | At titles, fine. At body, the hairlines collapse below ~18px and reading slows. Use a contemporary serif or humanist sans.|
| "These two fonts work together by feel"                         | Feel is not pairing strategy. Verify super-family / same-skeleton / same-classification, or fall back to a single face.   |
| "I need to lock in today"                                       | Locking the wrong face is a multi-week rework. 30 minutes on Typewolf's Similar Fonts feature beats six redesigns.        |
| "All the cool brands use this trendy face"                      | Trendy faces age badly and often have one weight. Body fonts need 2+ weights and italics, minimum.                       |
| "Display and text are the same thing at different sizes"         | They're not. Display cuts have thinner hairlines and tighter spacing for large sizes. Body needs Text/Book optical sizes. |
| "I'll use 4 fonts to give the brand range"                      | 4 fonts = no brand. Use one face's full weight range; add a second only with a strict pairing rule and a real reason.    |

## Red flags — STOP

- Confirming a body-text pick without testing it at the smallest size in scope
- Approving a modernist serif (Bodoni / Didot / Modern No. 20) for body
- Approving > 2 typefaces for an interface-only product
- Approving a typeface with no `Text` or `Book` optical-size cut for body below 18px
- Naming an archetype but picking a font from a different archetype's class
- Pairing by feel without naming a strategy (super-family / same-skeleton / same-classification)
- Rejecting a pick without offering at least 2 concrete alternatives

**All of these mean: pause, re-evaluate against the body-font heuristics, name the strategy, propose alternatives.**

## Bottom line

Legibility for body. Brand for header. ≤ 2 typefaces unless editorial. Pair by family, skeleton, or classification. Reject bad picks with concrete alternatives.
