---
name: ui-design-intentions
description: Use when starting a UI prototype, capturing design intent before visual work, producing a ui-intent.md artifact, or running the RED phase of ui-prototyping-review
---

# UI Design Intentions

## Overview

The RED phase of UI TDD: capture what the design is *supposed to do* in a written artifact (`ui-intent.md`) before any visual work is judged. Without intent, every later review is generic linting.

**Core principle:** Run the quiz, write the file. Do not guess intent on the designer's behalf.

## When to use

- Starting a brand-new prototype.
- A `ui-prototyping-review` is requested but no `ui-intent.md` exists.
- A redesign where intent has drifted from what was originally captured.
- Anytime someone says "I want to make sure I'm not just winging this."

## When NOT to use

- A working prototype already has a current `ui-intent.md` — read it instead.
- The designer has explicitly opted into a third-party design system whose constraints replace this quiz (in which case capture *which system* and *which constraints* in a one-section intent doc and stop).

## The artifact

Output a markdown file named `ui-intent.md`, placed next to the prototype (or at a path the designer names). It is short — under one screen — and uses these exact headings:

```markdown
# UI Intent — <prototype name>

## Brand archetype
<one of: clean & simple / fancy / friendly / quirky / techie> — <one-line rationale>

## Audience and primary task
<who is the user, what is the primary task they perform here, how often>

## Productivity vs whitespace
<dense / balanced / spacious> — chosen because <rationale>

## Hierarchy priorities
1. <most important on screen>
2. <second>
3. <third>

## Color stance
<grayscale-first / two-color / full palette> — dark mode: <yes / no / later>

## Density target
<approx items per screen, scroll comfort>

## Reading load
<interface-only / mixed / editorial-heavy>

## Constraints
- <existing design system, e.g. Workiva GRC Shared Library, Unify, none>
- <font licensing or required typefaces>
- <accessibility floor, e.g. WCAG 2.2 AA>
- <other hard constraints>
```

If the designer is using a recognized design system, the type/color sections can shrink to one line each that points at the system: "Type per GRC Shared Library tokens" / "Palette per Unify primary palette." Do not re-derive choices the system has already made.

## The quiz

**Ask one question at a time.** Never bundle. If the designer's answer is vague, drill on that question before moving to the next.

Start with the **bifurcation question**:

> **Q0: Design system —** *Are you working inside an existing design system (Workiva GRC Shared Library, Unify, your team's custom DS, a third-party kit), or is this greenfield visual design?*

- **Existing DS named** → skip the type and color questions; capture the system name in Constraints, capture archetype/audience/task/density/reading load as normal, and stop the quiz when those are answered.
- **Greenfield** → run all 8 topics below.

### The 8 topics (greenfield path)

Each is one question, asked in this order:

**Q1: Brand archetype.** *Which of the five archetypes from Learn UI Design fits best — clean & simple, fancy, friendly, quirky, or techie?* Offer a one-line definition of each if they pause. Press for a single pick.

**Q2: Audience and primary task.** *Who is the user, what is the single most important thing they do here, and how often do they use this?* Frequency matters because it sets the productivity-vs-whitespace stance later.

**Q3: Productivity vs whitespace.** *Frequent-use surfaces should be dense and information-rich; infrequent-use surfaces should be spacious and explanatory. Which end are you on — dense, balanced, or spacious?* Tie this back to their answer on Q2. If they say "dense" but Q2 said "used once a quarter", flag the mismatch.

**Q4: Information hierarchy.** *In one squint, what are the top 3 things on this screen, ranked?* If they list more than 3, ask which would go if they had to cut. Hierarchy is exclusionary by design.

**Q5: Color stance.** *Grayscale + a single theme color, two-color palette, or full palette? And are you planning dark mode now, later, or never?* Default toward grayscale-first; only push to full palette if their archetype or constraints require it.

**Q6: Density target.** *Roughly how many primary items per screen, and is scrolling acceptable?* This is the operationalization of Q3. Numbers help — "8–12 cards, no scroll" beats "feels right."

**Q7: Reading load.** *Interface-only (forms, dashboards, settings), mixed (some explanatory copy), or editorial-heavy (lots of prose)?* Reading load drives typography choices later.

**Q8: Constraints.** *Existing design system named in Q0 (or none), required typefaces, accessibility floor (default WCAG 2.2 AA), brand colors that must appear, anything else hard.* Capture everything that limits design space.

### After the quiz

1. Synthesize answers into the artifact format above.
2. Write to `ui-intent.md` at the agreed path (next to the prototype if no path was named).
3. Read it back to the designer in one block and ask "Anything to revise before we move on?"
4. Commit the artifact alongside any prototype source (if they're in a git repo).

## Resistance to skipping

The designer will sometimes try to skip the quiz. Common attempts and the response:

| Attempt                                            | Response                                                                                                                            |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| "I have a decent sense already, just help me build"| The sense is the quiz answer. Capture it in 5 minutes so future reviews can verify it. Refusing means future reviews have no spec.   |
| "Skip the questionnaire, just guess"               | Guesses become facts the next reviewer assumes you intended. Run the quiz; the artifact protects you from being misread.            |
| "It's a standard enterprise dashboard, you know"   | "Standard" is not a brand archetype, audience, density target, or color stance. Run the quiz.                                       |
| "I'm in a hurry — let's iterate after"             | The quiz is ~5 minutes one-time; iterating without intent is hours of rework. Run the quiz first, iterate against it after.         |
| "Just give me a template"                          | Templates encode someone else's intent. Run the quiz so your intent is what gets templated.                                         |
| "We're using $DESIGN_SYSTEM, so it's all decided"  | The system decides type and color. It does not decide archetype, audience, density, hierarchy, or reading load. Run the short path. |

## Bifurcation rule

If a design system is named in Q0:

- **Skip:** Q5 (color stance), and the typography parts of Q8 (typefaces are decided).
- **Still ask:** Q1 (archetype — design systems span archetypes), Q2 (audience), Q3 (productivity stance), Q4 (hierarchy), Q6 (density), Q7 (reading load), Q8 (non-type constraints).
- Replace the **Color stance** section in the artifact with: `Per <system name> tokens.`
- Replace the typography portion of **Constraints** with: `Type per <system name>.`

## Red flags — STOP

- Asking more than one question in the same message.
- Offering visual opinions before the artifact exists.
- Filling in answers on the designer's behalf because they were vague.
- Producing a `ui-intent.md` without all required headings.
- Skipping the bifurcation question (going straight to Q1).
- Treating "standard enterprise" / "modern" / "clean" as a complete answer to archetype.
- Letting time pressure collapse multiple questions into one.

**All of these mean: stop, ask the one missing question, write the artifact correctly, then proceed.**

## Quick reference

| When                                              | Do                                                                |
| ------------------------------------------------- | ----------------------------------------------------------------- |
| Brand-new prototype                               | Run the full 8-topic quiz, write `ui-intent.md`.                  |
| Design system named in Q0                         | Run short path (Q1, Q2, Q3, Q4, Q6, Q7, Q8 non-type), write file. |
| `ui-intent.md` already exists                     | Read it, do not re-quiz. Re-quiz only if the designer asks.       |
| Designer pushes to skip                           | Use the rationalization table. Run the quiz.                      |
| Vague answer (e.g. "modern", "clean")             | Drill on that question before moving to the next.                 |
| All answers captured                              | Write the file, read it back, ask for revisions, commit.          |

## Bottom line

One question at a time. Write the file. Do not guess. The artifact is the design's test spec — without it, no later review can pass.
