# Quick Reference Templates

## Issue Extraction Template

```markdown
## Bugs Found
1. **[Brief Title]** - [Description from transcript]
   - Source quote: "[exact text from transcript]"
   - Issue nature: [Implementation defect/Regression/Configuration issue]
   - Discovery method: [User report/Testing/Error logs/Live observation]
   - Severity: [Critical/High/Medium/Low]
   - Context: [How this came up in the discussion]

## UX Issues Found  
1. **[Brief Title]** - [Description from transcript]
   - Source quote: "[exact text from transcript]"
   - Issue nature: [Missing feature/Design improvement/Usability enhancement]
   - Discovery method: [User feedback/Analytics/Usability testing/Team observation]
   - Impact: [High/Medium/Low user impact]
   - Context: [How this came up in the discussion]
```

## Jira Configuration & Team Assignment Template

```markdown
## Jira Configuration
- Issue types: [Bug for defects, Story for enhancements] or [User's custom setup]
- Epic for these tickets: [EPIC-123: Epic Name] or [None]

## Team Assignments
1. **[Issue Title]**
   - Team: [Team Name]
   - Issue Type: [Bug/Story/Improvement/Custom]
   - Epic: [EPIC-123] or [None]
   - Assignee: [Username or "TBD"]
   - Notify: [@user1, @user2]
```

## Jira Bug Template

```markdown
**Title**: [Clear, actionable summary]

**Issue Type**: Bug
**Epic Link**: [EPIC-123] or [None]

**Description**: 
Implementation defect identified in [transcript source] on [date].

**Discovery Context**:
[How this issue was identified - user report, testing, error logs, live observation, etc.]

**Original Context**: 
> [Quote from transcript]
> 
> Discussion context: [How this came up in the meeting/conversation]

**Steps to Reproduce**:
1. [Step 1]
2. [Step 2] 
3. Expected: [Expected behavior]
4. Actual: [What actually happens]

**Labels**: 
- transcript-derived
- implementation-defect
- [discovery-method: user-reported/testing-found/error-logs/etc.]
- [severity-level]
- [team-specific-labels]

**Source**: [Link to transcript/meeting notes if available]
```

## Jira UX Issue Template (Story/Improvement)

```markdown
**Title**: [Clear description of UX improvement needed]

**Issue Type**: Story/Improvement
**Epic Link**: [EPIC-123] or [None]

**Description**:
UX enhancement identified in [transcript source] on [date].

**Discovery Context**:
[How this issue was identified - user feedback, analytics, usability testing, team observation, etc.]

**User Impact**: 
[Description of how this affects users and business value]

**Original Context**:
> [Quote from transcript]
> 
> Discussion context: [How this came up in the meeting/conversation]

**Current Behavior**:
[What users experience now]

**Desired Behavior**:
[What the improved experience should be]

**Acceptance Criteria**:
- [ ] [Criterion 1]
- [ ] [Criterion 2]
- [ ] [Criterion 3]

**Labels**: 
- transcript-derived
- [missing-feature/usability-improvement/design-enhancement]
- [discovery-method: user-feedback/analytics/testing/team-observed]
- [impact-level]
- [team-specific-labels]

**Source**: [Link to transcript/meeting notes if available]
```

## Team Configuration Templates

### GRC Team Quick Reference
```markdown
**Available GRC Teams:**
- Governance: Policy management, compliance frameworks
- Business Context (A9s) / Universe / Controls / Risks: Risk assessment, control frameworks  
- Planning & Projects: Project management, planning tools
- Workpapers: Workpaper creation, review workflows
- Evidence: Evidence collection, audit trails
- Reporting: Report generation, analytics
- Risk Management: Risk dashboards, BI, visualizations
- GRC AI: AI/ML features, intelligent automation
- Front End Enablement: UI/UX, frontend infrastructure
- Remediation: Remediation workflows, tracking
- Requests: Request management, approval workflows
- Migration: Data migration, system transitions
- GRC-Centric Library Documentation: Component library, docs
```

### Non-GRC Team Configuration Prompt
```markdown
I need to understand your team structure for proper ticket routing.
Please provide your teams and their focus areas:

Format: Team Name: Responsibilities/focus areas

Example:
- Frontend Team: UI, UX, web applications, mobile apps
- Backend Team: APIs, databases, server infrastructure  
- Platform Team: DevOps, deployment, system reliability
- QA Team: Testing, quality assurance, automation
- Data Team: Analytics, data engineering, reporting

I'll save this configuration for future use.
```

### Jira Configuration Prompts

#### First-Time Jira Setup
```markdown
I need to understand your Jira workflow preferences:

**Issue Types:**
- Do you use 'Bug' for defects and 'Story' for enhancements?
- Or do you have custom issue types? (e.g., 'Defect', 'Improvement', 'Task')

**Epic Assignment:**
How should I handle Epic linking?
- Always ask for Epic per session
- Always leave Epic blank  
- Use a default Epic when available
- Ask once per session and remember

**Custom Labels/Fields:**
- Are there standard labels I should always include?
- Any required custom fields for your workflow?
- Team-specific tags or categories?

**Project Mapping:**
- Do different teams use specific Jira projects?
- Should I map teams to projects automatically?

I'll save these preferences for future transcript analysis sessions.
```

