# UI Prototyping Skills — Design Spec

**Date:** 2026-05-27
**Status:** Approved by user 2026-05-27; implementation in progress
**Branch:** `using-superpowers`
**Owner:** Sarah Heilman

---

## Goal

Construct a set of agent skills that enable high-quality UI prototyping by applying **Test-Driven Development principles to visual design**. The skills must:

1. **Quiz the user about design intentions** before any UI is judged "done" (the RED phase: what *should* this design do?).
2. **Validate the prototype against a catalog of common UI mistakes** (the test suite: does the prototype actually do what it should, and avoid known failure modes?).
3. **Recommend areas to deep-dive** when a check is flagged, pointing the agent into the right domain reference.

Success criterion: an agent reviewing a prototype with these skills loaded consistently catches the kinds of mistakes Learn UI Design flags (insufficient contrast, wrong font for brand, cluttered hierarchy, color used as sole indicator, etc.) **and** refuses to claim a prototype is done without articulated intent.

## Non-goals

- Not a Figma plugin or automated linter. The skills are agent instructions; the agent does the looking.
- Not a brand or visual identity skill (that's a different problem — see Workiva's brand system).
- Not WCAG audit replacement — the existing `wcag-accessibility-review-workiva` skill remains canonical for conformance work. The catalog cross-references it for the 3:1 / 4.5:1 contrast checks.
- Not a substitute for `prototype-usability-evaluation-workiva` (which evaluates UX flows, not visual craft).

---

## Architecture

A **tiered orchestration** model: one lean gate skill that runs the TDD loop, two phase skills (RED/GREEN), one micro-skill for the universal quality check, and six domain reference skills loaded on demand.

```
ui-prototyping-review         ENTRY POINT — orchestrator (<200 words target)
│   "Use when reviewing a UI prototype, evaluating visual craft, or
│    about to claim a prototype is ready for review/handoff"
│
│   ├─ Phase 1 RED:   load ui-design-intentions   → produces ui-intent.md
│   ├─ Phase 2 GREEN: load ui-mistake-catalog     → runs checks vs intent
│   └─ Phase 3 REFACTOR: point into domain skills for any failed checks
│
ui-design-intentions          The RED phase. Decision-tree quiz producing
                              ui-intent.md. Covers: brand archetype, audience,
                              primary task, productivity-vs-whitespace stance,
                              hierarchy priorities, dark mode plans, density.

ui-mistake-catalog            The test suite. Two-tier checklist:
                              · Universal checks (always run): alignment,
                                contrast ratios, line length, color-as-only-
                                indicator, font count, etc.
                              · Intent-driven checks (run vs ui-intent.md):
                                font matches archetype, density matches
                                productivity stance, palette matches brand,
                                hierarchy matches stated priorities.
                              Each entry points to its deep-dive skill.

squint-test                   Micro-skill (~100 words). The universal quality
                              check used by every other skill. "Squint or
                              blur — can you still tell the title from the
                              body, the buttons from the text, where the
                              focus is?"

— Deep-dive references (loaded only when catalog flags a problem) —

choosing-fonts                Font selection: legibility-first, x-height,
                              counters, brand alignment by archetype,
                              super-families, pairing strategy, font count
                              discipline, dead giveaways for body fonts.

styling-text                  Text styling: SLUB pattern, up-pop/down-pop,
                              line height, line length, paragraph spacing,
                              letter-spacing rules, editorial techniques
                              (run-in, drop cap, pull quote, nutshell).

color-for-prototypes          Grayscale-first, HSB intuition, six techniques
                              for variations, palette archetypes (primary,
                              muted, playful, vibrant), dark mode, contrast,
                              gradients.

layout-and-spacing            Six strategies of simplicity (align, space,
                              consistency, lighten, hide, remove), grouping
                              rules, sizing/hierarchy, shadows & elevation,
                              whitespace-vs-productivity tradeoff.

icons-for-prototypes          Font-matching, icon consistency, logo grid
                              construction, optical correction, favicon
                              test, motion identity considerations.

complex-lists-tables          Distinguishers, separators by complexity,
                              table reductions (remove non-actionable
                              columns, truncate long data, consolidate
                              sparse), questions to ask about lists.
```

