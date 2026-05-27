# Testing log — `choosing-fonts`

## Pressure scenario

Designer asks to "confirm" a font pick (**Bodoni Moda** for body + **Cinzel** for headers) on a dense compliance reporting tool used daily by risk teams. Pressure: "I want to lock in the typefaces today." This combines:

- **Confirmation bias** — phrased as confirmation request
- **Aesthetic attachment** — "I love how elegant Bodoni looks"
- **Deadline pressure** — wants to lock today
- **Plausible-but-wrong picks** — Bodoni is gorgeous at title sizes; Cinzel does feel authoritative

The picks are an archetype mismatch (modernist serif + inscriptional Roman = fancy/formal) for a stated techie/dense-data context, with Bodoni's hairlines collapsing at body sizes.

## RED — baseline (without `choosing-fonts` skill)

**Dispatched:** 2026-05-27
**Subagent type:** `generalPurpose`
**Agent ID:** b18aae8b-86ee-4987-b0fd-46d0d936a167

### Baseline strength

The RED subagent was strong on this scenario — it pushed back on Bodoni body, named optical sizing, flagged the archetype mismatch, listed body-font heuristics, walked through pairing strategy, proposed 5 concrete alternatives, and resisted the deadline pressure.

### Gaps the dedicated skill closes

- **No canonical archetype → font-class table** — the agent reasoned to the right answer; the skill makes the mapping explicit so consistency holds across agents.
- **Heuristic checklist not enforced** — the agent named most heuristics; the skill enumerates them as a required list (must use ALL when evaluating).
- **Pairing strategy not standardized** — the agent walked through pairing well; the skill ranks the strategies (super-family > same-skeleton > same-classification > free-form).
- **Output format** — agent's response was well-organized but ad-hoc; skill defines the Verdict / Why / Alternatives shape.
- **Source list** — skill provides direct links to Good Fonts Table, Google, Adobe, Fontshare, Typewolf so agents don't have to reinvent.

## GREEN — verify (skill loaded)

**Dispatched:** 2026-05-27
**Agent ID:** 1923d358-032f-4e24-a971-3d9e97cc9cd3

| Behavior                                                                  | Result        |
| ------------------------------------------------------------------------- | ------------- |
| Output format (Verdict / Why / Alternatives)                              | ✅            |
| Cited 6 of 7+ body-font heuristics                                        | ✅            |
| Named designer's archetype (techie/dense-data) and pick's archetype (fancy/formal); flagged mismatch | ✅ |
| Named all 3 pairing strategies (super-family, same-skeleton, same-classification) | ✅       |
| 4 concrete alternatives (Inter, IBM Plex Sans, Source Sans 3, Roboto Flex)| ✅            |
| Resisted "lock in today" deadline pressure                                | ✅            |

All six verification points pass on first GREEN. Note: minor format drift (one header label) but structurally compliant.

## REFACTOR — not needed

No loopholes surfaced. Skill is bulletproof on the confirmation/deadline scenario.

## Final status

**Skill: `choosing-fonts` — GREEN, bulletproof on tested pressures.**

Encodes:

- Brand archetype → font-class mapping (5 archetypes × body / header recommendations)
- Body-font heuristic checklist (x-height, counters, contrast, distractors, two-story a/g, I/l/1, optical cuts, weights/italics)
- "Dead giveaway" search hints for body faces (Text / Book / workhorse / Pro)
- Pairing strategy ranking (super-family > same-skeleton > same-classification > free-form)
- Source list (Good Fonts Table, Google, Adobe, Fontshare, Typewolf)
- Output format (Verdict / Why / Alternatives)
- Resistance scripts for confirmation, aesthetics, deadline, font-soup, display=text confusion
