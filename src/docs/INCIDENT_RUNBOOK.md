# Term1nus — Incident Runbook
**Version:** 1.0 | **Last Updated:** 2026-06-09 | **Owner:** Engineering / Founder

---

## RUNBOOK 1 — AI API Outage (InvokeLLM / Classification Failure)

### Symptoms
- Request classification returns `needs_review` for every submission
- `classifyRequest` function returns 5xx or timeout
- Users report "AI is not analyzing requests"

### Immediate Actions (< 5 min)
1. **Verify**: Check Base44 function logs for `classifyRequest` — confirm error type (timeout vs. API error)
2. **Communicate**: Post status update in any active user channels: *"AI classification is temporarily unavailable. Requests are being saved and can be manually reviewed."*
3. **Fail-safe**: The system defaults `ai_classification: "needs_review"` — no data is lost. Users can still log requests manually.

### Mitigation
- All incoming requests still save to DB with `needs_review` status
- Users can manually set `user_decision` (approve / bill / reject) without AI
- No change orders are auto-blocked — freelancer workflow continues

### Recovery
1. Confirm Base44 integration credits are not exhausted (check Dashboard → Billing)
2. Once restored, requests stuck on `needs_review` can be re-classified manually or left as-is
3. Log incident in `AuditLog` with `entity_type: "Incident"`, `action: "ai_outage_resolved"`

### Escalation
- Base44 support: support@base44.com
- ETA for resolution: typically < 2 hours for platform-level issues

---

## RUNBOOK 2 — Stripe Outage

### Symptoms
- `stripeCheckout` or `stripePortal` returns errors
- Payment links not generating
- Webhooks not firing (invoices stuck in `sent` status)
- Users cannot upgrade or access billing portal

### Immediate Actions (< 5 min)
1. **Check**: https://status.stripe.com — confirm outage scope
2. **Communicate**: Notify any users in active payment flows: *"Payment processing is temporarily unavailable. Your data is safe and no charges have been lost."*
3. **Do NOT retry** webhook handlers — Stripe will replay them automatically once restored

### Mitigation
- All change orders, invoices, and projects continue to function normally
- New subscriptions cannot be created — log any manual upgrade requests
- Existing subscribers are unaffected (access controlled by `user.plan` in DB, not live Stripe check)

### Recovery
1. Once Stripe is restored, verify webhook replay via Stripe Dashboard → Webhooks → recent deliveries
2. Confirm `ProcessedWebhookEvent` table has no duplicates from replayed events (idempotency key is `event_id`)
3. Manually trigger `stripeInvoiceExport` if the monthly export window was missed
4. Log resolution in `AuditLog` with `entity_type: "Incident"`, `action: "stripe_outage_resolved"`

### Escalation
- Stripe status: https://status.stripe.com
- Stripe support: https://support.stripe.com
- Critical billing issues: dashboard.stripe.com → Support

---

## RUNBOOK 3 — Mass Data Loss

### Symptoms
- Users report missing projects, requests, or change orders
- Entity queries return empty unexpectedly
- Bulk delete triggered by accident or malicious actor

### Immediate Actions (< 15 min)
1. **Stop the bleeding**: If an active user is causing deletion, suspend their account immediately via Base44 Dashboard → Users
2. **Scope the loss**: Query `AuditLog` — it has append-only writes and should reflect last known state
3. **Check nightly backup**: Query `AuditLog` for `entity_type: "NightlyBackup"` — find the most recent export timestamp

```
AuditLog.filter({ entity_type: "NightlyBackup" }, "-created_date", 1)
→ detail field contains full JSON snapshot of all entities
```

4. **Preserve evidence**: Do not modify any remaining records until scope is confirmed

### Data Recovery
1. Locate the most recent `NightlyBackup` AuditLog entry (runs daily at 2am UTC)
2. Parse the `detail` JSON — it contains snapshots of Projects, Requests, ChangeOrders, Invoices, ScopeSnapshots
3. Re-insert missing records using Base44 admin SDK or Dashboard entity editor
4. Cross-reference with `stripeInvoiceExport` AuditLog entries for financial reconciliation

### Prevention
- RLS rules restrict all entity access to `user_id` ownership — cross-user deletion is impossible
- Only `admin` role can delete AuditLog entries
- Nightly backup cron captures full state daily (see `nightlyBackup` function)

### Escalation
- Base44 data recovery: support@base44.com — include app ID and approximate time of loss
- If criminal activity suspected: preserve all logs before contacting support

---

## General Incident Protocol

| Step | Action |
|------|--------|
| 1 | Identify and scope the issue |
| 2 | Communicate to affected users within 10 minutes |
| 3 | Apply immediate mitigation (fail-safes listed above) |
| 4 | Resolve root cause |
| 5 | Log in AuditLog with `entity_type: "Incident"` |
| 6 | Write a 3-sentence post-mortem within 24 hours |

---

## Key Contacts & Links

| Resource | URL |
|----------|-----|
| Base44 Status | https://base44.com |
| Base44 Support | support@base44.com |
| Stripe Status | https://status.stripe.com |
| Stripe Dashboard | https://dashboard.stripe.com |
| App AuditLog | Query `AuditLog` entity in Base44 Dashboard |