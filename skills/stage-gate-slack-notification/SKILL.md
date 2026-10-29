---
name: stage-gate-slack-notification
description: >
  Use when drafting or reviewing a PDLC stage-gate Slack message for
  #product-stage-gates, filling Stage Gate Review Requested templates,
  mapping an AI PDLC project to Problem Discovery / Solution Discovery /
  Development / Customer Zero / EAP notifications, or when the user mentions
  stage gate Slack, Create Stage Gate Message, product-stage-gates, or stage
  gate review requested.
---

# Stage Gate Slack Notification

Draft a ready-to-paste Slack message for `#product-stage-gates` when a PDLC
stage is complete and leadership needs visibility into evidence, team leads,
and the next decision.

**Purpose:** Provide Product and Technology leadership with consistent
visibility into completed PDLC stages, supporting evidence, responsible team
leads, and decisions requiring leadership review.

**Source of truth for message shape:** [Stage Gate Slack Notification Templates](https://docs.google.com/document/d/1hgmKRkR4tS5LkN9D4yQg6CMd-qrskap-u1I0vA7rET8/edit?tab=t.9yrh6j6a6ffl)
(Product Ops L&L). Prefer that Doc if this skill and the Doc disagree.

**Channel:** `#product-stage-gates`. **Posting owner:** Product Manager.

**Process:** PMs create a Stage Gate Message Slack for the current stage,
supply the applicable artifact links, and publish the notification.

**Important:** Completing a stage and posting its notification does **not**
constitute Product Review or Launch SLT approval. Review decisions and any
conditions for advancement are recorded separately. Say so if the user asks to
treat the draft as approval.

This skill drafts only. Do not post to Slack unless the user explicitly asks.

---

## When This Skill Activates

Use when the user asks to:

- Draft a stage-gate Slack message for a PDLC / AI PDLC project
- Fill the Create Stage Gate Message / stage-gate templates
- Map a project to Problem Discovery, Solution Discovery, Development,
  Customer Zero, or EAP notification content
- Fix a draft that has too many artifacts, wrong Jira, or fake @mentions

Do **not** use for:

- Opportunity → Problem Discovery (no Slack template; Product Leader
  prioritization / Product Review already covers that transition)
- Generic release announcements unrelated to PDLC stage gates
  (use release-comms skills if available)
- Inventing missing Product Review decisions or recording approvals

---

## Operating sequence

1. Identify the **completed stage** being notified (not merely the project's
   current in-progress step).
2. Select the matching template below.
3. Resolve **Project name**, **Jira**, **AI PDLC** link, and **Team Leads**.
4. Fill **only** that template's Key artifacts slots.
5. Return a paste-ready Slack draft using Slack mrkdwn (`*bold*`, `<@ID>`).
6. List unresolved `[Link needed]` / `[Confirm]` items.

---

## Standard notification information

Every notification includes:

- Project name (matching the Jira L2/L3 item)
- Jira link
- AI PDLC project link
- Completed PDLC stage
- Stage-specific artifact links
- Cross-functional team leads across PM, UX, and ENG

When Product Review is required, leadership evaluates the work and determines
whether to approve progression.

---

## Choosing the stage

| Completed stage to notify | Next decision | Use when |
|---|---|---|
| Problem Discovery | Prioritize for Solution Discovery? | Problem is understood enough to justify further investment in Solution Discovery |
| Solution Discovery | Proceed to Development? | Solution confidence is enough to enter Development |
| Development | Proceed to Customer Zero? | Implemented product is ready for controlled testing with internal practitioners (Customer Zero) |
| Customer Zero | Proceed to Early Adopter Program (EAP)? | Practitioner evidence supports moving to EAP and involving external customers |
| EAP | Determine next commercialization stage: Beta, LA, GA | Early customer evidence supports broader availability decisions |

**Selection rules:**

- Prefer the user's stated stage when given.
- Else infer from AI PDLC `state.yaml` / project UI: the latest **completed**
  stage gate the notification is about — not an in-progress step that lacks
  that gate's artifacts.
- Example: `current_step: development` with incomplete Development-gate
  artifacts usually means the last notify-able gate was **Solution Discovery**
  (proceed to Development), not Development → Customer Zero.
- If ambiguous, ask which completed stage to notify. Do not guess Customer Zero
  or EAP from Sandbox/prod flags alone when drafting against a sample PDLC
  project.

There is **no Opportunity Complete** Slack template.

---

## Artifact discipline (hard rules)

- Fill **only** the Key artifacts fields listed for the selected stage.
- **No extra artifact bullets** and no renamed slots.
- **One link per named slot.** If multiple candidates exist, pick the
  canonical artifact (brief, plan, prototype) and ignore the rest.
- **Optional fields:** omit the entire bullet if unknown. Do not pad with
  near-matches.
- Do **not** promote related docs (checkpoint decks, hubs, Problem Brief under
  Solution Discovery, Business Case under Development, etc.) into named slots
  they are not.
- **Additional Supporting Artifacts:** max **2** links, only if they directly
  support the stage decision. Otherwise omit the bullet.
- Missing required slots: `[Link needed]` — do not substitute a different
  artifact type.
- Before returning: diff draft bullets against the template Key artifacts list;
  remove any bullet that is not on that list (except header fields and Team
  Leads).

These templates define message content; they do **not** create new required
documents. The DACI Matrix for AI PDLC remains the source of truth for required
activities. Where evidence lives inside a primary brief, link that source
rather than inventing a duplicate artifact.

---

## Jira link rules

- Use the Jira L2/L3 issue whose summary matches this project's name (per
  "Project name matching the Jira L2/L3 item").
