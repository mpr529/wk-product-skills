# Templates and Reference

Supporting reference material for the `transcript-bug-documentation` skill. Ticket and Slack-post templates live in `SKILL.md` (single source of truth).

## Configuration Storage

**Path**: `~/.cursor/skills/transcript-bug-documentation/config.json`

### Schema

```json
{
  "context": "grc | custom",
  "teams": {
    "<Team Name>": {
      "keywords": ["keyword", "keyword"],
      "description": "Short focus area description",
      "jira_project": "KEY",
      "slack_channel": "#channel-name",
      "notify_default": ["@slack-handle"]
    }
  },
  "jira_config": {
    "issue_types": {
      "bug": "Bug",
      "improvement": "Improvement",
      "enhancement": "Story"
    },
    "epic_preference": "ask_per_session | always_blank | default_epic",
    "default_epic": "EPIC-KEY or null",
    "custom_labels": ["transcript-derived"],
    "priority_mapping": {
      "critical": "Highest",
      "high": "High",
      "medium": "Medium",
      "low": "Low"
    },
    "always_include_labels": true,
    "require_assignee": false
  },
  "last_updated": "YYYY-MM-DD"
}
```

### Example (GRC)

```json
{
  "context": "grc",
  "teams": {
    "Risk Management": {
      "keywords": ["risk dashboard", "kri", "bi", "visualization", "chart"],
      "description": "Risk dashboards, BI, visualizations",
      "jira_project": "GRC-RISK",
      "slack_channel": "#risk-mgmt-support",
      "notify_default": ["@risk-leads"]
    },
    "Workpapers": {
      "keywords": ["workpaper", "template", "review workflow"],
      "description": "Workpaper creation and review",
      "jira_project": "GRC-WP",
      "slack_channel": "#workpapers-support",
      "notify_default": []
    }
  },
  "jira_config": {
    "issue_types": { "bug": "Bug", "improvement": "Improvement" },
    "epic_preference": "ask_per_session",
    "default_epic": null,
    "custom_labels": ["transcript-derived"],
    "priority_mapping": {
      "critical": "Highest", "high": "High", "medium": "Medium", "low": "Low"
    },
    "always_include_labels": true,
    "require_assignee": false
  },
  "last_updated": "2025-04-27"
}
```

---

## Configuration Prompts

### Non-GRC Team Configuration Prompt

```
I need to understand your team structure for routing tickets.
Please list each team along with its focus area / keywords, and (optionally) the Jira project and Slack support channel.

Format:
- Team Name | focus areas/keywords | Jira project key | Slack channel

Example:
- Frontend Team | UI, UX, web, mobile | FE | #frontend-support
- Backend Team | APIs, databases, server | BE | #backend-support
- Platform Team | DevOps, deploy, infra | PLAT | #platform-support

I'll save this so we don't have to repeat it next time.
```

### First-Time Jira Setup

```
A few questions about your Jira workflow so I can save your preferences:

1. Issue types — what do you call them?
   - Defects/bugs → Bug? Defect? Other?
   - UX improvements → Improvement? Story? Task? Other?

2. Epic preference for this skill — pick one:
   - Ask me each session
   - Always leave blank
   - Use a default Epic (which one?)

3. Custom labels to always apply (besides transcript-derived)?

4. Priority mapping — what are your priority field values?
   - Critical → ?
   - High → ?
   - Medium → ?
   - Low → ?

I'll save these so the skill becomes faster next time.
```

### Saved Configuration Confirmation

```
Found saved configuration:

Context: [grc | custom]
Teams: [count] teams configured
Jira issue types: bug → [X], improvement → [Y]
Epic preference: [preference]
Custom labels: [labels]

Options:
- Keep as-is
- Update teams only
- Update Jira preferences only
- Reset everything
```

---

## Tagging Quick Reference

| Category | Values |
|----------|--------|
| Source | `transcript-derived`, `meeting-[type]` |
| Bug nature | `implementation-defect`, `regression`, `configuration-issue` |
| UX nature | `missing-feature`, `usability-improvement`, `design-enhancement` |
| Discovery | `user-reported`, `testing-found`, `analytics-identified`, `team-observed`, `error-logs`, `user-feedback`, `usability-testing` |

---

## Pre-Creation Validation Checklist

Run through this before creating any tickets:

```
Per-issue:
- [ ] Title is action-oriented and unambiguous
- [ ] Source quote is verbatim from the transcript
- [ ] Issue nature, discovery method, severity/impact are set (or marked TBD)
- [ ] Steps to reproduce are present (bugs only) — or noted as not captured
- [ ] Confidence is `confirmed`; `needs-confirmation` items have been resolved

Per-batch:
- [ ] Owning team mapped for every issue
- [ ] Jira project resolved from team config
- [ ] Issue type mapped from saved config
- [ ] Epic decision applied consistently
- [ ] Labels include source + nature + discovery + team
- [ ] Notify users distinguished: Jira usernames vs Slack display names
```

---

## Failure / Fallback Modes

| Situation | Action |
|-----------|--------|
| No transcript provided | STOP and request one — do not proceed |
| Date not in transcript | Ask user; do not default to today |
| Repro steps not in transcript | Mark `TBD — not captured in source` and ask user |
| No saved config | Defer Jira questions until Phase 4; defer team setup until Phase 1 step 3 |
| Jira MCP unavailable after setup attempt | Fall back to manual ticket templates and continue |
| Slack MCP unavailable | Output drafts with channel hints; remind user to post |
| Ambiguous issue (vague reference) | Mark `Confidence: needs-confirmation` and surface to user before creating ticket |