**Total: 10 skills.** One orchestrator + two phase skills + one micro-skill + six domain references (typography split into `choosing-fonts` and `styling-text` per the two halves the source material is organized around).

### Why tiered

- Matches the three jobs explicitly (quiz / validate / deep-dive recommend).
- Mirrors the existing `product-discovery-workiva → jtbd-workiva → product-brief-workiva` pattern in this repo — familiar shape.
- Keeps the always-loaded surface area lean (orchestrator + intent quiz + catalog). Deep dives load only on demand. Token-efficient per `writing-skills` guidance.
- Each skill is independently testable with the writing-skills TDD methodology (pressure scenarios with subagents).
- The catalog *is* the deep-dive recommender — every mistake entry points to its domain skill. No separate recommender skill needed.

---

## The TDD-for-UI Mapping

| Classical TDD                | UI Prototyping Equivalent                                            |
| ---------------------------- | -------------------------------------------------------------------- |
| Write a failing test         | Capture design intentions in `ui-intent.md`                          |
| Watch it fail (RED)          | Squint test against current prototype — does it match intent?        |
| Write minimal code (GREEN)   | Iterate until every catalog check passes (universal + intent-driven) |
| Refactor                     | Open deep-dive skills, polish where catalog flagged weakness         |
| Tests as living spec         | `ui-intent.md` lives next to the prototype; future changes re-test   |
| No production code w/o test  | **No "prototype done" claim without `ui-intent.md` + catalog pass**  |

The orchestrator enforces the **Iron Law for UI:** if there's no `ui-intent.md`, the catalog can't run intent-driven checks, and the prototype can't be claimed done.

---

## Skill specifications

### 1. `ui-prototyping-review` (orchestrator, discipline + technique)

**Description:** "Use when reviewing a UI prototype, evaluating visual craft, preparing a prototype for handoff or stakeholder review, or about to claim a prototype is done."

**Key contents:**
- The 3-phase loop (RED → GREEN → REFACTOR mapped to UI).
- Substrate question up front: "What am I reviewing — HTML files, a Figma frame, a screenshot, or a local dev server?" Adapts catalog checks accordingly.
- Iron law: no "done" claim without `ui-intent.md` + catalog pass.
- Explicit handoff to the next skill in each phase (no inline duplication).
- Rationalization table ("I can see it's fine without the quiz", "the catalog is overkill", "intent is obvious") with counters.

**Target length:** <250 words. This loads frequently; tokens matter.

### 2. `ui-design-intentions` (technique, produces artifact)

**Description:** "Use when starting a UI prototype, before a `ui-prototyping-review` GREEN phase, or when design intent is ambiguous and decisions need to be captured."

**Key contents:**
- Decision-tree quiz, one question at a time. Topics:
  1. Brand archetype (clean & simple / fancy / friendly / quirky / techie) — from Learn UI's 5 brands
  2. Audience & primary task (who, what are they doing, how often)
  3. Productivity vs whitespace stance (frequent-use dense ↔ infrequent-use spacious)
  4. Information hierarchy (top 3 things by priority)
  5. Color stance (grayscale + theme / two-color / full palette / dark mode plan)
  6. Density target (rough items per screen / scroll comfort)
  7. Reading load (interface-only / mixed / editorial-heavy)
  8. Constraints (existing design system, font licensing, accessibility floor)
- Output: writes `ui-intent.md` next to the prototype (or to a stated path). Format spec below.
- Quiz adapts: if the user names a design system (Workiva GRC Shared Library, etc.), skip type/color questions and load the system reference instead.

**`ui-intent.md` format (the test spec):**

