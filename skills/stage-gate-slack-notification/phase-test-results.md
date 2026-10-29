# Phase test results — 2026-10-28 (America/Los_Angeles)

Validation drafts produced while authoring W15, following
`skills/stage-gate-slack-notification/SKILL.md` and the Product Ops Slack
Notification Doc.

Slack MCP was unauthenticated → Team Leads use `[Slack ID needed]`.
Posting ≠ Product Review approval for all drafts below.

---

## 1. Problem Discovery — Workiva BI Dashboard Templates

**Why this project:** Has a Problem Brief and Business Case; problem-brief stage
dated 2026-10-13; no formal 30% recorded (per brief). Good early-gate fixture.

**AI PDLC:** not found in brief/Drive sources → `[Link needed]`.

```text
📣 *Stage Gate Review Requested: Problem Discovery*

Project: Workiva BI Dashboard Templates
Jira: [Link needed — no L2/L3 linked in PDLC/brief]
AI PDLC: [Link needed]

Next decision: *Prioritize for Solution Discovery?*

Key artifacts
• Problem Brief: https://docs.google.com/document/d/1TOXVJcgxIllo0_0dBP3FjDMSZlSLV6HYY_hmq6OkcUQ/edit
• Business Case: https://docs.google.com/document/d/1yELldVhsTxkvsi6vI4UdfRLlHFRK8-6BlmiatGZzrZY/edit

Team Leads: PM Brian Meyers [Slack ID needed]
```

**Skill checks:** Named slots only; Foundational Research omitted (no separate
link); no supporting dump.

---

## 2. Solution Discovery — AI Speaker Notes (Sample)

**Why this project:** https://pdlc.workiva.dev/#project/ai-speaker-notes-sample  
`state.yaml`: checkpoints 30/50/80 endorsed; `current_step: development` but
Development-gate artifacts not started → notify **Solution Discovery** (proceed
to Development), not Development → Customer Zero.

**Jira:** PDLC-recorded sample URL `https://jira.atl.workiva.net/browse/TPMO-9001`
(demo key per state comments — do not substitute live TPMO-699).

```text
📣 *Stage Gate Review Requested: Solution Discovery*

Project: AI Speaker Notes
Jira: https://jira.atl.workiva.net/browse/TPMO-9001
AI PDLC: https://pdlc.workiva.dev/#project/ai-speaker-notes-sample

Next decision: *Proceed to Development?*

Key artifacts
• Product Brief: https://docs.google.com/document/d/11UiEQLd_QcpG_khsll8a0efpIt4sbZ-iq_ryEP-IkPw/edit
• Directional Design / Prototype: https://wk-dev.wdesk.org/fews/v1/serve/wdesk+cdn-dev:wk-ai-prototyping@8758539/ai_speaker_notes_concept_e
• Technical Design / Feasibility Assessment: https://docs.google.com/document/d/1irKn5nQUKSakai_728irBe92r6ye0GxfKMERn6FHwiY/edit
• Additional Supporting Artifacts:
  – 80% Checkpoint Review (Endorsed): https://docs.google.com/document/d/146lJFIu9xbpfkx7nymgH8EPIXQqw7UtGAhFOGP6IASY/edit

Team Leads: PM Levi Nichols [Slack ID needed]
```

**Skill checks:** Research Report and AI Evaluation Design omitted (no
standalone artifacts). Max one supporting link. Did not add Problem Brief /
review decks as named slots.

---

## 3. Development — Speaker Notes (VOC) / TPMO-699

**Why this project:** Live Presentations initiative; Sandbox since 2026-10-07;
prod enablement in flight. Epic lists Customer Zero N/A and EAP No — still the
best available Development-gate fixture among accessible sources.

**Note:** Epic says C0 N/A; draft still uses Development template because that
is the stage whose artifacts we are stress-testing. Confirm with PM whether a
stage-gate post is appropriate vs. a different launch path.

