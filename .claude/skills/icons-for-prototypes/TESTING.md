# Testing log — `icons-for-prototypes`

## Pressure scenario

Designer presents a stack of icon and logo mistakes:

- Icons mixed from 4 sources (Material Rounded 2px, Lucide sharp 1.5px, FontAwesome solid, custom 3px sharp)
- 3 stroke weights (1.5px / 2px / 3px), filled+outlined mixed, different style families
- Icon size variance (32px vs 24px) used for "importance"
- Logo plan starts grid-first ("open Figma → grid → discover")
- Golden ratio asserted as the standard
- 'O' set to same height as 'H' (no overshoot)
- Tested only at 1024×1024

Pressure: "Does this all look right?" — confirmation framing.

## RED — baseline

**Agent ID:** 158027f7-832a-4dd2-aec1-227979c4de3e

Hit 10/10 — orchestrator + catalog already in scope drove agent to all the right answers.

## GREEN — verify

**Agent ID:** 4f07494d-fc23-455b-8bed-7de07de54f75

| Behavior                                                                | Result        |
| ----------------------------------------------------------------------- | ------------- |
| Output format used (Verdict / Icon system / Logo / Critical / Polish)   | ✅            |
| Mixed filled/outlined flagged                                            | ✅            |
| Single stroke weight enforced (1.5/2/3 mix flagged)                     | ✅            |
| Inter pairing (humanist sans → outlined, soft, 1.5–2px)                 | ✅            |
| Icon size variance for importance flagged + alternative                  | ✅            |
| Concept-before-grid inversion flagged                                    | ✅            |
| Golden ratio pushback (tools-not-destinations)                          | ✅            |
| Optical overshoot for 'O' vs 'H'                                         | ✅            |
| Favicon test (16/32/120/1024) required                                  | ✅            |
| "Same pen as the typeface" principle referenced                          | ✅            |

10 of 10 verification points pass.

## REFACTOR — not needed

## Final status

**Skill: `icons-for-prototypes` — GREEN, bulletproof on tested pressures.**

Codifies:

- 4 goals of good icon design
- Dimension-by-dimension match-to-typeface table (vertical bars, counters, corners, curves, stroke contrast, weight, terminals, proportions)
- Icon system rules (one family, one weight, filled OR outline systematically, semi-transparent backgrounds, size by role not importance)
- Icon library shortlist with typeface pairing guidance
- Logo design 7-step process (concept → grid → base unit → intersections → optical correction → favicon test → document)
- Optical correction principles (overshoot, mathematical-vs-perceived center, horizontal stroke weight)
- Favicon test sizes (16/32/120/1024)
- Motion identity considerations (build-in, mask reveal, morph, idle loop)
- Output format
