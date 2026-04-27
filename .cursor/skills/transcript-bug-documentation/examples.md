# Transcript Bug Documentation Examples

## Team Configuration Flow

### GRC Context Setup
```
✅ GRC context detected - using built-in team mappings:
📋 Available teams: Governance, Business Context, Planning & Projects, Workpapers, 
   Evidence, Reporting, Risk Management, GRC AI, Front End Enablement, 
   Remediation, Requests, Migration, GRC-Centric Library Documentation
🎯 Ready to analyze transcript and assign issues to appropriate GRC teams.
```

### Non-GRC Context Setup
```
🔧 Team configuration needed. Please provide your team structure:

Example format:
- Frontend Team: UI, UX, web applications, mobile apps  
- Backend Team: APIs, databases, server infrastructure
- Platform Team: DevOps, deployment, system reliability
- QA Team: Testing, quality assurance, automation

I'll save this configuration for future transcript analysis sessions.
```

### Saved Configuration Loading
```
✅ Found saved configuration:

Teams:
- Frontend Team: UI, UX, web applications, mobile apps
- Backend Team: APIs, databases, server infrastructure  
- Platform Team: DevOps, deployment, system reliability

Jira Settings:
- Issue types: Bug for defects, Story for enhancements
- Epic preference: Ask per session
- Custom labels: transcript-derived, team-reviewed
- Project mapping: Teams auto-mapped to projects

Is this configuration still accurate? You can update teams, Jira settings, or keep as-is.
```

### First-Time Jira Configuration
```
I need to understand your Jira workflow preferences:

**Issue Types:** Do you use 'Bug' for defects and 'Story' for enhancements, or custom types?
User: "We use 'Bug' for defects, 'Improvement' for UX enhancements, and 'Story' for new features"

**Epic Assignment:** How should I handle Epic linking?
User: "Always ask per session - our Epics change frequently"

**Custom Labels:** Standard labels to always include?
User: "Always add 'transcript-derived' and our team name as labels"

**Project Mapping:** Different teams use specific projects?
User: "Frontend uses 'FE', Backend uses 'BE', Platform uses 'PLAT'"

✅ I'll save these Jira preferences for future sessions.
```

## Jira MCP Setup Flow

### MCP Available Flow
```
✅ Jira MCP detected - I can create tickets directly for you.
📋 Found these Jira projects: GRC-CORE, GRC-UI, GRC-PLATFORM
🎫 Ready to create tickets automatically after we review the issues.
```

### MCP Not Available Flow
```
❌ Jira MCP not detected. I can help in two ways:

Option 1: Set up Jira MCP for direct ticket creation
- I'll guide you through connecting your Jira instance
- Requires your Jira URL and API token
- Enables automatic ticket creation and user assignment

Option 2: Generate detailed templates for manual creation
- I'll provide copy-paste ready ticket descriptions
- Include all field values formatted for Jira UI
- You create tickets manually but with complete details

Which would you prefer?
```

## Sample Source Material Processing

### Example Meeting Transcript
```
Meeting: Product Review - Q2 2024
Date: April 15, 2024
Attendees: Sarah (PM), Mike (Engineering), Lisa (UX)

Sarah: The user feedback is showing people are really confused by the checkout flow. Multiple users mentioned they couldn't find the "Complete Order" button.

Mike: That's actually a bug - the button disappears on mobile when the cart total is over $200. I've seen it in our error logs.

Lisa: Even when it works, the button placement is inconsistent. Sometimes it's at the top, sometimes at the bottom of the form.

Sarah: Also, the password reset emails are bouncing for Gmail users. We've had 15 support tickets this week.

Mike: Yeah, that's the SPF record issue we discussed last month. Still not fixed.
```

### Extracted Issues Output
```markdown
## Bugs Found
1. **Checkout button disappears on mobile for orders >$200** 
   - Source quote: "the button disappears on mobile when the cart total is over $200. I've seen it in our error logs"
   - Issue nature: Implementation defect
   - Discovery method: Error logs
   - Severity: High
   - Context: Engineering team reported this during discussion of checkout conversion issues

2. **Password reset emails bouncing for Gmail users**
   - Source quote: "the password reset emails are bouncing for Gmail users. We've had 15 support tickets this week"
   - Issue nature: Configuration issue
   - Discovery method: User reports
   - Severity: Critical
   - Context: Support team escalated during weekly metrics review - SPF record problem

## UX Issues Found  
1. **Inconsistent checkout button placement**
   - Source quote: "the button placement is inconsistent. Sometimes it's at the top, sometimes at the bottom of the form"
   - Issue nature: Design enhancement
   - Discovery method: Team observation
   - Impact: Medium user impact
   - Context: UX team noted this while discussing user feedback patterns

2. **Users can't find Complete Order button in checkout**
   - Source quote: "Multiple users mentioned they couldn't find the 'Complete Order' button"
   - Issue nature: Usability improvement
   - Discovery method: User feedback
   - Impact: High user impact
   - Context: PM reported pattern from multiple user interviews and support tickets
```