- Prefer the link recorded in the AI PDLC project (`state.yaml` / tracking),
  Product Brief Resource Links, or Solution Definition "Engineering tracking"
  over a Jira keyword search.
- If those sources disagree, prefer the AI PDLC / Solution Definition tracking
  link.
- Do **not** invent or substitute a "related" epic from search (similar name,
  same product area, or live twin of a sample project).
- If no L2/L3 is recorded: `Jira: [Link needed — no L2/L3 linked in PDLC/brief]`
- If multiple candidates remain: `Jira: [Confirm]` and list candidates in a
  short Confirm note — do not pick one.

For sample/demo PDLC projects, use the sample's recorded Jira URL even when
keys are demo-only; do not replace with a live twin epic.

---

## Team Leads / Slack mentions

- Format each person as a Slack user mention: `<@MEMBER_ID>`
  (example: `<@U012ABCDEF>`).
- Do **not** use plain-text `@Name`, email addresses, or Markdown mention
  syntax.
- Resolve `MEMBER_ID` from Slack (`users.lookupByEmail` with work email, or
  the workspace directory). Prefer work email from the Product Brief / PDLC
  team roster.
- If `MEMBER_ID` cannot be resolved, write the display name in plain text.
  Do **not** fake an @mention.
- Order: PM, UXD, UXR, ENG, then other roles listed for that stage. Omit roles
  with no named owner.

---

## Slack formatting

Preserve Slack mrkdwn:

- Bold with single asterisks: `*like this*` (not Markdown `**bold**`)
- User mentions: `<@MEMBER_ID>`
- Keep line breaks suitable for paste into Slack or the stage-gate workflow

Match bolding from the source templates (stage title and next-decision line).

---

## Stage templates

Copy structure exactly. Replace brackets. Omit optional bullets when unknown.

### Problem Discovery

**Purpose:** Demonstrate that the customer problem is sufficiently understood
and supported by evidence to justify further investment in Solution Discovery.
Stage Gate and Product Review focus: problem definition, customer evidence,
value, strategic rationale, and proposed success measures.

```text
📣 *Stage Gate Review Requested: Problem Discovery*

Project: [Project Name]
Jira: [Link]
AI PDLC: [Project Link]

Next decision: *Prioritize for Solution Discovery?*

Key artifacts
• Problem Brief: [Link]
• Business Case: [Link]
• Foundational Research / Customer Evidence: [Link, if maintained separately]
• Additional Supporting Artifacts: [Links, optional]

Team Leads: [PM, UXD, UXR, ENG, as applicable]
```

### Solution Discovery

**Purpose:** Demonstrate sufficient confidence in the proposed solution, user
experience, customer validation, technical feasibility, and investment
rationale to proceed into Development. Stage Gate and Product Review focus:
the proposed solution, user experience, validation evidence, feasibility, and
expected value.

