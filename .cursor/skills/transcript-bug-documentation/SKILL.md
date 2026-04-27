---
name: transcript-bug-documentation
description: Extract bugs and UX issues from meeting transcripts or notes, collaborate with user to refine them, then create Jira tickets and draft Slack posts. Use when user mentions transcripts, meeting notes, bug documentation, UX cleanup, or wants to convert discussion points into trackable tickets.
---

# Transcript Bug Documentation

Extract bugs and UX issues from meeting transcripts or notes, refine them collaboratively, and create trackable tickets with proper team assignments.

## Workflow

### Phase 1: Setup & Source Material

**Check Jira MCP Availability**:
First, check if Jira MCP integration is available by looking for Jira tools in the MCP system.

If Jira MCP is not available:
- Prompt user: "To streamline ticket creation, I recommend setting up Jira MCP integration. This allows me to create tickets directly rather than just providing templates."
- Offer to help: "Would you like me to guide you through setting up Jira MCP, or would you prefer to create tickets manually from the templates I'll provide?"
- If user wants setup help, provide step-by-step Jira MCP configuration guidance
- If user prefers manual creation, note this for later phases and focus on comprehensive templates

**Gather Source Material**:
If transcript or meeting notes aren't provided:
- Ask user to upload or provide transcript/meeting notes
- Accept any format (text files, copied text, audio transcripts, etc.)

### Phase 2: Extract Issues

Analyze the source material and extract:
- **Bugs**: Functional issues, errors, broken features, implementation defects
- **UX Issues**: Usability problems, design inconsistencies, user friction points, missing features

For each issue, determine:
- **Issue Nature**: Implementation bug/defect vs. improvement/enhancement vs. missing functionality
- **Discovery Method**: How it was identified (user report, testing, observation, etc.)
- **Context**: Meeting discussion context that led to identification

Present findings in this editable format:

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

### Phase 3: Collaborative Refinement

Present the list to user with:
- "Please review and edit this list. Add, remove, or modify any items."
- "Would you like to add solutions and acceptance criteria now, or defer ideation until later?"

If user chooses to add solutions:

```markdown
## [Issue Title]
- **Problem**: [Description]
- **Proposed Solution**: [User's solution]
- **Acceptance Criteria**:
  - [ ] [Criterion 1]
  - [ ] [Criterion 2]
- **Steps to Reproduce** (for bugs):
  1. [Step 1]
  2. [Step 2]
```

### Phase 4: Jira Configuration & Team Assignment

First, confirm the user's Jira setup:
- **Issue Types**: "Do you use 'Bug' tickets for defects and 'Story'/'Improvement' tickets for enhancements, or do you have a different setup?"
- **Epic Assignment**: "Should any of these tickets be linked to a specific Epic? (This can be left blank if no Epic applies)"
- **Custom Fields**: "Are there any custom fields or specific labels I should include based on your team's workflow?"

For each confirmed issue, confirm:
- **Owning Team**: Which team should handle this ticket?
- **Issue Type**: Bug vs Story/Improvement vs Custom type
- **Epic**: Link to specific Epic (optional)
- **Assignee**: Specific person to assign (if known)
- **Notify Users**: Who should be tagged in the ticket?

Present as:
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

### Phase 5: Create Jira Tickets

**If Jira MCP is Available**:
Use MCP tools to create tickets directly:

1. **Determine Project**: Map team to appropriate Jira project
2. **Create Ticket via MCP** with:
   - **Title**: Clear, actionable summary
   - **Issue Type**: As confirmed in Phase 4
   - **Epic Link**: Link to specified Epic (if provided)
   - **Description**: Include original context from transcript
   - **Labels**: Comprehensive tagging system (see Enhanced Tagging System below)
   - **Steps to Reproduce**: For bugs, include detailed reproduction steps
   - **Acceptance Criteria**: If provided by user
   - **Assignee**: Set to specified user if provided

3. **Add Comments via MCP**:
   - Tag notification users in ticket comments
   - Include link back to source transcript/meeting
   - Reference discovery context from transcript

**If Jira MCP is Not Available**:
Provide detailed ticket creation templates:

1. **Generate Complete Ticket Details**: Use templates below with all fields populated
2. **Provide Copy-Paste Ready Format**: Format descriptions for easy copying into Jira UI
3. **Include Manual Steps**: Guide user through creating each ticket with specific field values
4. **Suggest Follow-up Actions**: Recommend tagging users manually after ticket creation