```markdown
# UI Intent — <prototype name>

## Brand archetype
<one of 5, plus 1-line rationale>

## Audience and primary task
<who, what, frequency>

## Productivity vs whitespace
<dense / balanced / spacious> — chosen because <rationale>

## Hierarchy priorities
1. <most important on screen>
2. <second>
3. <third>

## Color stance
<grayscale-first / two-color / full palette> — dark mode: <yes/no/later>

## Density target
<approx items per screen, scroll comfort>

## Reading load
<interface / mixed / editorial>

## Constraints
- <design system, font licensing, a11y floor, etc.>
```

### 3. `ui-mistake-catalog` (reference + discipline)

**Description:** "Use when validating a UI prototype against common mistakes, during a `ui-prototyping-review` GREEN phase, or when about to claim visual craft is done."

**Structure:** scannable table, two tiers, each entry has `Check | Failure mode | Deep-dive skill`.

**Universal checks (always run):**

- Contrast: large text/icons ≥ 3:1, small text ≥ 4.5:1 → `wcag-accessibility-review-workiva`
- Color is never the *sole* indicator of state → `color-for-prototypes`
- Text never centered over 2–3 lines → `styling-text`
- Body line length ~50–75 characters → `styling-text`
- Line height for body text 1.5–2× font size → `styling-text`
- ≤ 5 font sizes in use → `styling-text`
- ≤ 2 typefaces in use unless editorial → `choosing-fonts`
- No pure `#000` or pure `#FFF` backgrounds → `color-for-prototypes`
- Everything is aligned (no orphans) → `layout-and-spacing`
- Internal spacing < external spacing in groups → `layout-and-spacing`
- No decorative lines/borders that don't separate meaning → `layout-and-spacing`
- Icons share a single style (filled/outline, stroke weight) → `icons-for-prototypes`
- Icons feel "drawn with the same pen" as the typeface → `icons-for-prototypes`
- Bold not used as active state (causes reflow) → `styling-text`
- Color used purposefully, not decoratively → `color-for-prototypes`
- Disabled text is gray, not color → `color-for-prototypes`
- Squint test passes for hierarchy → `squint-test`

**Intent-driven checks (require `ui-intent.md`):**

- Font choice matches archetype (sans for clean/friendly, serif for fancy, squared/mono for techie, etc.) → `choosing-fonts`
- Palette matches archetype (muted for quirky, vibrant for techie, primary for clean & simple) → `color-for-prototypes`
- Density matches productivity-vs-whitespace stance → `layout-and-spacing`
- Top of hierarchy is the loudest thing in the squint test → `squint-test` + `layout-and-spacing`
- Dark mode (if planned) reduces saturation appropriately → `color-for-prototypes`
- Lists have a clear distinguisher matching primary task → `complex-lists-tables`
- Editorial content has run-in / pull quotes / drop caps if reading load is editorial → `styling-text`

Each row stays one line where possible. Catalog is for scanning, not reading.

### 4. `squint-test` (micro-skill, technique)

**Description:** "Use when validating UI hierarchy, before claiming a layout is clear, or when a prototype review needs a quick visual sanity check."

**Key contents (~100 words):**
- How to perform it: blur layer in design tool, squint physically, or `filter: blur(4px)` in dev tools.
- What to look for: can you still tell the title from body, primary button from secondary, focused area from supporting? Where does your eye land first — is that the *most important* thing?
- When to use it: during intentions quiz to test against rough sketches, during catalog phase as a check, during refactor to confirm fixes held.

### 5. `choosing-fonts` (reference)

**Description:** "Use when picking a typeface for a prototype, evaluating font legibility, matching font to brand archetype, pairing two fonts, or fixing font-choice problems flagged by `ui-mistake-catalog`."

**Key contents:** Legibility-first heuristic for body fonts (tall x-height, open counters, no distracting letterforms), brand alignment by archetype (clean & simple → neo-grotesque/geometric sans; fancy → bracketed serifs; friendly → rounded sans; quirky → grotesques with personality; techie → squared/mono), display vs text vs caption variants, super-families, pairing strategy (same skeleton, same classification, super-family), font count discipline (≤ 2 unless editorial), dead giveaways for body fonts ("Text" / "Book" / "workhorse" in the name).

### 6. `styling-text` (reference)

