# TERM1NUS AUDIT TOOLKIT
## Comprehensive App Audit & Fix Tools

---

## 🔍 AUDIT CHECKLISTS

### 1. FUNCTIONAL AUDIT

#### Authentication & Onboarding
- [ ] User registration works
- [ ] Email verification works
- [ ] Login works (email/password + Google OAuth)
- [ ] Password reset works
- [ ] Onboarding flow completes successfully
- [ ] User data persists correctly
- [ ] Logout works and redirects properly

#### Projects
- [ ] Create project with/without client
- [ ] Edit project details
- [ ] Delete project
- [ ] Project limits enforced (Pawn=1, Knight=5, Queen=∞)
- [ ] Project status changes work
- [ ] Client association works

#### Scope Snapshots
- [ ] Create snapshot from template
- [ ] Edit included/excluded items
- [ ] Send snapshot to client
- [ ] Track acknowledgment
- [ ] Track signature
- [ ] PDF generation works
- [ ] Delete snapshot

#### Requests
- [ ] Manual request logging
- [ ] Email forwarding works
- [ ] Voice note transcription
- [ ] Screenshot text extraction
- [ ] AI classification works
- [ ] Plan limits enforced (5/50/∞)
- [ ] User decision tracking
- [ ] Bulk actions work
- [ ] Export CSV works

#### Change Orders
- [ ] Create from request
- [ ] Wizard flow works
- [ ] PDF generation
- [ ] Email sending
- [ ] Client approval tracking
- [ ] Follow-up automation
- [ ] Status updates

#### Invoices
- [ ] Auto-generation from approved CO
- [ ] PDF generation
- [ ] Email sending
- [ ] Payment link creation
- [ ] Payment tracking
- [ ] Export CSV

#### Billing & Plans
- [ ] View plans
- [ ] Upgrade flow (Stripe Checkout)
- [ ] Downgrade flow
- [ ] Cancel subscription
- [ ] Billing portal access
- [ ] Plan features enforced
- [ ] AI classification counting

---

### 2. TECHNICAL AUDIT

#### Performance
- [ ] Page load time < 3s
- [ ] API response time < 500ms
- [ ] No memory leaks
- [ ] Efficient queries (no N+1)
- [ ] Proper caching (React Query)
- [ ] Lazy loading implemented

#### Security
- [ ] RLS rules working
- [ ] No unauthorized access
- [ ] Secrets not exposed in frontend
- [ ] Stripe webhook signature validation
- [ ] XSS protection
- [ ] CSRF protection
- [ ] Rate limiting on sensitive endpoints

#### Data Integrity
- [ ] No orphaned records
- [ ] Foreign key constraints working
- [ ] Data validation on input
- [ ] Proper error handling
- [ ] Transaction rollback on errors

#### Code Quality
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] Consistent code style
- [ ] Proper componentization
- [ ] Reusable components
- [ ] DRY principles

---

### 3. UI/UX AUDIT

#### Design Consistency
- [ ] Colors match design system
- [ ] Typography consistent
- [ ] Spacing consistent
- [ ] Icons from Lucide only
- [ ] Responsive on all devices
- [ ] Dark mode working (if applicable)

#### Accessibility
- [ ] Keyboard navigation works
- [ ] Focus states visible
- [ ] ARIA labels present
- [ ] Color contrast sufficient (WCAG AA)
- [ ] Screen reader compatible
- [ ] Form labels present

#### User Experience
- [ ] Loading states present
- [ ] Error messages clear
- [ ] Success confirmations shown
- [ ] Empty states helpful
- [ ] Navigation intuitive
- [ ] Search works correctly
- [ ] Filters work correctly

---

### 4. INTEGRATION AUDIT

#### Stripe
- [ ] Products created (Core/Pro/Agency)
- [ ] Prices configured (monthly/annual)
- [ ] Webhook endpoint active
- [ ] Test mode working
- [ ] Production mode working
- [ ] Subscription updates sync
- [ ] Cancellation syncs