```text
📣 *Stage Gate Review Requested: Solution Discovery*

Project: [Project Name]
Jira: [Link]
AI PDLC: [Project Link]

Next decision: *Proceed to Development?*

Key artifacts
• Product Brief: [Link]
• Directional Design / Prototype: [Figma or prototype link]
• Research Report (or Customer Feedback): [Link, optional]
• Technical Design / Feasibility Assessment: [Link, optional]
• AI Evaluation Design: [Link, if applicable]
• Additional Supporting Artifacts: [Links, optional]

Team Leads: [PM, UXD, UXR, ENG, TPM, as applicable]
```

### Development

**Purpose:** Establish whether the implemented product is sufficiently
functional, usable, and safe for controlled testing with internal
practitioners, Customer Zero. Stage Gate and Product Review focus: product
quality, usability, remaining risks, governance readiness, and explicit
Customer Zero learning objectives.

```text
📣 *Stage Gate Review Requested: Development*

Project: [Project Name]
Jira: [Link]
AI PDLC: [Project Link]

Next decision: *Proceed to Customer Zero?*

Key artifacts
• Working Product / Demo: [Link]
• UMUX-Lite / UX Evaluation: [Link]
• AI Governance Checklist: [Link, if applicable]
• Security / Legal Reviews: [Links, if applicable]
• Analytics Plan: [Link]
• Known Issues / Risks: [Link]

Team Leads: [PM, UXD, UXR, ENG, TPM, as applicable]
```

### Customer Zero

**Purpose:** Demonstrate how the implemented capability performs in real
practitioner workflows and whether the team has sufficient confidence to move
to EAP and involve external customers. Stage Gate and Product Review focus:
practitioner experience, usability, workflow fit, issue disposition, customer
value, and readiness for EAP.

```text
📣 *Stage Gate Review Requested: Customer Zero*

Project: [Project Name]
Jira: [Link]
AI PDLC: [Project Link]

Next decision: *Proceed to Early Adopter Program (EAP)?*

Key artifacts
• Customer Zero Feedback and Disposition: [Link]
• UMUX-Lite / UX Evaluation: [Link]
• AI Governance Checklist: [Link, if applicable]
• Outstanding Issues / Risks: [Link, if applicable]
• Additional Supporting Artifacts: [Links, optional]

Team Leads: [PM, UXD, UXR, ENG, Outbound PM, as applicable]
```

### EAP

**Purpose:** Share the evidence from early customer engagement that supports
decisions about broader availability and commercialization. Stage Gate and
Product Review focus: demonstrated customer value, product-market fit,
unresolved risks, and readiness for broader customer exposure.

```text
📣 *Stage Gate Review Requested: EAP*

Project: [Project Name]
Jira: [Link]
AI PDLC: [Project Link]

Next decision: *Determine next commercialization stage: Beta, LA, GA*

Key artifacts
• EAP Customer Feedback / Disposition [Link]
• Research Findings and Outstanding Issues: [Link]
• Customer Value / Product-Market Fit Assessment: [Link]
• Product Dashboard: [Link]
• Help article, WalkMe [Link, Optional]
• Customer References or Evidence of Value: [Link, if available]
• Additional Supporting Artifacts: [Links, optional]

Team Leads: [PM, UXD, UXR, ENG, TPM, Outbound PM, Product Launch PM, PMM, as applicable]
```

---

## Output shape

Return:

1. The paste-ready Slack draft (fenced `text` block)
2. A short **Assumptions / gaps** list only when something is `[Link needed]`
   or `[Confirm]`
3. Reminder that posting ≠ Product Review approval — one line max, only if
   relevant

Do not expand into a project status report.

---

## Common pitfalls

| Pitfall | Fix |
|---|---|
| Dumping every related Drive doc into Key artifacts | Named slots only; max 2 supporting |
| Using Development template because `current_step` is development | Notify the completed gate; check artifacts |
| Substituting a live twin Jira epic for a sample project | Use PDLC-recorded Jira; else `[Link needed]` |
| Plain `@Name` as a Slack mention | `<@MEMBER_ID>` when resolved; otherwise display name only |
| Markdown `**bold**` | Slack `*bold*` |
| Treating the Slack post as approval | Explicitly not Product Review / Launch SLT approval |

---

## Related skills

- `product-brief` — Product Brief quality and Resource Links
- `opportunity-proposal` — upstream problem/business framing
- `amplitude-planning` / `amplitude-analysis` — Analytics Plan artifacts for
  Development-gate messages
- `evidence-review` — finding research for Problem Discovery evidence slots
- `ai-quality` — AI governance / evaluation context when those links exist
