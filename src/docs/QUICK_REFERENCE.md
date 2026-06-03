# TERM1NUS QUICK REFERENCE
## Essential Info at a Glance

---

## 💰 PRICING & PLANS

| Plan | Price/mo | AI Classifications | Active Projects | Features |
|------|----------|-------------------|-----------------|----------|
| **Pawn** | $9 | 5/month | 1 | Email support, Basic change orders |
| **Knight** | $19 | 50/month | 5 | Priority support, Client-signed snapshots, Automated follow-ups, Stripe integration |
| **Queen** | $39 | Unlimited | Unlimited | Dedicated support, Custom templates, API access, Team collaboration, Advanced analytics |

**Billing:** Both monthly and annual are the same price (no discount)

---

## 📊 ENTITY LIMITS BY PLAN

| Feature | Pawn | Knight | Queen |
|---------|------|--------|-------|
| AI Classifications | 5/month | 50/month | Unlimited |
| Active Projects | 1 | 5 | Unlimited |
| Scope Snapshots | Unlimited | Unlimited | Unlimited |
| Change Orders | Unlimited | Unlimited | Unlimited |
| Invoices | Unlimited | Unlimited | Unlimited |
| Clients | Unlimited | Unlimited | Unlimited |

---

## 🔑 ENVIRONMENT VARIABLES

```bash
# Stripe (Required)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Stripe Products (Legacy naming, mapped to Pawn/Knight/Queen)
STRIPE_PRODUCT_CORE_MONTHLY=prod_...  # → Pawn Monthly
STRIPE_PRODUCT_CORE_ANNUAL=prod_...    # → Pawn Annual
STRIPE_PRODUCT_PRO_MONTHLY=prod_...    # → Knight Monthly
STRIPE_PRODUCT_PRO_ANNUAL=prod_...     # → Knight Annual
STRIPE_PRODUCT_AGENCY=prod_...         # → Queen (both)

# OAuth (Optional)
google_oauth_client_secret=...
```

---

## 🎯 KEY METRICS TO TRACK

### Business Metrics
- MRR (Monthly Recurring Revenue)
- Churn Rate
- LTV (Lifetime Value)
- CAC (Customer Acquisition Cost)
- Activation Rate (users who create first snapshot)
- Conversion Rate (free → paid)

### Product Metrics
- Total Recovered (sum of approved change orders)
- Snapshots Sent
- Snapshot Ack Rate (% acknowledged by clients)
- Requests Logged
- Out-of-Scope Rate
- Change Order Approval Rate
- Average Change Order Value

### Technical Metrics
- API Response Time
- Error Rate
- Uptime
- Page Load Time

---

## 📁 FILE STRUCTURE

```
src/
├── App.jsx                          # Main router
├── index.css                        # Design tokens
├── tailwind.config.js               # Tailwind config
├── pages/
│   ├── Landing.jsx                  # Public landing page
│   ├── About.jsx                    # About page
│   ├── Contact.jsx                  # Contact page
│   ├── Onboarding.jsx               # Onboarding flow
│   ├── Dashboard.jsx                # Main dashboard
│   ├── Projects.jsx                 # Projects list
│   ├── ProjectDetail.jsx            # Single project view
│   ├── ScopeSnapshots.jsx           # Snapshots list
│   ├── ScopeSnapshotDetail.jsx      # Single snapshot
│   ├── Requests.jsx                 # Requests list
│   ├── ChangeOrders.jsx             # Change orders list
│   ├── Invoices.jsx                 # Invoices list
│   ├── Analytics.jsx                # Analytics page
│   ├── Settings.jsx                 # Settings page
│   ├── Billing.jsx                  # Billing page
│   └── Login.jsx, Register.jsx, ... # Auth pages
├── components/
│   ├── landing/                     # Landing page sections
│   ├── dashboard/                   # Dashboard components
│   ├── projects/                    # Project components
│   ├── snapshots/                   # Snapshot components
│   ├── requests/                    # Request components
│   ├── change-orders/               # Change order components
│   ├── invoices/                    # Invoice components
│   ├── settings/                    # Settings components
│   ├── common/                      # Shared components
│   └── ui/                          # shadcn/ui components
├── functions/                       # Backend functions
│   ├── classifyRequest.js
│   ├── stripeCheckout.js
│   ├── stripeWebhook.js
│   ├── stripePortal.js
│   ├── generateChangeOrderPDF.js
│   ├── generateInvoicePDF.js
│   ├── sendChangeOrder.js
│   ├── sendInvoiceEmail.js
│   └── ...
├── entities/                        # Entity schemas
│   ├── Client.json
│   ├── Project.json
│   ├── ScopeSnapshot.json
│   ├── Request.json
│   ├── ChangeOrder.json
│   ├── Invoice.json
│   └── Deliverable.json
└── lib/
    ├── AuthContext.jsx              # Auth state management
    ├── query-client.js              # React Query config
    └── utils.js                     # Utilities
```

---

## 🔌 INTEGRATIONS

### Stripe Products Setup
```
Product: Term1nus Pawn (Core)
  - Monthly Price: $9.00
  - Annual Price: $108.00

Product: Term1nus Knight (Pro)
  - Monthly Price: $19.00
  - Annual Price: $228.00

Product: Term1nus Queen (Agency)
  - Monthly Price: $39.00
  - Annual Price: $468.00
```

### Webhook Events to Subscribe
```
checkout.session.completed
customer.subscription.updated
customer.subscription.deleted
invoice.payment_failed
payment_intent.succeeded
```