#### Email (SendEmail)
- [ ] Domain verified
- [ ] Templates working
- [ ] Delivery rate > 95%
- [ ] Bounce handling
- [ ] Unsubscribe handling

#### AI (InvokeLLM)
- [ ] Classification accuracy > 85%
- [ ] Response time < 5s
- [ ] Rate limiting working
- [ ] Error handling graceful

#### File Upload
- [ ] Upload works
- [ ] File validation
- [ ] Storage limits enforced
- [ ] CDN delivery working

---

## 🛠️ DEBUGGING TOOLS

### Browser Console Snippets

#### Check User Data
```javascript
// Get current user
const user = await base44.auth.me();
console.log('User:', user);
console.log('Plan:', user.plan_tier);
console.log('AI Usage:', user.ai_classifications_this_month);
```

#### Check Entity Data
```javascript
// Count projects
const projects = await base44.entities.Project.list();
console.log('Total projects:', projects.length);
console.log('Active projects:', projects.filter(p => p.status === 'active').length);

// Count requests by classification
const requests = await base44.entities.Request.list();
console.log('Out of scope:', requests.filter(r => r.ai_classification === 'out_of_scope').length);
console.log('In scope:', requests.filter(r => r.ai_classification === 'in_scope').length);
```

#### Check Plan Limits
```javascript
const user = await base44.auth.me();
const limits = {pawn: 5, knight: 50, queen: Infinity};
const currentLimit = limits[user.plan_tier] || 5;
console.log(`Plan: ${user.plan_tier}, Limit: ${currentLimit}, Used: ${user.ai_classifications_this_month}`);
```

#### Test AI Classification
```javascript
const result = await base44.functions.invoke('classifyRequest', {
  raw_text: 'Can you add dark mode to the website?',
  project_id: 'YOUR_PROJECT_ID'
});
console.log('Classification:', result);
```

---

### Backend Function Testing

#### Test classifyRequest
```javascript
// In Base44 Dashboard > Code > Functions > classifyRequest > Test
{
  "raw_text": "I need you to redesign the entire homepage with a new color scheme",
  "project_id": "test-project-id"
}
```

#### Test stripeCheckout
```javascript
{
  "plan": "knight",
  "billing": "monthly"
}
```

#### Test generateChangeOrderPDF
```javascript
{
  "change_order_id": "test-co-id"
}
```

---

## 📊 MONITORING QUERIES

### Database Health Checks

#### Orphaned Records
```sql
-- Requests without projects
SELECT COUNT(*) FROM "Request" WHERE project_id NOT IN (SELECT id FROM "Project");

-- Change orders without projects
SELECT COUNT(*) FROM "ChangeOrder" WHERE project_id NOT IN (SELECT id FROM "Project");

-- Invoices without projects
SELECT COUNT(*) FROM "Invoice" WHERE project_id NOT IN (SELECT id FROM "Project");
```

#### Data Quality
```sql
-- Users with invalid plan
SELECT COUNT(*) FROM "User" WHERE plan_tier NOT IN ('free', 'pawn', 'knight', 'queen');

-- Requests without classification
SELECT COUNT(*) FROM "Request" WHERE ai_classification IS NULL;

-- Change orders without amount
SELECT COUNT(*) FROM "ChangeOrder" WHERE amount IS NULL;
```

#### Usage Metrics
```sql
-- Active users this month
SELECT COUNT(DISTINCT created_by_id) FROM "Request" 
WHERE created_date >= DATE_TRUNC('month', CURRENT_DATE);

-- Total recovered per user
SELECT created_by_id, SUM(amount) as total_recovered 
FROM "ChangeOrder" 
WHERE status = 'approved' 
GROUP BY created_by_id 
ORDER BY total_recovered DESC;

-- Plan distribution
SELECT plan_tier, COUNT(*) as user_count 
FROM "User" 
GROUP BY plan_tier;
```

