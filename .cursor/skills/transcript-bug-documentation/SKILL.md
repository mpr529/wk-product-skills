---
name: transcript-bug-documentation
description: Extract bugs and UX issues from meeting transcripts or notes, collaborate with user to refine them, then create Jira tickets and draft Slack posts. Use when user mentions transcripts, meeting notes, bug documentation, UX cleanup, or wants to convert discussion points into trackable tickets.
---

# Transcript Bug Documentation

Extract bugs and UX issues from meeting transcripts or notes, refine them collaboratively, and create trackable tickets with proper team assignments.

## Workflow

### Phase 1: Gather Source Material

If transcript or meeting notes aren't provided:
- Ask user to upload or provide transcript/meeting notes
- Accept any format (text files, copied text, audio transcripts, etc.)

### Phase 2: Extract Issues

Analyze the source material and extract:
- **Bugs**: Functional issues, errors, broken features
- **UX Issues**: Usability problems, design inconsistencies, user friction points

Present findings in this editable format:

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

### Phase 4: Team Assignment

For each confirmed issue, confirm:
- **Owning Team**: Which team should handle this ticket?
- **Assignee**: Specific person to assign (if known)
- **Notify Users**: Who should be tagged in the ticket?

Present as:
```markdown
## Team Assignments
1. **[Issue Title]**
   - Team: [Team Name]
   - Assignee: [Username or "TBD"]
   - Notify: [@user1, @user2]
```

### Phase 5: Create Jira Tickets

For each confirmed issue:

1. **Determine Project**: Map team to appropriate Jira project
2. **Create Ticket** with:
   - **Title**: Clear, actionable summary
   - **Description**: Include original context from transcript
   - **Labels**: Add relevant tags (bug, ux, transcript-derived)
   - **Steps to Reproduce**: For bugs, include detailed reproduction steps
   - **Acceptance Criteria**: If provided by user

3. **Assign and Tag**:
   - Assign to specified user if provided
   - Comment on ticket tagging notification users
   - Include link back to source transcript/meeting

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

**Description**: 
Issue identified in [transcript source] on [date].

**Original Context**: 
> [Quote from transcript]

**Steps to Reproduce**:
1. [Step 1]
2. [Step 2] 
3. Expected: [Expected behavior]
4. Actual: [What actually happens]

**Additional Context**:
[Any relevant details from discussion]

**Source**: [Link to transcript/meeting notes if available]
```

### UX Issue Template
```
**Summary**: [Clear description of UX problem]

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

**Source**: [Link to transcript/meeting notes if available]
```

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