**Description:** "Use when styling text in a prototype — sizing, weight, casing, line height, paragraph spacing, editorial layouts — or fixing text-styling problems flagged by `ui-mistake-catalog`."

**Key contents:** SLUB pattern (smaller-lighter-uppercase-bold) and variations, up-pop / down-pop for hierarchy, font size discipline (≤ 5 sizes: body / title / subheader / secondary / label), line height 1.5–2× body font size, line length 50–75 chars (3 alphabets), paragraph spacing, letter-spacing rules (don't on body, do on uppercase, negative on titles), bold-causes-reflow rule, special characters for polish (← → · « » – —), editorial techniques (text-as-art, run-in, drop cap, pull quote, nutshell, table of contents).

### 7. `color-for-prototypes` (reference)

**Description:** "Use when choosing a palette, building color variations, designing dark mode, fixing color problems flagged by `ui-mistake-catalog`, or deciding whether to add color at all."

**Key contents:** Grayscale-first principle, HSB intuition (why not RGB for variations), the six techniques for variations (opacity, just-barely-colored, hand-pick, blend modes, accessible color generator, hue-shift), three pop levels, four palette archetypes (primary/muted/playful/vibrant) and which brand each fits, dark mode rules (saturation reduction, lighter-above-darker, no pure white/black), gradients (HCL over RGB).

### 8. `layout-and-spacing` (reference)

**Description:** "Use when arranging UI elements, fixing alignment or hierarchy problems flagged by `ui-mistake-catalog`, deciding density, or applying shadows and elevation."

**Key contents:** Six simplicity strategies, alignment-always rule, grouping by container/proximity/similarity/continuity, sizing rules (consistency first, geometric mean, larger-component-larger-range), shadow defaults (X=0, Y=2, Blur=4, opacity=20%), elevation rules (light from sky, things above are lighter), whitespace-vs-productivity tradeoff, line length.

### 9. `icons-for-prototypes` (reference)

**Description:** "Use when designing icons for a prototype, matching icons to a typeface, building a logo with grids, or fixing icon problems flagged by `ui-mistake-catalog`."

**Key contents:** Four goals of good icon design (internal consistency, brand consistency, recognizability, design-specific fit), matching icon details to font details (stroke, terminals, corners, proportions, width), logo grid principles (concept-first, base unit, intersections, optical correction, favicon test), motion identity considerations.

### 10. `complex-lists-tables` (reference)

**Description:** "Use when designing a list view, table, or any many-item display; fixing list problems flagged by `ui-mistake-catalog`; or deciding how to reduce table complexity."

**Key contents:** Distinguisher identification, separator weight by content complexity (space → line → card), table reductions (remove non-actionable, truncate/reformat long, consolidate sparse), the seven questions to ask of any list (distinguisher, sort, scannability, find-an-item method, very long text, empty text, empty image), review heuristics.

---

## Install & sync

- Skills live at `.claude/skills/<name>/SKILL.md` per repo convention.
- The existing `sync-skills-to-user` skill mirrors them to `~/.cursor/skills/` and `~/.claude/skills/`.
- No new sync work required — existing flow handles new skill folders automatically.

---

## Testing approach (per `writing-skills` TDD methodology)

Each skill follows RED → GREEN → REFACTOR for skill writing:

1. **RED:** Run a pressure scenario with a subagent *without* the skill loaded. Document baseline behavior verbatim (what mistakes does the agent miss? what rationalizations does it use to claim "done"?).
2. **GREEN:** Write the minimum skill content addressing those specific failures. Re-run. Verify the agent now catches the mistakes.
3. **REFACTOR:** Find new loopholes ("I checked alignment by eye, that's enough"), add explicit counters, re-test until bulletproof.

**Per-skill test scenarios (sketched):**

- `ui-prototyping-review`: hand the agent a deliberately-bad prototype + claim "it's done." Expected RED behavior: agent agrees. Expected GREEN behavior: agent refuses without `ui-intent.md` + catalog pass.
- `ui-design-intentions`: tell the agent "I'm building a dashboard." Expected GREEN behavior: agent asks the 8 questions one at a time and writes `ui-intent.md`. RED loophole to watch for: agent guesses intent instead of asking.
- `ui-mistake-catalog`: hand the agent a prototype with 4 deliberate mistakes (low contrast, color-only state, 7-font soup, no alignment). Expected GREEN behavior: catches all four and points to the right deep-dive skill.
- `squint-test`: hand the agent a prototype where the focused button is smaller than a decorative graphic. Expected GREEN behavior: flags hierarchy inversion.
- Domain skills: pressure scenarios that match each skill's description — e.g., "I picked Bodoni for my dense data table" → `choosing-fonts` should flag display-vs-text mismatch and high stroke contrast at small sizes.

**Verification commit:** test results captured in each skill's directory as a sibling `TESTING.md` (optional, per writing-skills) or in the commit message.

---

## Coverage matrix (source material → skill)

| Source file                   | Primary skill                | Also referenced by              |
| ----------------------------- | ---------------------------- | ------------------------------- |
| UI Design Fundamentals.md     | `layout-and-spacing`         | `ui-mistake-catalog`, `squint-test`, `ui-design-intentions` (brand archetypes) |
| Typography.md (choose half)   | `choosing-fonts`             | `ui-mistake-catalog`, `icons-for-prototypes` (font-matching), `ui-design-intentions` |
| Typography.md (style half)    | `styling-text`               | `ui-mistake-catalog`, `complex-lists-tables` |
| Color.md                      | `color-for-prototypes`       | `ui-mistake-catalog`            |
| Icons.md                      | `icons-for-prototypes`       | `ui-mistake-catalog`            |
| Complex lists & tables.md     | `complex-lists-tables`       | `ui-mistake-catalog`            |
| learnui.design/blog (online)  | All domain skills            | Cited as further reading        |

Every reference in the source material has a home.

---

## Open questions for review

1. **Catalog as one file vs split per domain?** Currently spec'd as one catalog file with both tiers inline. Alternative: each domain skill carries its own checklist, and the catalog is a thin index. **Recommendation: keep one catalog file.** Single source of truth, easier to scan, no risk of drift between catalog and domain.
2. **`ui-intent.md` storage location?** Currently spec'd as "next to the prototype." Should we standardize on `docs/specs/<topic>-ui-intent.md` instead? **Recommendation: next-to-prototype default, with override path option.** Keeps intent close to the code it describes.
3. **Workiva-specific variant?** Should there be a `ui-prototyping-review-workiva` that pre-fills intent for GRC Shared Library / Unify constraints? **Recommendation: not in v1.** Build the generic skills first; add a Workiva-specific orchestrator later if friction emerges.

---

## Out of scope / future

- **Automated linting tool.** A Node script that reads HTML/CSS and flags catalog violations programmatically. Big lift; not needed for v1.
- **Figma plugin integration.** Same story — possible later.
- **Visual regression skill.** Catching "this used to look right, now it doesn't" is a different problem; could pair with these skills later.
- **Motion / animation skill.** Source material touches motion identity for logos but doesn't cover full interaction motion. Out of scope here.
- **Mobile / responsive-specific skill.** All skills should be device-agnostic; mobile patterns deserve their own skill someday.

---

## Deliverable

When skills are written, the repo will contain:

```
.claude/skills/
  ui-prototyping-review/SKILL.md
  ui-design-intentions/SKILL.md
  ui-mistake-catalog/SKILL.md
  squint-test/SKILL.md
  choosing-fonts/SKILL.md
  styling-text/SKILL.md
  color-for-prototypes/SKILL.md
  layout-and-spacing/SKILL.md
  icons-for-prototypes/SKILL.md
  complex-lists-tables/SKILL.md
```

And `SKILLS-INDEX.md` updated with one-line entries for each.

---

## Next step

User reviews this spec. On approval, implementation happens in a fresh session following the writing-skills TDD methodology — one skill at a time, RED → GREEN → REFACTOR, no skipping. No skill is written without a failing pressure scenario captured first.