---

## 🐛 COMMON ISSUES & FIXES

### Issue: AI Classification Not Working
**Symptoms:** Classification always returns "needs_review"
**Causes:**
1. Plan limit reached
2. No scope snapshot exists
3. InvokeLLM integration not configured

**Fix:**
```javascript
// Check user's plan and usage
const user = await base44.auth.me();
if (user.ai_classifications_this_month >= limit) {
  throw new Error('Plan limit reached');
}

// Check for scope snapshot
const snapshots = await base44.entities.ScopeSnapshot.filter({project_id});
if (snapshots.length === 0) {
  // Classification will have no context
}
```

---

### Issue: Stripe Webhook Not Syncing
**Symptoms:** User plan doesn't update after payment
**Causes:**
1. Webhook secret mismatch
2. Product/Price IDs incorrect
3. Webhook endpoint not reachable

**Fix:**
1. Verify webhook secret in Dashboard
2. Check Stripe product IDs match environment variables
3. Test webhook with Stripe CLI

---

### Issue: PDF Generation Failing
**Symptoms:** PDF URL is null or broken
**Causes:**
1. jsPDF not imported correctly
2. Template data missing
3. File upload failed

**Fix:**
```javascript
// Check function logs for errors
// Verify all required fields exist before generating
if (!change_order.title || !change_order.amount) {
  throw new Error('Missing required fields');
}
```

---

### Issue: Email Not Sending
**Symptoms:** Email stays in "sent" status but client doesn't receive
**Causes:**
1. Email domain not verified
2. Recipient email invalid
3. SendEmail integration not configured

**Fix:**
1. Check email domain verification in Base44 Dashboard
2. Validate email format before sending
3. Check SendEmail integration logs

---

## 🔧 FIX WORKFLOW

### Step-by-Step Fix Process

1. **Identify Issue**
   - Check error logs
   - Reproduce locally
   - Document steps to reproduce

2. **Analyze Root Cause**
   - Check related code
   - Review entity schemas
   - Check RLS rules

3. **Implement Fix**
   - Make minimal changes
   - Test in dev database
   - Document changes

4. **Verify Fix**
   - Test all affected flows
   - Check for regressions
   - Update documentation

5. **Deploy**
   - Deploy to production
   - Monitor for errors
   - Notify users if impact

---

## 📝 AUDIT REPORT TEMPLATE

```markdown
# Term1nus Audit Report
**Date:** YYYY-MM-DD
**Auditor:** [Name]
**Scope:** [Full App / Specific Module]

## Executive Summary
[Brief overview of findings]

## Critical Issues (P0)
| Issue | Impact | Status |
|-------|--------|--------|
| | | |

## High Priority (P1)
| Issue | Impact | Status |
|-------|--------|--------|
| | | |

## Medium Priority (P2)
| Issue | Impact | Status |
|-------|--------|--------|
| | | |

## Recommendations
1. 
2. 
3. 

## Action Plan
- [ ] Fix P0 issues by [date]
- [ ] Fix P1 issues by [date]
- [ ] Fix P2 issues by [date]

## Sign-off
- [ ] Development Lead
- [ ] Product Lead
```

---

## 🚀 DEPLOYMENT CHECKLIST

### Pre-Deployment
- [ ] All tests passing
- [ ] No console errors
- [ ] Performance benchmarks met
- [ ] Security audit complete
- [ ] Backup created
- [ ] Rollback plan ready

### Deployment
- [ ] Deploy to staging
- [ ] Smoke test staging
- [ ] Deploy to production
- [ ] Monitor error logs
- [ ] Check key metrics

### Post-Deployment
- [ ] Verify all features working
- [ ] Check user feedback
- [ ] Monitor performance
- [ ] Update documentation
- [ ] Notify team

---

**Last Updated:** June 3, 2026
**Version:** 1.0.0