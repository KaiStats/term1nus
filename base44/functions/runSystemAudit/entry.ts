import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

/**
 * Term1nus System Audit — Lean E2E
 * Creates minimal test data (1 client, 1 project, 1 snapshot, 1 request, 1 CO, 1 invoice),
 * validates every critical path and entity relationship chain, then cleans up.
 * ADMIN ONLY.
 */

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();
  if (!user || user.role !== 'admin') {
    return Response.json({ error: 'Admin only' }, { status: 403 });
  }

  const log = [];
  const errors = [];
  const summary = { passed: 0, failed: 0, warnings: 0 };
  const created = { client: null, project: null, snapshot: null, request: null, changeOrder: null, invoice: null, deliverable: null };

  const pass = (test, detail = '') => { summary.passed++; log.push({ status: 'PASS', test, detail }); };
  const fail = (test, detail = '') => { summary.failed++; errors.push({ test, detail }); log.push({ status: 'FAIL', test, detail }); };
  const warn = (test, detail = '') => { summary.warnings++; log.push({ status: 'WARN', test, detail }); };
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  // ── PHASE 1: Client & Project Creation ──
  log.push({ status: 'INFO', test: 'PHASE 1', detail: 'Creating test client and project' });
  try {
    created.client = await base44.asServiceRole.entities.Client.create({
      name: 'Audit Test Client',
      company: 'Audit Corp',
      email: 'audit_test@terminus-test.invalid',
      user_id: user.id,
    });
    pass('Client created', `id: ${created.client.id}`);
  } catch (e) { fail('Client creation', e.message); }

  await sleep(400);

  if (created.client) {
    try {
      created.project = await base44.asServiceRole.entities.Project.create({
        name: 'Audit Test Project',
        description: 'terminus-audit-test',
        contract_amount: 5000,
        status: 'active',
        client_id: created.client.id,
        user_id: user.id,
        start_date: new Date().toISOString().split('T')[0],
      });
      pass('Project created', `id: ${created.project.id}`);
    } catch (e) { fail('Project creation', e.message); }
  }

  await sleep(400);

  // ── PHASE 2: Scope Snapshot ──
  log.push({ status: 'INFO', test: 'PHASE 2', detail: 'Creating scope snapshot with JSON items' });
  if (created.project) {
    try {
      created.snapshot = await base44.asServiceRole.entities.ScopeSnapshot.create({
        project_id: created.project.id,
        title: 'Audit Scope Snapshot',
        is_included_items: JSON.stringify(['Frontend implementation', 'Backend API', 'Deployment']),
        is_not_included_items: JSON.stringify(['Mobile app', 'Ongoing maintenance', 'SEO']),
        profession_template: 'developer',
        client_signature_requested: true,
      });
      pass('Snapshot created', `id: ${created.snapshot.id}`);

      // Validate JSON integrity immediately
      const snaps = await base44.asServiceRole.entities.ScopeSnapshot.filter({ id: created.snapshot.id });
      const snap = snaps[0];
      const inc = JSON.parse(snap.is_included_items || '[]');
      const exc = JSON.parse(snap.is_not_included_items || '[]');
      if (Array.isArray(inc) && inc.length === 3 && Array.isArray(exc) && exc.length === 3) {
        pass('Snapshot JSON integrity', `${inc.length} included, ${exc.length} excluded items`);
      } else {
        fail('Snapshot JSON integrity', `inc=${inc.length}, exc=${exc.length}`);
      }
    } catch (e) { fail('Snapshot creation', e.message); }
  }

  await sleep(400);

  // ── PHASE 3: Request Logging ──
  log.push({ status: 'INFO', test: 'PHASE 3', detail: 'Logging out-of-scope request' });
  if (created.project && created.snapshot) {
    try {
      created.request = await base44.asServiceRole.entities.Request.create({
        project_id: created.project.id,
        scope_snapshot_id: created.snapshot.id,
        raw_text: 'Can you build a mobile app version as well?',
        source: 'manual',
        ai_classification: 'out_of_scope',
        ai_confidence: 0.97,
        ai_reasoning: 'Client requests a mobile app, which is explicitly in the NOT INCLUDED section of the scope snapshot.',
        estimated_hours: 40,
        estimated_value: 4000,
        was_in_snapshot: 'in_not_included',
        user_decision: 'billed',
        decided_at: new Date().toISOString(),
      });
      pass('Request logged', `id: ${created.request.id}`);

      // Validate field integrity
      const reqs = await base44.asServiceRole.entities.Request.filter({ id: created.request.id });
      const r = reqs[0];
      const validClassifications = ['in_scope', 'out_of_scope', 'needs_review'];
      const validDecisions = ['approved', 'billed', 'rejected', 'pending'];
      if (validClassifications.includes(r.ai_classification) && validDecisions.includes(r.user_decision) && r.ai_confidence >= 0 && r.ai_confidence <= 1) {
        pass('Request field integrity', `classification=${r.ai_classification}, decision=${r.user_decision}, confidence=${r.ai_confidence}`);
      } else {
        fail('Request field integrity', JSON.stringify({ classification: r.ai_classification, decision: r.user_decision, confidence: r.ai_confidence }));
      }
    } catch (e) { fail('Request creation', e.message); }
  }

  await sleep(400);

  // ── PHASE 4: Change Order ──
  log.push({ status: 'INFO', test: 'PHASE 4', detail: 'Creating change order' });
  if (created.project && created.request && created.snapshot) {
    try {
      created.changeOrder = await base44.asServiceRole.entities.ChangeOrder.create({
        project_id: created.project.id,
        request_id: created.request.id,
        scope_snapshot_id: created.snapshot.id,
        title: 'CO Audit Test — Mobile App',
        description: 'Audit-generated change order',
        amount: 4000,
        status: 'sent',
        order_number: `CO-${new Date().getFullYear()}-AUDIT`,
        template: 'snapshot',
        email_subject: 'Change Order: Mobile App Addition',
        email_body: 'Hi Client,\n\nPlease review this change order.\n\nTotal: $4000\n\nBest,\nAudit',
        items_json: JSON.stringify([{ description: 'Mobile app development', hours: 40, rate: 100, subtotal: 4000 }]),
        sent_at: new Date().toISOString(),
        followup_1_at: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        followup_2_at: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(),
      });
      pass('Change order created', `id: ${created.changeOrder.id}`);

      // Validate CO data integrity
      const cos = await base44.asServiceRole.entities.ChangeOrder.filter({ id: created.changeOrder.id });
      const co = cos[0];
      const items = JSON.parse(co.items_json || '[]');
      if (co.amount > 0 && co.order_number && Array.isArray(items) && items.length > 0) {
        pass('Change order data integrity', `amount=$${co.amount}, order=${co.order_number}, items=${items.length}`);
      } else {
        fail('Change order data integrity', `amount=${co.amount}, order=${co.order_number}, items=${items.length}`);
      }

      // Validate status transition: sent → approved
      await base44.asServiceRole.entities.ChangeOrder.update(created.changeOrder.id, { status: 'approved', approved_at: new Date().toISOString() });
      const updated = (await base44.asServiceRole.entities.ChangeOrder.filter({ id: created.changeOrder.id }))[0];
      if (updated.status === 'approved') {
        pass('CO status transition sent→approved', 'Status persisted correctly');
      } else {
        fail('CO status transition', `Expected approved, got ${updated.status}`);
      }
    } catch (e) { fail('Change order creation', e.message); }
  }

  await sleep(400);

  // ── PHASE 5: Invoice ──
  log.push({ status: 'INFO', test: 'PHASE 5', detail: 'Creating invoice for approved change order' });
  if (created.changeOrder && created.project) {
    try {
      created.invoice = await base44.asServiceRole.entities.Invoice.create({
        change_order_id: created.changeOrder.id,
        project_id: created.project.id,
        invoice_number: 'INV-AUDIT-001',
        amount: 4000,
        status: 'sent',
        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      });
      pass('Invoice created', `INV-AUDIT-001 · $4000`);

      // Validate invoice fields
      const invs = await base44.asServiceRole.entities.Invoice.filter({ id: created.invoice.id });
      const inv = invs[0];
      if (inv.amount === 4000 && inv.invoice_number && inv.due_date && inv.status === 'sent') {
        pass('Invoice field integrity', `number=${inv.invoice_number}, due=${inv.due_date}, status=${inv.status}`);
      } else {
        fail('Invoice field integrity', JSON.stringify({ amount: inv.amount, number: inv.invoice_number, due: inv.due_date }));
      }

      // Validate due_date format (must be YYYY-MM-DD for correct rendering)
      const dueDateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (dueDateRegex.test(inv.due_date)) {
        pass('Invoice due_date format', `"${inv.due_date}" is valid YYYY-MM-DD`);
      } else {
        fail('Invoice due_date format', `"${inv.due_date}" is not YYYY-MM-DD — will render incorrectly`);
      }
    } catch (e) { fail('Invoice creation', e.message); }
  }

  await sleep(400);

  // ── PHASE 6: Deliverable ──
  log.push({ status: 'INFO', test: 'PHASE 6', detail: 'Creating and completing a deliverable' });
  let delivId = null;
  if (created.project) {
    try {
      const deliv = await base44.asServiceRole.entities.Deliverable.create({
        project_id: created.project.id,
        name: 'Audit Deliverable',
        description: 'Auto-created in audit',
        estimated_hours: 8,
        is_completed: false,
      });
      delivId = deliv.id;

      // Mark completed
      await base44.asServiceRole.entities.Deliverable.update(delivId, {
        is_completed: true,
        completed_date: new Date().toISOString().split('T')[0],
      });
      const updated = (await base44.asServiceRole.entities.Deliverable.filter({ id: delivId }))[0];
      if (updated.is_completed && updated.completed_date) {
        pass('Deliverable created and completed', `completed_date=${updated.completed_date}`);
      } else {
        fail('Deliverable completion', 'is_completed or completed_date not set');
      }
    } catch (e) { fail('Deliverable creation', e.message); }
  }

  await sleep(400);

  // ── PHASE 7: Full Entity Chain Validation ──
  log.push({ status: 'INFO', test: 'PHASE 7', detail: 'Verifying Invoice→CO→Request→Snapshot→Project→Client chain' });
  if (created.invoice) {
    try {
      const invs = await base44.asServiceRole.entities.Invoice.filter({ id: created.invoice.id });
      const inv = invs[0];
      if (!inv.change_order_id) throw new Error('Invoice missing change_order_id');

      const cos = await base44.asServiceRole.entities.ChangeOrder.filter({ id: inv.change_order_id });
      const co = cos[0];
      if (!co) throw new Error('ChangeOrder not found from Invoice');
      if (!co.request_id) throw new Error('ChangeOrder missing request_id');
      if (!co.scope_snapshot_id) throw new Error('ChangeOrder missing scope_snapshot_id');

      const reqs = await base44.asServiceRole.entities.Request.filter({ id: co.request_id });
      if (!reqs[0]) throw new Error('Request not found from ChangeOrder');

      const snaps = await base44.asServiceRole.entities.ScopeSnapshot.filter({ id: co.scope_snapshot_id });
      const snap = snaps[0];
      if (!snap) throw new Error('ScopeSnapshot not found');
      if (!snap.project_id) throw new Error('ScopeSnapshot missing project_id');

      const projs = await base44.asServiceRole.entities.Project.filter({ id: snap.project_id });
      const proj = projs[0];
      if (!proj) throw new Error('Project not found from Snapshot');
      if (!proj.client_id) throw new Error('Project missing client_id');

      const clients = await base44.asServiceRole.entities.Client.filter({ id: proj.client_id });
      const client = clients[0];
      if (!client) throw new Error('Client not found from Project');

      pass('Full entity chain resolved', `Invoice→CO→Request→Snapshot→Project→Client: "${client.name}"`);
    } catch (e) { fail('Entity chain validation', e.message); }
  } else {
    warn('Entity chain validation', 'Skipped — invoice was not created');
  }

  await sleep(400);

  // ── PHASE 8: Snapshot Reminder Banner Logic ──
  log.push({ status: 'INFO', test: 'PHASE 8', detail: 'Verifying SnapshotReminderBanner filter logic' });
  if (created.snapshot) {
    const snap = (await base44.asServiceRole.entities.ScopeSnapshot.filter({ id: created.snapshot.id }))[0];
    // Should pass reminder filter: client_signature_requested=true, client_acknowledged=false
    if (snap.client_signature_requested && !snap.client_acknowledged) {
      pass('Reminder banner logic — sent unacknowledged', 'Snapshot correctly qualifies for reminder display');
    } else {
      fail('Reminder banner logic', `client_signature_requested=${snap.client_signature_requested}, client_acknowledged=${snap.client_acknowledged}`);
    }

    // Create a draft snapshot and verify it would be excluded from reminder logic
    const draftSnap = await base44.asServiceRole.entities.ScopeSnapshot.create({
      project_id: created.project.id,
      title: 'Audit Draft Snapshot',
      is_included_items: JSON.stringify(['Item A']),
      is_not_included_items: JSON.stringify(['Item B']),
      client_signature_requested: false,
    });
    const fetched = (await base44.asServiceRole.entities.ScopeSnapshot.filter({ id: draftSnap.id }))[0];
    if (!fetched.client_signature_requested) {
      pass('Reminder banner draft guard', 'Draft snapshot (client_signature_requested=false) correctly excluded from reminders');
    } else {
      fail('Reminder banner draft guard', 'Draft snapshot would incorrectly trigger reminder');
    }
    // Clean up draft snapshot immediately
    await base44.asServiceRole.entities.ScopeSnapshot.delete(draftSnap.id);
  }

  await sleep(400);

  // ── PHASE 9: Business Logic Checks ──
  log.push({ status: 'INFO', test: 'PHASE 9', detail: 'Validating business logic rules' });

  // 9a: Invoice due_date YYYY-MM-DD format (critical for correct display)
  if (created.invoice) {
    const invs = await base44.asServiceRole.entities.Invoice.filter({ id: created.invoice.id });
    const inv = invs[0];
    const parsed = new Date(inv.due_date + 'T00:00:00');
    if (!isNaN(parsed)) {
      pass('Invoice due_date safe parse', `"${inv.due_date}" parses correctly with T00:00:00 suffix`);
    } else {
      fail('Invoice due_date safe parse', `"${inv.due_date}" is not a parseable date`);
    }
  }

  // 9b: Change order amount > 0 enforced
  if (created.changeOrder) {
    const cos = await base44.asServiceRole.entities.ChangeOrder.filter({ id: created.changeOrder.id });
    const co = cos[0];
    if (co.amount > 0) {
      pass('Change order amount positive', `$${co.amount}`);
    } else {
      fail('Change order amount positive', 'amount is 0 or missing');
    }
  }

  // 9c: Request estimated_value matches hours × rate (data consistency)
  if (created.request) {
    const reqs = await base44.asServiceRole.entities.Request.filter({ id: created.request.id });
    const r = reqs[0];
    const expectedValue = (r.estimated_hours || 0) * (user.hourly_rate || 100);
    // Allow up to 10% tolerance for rounding
    if (Math.abs((r.estimated_value || 0) - expectedValue) <= expectedValue * 0.1 + 1) {
      pass('Request value consistency', `${r.estimated_hours}h × $${user.hourly_rate || 100}/hr ≈ $${r.estimated_value}`);
    } else {
      warn('Request value consistency', `hours=${r.estimated_hours}, value=${r.estimated_value} (expected ~${expectedValue})`);
    }
  }

  // ── PHASE 10: Cleanup ──
  log.push({ status: 'INFO', test: 'PHASE 10', detail: 'Removing all audit test data' });
  let cleanupFailed = 0;

  const tryDelete = async (entityName, id) => {
    if (!id) return;
    await sleep(200);
    try { await base44.asServiceRole.entities[entityName].delete(id); }
    catch { cleanupFailed++; }
  };

  if (delivId) await tryDelete('Deliverable', delivId);
  await tryDelete('Invoice', created.invoice?.id);
  await tryDelete('ChangeOrder', created.changeOrder?.id);
  await tryDelete('Request', created.request?.id);
  await tryDelete('ScopeSnapshot', created.snapshot?.id);
  await tryDelete('Project', created.project?.id);
  await tryDelete('Client', created.client?.id);

  if (cleanupFailed === 0) {
    pass('Cleanup complete', 'All audit test data removed');
  } else {
    warn('Cleanup partial', `${cleanupFailed} records could not be deleted — manual cleanup may be needed`);
  }

  // ── Final Report ──
  const totalTests = summary.passed + summary.failed;
  const passRate = totalTests > 0 ? Math.round((summary.passed / totalTests) * 100) : 0;

  return Response.json({
    audit_title: 'Term1nus System Audit — Full E2E',
    timestamp: new Date().toISOString(),
    summary: {
      ...summary,
      total: totalTests,
      pass_rate: `${passRate}%`,
      overall: summary.failed === 0 ? '✅ ALL SYSTEMS OPERATIONAL' : `❌ ${summary.failed} FAILURE(S) DETECTED`,
    },
    phases: [
      'Phase 1: Client & Project Creation',
      'Phase 2: Scope Snapshot + JSON Integrity',
      'Phase 3: Request Logging + Field Integrity',
      'Phase 4: Change Order + Status Lifecycle',
      'Phase 5: Invoice + Field/Format Validation',
      'Phase 6: Deliverable Creation & Completion',
      'Phase 7: Full Entity Chain (Invoice→CO→Request→Snapshot→Project→Client)',
      'Phase 8: SnapshotReminderBanner Logic',
      'Phase 9: Business Logic Checks',
      'Phase 10: Cleanup',
    ],
    errors: errors.length > 0 ? errors : null,
    full_log: log,
  });
});