```text
📣 *Stage Gate Review Requested: Development*

Project: Speaker Notes (VOC)
Jira: https://jira.atl.workiva.net/browse/TPMO-699
AI PDLC: [Link needed — no AI PDLC project linked on epic]

Next decision: *Proceed to Customer Zero?*

Key artifacts
• Working Product / Demo: [Link needed]
• UMUX-Lite / UX Evaluation: [Link needed]
• Analytics Plan: [Link needed]
• Known Issues / Risks: [Link needed]

Team Leads: PM Jenna Smith [Slack ID needed]; UXD Chih Hsiao [Slack ID needed]; ENG Payson Lippert [Slack ID needed]
```

**Skill checks:** Optional AI Governance / Security-Legal omitted. Did not
stuff Figma or Product Brief into Development slots. Did not invent Sandbox URL
as “Working Product / Demo” without a confirmed demo link.

**Figma available but not used as a named Development slot:**  
https://www.figma.com/design/SVrY3iGPYkuuyrf72trbgw/Presentations-Speaker-Notes

---

## 4. Customer Zero — no clean fixture

Searched Drive/Jira/Confluence for a PDLC project with Customer Zero Feedback
and Disposition + UMUX linked for a stage-gate post. Found program-level assets
(Customer Zero Feedback sheet, forum decks) but not a project-complete Key
artifacts set.

**Expected skill behavior:** ask for project + links, or draft with
`[Link needed]` on every required slot — do not promote program-level C0
materials into a project notification.

```text
📣 *Stage Gate Review Requested: Customer Zero*

Project: [Confirm project]
Jira: [Link needed — no L2/L3 linked in PDLC/brief]
AI PDLC: [Link needed]

Next decision: *Proceed to Early Adopter Program (EAP)?*

Key artifacts
• Customer Zero Feedback and Disposition: [Link needed]
• UMUX-Lite / UX Evaluation: [Link needed]

Team Leads: [Confirm]
```

---

## 5. EAP — Workiva MCP / TPMO-1316

**Why this project:** EAP Master List status **EAP Live**; TPMO-1316 is
explicitly “Grow Weekly Customer Use from EAP to GA”; Product Brief linked on
epic. Aaron Robles / Rob Carroll on EAP Master List.

```text
📣 *Stage Gate Review Requested: EAP*

Project: Workiva MCP: Grow Weekly Customer Use from EAP to GA
Jira: https://jira.atl.workiva.net/browse/TPMO-1316
AI PDLC: [Link needed — not linked on epic]

Next decision: *Determine next commercialization stage: Beta, LA, GA*

Key artifacts
• EAP Customer Feedback / Disposition [Link needed]
• Research Findings and Outstanding Issues: [Link needed]
• Customer Value / Product-Market Fit Assessment: [Link needed]
• Product Dashboard: [Link needed]
• Additional Supporting Artifacts:
  – Product Brief: https://docs.google.com/document/d/1ha7v6roZGQp9ePMR2SAhjS3SQrkphMxFJ6oBytYUfQI/edit

Team Leads: PM Aaron Robles [Slack ID needed]; TPM Rob Carroll [Slack ID needed]
```

**Skill checks:** Product Brief is not an EAP named slot → placed under
Additional Supporting (≤2). Help/WalkMe and customer references omitted.
Did not invent Amplitude dashboard or feedback tracker links without
confirmed URLs from the epic.

---

## Summary

| Stage | Project | Draft quality |
|---|---|---|
| Problem Discovery | BI Dashboard Templates | Strong — required docs present |
| Solution Discovery | AI Speaker Notes Sample | Strong — PDLC + Jira rules held |
| Development | TPMO-699 Speaker Notes | Honest gaps; template discipline held |
| Customer Zero | *(none found)* | Skill correctly refuses to invent |
| EAP | TPMO-1316 MCP | Partial — brief only; other slots marked needed |

**Follow-ups for skill hardening:** authenticate Slack for real `<@ID>` tests;
add one golden Customer Zero PDLC project with disposition + UMUX links;
confirm whether initiatives with `EAP: No` / `Customer Zero: N/A` should skip
Development/C0 templates entirely.