### Email Templates
- Change Order Sent
- Change Order Follow-up #1 (5 days)
- Change Order Follow-up #2 (12 days)
- Invoice Sent
- Invoice Reminder
- Daily Digest (optional)

---

## 🎨 DESIGN SYSTEM

### Colors
```css
/* Primary */
--primary: 239 84% 67%        /* #6366f1 - Indigo */
--primary-foreground: 0 0% 100%

/* Secondary */
--secondary: 263 70% 58%      /* #8b5cf6 - Violet */
--secondary-foreground: 0 0% 100%

/* Semantic */
--success: 160 84% 39%        /* #10b981 - Emerald */
--warning: 38 92% 50%         /* #f59e0b - Amber */
--destructive: 0 72% 51%      /* #ef4444 - Red */
```

### Typography
```css
--font-inter: 'Inter', system-ui, sans-serif
```

### Spacing Scale
- xs: 0.25rem (4px)
- sm: 0.5rem (8px)
- md: 1rem (16px)
- lg: 1.5rem (24px)
- xl: 2rem (32px)
- 2xl: 3rem (48px)

---

## 🚨 ERROR CODES

### API Errors
```
400 - Bad Request (invalid input)
401 - Unauthorized (no token)
403 - Forbidden (plan limit / permission)
404 - Not Found
429 - Too Many Requests (rate limit)
500 - Internal Server Error
```

### Common Error Messages
```javascript
// Plan limit reached
"You've used all X AI classifications for this month. Upgrade your plan to get more."

// Project limit reached
"Upgrade to Knight or Queen to protect more projects. You're limited to X active project(s) on your current plan."

// Unauthorized
"Authentication required"

// Not Found
"Resource not found"
```

---

## 📱 ROUTES

### Public Routes
- `/` - Landing page
- `/about` - About page
- `/contact` - Contact page

### Auth Routes
- `/login` - Login page
- `/register` - Registration page
- `/forgot-password` - Password reset request
- `/reset-password` - Password reset (with token)

### Protected Routes
- `/dashboard` - Main dashboard
- `/projects` - Projects list
- `/projects/detail?id=` - Single project
- `/scope-snapshots` - Snapshots list
- `/scope-snapshots/detail?id=` - Single snapshot
- `/requests` - Requests list
- `/change-orders` - Change orders list
- `/invoices` - Invoices list
- `/analytics` - Analytics page
- `/settings` - Settings page
- `/settings/analytics` - Analytics (alternative route)
- `/billing` - Billing & plan management

### Onboarding
- `/onboarding` - Onboarding wizard (no sidebar)

---

## 🔐 USER ROLES

### Admin
- Can access all user data
- Can modify any record
- Can view system-wide analytics
- Can manage all users

### User (Default)
- Can only access own data
- RLS enforced on all entities
- Can only modify own records

---

## 📈 DATABASE SCHEMA RELATIONSHIPS

```
User (1) ──→ (N) Client
User (1) ──→ (N) Project
User (1) ──→ (N) ScopeSnapshot
User (1) ──→ (N) Request
User (1) ──→ (N) ChangeOrder
User (1) ──→ (N) Invoice
User (1) ──→ (N) Deliverable

Client (1) ──→ (N) Project
Project (1) ──→ (N) ScopeSnapshot
Project (1) ──→ (N) Request
Project (1) ──→ (N) ChangeOrder
Project (1) ──→ (N) Invoice
Project (1) ──→ (N) Deliverable

ScopeSnapshot (1) ──→ (N) Request
ScopeSnapshot (1) ──→ (N) ChangeOrder

Request (1) ──→ (0..1) ChangeOrder

ChangeOrder (1) ──→ (0..1) Invoice
```

---

## 🧪 TESTING COMMANDS

### Test AI Classification
```bash
curl -X POST https://your-app.base44.app/functions/classifyRequest \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"raw_text": "Add dark mode", "project_id": "test-id"}'
```

### Test Stripe Checkout
```bash
curl -X POST https://your-app.base44.app/functions/stripeCheckout \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"plan": "knight", "billing": "monthly"}'
```

### Check User Plan
```javascript
const user = await base44.auth.me();
console.log(`Plan: ${user.plan_tier}, Usage: ${user.ai_classifications_this_month}`);
```

---

## 🔧 QUICK FIXES

### Reset AI Classification Counter
```javascript
await base44.auth.updateMe({
  ai_classifications_this_month: 0,
  ai_classifications_reset_date: new Date().toISOString()
});
```

### Fix Orphaned Project
```javascript
// Find and delete orphaned records
const orphans = await base44.entities.Request.filter({});
orphans.forEach(async r => {
  if (!r.project_id || !projectExists(r.project_id)) {
    await base44.entities.Request.delete(r.id);
  }
});
```

### Manually Sync Stripe Subscription
```javascript
const stripe = new Stripe(STRIPE_SECRET_KEY);
const subscription = await stripe.subscriptions.retrieve(subId);
const plan = getPlanFromSubscription(subscription);
await base44.asServiceRole.entities.User.update(userId, {
  plan_tier: plan,
  stripe_subscription_status: subscription.status
});
```

---

## 📞 SUPPORT CONTACTS

- **Email:** hello@term1nus.com
- **Stripe Support:** https://support.stripe.com
- **Base44 Support:** Contact via Dashboard

---

**Last Updated:** June 3, 2026  
**Version:** 1.0.0