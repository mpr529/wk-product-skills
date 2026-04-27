# Transcript Bug Documentation Examples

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
   - Severity: High

2. **Password reset emails bouncing for Gmail users**
   - Source quote: "the password reset emails are bouncing for Gmail users. We've had 15 support tickets this week"
   - Severity: Critical

## UX Issues Found  
1. **Inconsistent checkout button placement**
   - Source quote: "the button placement is inconsistent. Sometimes it's at the top, sometimes at the bottom of the form"
   - Impact: Medium user impact

2. **Users can't find Complete Order button in checkout**
   - Source quote: "Multiple users mentioned they couldn't find the 'Complete Order' button"
   - Impact: High user impact
```

## Sample Team Assignment

### After User Refinement
```markdown
## Team Assignments
1. **Checkout button disappears on mobile for orders >$200**
   - Team: Frontend Team
   - Assignee: mike.johnson
   - Notify: [@sarah.pm, @lisa.ux]

2. **Password reset emails bouncing for Gmail users**
   - Team: Backend Team  
   - Assignee: TBD
   - Notify: [@support-team, @sarah.pm]

3. **Inconsistent checkout button placement**
   - Team: Design Team
   - Assignee: lisa.ux
   - Notify: [@mike.johnson, @frontend-team]
```

## Sample Jira Tickets

### Bug Ticket Example
```
Title: Checkout button disappears on mobile for orders over $200

Description:
Issue identified in Product Review meeting on April 15, 2024.

Original Context:
> "the button disappears on mobile when the cart total is over $200. I've seen it in our error logs" - Mike (Engineering)

Steps to Reproduce:
1. Access checkout page on mobile device
2. Add items to cart totaling over $200
3. Proceed to checkout form
4. Expected: "Complete Order" button should be visible
5. Actual: Button is not displayed/accessible

Additional Context:
- Issue appears in error logs
- Affecting user conversion in checkout flow
- Related to UX issue about button placement inconsistency

Priority: High
Labels: bug, mobile, checkout, transcript-derived

Source: Product Review meeting - April 15, 2024
```

### UX Issue Ticket Example  
```
Title: Checkout button placement is inconsistent across checkout flow

Description:
UX issue identified in Product Review meeting on April 15, 2024.

User Impact: 
Users report difficulty finding the "Complete Order" button, suggesting placement inconsistency is causing confusion and potential conversion loss.

Original Context:
> "the button placement is inconsistent. Sometimes it's at the top, sometimes at the bottom of the form" - Lisa (UX)
> "Multiple users mentioned they couldn't find the 'Complete Order' button" - Sarah (PM)

Current Behavior:
Complete Order button appears in different locations depending on page state/screen

Desired Behavior:
Consistent, prominent placement of Complete Order button throughout checkout flow

Acceptance Criteria:
- [ ] Audit all checkout pages for button placement
- [ ] Establish consistent placement pattern  
- [ ] Update design system guidelines
- [ ] Implement changes across all checkout pages
- [ ] Validate with user testing

Priority: Medium
Labels: ux, checkout, design-system, transcript-derived

Source: Product Review meeting - April 15, 2024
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