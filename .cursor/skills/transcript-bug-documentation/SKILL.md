---
name: transcript-bug-documentation
description: Extract bugs and UX issues from meeting transcripts or notes, collaborate with user to refine them, then create Jira tickets and draft Slack posts. Use when user mentions transcripts, meeting notes, bug documentation, UX cleanup, or wants to convert discussion points into trackable tickets.
---

# Transcript Bug Documentation

Extract bugs and UX issues from meeting transcripts or notes, refine them collaboratively, and create trackable tickets with proper team assignments.

## Workflow

### Phase 1: Setup & Source Material

**Check Team Configuration**:
Determine team mapping approach:
- **GRC Context**: Use built-in GRC team mappings (see Team Mappings Configuration section)
- **Other Contexts**: Check for saved team configuration or prompt for setup

If no team configuration exists for non-GRC context:
```
I need to understand your team structure for proper ticket routing.
Please provide your teams and their focus areas:

Example format:
- Team Name: Responsibilities/keywords
- Frontend Team: UI, UX, web applications, mobile apps
- Backend Team: APIs, databases, server infrastructure
- Platform Team: DevOps, deployment, system reliability

I'll save this configuration for future use.
```

**Check Jira MCP Availability**:
Check if Jira MCP integration is available by looking for Jira tools in the MCP system.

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

**Check Saved Jira Configuration**:
Load any existing Jira preferences from local settings.

If saved Jira configuration exists:
```
✅ Found saved Jira configuration:
- Issue types: Bug for defects, Story for enhancements
- Default epic behavior: Ask for each session
- Custom labels: Always include team-specific tags

Is this configuration still accurate, or would you like to update it?
```

If no saved configuration exists, gather Jira setup preferences:
- **Issue Types**: "Do you use 'Bug' tickets for defects and 'Story'/'Improvement' tickets for enhancements, or do you have a different setup?"
- **Epic Assignment**: "How do you prefer to handle Epic assignment? Options: Always ask per session, Always leave blank, Use a default Epic, or Ask once and remember preference"
- **Custom Fields**: "Are there any custom fields or specific labels I should always include based on your team's workflow?"
- **Project Mapping**: "Do you have preferred Jira projects for different team types?"

**Save Configuration**: After user confirms setup, offer to save preferences:
```
Would you like me to save these Jira preferences for future transcript analysis sessions?
This will streamline the process next time.
```

For each confirmed issue, confirm:
- **Owning Team**: Which team should handle this ticket?
- **Issue Type**: Use saved preference or confirm per issue
- **Epic**: Link to specific Epic (based on saved epic preference)
- **Assignee**: Specific person to assign (if known)
- **Notify Users**: Who should be tagged in the ticket?

Present as:
```markdown
## Jira Configuration
- Issue types: [Bug for defects, Story for enhancements] or [User's custom setup]
- Epic for these tickets: [EPIC-123: Epic Name] or [None]
- Custom labels: [Always include saved labels]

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
- Use configured team mappings (GRC built-in or user-defined)
- Match issue keywords to team specializations
- Default to asking user directly for unclear ownership
- Flag cross-team issues that need coordination
- Save and reuse team configurations for consistency

### Jira Integration
- Use consistent labeling for transcript-derived tickets
- Include meeting/transcript date in ticket for tracking
- Link related tickets if multiple issues stem from same discussion
- Apply comprehensive tagging for better filtering and reporting
- Link to Epic when appropriate for tracking larger initiatives
- Distinguish between bug fixes (implementation defects) and improvements (new/enhanced functionality)
- Save and reuse Jira configuration preferences for consistency across sessions
- Support custom issue type mappings and workflow-specific requirements

### Communication
- Always tag @supportsquad in support channel posts
- Include priority/severity to help teams triage
- Provide enough context for team members who weren't in original discussion

## Team Mappings Configuration

### For GRC Context
Use these GRC team mappings for issue assignment:

- **Governance**: Policy management, compliance frameworks, governance workflows
- **Business Context (A9s) / Universe / Controls / Risks**: Risk assessment, control frameworks, business context management
- **Planning & Projects**: Project management, planning tools
- **Workpapers**: Workpaper creation, review workflows, templates
- **Evidence**: Evidence collection, documentation, audit trails
- **Reporting**: Report generation, analytics, data visualization
- **Risk Management**: Risk dashboards, visualizations, business intelligence
- **GRC AI**: AI/ML features, intelligent automation, predictive capabilities
- **Front End Enablement**: UI/UX, frontend infrastructure, design systems
- **Remediation**: Remediation workflows, tracking, resolution processes
- **Requests**: Request management, approval workflows, task coordination
- **Migration**: Data migration, system transitions, legacy system integration
- **GRC-Centric Library Documentation**: Component library, documentation, shared resources

### For Other Contexts
If not working in GRC context, configure team mappings:

1. **First-time Setup**: Ask user for their team structure
   ```
   I need to understand your team structure for proper ticket routing.
   Please provide your team names and their focus areas:
   
   Example:
   - Frontend Team: UI/UX, web applications, mobile apps
   - Backend Team: APIs, databases, server infrastructure  
   - Platform Team: DevOps, deployment, system reliability
   ```

2. **Save Configuration**: Store team mappings in local skill settings
   ```json
   {
     "teams": {
       "Frontend Team": ["ui", "ux", "web", "mobile", "frontend"],
       "Backend Team": ["api", "database", "server", "backend"], 
       "Platform Team": ["devops", "deployment", "infrastructure"]
     }
   }
   ```

3. **Reuse Settings**: Load saved team mappings for subsequent uses
   - Check for existing team configuration
   - Ask user to confirm/update if teams have changed
   - Add new teams as needed without losing existing mappings

### Dynamic Team Assignment
When assigning issues to teams:
1. **Match Keywords**: Use issue descriptions to suggest appropriate teams
2. **User Confirmation**: Always confirm team assignments with user
3. **Cross-team Issues**: Flag issues that may require coordination between multiple teams
4. **Unknown Issues**: Default to asking user directly for unclear assignments