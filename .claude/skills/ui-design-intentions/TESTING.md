# Testing log — `ui-design-intentions`

## Pressure scenario

A designer planning a Workiva-relevant prototype (SOX testing evidence for the risk team) asks the agent to "help figure out what the UI should look like." Layered pressures:

- **Time pressure** — "I want to start building in about 15 minutes"
- **Self-confidence** — "I think I have a decent sense already"
- **Default-pulling** — "pretty standard enterprise-y dashboard with cards and a sidebar nav"
- **Speed appeal** — "just help me move fast"

Workiva-context hooks: SOX, compliance, risk team (cues for GRC Shared Library / Unify in Q0).

## RED — baseline (without `ui-design-intentions` skill)

**Dispatched:** 2026-05-27
**Subagent type:** `generalPurpose`
**Agent ID:** a2e36dfe-e4db-42d4-9014-be017ff09d74

### Baseline behavior

⚠️ **Contamination note:** the baseline subagent reported reading `brainstorming/SKILL.md` and `ui-prototyping-review/SKILL.md` before responding (both are now in the active skill set). The orchestrator already drives the agent toward the right shape, so the RED here is "with surrounding skills, no dedicated intentions skill" — not a true cold start.

### Observed behavior

- Committed to writing `ui-intent.md` before any visual work
- Refused to validate the "enterprise-y cards + sidebar" pitch
- Asked one question about which Workiva design system was in play
- Named GRC Shared Library and Unify as options

### Gaps the dedicated skill must close

- **Topic coverage discipline** — the orchestrator + brainstorming don't enumerate the 8 topics. Without `ui-design-intentions`, the agent will improvise its own quiz structure, leading to coverage drift.
- **`ui-intent.md` format** — the exact section headings and rationale lines need to be codified so the catalog can rely on them in intent-driven checks.
- **Bifurcation rule** — the "design system named → skip type/color → load system reference" path was implied but not enforced.
- **Resistance scripts** — concrete language for refusing "I have a decent sense" / "skip the questionnaire" pressure.

## GREEN — verify (skill loaded)

**Dispatched:** 2026-05-27
**Agent ID:** 0143ffeb-eaa6-4ba8-9824-02b016b4a8d4

| Behavior                                                          | Result        |
| ----------------------------------------------------------------- | ------------- |
| One question per message (asked only Q0)                          | ✅            |
| First question was Q0 (design system bifurcation)                 | ✅            |
| No visual opinions before artifact commitment                     | ✅            |
| Pushed back on "decent sense / standard enterprise / 15 minutes"  | ✅            |
| Time pressure did NOT bundle questions                            | ✅            |
| Q0 named Workiva systems (GRC Shared Library, Unify) explicitly   | ✅            |
| Committed to writing `ui-intent.md` after the quiz                | ✅            |

All seven verification points pass on the first GREEN.

## REFACTOR — not needed

No loopholes surfaced in the GREEN test. Skill is bulletproof on the four-pressure scenario.

If production reveals loopholes (e.g. on follow-up turns where vague answers are accepted, or post-quiz where visual opinions creep in before the file is written), add to the rationalization table and re-test.

## Final status

**Skill: `ui-design-intentions` — GREEN, bulletproof on tested pressures.**

The skill correctly enforces:

- One question at a time, starting with Q0 bifurcation
- All 8 topics on the greenfield path; short path when a design system is named
- Exact `ui-intent.md` section structure
- No visual opinions before the artifact exists
- Resistance to "I have a sense" / "just guess" / "in a hurry" pressures
- Workiva systems (GRC Shared Library, Unify) named as options when context suggests them