#### Saved Configuration Confirmation
```markdown
✅ Found saved Jira configuration:
- Issue types: [Saved mapping]
- Epic preference: [Saved preference] 
- Custom labels: [Saved labels]
- Project mapping: [Saved mappings]

Is this configuration still accurate? 
Options: Keep current, Update specific settings, Reset all settings
```

### Configuration Storage Template
```json
{
  "transcript_bug_skill_config": {
    "teams": {
      "Frontend Team": {
        "keywords": ["ui", "ux", "web", "mobile", "frontend", "react", "css"],
        "description": "UI, UX, web applications, mobile apps",
        "jira_project": "FE"
      },
      "Backend Team": {
        "keywords": ["api", "database", "server", "backend", "endpoint"],
        "description": "APIs, databases, server infrastructure",
        "jira_project": "BE"
      },
      "Platform Team": {
        "keywords": ["devops", "deployment", "infrastructure", "ci/cd", "docker"],
        "description": "DevOps, deployment, system reliability", 
        "jira_project": "PLAT"
      }
    },
    "jira_config": {
      "issue_types": {
        "bug": "Bug",
        "improvement": "Story",
        "enhancement": "Story"
      },
      "epic_preference": "ask_per_session",
      "custom_labels": [
        "transcript-derived",
        "team-reviewed"
      ],
      "default_fields": {
        "priority_mapping": {
          "critical": "Critical", 
          "high": "High",
          "medium": "Medium",
          "low": "Low"
        }
      },
      "always_include_labels": true,
      "require_assignee": false
    },
    "last_updated": "2024-04-27"
  }
}
```

## Enhanced Tagging Quick Reference

### Source Tags
- `transcript-derived`, `meeting-[type]`

### Issue Nature Tags
- `implementation-defect`, `regression`, `configuration-issue`
- `missing-feature`, `usability-improvement`, `design-enhancement`

### Discovery Method Tags  
- `user-reported`, `testing-found`, `analytics-identified`, `team-observed`, `error-logs`

## Jira MCP Setup Checklist

### Initial Setup Checks
```markdown
- [ ] Check if Jira MCP tools are available
- [ ] Load saved team configuration (if exists)
- [ ] Load saved Jira preferences (if exists)  
- [ ] If no saved config: prompt for team and Jira setup
- [ ] If MCP available: proceed to automated ticket creation
- [ ] If MCP not available: offer setup assistance vs manual templates
```

### MCP Setup Requirements
```markdown
**Information Needed:**
- [ ] Jira instance URL (https://company.atlassian.net)
- [ ] User email for Jira account  
- [ ] API token (created at id.atlassian.com/manage-profile/security/api-tokens)
- [ ] Project keys where tickets should be created
- [ ] Permissions verification (can create tickets, assign users)

**Configuration Steps:**
- [ ] Install/configure Jira MCP server
- [ ] Test connection with simple query
- [ ] Verify project access and permissions
- [ ] Test ticket creation in sandbox project (if available)
```

### Manual Creation Alternative
```markdown
**When MCP not available:**
- [ ] Generate complete ticket templates with all fields
- [ ] Format descriptions for copy-paste into Jira UI
- [ ] Provide field-by-field instructions
- [ ] Include post-creation steps (assignments, comments, tags)
- [ ] Offer follow-up assistance for complex tickets
```

## Configuration Management

### Configuration Update Options
```markdown
**Configuration Update Menu:**
1. Update team mappings only
2. Update Jira preferences only  
3. Add new teams without changing Jira settings
4. Reset all configuration and start fresh
5. Export configuration for sharing with teammates

Which would you like to modify?
```

### Configuration Validation
```markdown
**Before saving configuration, verify:**
- [ ] Team names match your organization
- [ ] Jira issue types match your instance
- [ ] Project keys are valid and accessible
- [ ] Epic preferences align with team workflow
- [ ] Custom labels follow naming conventions
- [ ] Priority mappings match Jira settings
```

## Slack Post Template

```markdown
📋 **New ticket from [meeting/transcript source]**: [Ticket Title]
🎫 **Jira**: [TICKET-123]

**Issue**: [Brief description]
**Priority**: [Priority level]
**Context**: Identified in [meeting name/date]

@supportsquad 

**Assignee**: [Username or "needs assignment"]
```

## User Confirmation Checklist

Use this to confirm details before ticket creation:

```markdown
## Pre-Ticket Creation Checklist

### Issue Details Confirmed
- [ ] Issue title is clear and actionable
- [ ] Description includes sufficient context
- [ ] Severity/priority is appropriate
- [ ] Steps to reproduce are detailed (for bugs)

### Team Assignment Confirmed  
- [ ] Owning team is correct
- [ ] Assignee is specified or marked TBD
- [ ] Notification users are identified
- [ ] Jira project is confirmed

### Ready for Creation
- [ ] All required fields have been gathered
- [ ] User has approved the issue details
- [ ] Support post content is ready
```