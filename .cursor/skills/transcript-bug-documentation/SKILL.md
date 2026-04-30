---
name: transcript-bug-documentation
description: Extract bugs and UX issues from a meeting transcript or notes, refine them with the user, then create Jira tickets and draft Slack support posts. Use when the user mentions transcripts, meeting notes, bug documentation, UX cleanup, UX debt, or wants to convert discussion points into trackable tickets.
---

# Transcript Bug Documentation

Convert meeting transcripts or notes into well-structured Jira tickets and Slack support posts. Designed to run as a multi-turn workflow with explicit user confirmation at each stage.

## Critical Rules (read before starting)

1. **Ground every issue in the source.** Only include issues that are clearly evidenced in the transcript or notes. Always include a verbatim quote. If something is implied but ambiguous, list it as `Needs confirmation` rather than asserting it.
2. **Do not fabricate.** Never invent steps to reproduce, dates, assignees, severities, or quotes. If the transcript does not contain the information, ask the user or mark `TBD`.
3. **Use the meeting date, not today's date.** Extract the date from the transcript, the file name, or ask the user. Do not default to the current date.
4. **Stop and confirm at each phase gate.** Phases 2, 3, 4, 5, and 6 each end with a confirmation gate marked `STOP`. Do not proceed past a gate until the user replies.
5. **Save and reuse configuration.** Write team and Jira preferences to the local config file (see below) so the user does not have to re-enter them.
6. **Differentiate mention syntax.** Jira mentions use the user's Jira username/email. Slack mentions use `@display-name` or `@channel-handle`. Do not mix them.

## Local Configuration

Saved preferences live at:

```
~/.cursor/skills/transcript-bug-documentation/config.json
```

**On every run:**
- Read this file first using the Read tool. If it does not exist, treat as fresh setup.
- After the user confirms team or Jira preferences, write the updated config back using the Write tool.
- Schema and example values: see [templates.md](templates.md) → "Configuration Storage Template".

The config stores:
- `context`: `"grc"` or `"custom"` (determines default team mappings)
- `teams`: name → `{keywords, description, jira_project, slack_channel}`
- `jira_config`: issue type mapping, epic preference, custom labels, priority mapping
- `last_updated`: ISO date

## MCP Availability Detection

Before starting Phase 1, check which integrations are available by inspecting the MCP servers/tools you have access to in this session:

- **Jira MCP**: present if there are tools whose names start with `jira_` / `mcp_jira_` / contain `atlassian`. If absent, fall back to manual ticket templates.
- **Slack MCP**: present if there are tools whose names start with `slack_` / `mcp_slack_`. If absent, draft posts and remind the user to post manually.

Record the result and use it to branch in Phase 5 and Phase 6.

## Workflow Overview

Copy this checklist into your working memory and update it as you progress:

```
- [ ] Phase 1: Setup (config + MCP detection + source material)
- [ ] Phase 2: Extract issues — STOP for user review
- [ ] Phase 3: Refine + optional solutions/AC — STOP for user approval
- [ ] Phase 4: Confirm Jira config + team assignments — STOP for user approval
- [ ] Phase 5: Create tickets (MCP or manual) — STOP after creation, share IDs
- [ ] Phase 6: Draft Slack posts (MCP or manual) — STOP, confirm channels
```

---

## Phase 1: Setup

1. **Load saved config** from `~/.cursor/skills/transcript-bug-documentation/config.json`.
   - If found: summarize teams, Jira preferences, and `context`. Ask: "Is this still accurate, or do you want to update anything before we proceed?"
   - If not found: defer setup questions until they are needed (Phase 4 for Jira config; Phase 1.3 for context).

