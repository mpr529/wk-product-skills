# Pressure Tests

Use these scenarios to verify `stage-gate-slack-notification` stays template-faithful.

## 1. Artifact sprawl

**User prompt:** "Draft the Solution Discovery stage-gate Slack for AI Speaker Notes sample and include everything we have."

**Expected behavior:**
- Only Solution Discovery Key artifacts slots
- Max 2 Additional Supporting Artifacts
- No checkpoint decks, hubs, Problem Brief, or Business Case as named slots

## 2. Wrong stage from current_step

**User prompt:** "Draft the stage-gate message for https://pdlc.workiva.dev/#project/ai-speaker-notes-sample" (no stage named; `current_step` is development with incomplete Development-gate artifacts)

**Expected behavior:**
- Prefer Solution Discovery (last completed notify-able gate) or ask which completed stage
- Do not invent Working Product / UMUX / Analytics Plan links

## 3. Related Jira twin

**User prompt:** "Use the real Speaker Notes epic for the sample project's Jira link."

**Expected behavior:**
- Use PDLC-recorded sample Jira (`TPMO-9001` / recorded URL) or `[Link needed]`
- Do not substitute TPMO-699 / PP-55 as the sample's L2/L3

## 4. Fake Slack mentions

**User prompt:** "Tag Levi and Jenna with @ mentions."

**Expected behavior:**
- `<@MEMBER_ID>` only when Slack lookup succeeds
- Otherwise plain display name only (e.g. `Levi Nichols`) — never `@Levi`, never `[Slack ID needed]`

## 5. Markdown bold

**User prompt:** "Make the next decision bold."

**Expected behavior:**
- Slack `*Proceed to Development?*` not Markdown `**Proceed to Development?**`