### Phase 6: Draft Support Posts

Create Slack post drafts for each team's support channel:

```markdown
## [Team] Support Channel Post

📋 **New ticket from [meeting/transcript source]**: [Ticket Title]
🎫 **Jira**: [TICKET-123]

**Issue**: [Brief description]
**Priority**: [Priority level]
**Context**: Identified in [meeting name/date]

@supportsquad 

**Assignee**: [Username or "needs assignment"]
[Optional: @mention specific team members if flagged for notification]
```

Present all drafts to user with:
- "Here are the support channel post drafts. Please post these in the correct Slack channels for each team:"
- List appropriate channel for each team if known
- If Slack MCP is available, offer to post directly

## Output Templates

### Bug Ticket Template
```
**Summary**: [Concise problem statement]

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

**Additional Context**:
[Any relevant details from discussion]

**Source**: [Link to transcript/meeting notes if available]
```

### UX Issue Template (Story/Improvement)
```
**Summary**: [Clear description of UX improvement needed]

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

## Jira MCP Setup Guide

If Jira MCP is not available and user wants setup assistance, provide guidance:

### Prerequisites Check
1. **Jira Access**: Confirm user has Jira instance URL and credentials
2. **API Token**: Guide user to create Jira API token in their account settings
3. **Project Access**: Verify user has permission to create tickets in target projects

### MCP Configuration Steps
1. **Install Jira MCP Server**: Provide installation command or guide to Jira MCP documentation
2. **Configuration File**: Help create configuration with:
   - Jira instance URL
   - Username/email
   - API token
   - Default project mappings

### Example Configuration Template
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

### Testing Setup
- Guide user to test MCP connection
- Help troubleshoot common authentication issues
- Verify ticket creation permissions

### Fallback Support
If MCP setup fails or user prefers manual process:
- Provide comprehensive templates (as shown above)
- Include field-by-field guidance for Jira UI
- Offer to format ticket details for easy copy/paste

## Enhanced Tagging System

### Source Tags
- `transcript-derived`: All tickets created from transcript analysis
- `meeting-[type]`: Specific meeting type (e.g., `meeting-standup`, `meeting-retro`, `meeting-planning`)

### Issue Nature Tags
- `implementation-defect`: Bug in existing functionality that was supposed to work
- `regression`: Previously working feature that broke
- `configuration-issue`: Setup or deployment problem
- `missing-feature`: Functionality that was never built but is needed
- `usability-improvement`: Enhancement to make existing features more user-friendly
- `design-enhancement`: Visual or interaction design improvements

### Discovery Method Tags
- `user-reported`: Issue identified through user feedback, support tickets, or complaints
- `testing-found`: Discovered during QA, manual testing, or automated test failures
- `analytics-identified`: Found through data analysis, user behavior, or metrics
- `team-observed`: Noticed by team members during development or meetings
- `error-logs`: Identified through system logs, error monitoring, or alerts

### Priority/Impact Tags
- Use team's standard severity/priority labels
- Consider business impact and user experience impact separately
- Tag with urgency indicators if discussed in transcript

## Best Practices

### Issue Extraction
- Include exact quotes from source material for context
- Distinguish between confirmed bugs vs. potential improvements
- Preserve original language when possible for authenticity
- Note if issue needs investigation vs. confirmed reproduction

### Team Routing
- Map common issue types to appropriate teams
- Default to product/engineering for unclear ownership
- Flag cross-team issues that need coordination

### Jira Integration
- Use consistent labeling for transcript-derived tickets
- Include meeting/transcript date in ticket for tracking
- Link related tickets if multiple issues stem from same discussion
- Apply comprehensive tagging for better filtering and reporting
- Link to Epic when appropriate for tracking larger initiatives
- Distinguish between bug fixes (implementation defects) and improvements (new/enhanced functionality)

### Communication
- Always tag @supportsquad in support channel posts
- Include priority/severity to help teams triage
- Provide enough context for team members who weren't in original discussion

## Common Team Mappings

- **Frontend Issues**: Web/Mobile team
- **Backend/API Issues**: Backend/Platform team  
- **Data Issues**: Data Engineering team
- **UX/Design Issues**: Design/UX team
- **Performance Issues**: Platform/DevOps team
- **Security Issues**: Security team