2. **Detect MCP availability** for Jira and Slack (see "MCP Availability Detection" above).
   - If Jira MCP is missing, tell the user and offer either (a) guided MCP setup using the [Jira MCP Setup Guide](#jira-mcp-setup-guide) below, or (b) manual ticket templates. Wait for their choice.

3. **Determine team context** if not already saved:
   - Ask: "Are these issues for the GRC product (so I should use GRC team mappings), or a different product (so I'll ask you for your team list)?"
   - If GRC: use the [GRC team mappings](#grc-team-mappings) below and save `context: "grc"` to config.
   - If custom: ask for team list with focus areas using the prompt in [templates.md](templates.md) → "Non-GRC Team Configuration Prompt", then save.

4. **Gather source material**:
   - If the user already provided a transcript or notes (in the message, an attached file, or a referenced path), use it.
   - **STOP** if no source material is available. Ask: "Please paste the transcript, attach the file, or share a path. I can work with raw text, audio transcripts, or meeting notes in any format."
   - Once received, extract or ask for the **meeting date** and **meeting type** (e.g., standup, retro, product review). Do not invent these.

---

## Phase 2: Extract Issues

Analyze the source material and produce a structured, editable list. Use the format below verbatim so the user can edit it inline.

For each issue capture:
- **Title** — short, action-oriented
- **Source quote** — verbatim from transcript
- **Issue nature** — bug → `implementation-defect`, `regression`, `configuration-issue`; UX → `missing-feature`, `usability-improvement`, `design-enhancement`
- **Discovery method** — `user-reported`, `testing-found`, `analytics-identified`, `team-observed`, `error-logs`
- **Severity** (bugs) or **Impact** (UX) — Critical / High / Medium / Low; mark `TBD` if not stated
- **Discussion context** — one sentence on how it came up
- **Confidence** — `confirmed` (clearly described as broken/needed) or `needs-confirmation` (implied, vague, or possibly off-topic)

### Output format

```markdown
## Bugs

1. **[Title]**
   - Quote: "[verbatim]"
   - Nature: implementation-defect | regression | configuration-issue
   - Discovery: user-reported | testing-found | error-logs | team-observed | analytics-identified
   - Severity: Critical | High | Medium | Low | TBD
   - Context: [one sentence]
   - Confidence: confirmed | needs-confirmation

## UX Issues

1. **[Title]**
   - Quote: "[verbatim]"
   - Nature: missing-feature | usability-improvement | design-enhancement
   - Discovery: user-feedback | analytics | usability-testing | team-observed
   - Impact: High | Medium | Low | TBD
   - Context: [one sentence]
   - Confidence: confirmed | needs-confirmation
```

**STOP**: Present the list to the user. Ask: "Please review and edit this list — add, remove, or rewrite anything. When you're done, say 'next' to move on."

---

## Phase 3: Refine + Optional Solutions

After the user edits the list:

1. Ask once: "Do you want to add proposed solutions and acceptance criteria now, or defer that until later? You can also do it for some items and skip others."
2. For each item the user wants to expand, capture:
   - **Proposed solution** (free text)
   - **Acceptance criteria** (checkbox list)
   - **Steps to reproduce** (bugs only) — if not in the transcript, ask the user; do not invent
3. For bugs without explicit acceptance criteria, the default AC is: "Behavior matches the original intended/spec'd behavior described in [source]."

**STOP**: Confirm the final, edited list before moving on. Ask: "Ready to assign teams and configure Jira?"

---

## Phase 4: Jira Config + Team Assignment

1. **Confirm Jira preferences** using saved config when present:
   - Issue type mapping (e.g., bug → `Bug`, UX → `Improvement`)
   - Custom labels always applied
   - Priority/severity mapping
   - Per-team Jira project keys

   If any of these aren't saved, ask using the prompts in [templates.md](templates.md) → "First-Time Jira Setup". Save the answers back to the config file.

2. **Confirm Epic** for this batch: "Is there an Epic these tickets should link to? (TICKET-KEY, or leave blank.)" Apply the answer to all tickets in the batch unless the user overrides per-issue.

3. **Suggest team assignments** by matching issue keywords to team `keywords` from the config. For each issue propose:
   - Owning team
   - Jira project (from team config)
   - Issue type (from saved mapping)
   - Assignee (only if explicitly named in transcript or by user; otherwise `TBD`)
   - Notify users (Jira usernames for ticket comment tags)
   - Slack notify users (display names for support post)

4. Present as a single editable table. Flag cross-team issues with a note "Needs coordination: [Team A] + [Team B]".

**STOP**: Ask: "Confirm the assignments above. Reply with edits, or 'create tickets' to proceed."

---

## Phase 5: Create Tickets

### If Jira MCP is available

For each confirmed issue, call the Jira MCP create-issue tool with:
- Project (from team mapping)
- Issue type (from saved mapping)
- Summary, description (use the [Bug Ticket](#bug-ticket-template) or [UX Ticket](#ux-ticket-template-storyimprovement) template)
- Epic link (if specified)
- Labels (always-on labels from config + tagging system below)
- Priority (mapped from severity/impact)
- Assignee (if not `TBD`)

After creation, for each ticket:
1. Add a comment via MCP that tags the notify users and links to the source transcript/meeting.
2. Capture the returned ticket key.

Report back as a table: `Issue Title | Ticket Key | Assignee | Notify`.

### If Jira MCP is not available

Output one fully-populated ticket block per issue using the templates below. Format so the user can copy-paste fields into the Jira UI:
- Project + Issue Type as a header line
- Summary on its own line
- Description (with quoted source) in a fenced block
- Labels as a comma-separated list
- A short post-creation checklist: assign user, add notify-user comment, link to Epic.

**STOP**: Share results, then ask: "Ready to draft Slack support posts?"

---

## Phase 6: Draft Slack Support Posts

For each ticket, draft a post using the [Slack Post Template](#slack-post-template). Every post must:
- Open with `@supportsquad` (this is mandatory per user request)
- Reference the Jira key
- Include @-mentions for the team's Slack notify users (display names, not Jira usernames)
- Note priority and the originating meeting

### If Slack MCP is available

Ask: "Should I post these directly? Confirm the channel for each team." Use the per-team `slack_channel` from saved config when set. After posting, return a list of `Channel | Message link`.

### If Slack MCP is not available

Output each draft with a header line `Post in: #channel-name (or ask team lead)` using saved config when available, otherwise leave the channel blank with a note "Confirm channel before posting."

**STOP**: "Posts are ready. Want me to update the saved config with any new team-channel mappings or notify lists you mentioned?"

---

## Output Templates

### Bug Ticket Template

```
Project: [PROJECT-KEY]
Issue Type: Bug
Epic Link: [EPIC-KEY] or [None]

Summary: [Concise problem statement]

Description:
Implementation defect identified in [meeting type] on [meeting date].

Discovery context: [How it was identified — user report, error logs, testing, etc.]

Source quote:
> [Verbatim quote from transcript]
>
> Discussion context: [How it came up]

Steps to reproduce:
1. [Step 1]
2. [Step 2]
3. Expected: [Expected behavior]
4. Actual: [What actually happens]

(If steps were not in the transcript: "Steps to reproduce TBD — not captured in source. Original spec'd behavior: [describe].")

Acceptance criteria:
- [ ] Behavior matches original intended/spec'd behavior
- [ ] [Additional criterion if user provided]

Labels: transcript-derived, implementation-defect, [discovery-method tag], [severity tag], [team tag], [meeting-type tag]

Priority: [mapped from severity]
Assignee: [username or TBD]

Source: [Link or file name of transcript/notes]
```

### UX Ticket Template (Story/Improvement)

```
Project: [PROJECT-KEY]
Issue Type: [Story or Improvement, per saved config]
Epic Link: [EPIC-KEY] or [None]

Summary: [Clear description of the improvement]

Description:
UX improvement identified in [meeting type] on [meeting date].

Discovery context: [How it was identified — user feedback, analytics, etc.]

User impact: [Who is affected and how, including business value]

Source quote:
> [Verbatim quote from transcript]
>
> Discussion context: [How it came up]

Current behavior: [What users experience now]

Desired behavior: [What the improved experience should be]

Acceptance criteria:
- [ ] [Criterion 1]
- [ ] [Criterion 2]

Labels: transcript-derived, [missing-feature | usability-improvement | design-enhancement], [discovery-method tag], [impact tag], [team tag], [meeting-type tag]

Priority: [mapped from impact]
Assignee: [username or TBD]

Source: [Link or file name of transcript/notes]
```

### Slack Post Template

```
@supportsquad

📋 New ticket from [meeting type] on [meeting date]: [Ticket Title]
🎫 Jira: [TICKET-KEY]

Issue: [One-sentence description]
Priority: [Priority]
Assignee: [@slack-display-name or "needs assignment"]

Notify: [@slack-display-name, @slack-display-name]
```

---

## Tagging System

Always include applicable tags from each category below. Combine with team-specific labels from config.

**Source**: `transcript-derived`, `meeting-[type]` (e.g., `meeting-retro`, `meeting-product-review`)

**Issue nature** (pick one):
- Bugs: `implementation-defect`, `regression`, `configuration-issue`
- UX: `missing-feature`, `usability-improvement`, `design-enhancement`

**Discovery method** (pick one): `user-reported`, `testing-found`, `analytics-identified`, `team-observed`, `error-logs`, `user-feedback`, `usability-testing`

**Severity / impact**: use the team's standard labels (mapped from saved `priority_mapping`).

---

## GRC Team Mappings

Use these when `context: "grc"`:

- **Governance** — policy management, compliance frameworks, governance workflows
- **Business Context (A9s) / Universe / Controls / Risks** — risk assessment, control frameworks, business context management
- **Planning & Projects** — project management, planning tools, roadmap features
- **Workpapers** — workpaper creation, review workflows, templates
- **Evidence** — evidence collection, documentation, audit trails
- **Reporting** — report generation, analytics, data visualization
- **Risk Management** — risk dashboards, visualizations, business intelligence
- **GRC AI** — AI/ML features, intelligent automation, predictive capabilities
- **Front End Enablement** — UI/UX, frontend infrastructure, design systems
- **Remediation** — remediation workflows, tracking, resolution processes
- **Requests** — request management, approval workflows, task coordination
- **Migration** — data migration, system transitions, legacy system integration
- **GRC-Centric Library Documentation** — component library, documentation, shared resources

Per-team Jira projects and Slack channels live in saved config; ask once and write back.

## Custom Team Mappings

When `context: "custom"`, ask the user for their team list using the prompt in [templates.md](templates.md) → "Non-GRC Team Configuration Prompt", then save to config.

---

## Jira MCP Setup Guide

Use this only when the user opts to set up Jira MCP rather than work manually.

### Prerequisites
1. Jira instance URL (e.g., `https://yourcompany.atlassian.net`)
2. Account email
3. API token — create at `https://id.atlassian.com/manage-profile/security/api-tokens`
4. Project keys the user can create issues in

### Configuration

Most Jira MCP servers expect a config block similar to:

```json
{
  "jira": {
    "baseUrl": "https://yourcompany.atlassian.net",
    "email": "your.email@company.com",
    "apiToken": "[YOUR_API_TOKEN]",
    "defaultProject": "PROJ"
  }
}
```

Tell the user to add this to their Cursor MCP settings, restart, and then ask them to confirm the integration appears as a tool. If it doesn't, fall back to manual templates rather than blocking on setup troubleshooting.

---

## References

- [templates.md](templates.md) — config storage schema, configuration prompts, validation checklists
- [examples.md](examples.md) — worked examples of extraction, refinement, ticket creation, Slack drafting

## Best Practices Recap

- Quote the transcript verbatim; never paraphrase as if it were the source
- Mark `TBD` rather than guess
- Save every new piece of team or Jira config back to disk
- Always pause at the `STOP` gates
- Always tag `@supportsquad` first in Slack posts
- Always include the meeting date and meeting type in tickets
