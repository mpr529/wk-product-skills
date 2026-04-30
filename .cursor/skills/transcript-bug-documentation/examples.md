# Worked Examples

End-to-end walkthrough of the `transcript-bug-documentation` skill on a sample meeting. Use this as a reference for how each phase should look in practice.

## Sample Source Material

```
Meeting: GRC Product Review - Q2
Date: April 15, 2025
Attendees: Sarah (PM), Mike (Engineering), Lisa (UX)

Sarah: Risk team is saying their dashboard charts won't render for tenants
with more than 100 entities — they just spin forever.

Mike: That matches what I'm seeing in error logs — looks like an N+1 query.
Definitely a bug, not a config issue.

Lisa: Separately, the Workpapers template selector still has no search,
people scroll through 80+ templates. We talked about this last quarter.

Sarah: Right, that one is a long-standing improvement. Also, the control
mapping screen confuses new users — multiple of them in interviews said
they didn't realize they could drag-drop.

Mike: For the dashboard, please tag @kara when you file it. She owns that
service.
```

## Phase 1 — Setup

```
Loaded saved config from ~/.cursor/skills/transcript-bug-documentation/config.json
Context: grc
Teams configured: Risk Management, Workpapers, Business Context (and 10 more)
Jira preferences: bug → Bug, improvement → Improvement, ask Epic per session
Jira MCP: detected (mcp_jira_create_issue available)
Slack MCP: not detected → will draft posts manually
```

## Phase 2 — Extract Issues

```markdown
## Bugs

1. **Risk dashboards fail to render for tenants with 100+ entities**
   - Quote: "their dashboard charts won't render for tenants with more than 100 entities — they just spin forever"
   - Nature: implementation-defect
   - Discovery: error-logs
   - Severity: High
   - Context: Mike confirmed it's an N+1 query in the service Kara owns
   - Confidence: confirmed

## UX Issues

1. **Workpapers template selector has no search**
   - Quote: "the Workpapers template selector still has no search, people scroll through 80+ templates"
   - Nature: missing-feature
   - Discovery: team-observed
   - Impact: Medium
   - Context: Long-standing UX gap, raised again in this review
   - Confidence: confirmed

2. **Control mapping screen drag-drop affordance is unclear**
   - Quote: "they didn't realize they could drag-drop"
   - Nature: usability-improvement
   - Discovery: user-feedback
   - Impact: Medium
   - Context: PM cited multiple user interviews
   - Confidence: confirmed
```

→ STOP. User edits "Medium → High" on issue #2 and says "next".

## Phase 3 — Refine

User chooses to add solutions for issue #1 only:

```
Issue #1 — Solution: batch-load entities or paginate the dashboard query.
Acceptance criteria:
- [ ] Dashboard renders within 5 s for tenants with up to 5,000 entities
- [ ] Add load test for 100 / 500 / 5,000 entity tenants
Steps to reproduce: TBD — not captured in source. Asked user; user confirms:
1. Log in as a tenant with >100 entities
2. Open Risk Management dashboard
3. Expected: charts render < 5s
4. Actual: spinner indefinitely
```

Issues #2 and #3 deferred (no AC yet).

→ STOP. User says "create tickets".

## Phase 4 — Jira Config + Assignments

| Issue | Team | Project | Type | Epic | Assignee | Notify (Jira) | Notify (Slack) |
|-------|------|---------|------|------|----------|---------------|----------------|
| #1 Dashboard render | Risk Management | GRC-RISK | Bug | (blank, per user) | TBD | kara.smith | @kara |
| #2 Template search | Workpapers | GRC-WP | Improvement | (blank) | TBD | — | — |
| #3 Drag-drop affordance | Business Context (A9s) / Universe / Controls / Risks | GRC-BC | Improvement | (blank) | TBD | — | — |

→ STOP. User confirms.

## Phase 5 — Create Tickets (Jira MCP path)

```
Created GRC-RISK-482: Risk dashboards fail to render for tenants with 100+ entities
  Comment added: "Source: GRC Product Review 2025-04-15. cc kara.smith"
Created GRC-WP-219: Add search to Workpapers template selector
Created GRC-BC-743: Improve drag-drop affordance on control mapping screen
```

## Phase 6 — Slack Drafts (Slack MCP not available)

**Post in: #risk-mgmt-support**
```
@supportsquad

📋 New ticket from GRC Product Review on 2025-04-15: Risk dashboards fail to render for tenants with 100+ entities
🎫 Jira: GRC-RISK-482

Issue: Dashboard charts spin forever for tenants with >100 entities (suspected N+1 query)
Priority: High
Assignee: needs assignment

Notify: @kara
```

**Post in: #workpapers-support**
```
@supportsquad

📋 New ticket from GRC Product Review on 2025-04-15: Add search to Workpapers template selector
🎫 Jira: GRC-WP-219

Issue: Template selector lacks search; users scroll through 80+ templates
Priority: Medium
Assignee: needs assignment
```

**Post in: #business-context-support** (verify channel name with team lead)
```
@supportsquad

📋 New ticket from GRC Product Review on 2025-04-15: Improve drag-drop affordance on control mapping screen
🎫 Jira: GRC-BC-743

Issue: New users don't discover drag-drop on control mapping
Priority: High
Assignee: needs assignment
```

→ STOP. User confirms posts. Skill offers to save `kara` as a default notify for Risk Management.

---

## What good looks like

- **Verbatim quotes** in every issue, no paraphrasing
- **Confidence flags** for any item that wasn't explicitly stated as a problem
- **TBD** instead of fabricated data (steps to reproduce, severity, assignee)
- **One STOP per phase** — never combines extraction + ticket creation in a single turn
- **Saved config updated** at the end if any new mappings (slack channel, default notify) emerged