## Sample Team Assignment

### After User Refinement (GRC Context with Saved Config)
```markdown
## Jira Configuration (Using Saved Settings)
- Issue types: Bug for defects, Improvement for UX, Story for features
- Epic for these tickets: GRC-UI-45: User Experience Optimization Q2
- Custom labels: transcript-derived, grc-team (auto-applied)
- Projects: GRC-CORE (default), GRC-UI (frontend issues)

## Team Assignments
1. **Risk dashboard charts not loading for users with >100 entities**
   - Team: Risk Management
   - Project: GRC-CORE
   - Issue Type: Bug (implementation defect)
   - Epic: GRC-UI-45
   - Assignee: mike.johnson
   - Auto Labels: transcript-derived, risk-management-team
   - Notify: [@sarah.pm, @analytics-team]

2. **Control mapping interface confusing for new users**
   - Team: Business Context (A9s) / Universe / Controls / Risks
   - Project: GRC-UI
   - Issue Type: Improvement (UX enhancement per saved config)
   - Epic: GRC-UI-45
   - Assignee: TBD
   - Auto Labels: transcript-derived, business-context-team
   - Notify: [@ux-team, @training-team]

3. **Workpaper template selector missing search functionality**
   - Team: Workpapers
   - Project: GRC-CORE
   - Issue Type: Story (new feature per saved config)
   - Epic: None
   - Assignee: lisa.ux
   - Auto Labels: transcript-derived, workpapers-team
   - Notify: [@workpapers-team, @front-end-enablement]
```

### Non-GRC Team Assignment Example
```markdown
## Jira Configuration
- Issue types: Bug for defects, Story for enhancements  
- Epic for these tickets: CHECKOUT-45: Checkout Flow Optimization Q2

## Team Assignments
1. **Checkout button disappears on mobile for orders >$200**
   - Team: Frontend Team
   - Issue Type: Bug
   - Epic: CHECKOUT-45
   - Assignee: mike.johnson
   - Notify: [@sarah.pm, @lisa.ux]

2. **Password reset emails bouncing for Gmail users**
   - Team: Backend Team  
   - Issue Type: Bug
   - Epic: None
   - Assignee: TBD
   - Notify: [@support-team, @sarah.pm]
```

## Sample Jira Tickets

### Bug Ticket Example
```
Title: Checkout button disappears on mobile for orders over $200

Issue Type: Bug
Epic Link: CHECKOUT-45: Checkout Flow Optimization Q2

Description:
Implementation defect identified in Product Review meeting on April 15, 2024.

Discovery Context:
Engineering team noticed this issue through error logs during checkout conversion analysis.

Original Context:
> "the button disappears on mobile when the cart total is over $200. I've seen it in our error logs" - Mike (Engineering)
> 
> Discussion context: Came up during review of checkout conversion metrics where team was investigating drop-off points.

Steps to Reproduce:
1. Access checkout page on mobile device
2. Add items to cart totaling over $200
3. Proceed to checkout form
4. Expected: "Complete Order" button should be visible
5. Actual: Button is not displayed/accessible

Labels:
- transcript-derived
- implementation-defect
- error-logs
- high-severity
- mobile
- checkout

Additional Context:
- Issue appears in error logs
- Affecting user conversion in checkout flow
- Related to UX issue about button placement inconsistency

Source: Product Review meeting - April 15, 2024
```

