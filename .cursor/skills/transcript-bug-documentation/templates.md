# Quick Reference Templates

## Issue Extraction Template

```markdown
## Bugs Found
1. **[Brief Title]** - [Description from transcript]
   - Source quote: "[exact text from transcript]"
   - Severity: [Critical/High/Medium/Low]

## UX Issues Found  
1. **[Brief Title]** - [Description from transcript]
   - Source quote: "[exact text from transcript]"
   - Impact: [High/Medium/Low user impact]
```

## Team Assignment Template

```markdown
## Team Assignments
1. **[Issue Title]**
   - Team: [Team Name]
   - Assignee: [Username or "TBD"]
   - Notify: [@user1, @user2]
```

## Jira Bug Template

```markdown
**Title**: [Clear, actionable summary]

**Description**: 
Issue identified in [transcript source] on [date].

**Original Context**: 
> [Quote from transcript]

**Steps to Reproduce**:
1. [Step 1]
2. [Step 2] 
3. Expected: [Expected behavior]
4. Actual: [What actually happens]

**Priority**: [Critical/High/Medium/Low]
**Labels**: bug, transcript-derived
**Source**: [Link to transcript/meeting notes if available]
```

## Jira UX Issue Template

```markdown
**Title**: [Clear description of UX problem]

**Description**:
UX issue identified in [transcript source] on [date].

**User Impact**: 
[Description of how this affects users]

**Original Context**:
> [Quote from transcript]

**Current Behavior**:
[What users experience now]

**Desired Behavior**:
[What the improved experience should be]

**Acceptance Criteria**:
- [ ] [Criterion 1]
- [ ] [Criterion 2]

**Priority**: [High/Medium/Low]
**Labels**: ux, transcript-derived
**Source**: [Link to transcript/meeting notes if available]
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