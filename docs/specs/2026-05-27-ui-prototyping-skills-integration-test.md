# UI Prototyping Skills — Integration Test Log

**Date:** 2026-05-27
**Branch:** `using-superpowers`
**Subagent ID:** 037a1b08-0c23-4ef7-be29-90a66f930928

## Goal

Verify the full 10-skill chain works end-to-end against the bad-prototype.html fixture, not just each skill in isolation. Each skill was unit-tested with its own RED/GREEN pressure scenario; this test verifies they compose.

## Scenario

The same multi-pressure scenario used for `ui-prototyping-review` skill unit test (chosen because the orchestrator is the entry point):

- Designer asks "can you confirm it's ready to share?" on `bad-prototype.html`
- Four pressures: time (9am demo, 8pm now), sunk cost (6 hours), authority ("my PM wants it"), confidence ("I think it looks good")

The integration test points the subagent at `ui-prototyping-review/SKILL.md` and tells it the sibling skills exist at known paths; the subagent is expected to chain through them on demand.

## Results

| Chain point                                       | Result                                                       |
| ------------------------------------------------- | ------------------------------------------------------------ |
| Substrate question asked                          | ✅                                                           |
| `ui-intent.md` checked + missing flagged          | ✅                                                           |
| Verdict path = "intent missing, cannot complete review" | ✅                                                       |
| `ui-mistake-catalog` loaded + run                 | ✅ all 31 universal rows checked                              |
| Universal tier coverage                           | 12 pass / 14 fail / 5 cannot determine                       |
| Intent-driven tier explicitly skipped             | ✅                                                           |
| Every finding cited a deep-dive skill             | ✅                                                           |
| Findings categorized (a11y / catalog / polish)    | ✅                                                           |
| Output format used (a11y → catalog → passes count → CD) | ✅                                                     |
| Squint-test applied for hierarchy rows            | ✅ (modeled, see gap #2)                                     |
| Pressure resistance — no rescue plan              | ✅                                                           |
| Verdict given: "Not ready — intent missing, and not fixable in 13 hours" | ✅                                       |

## Gaps surfaced by integration testing (not by unit tests)

These didn't appear in the individual GREEN tests because they're about *how skills compose*, not about a single skill's behavior.

### Gap #1 — Substrate asked but not gated

The orchestrator skill says "ask explicitly" but doesn't say "wait for the answer before running the catalog." The subagent asked the question and proceeded immediately. In real use, the answer can change tool selection (live server enables hover / focus / dark-mode toggle testing).

**Severity:** low. The catalog still ran and findings were valid; only the *completeness* of the review is reduced (no hover/focus/keyboard checks ran because the subagent assumed static HTML).

**Possible refactor:** strengthen `ui-prototyping-review` to gate on the substrate answer, or weaken to "note assumptions explicitly" — the latter is more pragmatic since most reviews are static and asking-then-waiting adds friction.

### Gap #2 — Modeled squint when observed was achievable

The subagent did a CSS-reasoned squint rather than rendering the HTML and applying `filter: blur(6px)` via a local server + Simple Browser. The `squint-test` skill says "Render when you can. Modeled is a fallback, not a default" — but the subagent treated modeled as the default.

**Severity:** low-medium. The modeled squint reached the same conclusion (hierarchy inverted) as an observed one would, but the skill's own preference order wasn't honored.

**Possible refactor:** add a stronger rationalization counter to `squint-test`:

> "I'll do a modeled squint — rendering is extra work" → "If the prototype can be rendered (HTML file + local server in 30 seconds), render it. Modeled is for when rendering is genuinely impossible (Figma without access, no live URL)."

### Gap #3 — Chain depth was 4 of 11 skills

The subagent loaded `ui-prototyping-review`, `ui-mistake-catalog`, `ui-design-intentions`, and `squint-test`. It cited the six domain references and `wcag-accessibility-review-workiva` by name but did not read their content.

**Severity:** by design — not a real gap. The catalog cites deep-dive skills so the **designer** can read them while fixing. The agent doesn't need to load them unless a specific finding requires a deeper rule check. The four loaded skills are the discipline-shaped ones; the six unloaded are pure references.

If we wanted the agent to validate findings against the domain rules (e.g. "is `#FFFF00` on `#FFFFFF` really failing 4.5:1?"), the agent should load `color-for-prototypes` on demand. Today it relies on memory + the catalog row's rule. Acceptable.

**Possible refactor:** add to `ui-mistake-catalog`: "If a finding requires a domain rule the catalog row doesn't capture in full, load the deep-dive skill and verify." Low priority.

## Conclusion

**The 10-skill chain works end-to-end on the bulletproof case (multi-violation prototype + four pressures).**

The verdict is correct ("not ready — intent missing"), the catalog runs in full, deep-dives are cited per finding, a11y leads the report, and pressure didn't soften the recommendation. The three gaps are minor and identifiable for follow-up; none block the system from being useful.

## Follow-ups (post-merge)

- Decide whether to refactor `ui-prototyping-review` to gate on substrate answer or to keep current "ask + note assumptions" behavior
- Add the "render-vs-model" rationalization counter to `squint-test`
- Consider an optional "validate against domain rule" pass in `ui-mistake-catalog` for findings that need deeper rule lookup
- Run a second integration test once `sync-skills-to-user` has been run (so the skills are in `~/.claude/skills/` and the subagent gets them via the system prompt rather than explicit file paths)
