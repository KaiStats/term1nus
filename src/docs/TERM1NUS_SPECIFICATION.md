# TERM1NUS - COMPLETE TECHNICAL SPECIFICATION
## Freelance Scope Protection & Revenue Recovery Platform

---

## 📋 TABLE OF CONTENTS
1. [Platform Overview](#platform-overview)
2. [Entity Schemas](#entity-schemas)
3. [Backend Functions](#backend-functions)
4. [Frontend Pages](#frontend-pages)
5. [Components Library](#components-library)
6. [Integrations](#integrations)
7. [Pricing & Plans](#pricing--plans)
8. [User Roles & Permissions](#user-roles--permissions)
9. [API Endpoints](#api-endpoints)
10. [Database Structure](#database-structure)
11. [Security & RLS](#security--rls)
12. [Automation & Webhooks](#automation--webhooks)
13. [Known Limitations](#known-limitations)

---

## PLATFORM OVERVIEW

**Purpose:** Term1nus helps freelancers protect against scope creep by creating legally-backed scope snapshots, AI-classifying client requests, and generating professional change orders for out-of-scope work.

**Core Value Proposition:**
- Create scope snapshots with "Included" and "Not Included" items
- Send snapshots to clients for acknowledgment/signature
- Log client requests via manual entry, email forward, voice notes, or screenshots
- AI classifies requests against scope snapshots
- Generate and send professional change orders for out-of-scope requests
- Track recovered revenue from change orders

**Tech Stack:**
- Frontend: React + Vite + TypeScript
- Styling: Tailwind CSS + shadcn/ui components
- State: React Query (TanStack Query)
- Routing: React Router v6
- Backend: Deno Deploy serverless functions
- Database: Base44 BaaS (PostgreSQL-based)
- Authentication: Base44 Auth (JWT-based)
- Payments: Stripe (subscriptions + payment links)
- AI: Base44 InvokeLLM (Claude/Gemini models)
- Email: Base44 SendEmail (Resend/SendGrid)

---

## ENTITY SCHEMAS

### 1. User (Built-in)
```json
{
  "built_in_fields": ["id", "created_date", "full_name", "email"],
  "custom_fields": {
    "role": {
      "type": "string",
      "enum": ["admin", "user"],
      "default": "user"
    },
    "plan_tier": {
      "type": "string",
      "enum": ["free", "pawn", "knight", "queen"],
      "default": "pawn"
    },
    "hourly_rate": {"type": "number", "default": 100},
    "currency": {"type": "string", "default": "USD"},
    "profession": {"type": "string"},
    "company": {"type": "string"},
    "onboarding_complete": {"type": "boolean", "default": false},
    "stripe_customer_id": {"type": "string"},
    "stripe_subscription_id": {"type": "string"},
    "stripe_subscription_status": {"type": "string"},
    "total_recovered": {"type": "number", "default": 0},
    "total_creep_recovered": {"type": "number", "default": 0},
    "ai_classifications_this_month": {"type": "number", "default": 0},
    "ai_classifications_reset_date": {"type": "string", "format": "date"},
    "scope_template_included": {"type": "string"},
    "scope_template_not_included": {"type": "string"},
    "email_forwarding_enabled": {"type": "boolean", "default": false},
    "daily_digest_enabled": {"type": "boolean", "default": false},
    "referral_code": {"type": "string"}
  }
}
```

### 2. Client
```json
{
  "name": "Client",
  "type": "object",
  "properties": {
    "user_id": {"type": "string", "description": "ID of the freelancer who owns this client"},
    "name": {"type": "string", "description": "Client contact name"},
    "company": {"type": "string", "description": "Client company name"},
    "email": {"type": "string", "description": "Client email address"},
    "description": {"type": "string", "maxLength": 1000}
  },
  "required": ["name", "email"],
  "rls": {
    "create/update/delete": "$or[{data.user_id: {{user.id}}}, {user_condition: {role: admin}}]",
    "read": "$or[{data.user_id: {{user.id}}}, {user_condition: {role: admin}}]"
  }
}
```

### 3. Project
```json
{
  "name": "Project",
  "type": "object",
  "properties": {
    "user_id": {"type": "string"},
    "client_id": {"type": "string"},
    "name": {"type": "string"},
    "description": {"type": "string"},
    "contract_amount": {"type": "number"},
    "status": {"type": "string", "enum": ["active", "completed", "paused", "cancelled"], "default": "active"},
    "start_date": {"type": "string", "format": "date"},
    "end_date": {"type": "string", "format": "date"}
  },
  "required": ["name", "contract_amount"],
  "rls": {
    "create/update/delete": "$or[{data.user_id: {{user.id}}}, {user_condition: {role: admin}}]",
    "read": "$or[{data.user_id: {{user.id}}}, {user_condition: {role: admin}}]"
  }
}
```

### 4. ScopeSnapshot
```json
{
  "name": "ScopeSnapshot",
  "type": "object",
  "properties": {
    "project_id": {"type": "string"},
    "title": {"type": "string"},
    "description": {"type": "string", "maxLength": 1000},
    "is_included_items": {"type": "string", "description": "JSON array of included items"},
    "is_not_included_items": {"type": "string", "description": "JSON array of excluded items"},
    "profession_template": {"type": "string"},
    "pdf_url": {"type": "string"},
    "client_acknowledged": {"type": "boolean", "default": false},
    "client_acknowledged_at": {"type": "string", "format": "date-time"},
    "client_signature_requested": {"type": "boolean", "default": false},
    "client_signed": {"type": "boolean", "default": false},
    "client_signed_at": {"type": "string", "format": "date-time"}
  },
  "required": ["project_id", "title", "is_included_items", "is_not_included_items"],
  "rls": {
    "create/update/delete": "$or[{data.project_id: {_filter: {entities_name: "Project", field_name: "id", query: {data.user_id: {{user.id}}}}}}, {user_condition: {role: admin}}]",
    "read": "same as above"
  }
}
```

### 5. Request
```json
{
  "name": "Request",
  "type": "object",
  "properties": {
    "project_id": {"type": "string"},
    "scope_snapshot_id": {"type": "string"},
    "raw_text": {"type": "string"},
    "source": {"type": "string", "enum": ["manual", "email_forward", "voice_note", "screenshot"], "default": "manual"},
    "ai_classification": {"type": "string", "enum": ["in_scope", "out_of_scope", "needs_review"], "default": "needs_review"},
    "ai_confidence": {"type": "number", "default": 0},
    "ai_reasoning": {"type": "string"},
    "was_in_snapshot": {"type": "string", "enum": ["in_included", "in_not_included", "not_in_snapshot"], "default": "not_in_snapshot"},
    "estimated_hours": {"type": "number"},
    "estimated_value": {"type": "number"},
    "user_decision": {"type": "string", "enum": ["approved", "billed", "rejected", "pending"], "default": "pending"},
    "decided_at": {"type": "string", "format": "date-time"},
    "description": {"type": "string", "maxLength": 1000}
  },
  "required": ["raw_text"],
  "rls": "Same pattern as Project"
}
```

### 6. ChangeOrder
```json
{
  "name": "ChangeOrder",
  "type": "object",
  "properties": {
    "project_id": {"type": "string"},
    "request_id": {"type": "string"},
    "scope_snapshot_id": {"type": "string"},
    "title": {"type": "string"},
    "description": {"type": "string"},
    "amount": {"type": "number"},
    "additional_amount": {"type": "number"},
    "status": {"type": "string", "enum": ["draft", "sent", "approved", "rejected", "expired"], "default": "draft"},
    "referenced_snapshot_item": {"type": "string"},
    "sent_at": {"type": "string", "format": "date-time"},
    "approved_at": {"type": "string", "format": "date-time"},
    "pdf_url": {"type": "string"},
    "items_json": {"type": "string", "description": "JSON array of line items"},
    "order_number": {"type": "string"},
    "email_subject": {"type": "string"},
    "email_body": {"type": "string"},
    "template": {"type": "string", "enum": ["friendly", "formal", "soft", "snapshot"], "default": "friendly"},
    "followup_1_at": {"type": "string", "format": "date-time"},
    "followup_2_at": {"type": "string", "format": "date-time"},
    "followup_1_sent": {"type": "boolean", "default": false},
    "followup_2_sent": {"type": "boolean", "default": false}
  },
  "required": ["title", "amount"],
  "rls": "Same pattern as Project"
}
```

### 7. Invoice
```json
{
  "name": "Invoice",
  "type": "object",
  "properties": {
    "change_order_id": {"type": "string"},
    "project_id": {"type": "string"},
    "invoice_number": {"type": "string"},
    "amount": {"type": "number"},
    "status": {"type": "string", "enum": ["draft", "sent", "paid", "overdue", "cancelled"], "default": "draft"},
    "due_date": {"type": "string", "format": "date"},
    "paid_date": {"type": "string", "format": "date"},
    "pdf_url": {"type": "string"},
    "description": {"type": "string", "maxLength": 1000},
    "stripe_payment_link": {"type": "string"},
    "stripe_payment_link_id": {"type": "string"},
    "stripe_payment_intent_id": {"type": "string"}
  },
  "required": ["invoice_number", "amount"],
  "rls": "Same pattern as Project"
}
```

### 8. Deliverable
```json
{
  "name": "Deliverable",
  "type": "object",
  "properties": {
    "project_id": {"type": "string"},
    "name": {"type": "string"},
    "description": {"type": "string"},
    "estimated_hours": {"type": "number"},
    "is_completed": {"type": "boolean", "default": false},
    "completed_date": {"type": "string", "format": "date"}
  },
  "required": ["name"],
  "rls": "Same pattern as Project"
}
```

---

## BACKEND FUNCTIONS

### 1. classifyRequest
**Purpose:** AI-powered request classification against scope snapshots
**Input:** `{raw_text: string, project_id?: string}`
**Output:** `{classification, confidence, reasoning, estimated_hours, estimated_value, was_in_snapshot, snapshot_reference, scope_snapshot_id}`
**Plan Enforcement:** Pawn=5/month, Knight=50/month, Queen=unlimited
**Rate Limiting:** Resets on 1st of each month

### 2. stripeCheckout
**Purpose:** Create Stripe Checkout Session for subscription upgrades
**Input:** `{plan: "pawn"|"knight"|"queen", billing: "monthly"|"annual"}`
**Output:** `{url: string}` (Stripe Checkout URL)
**Pricing:** Pawn=$9, Knight=$19, Queen=$39 (both monthly and annual)

### 3. stripeWebhook
**Purpose:** Handle Stripe webhook events
**Events:** checkout.session.completed, customer.subscription.updated, customer.subscription.deleted, invoice.payment_failed, payment_intent.succeeded
**Actions:** Updates user.plan_tier, stripe_customer_id, stripe_subscription_status

### 4. stripePortal
**Purpose:** Create Stripe Customer Portal session for billing management
**Input:** `{}`
**Output:** `{url: string}`

### 5. generateChangeOrderPDF
**Purpose:** Generate PDF for change orders
**Input:** `{change_order_id: string}`
**Output:** `{pdf_url: string}`

### 6. generateInvoicePDF
**Purpose:** Generate PDF for invoices
**Input:** `{invoice_id: string}`
**Output:** `{pdf_url: string}`

### 7. sendChangeOrder
**Purpose:** Email change order to client
**Input:** `{change_order_id: string, template?: "friendly"|"formal"|"soft"}`
**Output:** `{success: boolean}`

### 8. sendInvoiceEmail
**Purpose:** Email invoice to client
**Input:** `{invoice_id: string}`
**Output:** `{success: boolean}`

### 9. sendInvoiceReminder
**Purpose:** Send invoice reminder email
**Input:** `{invoice_id: string}`
**Output:** `{success: boolean}`

### 10. createInvoicePaymentLink
**Purpose:** Create Stripe Payment Link for invoice
**Input:** `{invoice_id: string}`
**Output:** `{payment_link: string}`

### 11. approveChangeOrder
**Purpose:** Approve change order and create invoice
**Input:** `{change_order_id: string}`
**Output:** `{success: boolean, invoice_id?: string}`

### 12. changeOrderFollowup
**Purpose:** Send automated follow-up for pending change orders
**Trigger:** Scheduled automation (5 days, 12 days after send)
**Input:** `{change_order_id: string}`

### 13. invoiceReminders
**Purpose:** Send automated invoice reminders
**Trigger:** Scheduled automation (weekly for overdue invoices)

### 14. dailyDigest
**Purpose:** Send daily digest email to user
**Trigger:** Scheduled automation (daily at 8am user timezone)
**Content:** New requests, pending change orders, overdue invoices

### 15. gmailInboxWatcher
**Purpose:** Monitor Gmail for client emails and auto-log requests
**Trigger:** Connector automation (Gmail webhook)
**Input:** Gmail message data

### 16. transcribeAudio
**Purpose:** Transcribe voice notes to text
**Input:** `{audio_url: string}`
**Output:** `{transcript: string}`
**Integration:** Base44 TranscribeAudio

### 17. extractScreenshot
**Purpose:** Extract text from screenshots
**Input:** `{image_url: string}`
**Output:** `{extracted_text: string}`
**Integration:** Base44 InvokeLLM with vision

### 18. diplomatDraft
**Purpose:** Generate diplomatic email responses to out-of-scope requests
**Input:** `{request_text, reasoning, snapshot_title, estimated_value, tone: "friendly"|"formal"|"soft"}`
**Output:** `{draft: string}`
**Plan Gate:** Knight+ only (returns 403 for Pawn)

### 19. onboardingEmails
**Purpose:** Send onboarding email sequence
**Trigger:** User completes onboarding
**Sequence:** Day 0, Day 3, Day 7

### 20. runSystemAudit
**Purpose:** Admin-only system health check
**Access:** Admin role only
**Output:** Audit report

---

## FRONTEND PAGES

### Public Pages
1. **Landing** (`/`) - Marketing page with pricing, features, testimonials
2. **About** (`/about`) - Company story and mission
3. **Contact** (`/contact`) - Contact form

### Auth Pages
4. **Login** (`/login`) - Email/password + Google OAuth
5. **Register** (`/register`) - Registration with OTP verification
6. **ForgotPassword** (`/forgot-password`) - Password reset request
7. **ResetPassword** (`/reset-password`) - Password reset completion
8. **Onboarding** (`/onboarding`) - Multi-step onboarding wizard

### Protected Pages
9. **Dashboard** (`/dashboard`) - Main dashboard with metrics, snapshots, requests
10. **Projects** (`/projects`) - Project list view
11. **ProjectDetail** (`/projects/detail?id=`) - Single project with tabs
12. **ScopeSnapshots** (`/scope-snapshots`) - Scope snapshot list
13. **ScopeSnapshotDetail** (`/scope-snapshots/detail?id=`) - Single snapshot view
14. **Requests** (`/requests`) - Request list with filters
15. **ChangeOrders** (`/change-orders`) - Change order list
16. **Invoices** (`/invoices`) - Invoice list
17. **Settings** (`/settings`) - Settings with sections:
    - Profile (`section=profile`)
    - Scope Templates (`section=scope_templates`)
    - Email Templates (`section=email_templates`)
    - Notifications (`section=notifications`)
    - Stripe (`section=stripe`)
    - Snapshot Settings (`section=scope_settings`)
    - Plan & Billing (`section=plan`)
    - Referral (`section=referral`)
    - Privacy (`section=privacy`)
18. **Analytics** (`/settings/analytics`) - Analytics dashboard

---

## COMPONENTS LIBRARY

### Layout Components
- `AppLayout` - Main app layout with sidebar navigation
- `ProtectedRoute` - Auth guard for protected routes
- `ErrorBoundary` - Error boundary wrapper

### Landing Page Components
- `Navbar` - Landing page navigation
- `Hero` - Hero section with interactive demo
- `ProblemSection` - Scope creep problem visualization
- `SolutionSection` - How Term1nus solves the problem
- `Compare` - Freelance trap vs Term1nus comparison
- `Stats` - Recovery statistics
- `Scenarios` - Real-world use cases
- `Quote` - Founder story
- `Steps` - How it works steps
- `Pricing` - Pricing tiers
- `FAQ` - Frequently asked questions
- `FinalCTA` - Final call-to-action
- `Footer` - Footer with links
- `SocialProof` - Trust badges
- `HowItWorks` - Step-by-step guide
- `TemplateVsSnapshot` - Comparison section
- `CredibilityStrip` - Trust indicators
- `AIExplainer` - AI classification explainer
- `ScopeSecuritySection` - Security features

### Dashboard Components
- `MetricCard` - Dashboard metric card
- `ScopeSnapshotPanel` - Recent snapshots panel
- `IncomingRequestsPanel` - Recent requests panel
- `QuickActions` - Quick action buttons
- `ProjectsGrid` - Project cards grid
- `UnprotectedBanner` - Warning for unprotected projects
- `SnapshotReminderBanner` - Reminder to send snapshots
- `NewUserChecklist` - Onboarding checklist for new users
- `RecentAlerts` - Recent notifications
- `EmptyStates` - Empty state components

### Project Components
- `NewProjectModal` - Create project modal
- `CreepHistoryChart` - Scope creep history chart

### Snapshot Components
- `NewSnapshotModal` - Create scope snapshot wizard

### Request Components
- `QuickLogModal` - Quick request logging modal
- `RequestDetail` - Request detail view
- `SwipeableRequest` - Mobile swipeable request card
- `LogMethodTabs` - Input method selector
- `ProtectedMoment` - Protected by snapshot celebration

### Change Order Components
- `ChangeOrderWizard` - Create change order wizard
- `ChangeOrderDetail` - Change order detail view

### Invoice Components
- `InvoiceDetail` - Invoice detail view

### Settings Components
- `SettingsProfile` - Profile settings
- `SettingsNotifications` - Notification settings
- `SettingsPlan` - Plan & billing settings
- `SettingsEmailTemplates` - Email template editor
- `SettingsScopeTemplates` - Scope template editor
- `SettingsScopeSettings` - Snapshot settings
- `SettingsStripe` - Stripe connection settings
- `SettingsReferral` - Referral program
- `SettingsDataPrivacy` - Privacy settings
- `SettingsIntegrations` - Third-party integrations
- `SettingsEmailForwarding` - Email forwarding setup

### Common Components
- `UpgradeModal` - Plan upgrade modal

### UI Components (shadcn/ui)
- All standard shadcn/ui components (Button, Input, Dialog, etc.)
- Custom components: SkeletonCard, WinConfetti, WinCard, WinShareCard, AnimatedCounter, PullToRefresh

---

## INTEGRATIONS

### 1. Stripe (Payments)
**Purpose:** Subscription billing + one-time payments
**Secrets Required:**
- `STRIPE_SECRET_KEY`
- `STRIPE_PUBLISHABLE_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_PRODUCT_CORE_MONTHLY` (Pawn monthly)
- `STRIPE_PRODUCT_CORE_ANNUAL` (Pawn annual)
- `STRIPE_PRODUCT_PRO_MONTHLY` (Knight monthly)
- `STRIPE_PRODUCT_PRO_ANNUAL` (Knight annual)
- `STRIPE_PRODUCT_AGENCY` (Queen - same for monthly/annual)

**Webhook Events:**
- `checkout.session.completed`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_failed`
- `payment_intent.succeeded`

### 2. Gmail (Email Integration)
**Connector Type:** Shared (app builder's account)
**Scopes:** `gmail.readonly`, `email`
**Purpose:** Auto-log client emails as requests
**Webhook:** `mailbox` events

### 3. Base44 Core Integrations
- **InvokeLLM** - AI classification, diplomat drafts, screenshot OCR
- **SendEmail** - Transactional emails (change orders, invoices, reminders)
- **UploadFile** - File uploads (voice notes, screenshots)
- **TranscribeAudio** - Voice note transcription
- **GenerateImage** - (Not currently used)

---

## PRICING & PLANS

### Plan Tiers
| Feature | Pawn | Knight | Queen |
|---------|------|--------|-------|
| **Price** | $9/mo | $19/mo | $39/mo |
| **AI Classifications** | 5/month | 50/month | Unlimited |
| **Active Projects** | 1 | 5 | Unlimited |
| **Support** | Email | Priority | Dedicated |
| **Change Orders** | Basic | Full | Full |
| **Client-signed Snapshots** | ❌ | ✅ | ✅ |
| **Automated Follow-ups** | ❌ | ✅ | ✅ |
| **Stripe Integration** | ❌ | ✅ | ✅ |
| **Custom Templates** | ❌ | ❌ | ✅ |
| **API Access** | ❌ | ❌ | ✅ |
| **Team Collaboration** | ❌ | ❌ | ✅ |
| **Advanced Analytics** | ❌ | ❌ | ✅ |

### Plan Enforcement Points
1. **Project Creation** - Check active project count vs limit
2. **AI Classification** - Check monthly usage count
3. **Feature Gates** - Check plan tier for premium features (Diplomat, etc.)

### Reset Logic
- AI classifications reset on 1st of each month
- Tracked via `ai_classifications_this_month` and `ai_classifications_reset_date`

---

## USER ROLES & PERMISSIONS

### Roles
- **admin** - Full access to all features, can invite other admins
- **user** - Standard freelancer access

### RLS (Row Level Security) Pattern
All entities follow this pattern:
```javascript
{
  "create": "$or[{data.user_id: {{user.id}}}, {user_condition: {role: "admin"}}]",
  "read": "$or[{data.user_id: {{user.id}}}, {user_condition: {role: "admin"}}]",
  "update": "$or[{data.user_id: {{user.id}}}, {user_condition: {role: "admin"}}]",
  "delete": "$or[{data.user_id: {{user.id}}}, {user_condition: {role: "admin"}}]"
}
```

For entities with `project_id`:
```javascript
{
  "create": "$or[{data.project_id: {_filter: {entities_name: "Project", field_name: "id", query: {data.user_id: {{user.id}}}}}}, {user_condition: {role: "admin"}}]"
}
```

---

## API ENDPOINTS

### Entity Operations (via Base44 SDK)
```javascript
// List
base44.entities.EntityName.list(sort, limit)
base44.entities.EntityName.filter(query, sort, limit)

// Create
base44.entities.EntityName.create(data)
base44.entities.EntityName.bulkCreate([data])

// Update
base44.entities.EntityName.update(id, data)

// Delete
base44.entities.EntityName.delete(id)

// Schema
base44.entities.EntityName.schema()
```

### Auth Operations
```javascript
base44.auth.me()
base44.auth.updateMe(data)
base44.auth.loginViaEmailPassword(email, password)
base44.auth.loginWithProvider(provider, fromUrl)
base44.auth.register({email, password})
base44.auth.verifyOtp({email, otpCode})
base44.auth.resendOtp(email)
base44.auth.resetPasswordRequest(email)
base44.auth.resetPassword({resetToken, newPassword})
base44.auth.logout(redirectUrl)
base44.auth.redirectToLogin(nextUrl)
base44.auth.isAuthenticated()
base44.auth.setToken(token)
```

### Function Invocations
```javascript
base44.functions.invoke('functionName', payload)
```

### Integrations
```javascript
base44.integrations.Core.InvokeLLM({prompt, response_json_schema})
base44.integrations.Core.SendEmail({to, subject, body})
base44.integrations.Core.UploadFile({file})
base44.integrations.Core.TranscribeAudio({audio_url})
```

### Connectors (Gmail)
```javascript
// Get access token in backend function
const {accessToken} = await base44.asServiceRole.connectors.getConnection('gmail')

// Frontend connect/disconnect (for app-user connectors)
base44.connectors.connectAppUser(connectorId)
base44.connectors.disconnectAppUser(connectorId)
```

---

## DATABASE STRUCTURE

### Built-in Fields (All Entities)
- `id` - UUID primary key
- `created_date` - ISO 8601 timestamp
- `updated_date` - ISO 8601 timestamp
- `created_by_id` - User ID who created the record

### Indexes (Recommended)
```sql
-- User entities
CREATE INDEX idx_user_plan ON User(plan_tier);
CREATE INDEX idx_user_stripe ON User(stripe_customer_id);

-- Projects
CREATE INDEX idx_project_user ON Project(user_id);
CREATE INDEX idx_project_client ON Project(client_id);
CREATE INDEX idx_project_status ON Project(status);

-- Requests
CREATE INDEX idx_request_project ON Request(project_id);
CREATE INDEX idx_request_classification ON Request(ai_classification);
CREATE INDEX idx_request_decision ON Request(user_decision);
CREATE INDEX idx_request_created ON Request(created_date DESC);

-- Change Orders
CREATE INDEX idx_co_project ON ChangeOrder(project_id);
CREATE INDEX idx_co_status ON ChangeOrder(status);
CREATE INDEX idx_co_created ON ChangeOrder(created_date DESC);

-- Invoices
CREATE INDEX idx_invoice_project ON Invoice(project_id);
CREATE INDEX idx_invoice_status ON Invoice(status);
CREATE INDEX idx_invoice_due ON Invoice(due_date);

-- Scope Snapshots
CREATE INDEX idx_snapshot_project ON ScopeSnapshot(project_id);
CREATE INDEX idx_snapshot_signed ON ScopeSnapshot(client_signed);
```

---

## SECURITY & RLS

### Authentication Flow
1. User registers → OTP sent → Verify OTP → Token issued
2. User logs in → Token issued
3. Token stored in localStorage
4. Token included in all API requests
5. Protected routes check auth state

### RLS Enforcement
- All entity queries automatically filtered by RLS
- Backend functions can bypass RLS using `base44.asServiceRole`
- Frontend always uses user-scoped calls

### Admin-Only Functions
Functions that require admin role:
- `runSystemAudit`
- User management (invite, update role)
- System-wide automations

### Rate Limiting
- AI classifications: Plan-based monthly limits
- Email sending: Base44 platform limits
- File uploads: Base44 platform limits

---

## AUTOMATION & WEBHOOKS

### Scheduled Automations
1. **Daily Digest** - Daily at 8am user timezone
2. **Invoice Reminders** - Weekly for overdue invoices
3. **Change Order Follow-ups** - 5 days and 12 days after send

### Entity Automations
1. **On Project Create** - Trigger onboarding checklist update
2. **On Request Create** - Auto-classify if not already classified

### Connector Automations
1. **Gmail Webhook** - New emails → Create Request entity

### Automation Payloads
```javascript
// Scheduled automation
{automation, event, data, args}

// Entity automation
{
  event: {type, entity_name, entity_id},
  data: {current entity data},
  old_data: {previous data (update only)},
  changed_fields: ["field1", "field2"],
  payload_too_large: false
}

// Connector automation
{automation, event, data, args}
// data = raw webhook payload from provider
```

---

## KNOWN LIMITATIONS

### Platform Limitations
1. **File Storage** - Cannot store large files in entity fields (use UploadFile integration)
2. **Entity Field Size** - 200KB limit per field
3. **Function Timeout** - Deno Deploy timeout limits
4. **Rate Limits** - Base44 platform rate limits apply

### Current Gaps
1. **Files Tab** - Project Files tab is placeholder (coming soon)
2. **Team Collaboration** - Queen plan feature not fully implemented
3. **API Access** - Queen plan feature not yet built
4. **Mobile Apps** - Not yet published (PWA available)

### Browser Support
- Chrome, Firefox, Safari, Edge (latest 2 versions)
- Mobile: iOS Safari, Chrome Android

### Internationalization
- Currently English only
- Currency: USD only (multi-currency planned)
- Timezone: User's local timezone (auto-detected)

---

## AUDIT CHECKLIST

### Security Audit
- [ ] Verify all RLS rules are correctly configured
- [ ] Test admin-only functions block non-admin users
- [ ] Verify Stripe webhook signature validation
- [ ] Check all backend functions authenticate users
- [ ] Verify no secrets exposed in frontend code
- [ ] Test SQL injection prevention (RLS handles this)
- [ ] Verify XSS prevention (React handles this)

### Performance Audit
- [ ] Check all queries have proper indexes
- [ ] Verify pagination on large lists
- [ ] Test React Query caching strategy
- [ ] Check for memory leaks in real-time subscriptions
- [ ] Verify lazy loading of heavy components
- [ ] Test bundle size optimization

### Functional Audit
- [ ] Test all CRUD operations for each entity
- [ ] Verify plan limits are enforced correctly
- [ ] Test Stripe subscription flow end-to-end
- [ ] Verify AI classification accuracy
- [ ] Test email delivery (change orders, invoices)
- [ ] Verify PDF generation works correctly
- [ ] Test mobile responsiveness
- [ ] Verify all automations trigger correctly

### User Experience Audit
- [ ] Test onboarding flow completion
- [ ] Verify error messages are user-friendly
- [ ] Check loading states for all async operations
- [ ] Test offline behavior (PWA)
- [ ] Verify accessibility (WCAG 2.1 AA)
- [ ] Test keyboard navigation
- [ ] Verify screen reader compatibility

### Data Integrity Audit
- [ ] Verify all foreign key relationships
- [ ] Test cascade deletes
- [ ] Check for orphaned records
- [ ] Verify data export (CSV) accuracy
- [ ] Test data import functionality
- [ ] Verify backup/restore procedures

---

## DEPLOYMENT CHECKLIST

### Pre-Launch
- [ ] All secrets configured in production
- [ ] Stripe products/prices created
- [ ] Stripe webhook endpoint configured
- [ ] Email domain verified (if using custom domain)
- [ ] Custom domain configured (if applicable)
- [ ] SSL certificate active
- [ ] Analytics tracking configured
- [ ] Error monitoring configured (Sentry, etc.)

### Post-Launch
- [ ] Monitor error logs daily
- [ ] Track key metrics (signups, upgrades, churn)
- [ ] Gather user feedback
- [ ] Regular security audits
- [ ] Performance monitoring
- [ ] Backup verification

---

## SUPPORT & MAINTENANCE

### Support Channels
- Email: hello@term1nus.com
- In-app: Contact form
- Documentation: (To be created)

### Maintenance Schedule
- Daily: Monitor error logs
- Weekly: Review user feedback
- Monthly: Security updates, dependency updates
- Quarterly: Major feature releases

### Incident Response
1. Identify issue via error monitoring
2. Reproduce in test environment
3. Fix and test
4. Deploy to production
5. Notify affected users if data impact

---

**Last Updated:** June 3, 2026
**Version:** 1.0.0
**Maintained By:** Term1nus Development Team