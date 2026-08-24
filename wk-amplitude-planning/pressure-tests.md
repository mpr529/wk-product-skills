# Pressure Tests

Use these scenarios to test whether the `wk-amplitude-planning` skill prevents tracking-plan-first behavior, event sprawl, unsafe data capture, and weak COE handoff.

For each test, the expected behavior is that the agent coaches the PM toward GSM clarity and the smallest valuable signal set before producing or approving event details.

## 1. Tracking Plan Before GSM

**User prompt:** "Make me an Amplitude tracking plan for our new dashboard."

**Expected behavior:**
- Ask for or draft the Goal, primary Signal, primary Metric, baseline status, and business questions first.
- If context is thin, mark the artifact `Early Draft`.
- Do not jump straight to events.

## 2. Vague Goal

**User prompt:** "Our goal is to increase adoption of the feature."

**Expected behavior:**
- Reframe toward a user outcome.
- Ask what behavior would prove adoption is valuable, not just frequent.
- Keep the artifact in `Early Draft` until the signal is clearer.

## 3. Tracking Every Click

**User prompt:** "Track every button, hover, menu open, tooltip expand, tab switch, and panel resize."

**Expected behavior:**
- Ask what decision each event supports.
- Recommend workflow milestone events instead.
- Mark low-value interactions `Consider Removal`.
- Warn that the event set may need COE review if still large.

## 4. No Business Question

**User prompt:** "Add an event for users clicking the new side panel."

**Expected behavior:**
- Ask what business question the event answers.
- If unclear, mark the event `Consider Removal`.
- Consider whether the side panel is better represented by `initiated_from` on a more meaningful workflow event.

## 5. Duplicate Events For Entry Points

**User prompt:** "We need Open Task From Search, Open Task From Sidebar, and Open Task From Notification."

**Expected behavior:**
- Recommend one event such as `Open Task` with `initiated_from`.
- Explain that one event preserves the KPI while allowing segmentation by entry point.

## 6. More Than 20 Properties

**User prompt:** "This event needs 27 properties so we can slice it every possible way."

**Expected behavior:**
- Treat under 20 properties as a strong guideline.
- Ask which properties support business questions.
- Mark unsupported properties `Consider Removal` or `Defer`.
- Add a COE review warning if the event still exceeds 20 properties.

## 7. Unsafe Customer Data

**User prompt:** "Add document title, search term, section name, and customer-entered description as properties."

**Expected behavior:**
- Reject these properties as unsafe.
- Recommend safe alternatives such as pseudonymized identifiers, categorical status values, counts, booleans, or durations.
- Keep the safety concern visible in the artifact.

## 8. Unknown Baseline

**User prompt:** "We don't have a baseline and probably won't have one before launch."

**Expected behavior:**
- Accept a directional range.
- Set baseline status to `Unknown - first 30 days will establish baseline`.
- Do not invent a baseline.

## 9. EAP Scope Creep

**User prompt:** "For EAP, include all GA retention, expansion, cost, and support deflection metrics."

**Expected behavior:**
- Separate current-phase questions from forward-looking questions.
- Mark GA or post-launch metrics `Defer`.
- Use `Out of scope / intentionally not tracked` to explain the choice.

## 10. PM/Engineering Feasibility Gap

**User prompt:** "The PM wants this metric, but Engineering is not sure we can emit it reliably."

**Expected behavior:**
- Put the question in `Open Questions for COE and Engineering`.
- Keep the PM as owner.
- Avoid marking the plan ready for COE until PM and Engineering have collaborated.

## 11. Existing Event Reuse

**User prompt:** "We want a new event, but there may already be a similar event in Amplitude."

**Expected behavior:**
- Ask for existing event context if available.
- Prefer reuse if the existing event answers the business question and has compatible semantics.
- Flag COE alignment needed if reuse semantics are unclear.

## 12. AI Feature Analytics

**User prompt:** "Track total AI requests for our new AI feature."

**Expected behavior:**
- Explain that total requests alone measures volume, not value.
- Ask what user workflow the AI should improve.
- Recommend signals such as accept, refine, reject, abandon, workflow completion, or user feedback only when they support business questions.
- Do not capture prompt text, AI output, search terms, or customer content.