### UX Issue Ticket Example  
```
Title: Standardize checkout button placement for consistent user experience

Issue Type: Story
Epic Link: CHECKOUT-45: Checkout Flow Optimization Q2

Description:
UX enhancement identified in Product Review meeting on April 15, 2024.

Discovery Context:
Design team and PM identified this pattern through user feedback analysis and team observation during checkout flow review.

User Impact: 
Users report difficulty finding the "Complete Order" button, suggesting placement inconsistency is causing confusion and potential conversion loss. This impacts checkout completion rates and user satisfaction.

Original Context:
> "the button placement is inconsistent. Sometimes it's at the top, sometimes at the bottom of the form" - Lisa (UX)
> "Multiple users mentioned they couldn't find the 'Complete Order' button" - Sarah (PM)
> 
> Discussion context: Emerged during analysis of user interview feedback and support ticket patterns related to checkout abandonment.

Current Behavior:
Complete Order button appears in different locations depending on page state/screen

Desired Behavior:
Consistent, prominent placement of Complete Order button throughout checkout flow

Acceptance Criteria:
- [ ] Audit all checkout pages for button placement
- [ ] Establish consistent placement pattern based on design system  
- [ ] Update design system guidelines for button placement
- [ ] Implement changes across all checkout pages
- [ ] Validate with user testing

Labels:
- transcript-derived
- design-enhancement
- user-feedback
- medium-impact
- checkout
- design-system

Source: Product Review meeting - April 15, 2024
```

## Jira MCP Setup Example

### User Chooses MCP Setup
```
Great! Let's set up Jira MCP. I need a few details:

1. **Jira Instance URL**: What's your Jira URL? (e.g., https://yourcompany.atlassian.net)
2. **API Token**: You'll need to create an API token:
   - Go to https://id.atlassian.com/manage-profile/security/api-tokens
   - Click "Create API token"
   - Give it a name like "Cursor MCP Integration"
   - Copy the token (you won't see it again)

3. **Projects**: Which Jira projects should I have access to for creating tickets?

Once you have those details, I'll help you configure the MCP connection.
```

### User Prefers Manual Creation
After ticket review, provide formatted output:

```
## Manual Ticket Creation Guide

### Ticket 1: FRONTEND Project
**Create New Bug Ticket**
- Project: FRONTEND
- Issue Type: Bug  
- Epic Link: CHECKOUT-45
- Summary: `Checkout button disappears on mobile for orders over $200`

**Description (copy this exactly):**
```
Implementation defect identified in Product Review meeting on April 15, 2024.

Discovery Context:
Engineering team noticed this issue through error logs during checkout conversion analysis.

[... full template content ...]
```

**Labels to add:** 
`transcript-derived`, `implementation-defect`, `error-logs`, `high-severity`, `mobile`, `checkout`

**Assignee:** mike.johnson

**After creation:**
- Comment tagging @sarah.pm and @lisa.ux
- Include link to meeting notes if available
```

## Sample Slack Posts

### Frontend Team Support Channel
```markdown
📋 **New ticket from Product Review meeting**: Checkout button disappears on mobile for orders over $200
🎫 **Jira**: FRONT-1234

**Issue**: Complete Order button not visible on mobile when cart total >$200
**Priority**: High
**Context**: Identified in Product Review meeting (April 15) - already showing up in error logs

@supportsquad 

**Assignee**: @mike.johnson
CC: @sarah.pm @lisa.ux for visibility
```

### Backend Team Support Channel
```markdown
📋 **New ticket from Product Review meeting**: Password reset emails bouncing for Gmail users  
🎫 **Jira**: BACK-5678

**Issue**: SPF record configuration causing email delivery failures
**Priority**: Critical  
**Context**: 15 support tickets this week, identified in Product Review meeting (April 15)

@supportsquad

**Assignee**: needs assignment
CC: @support-team @sarah.pm
```

## Edge Cases and Variations

### Minimal Information Available
When transcript has limited detail:
```markdown
## Issues Found (Investigation Needed)
1. **Login issues mentioned**
   - Source quote: "users are having trouble logging in"
   - Note: Requires follow-up for specifics
   - Severity: TBD
```

### Cross-Team Issues
```markdown  
1. **API response slow causing frontend timeouts**
   - Team: Backend Team (primary), Frontend Team (secondary)
   - Assignee: TBD  
   - Notify: [@platform-team, @frontend-lead]
   - Note: Requires coordination between teams
```

### User Requests No Jira Integration
If user prefers other tools or manual creation:
```markdown
## Issue Summary for Manual Ticket Creation

**Issue 1**: [Description]
- Team: [Team Name]
- Priority: [Priority]
- Template: [Provide formatted description ready to copy/paste]

**Issue 2**: [Description]  
- Team: [Team Name]
- Priority: [Priority]
- Template: [Provide formatted description ready to copy/paste]
```