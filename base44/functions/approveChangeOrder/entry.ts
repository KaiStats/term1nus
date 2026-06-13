import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

async function computeHmac(data, keyHex) {
  const enc = new TextEncoder();
  const keyBytes = Uint8Array.from(keyHex.match(/.{2}/g).map(b => parseInt(b, 16)));
  const cryptoKey = await crypto.subtle.importKey(
    'raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(data));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { change_order_id, generate_invoice } = await req.json();
    if (!change_order_id) return Response.json({ error: 'change_order_id required' }, { status: 400 });

    // Fetch change order
    let cos;
    try {
      cos = await base44.entities.ChangeOrder.filter({ id: change_order_id });
    } catch (_) {
      return Response.json({ error: 'Change order not found' }, { status: 404 });
    }
    const co = cos?.[0];
    if (!co) return Response.json({ error: 'Change order not found' }, { status: 404 });

    // Ownership check — prevent IDOR
    if (co.created_by_id !== user.id) return Response.json({ error: 'Forbidden' }, { status: 403 });

    // Scope integrity verification — if the change order references a snapshot, verify it hasn't been tampered with
    if (co.scope_snapshot_id) {
      const signingKey = Deno.env.get('SCOPE_SIGNING_KEY');
      if (signingKey) {
        const snaps = await base44.entities.ScopeSnapshot.filter({ id: co.scope_snapshot_id });
        const snapshot = snaps[0];
        if (snapshot?.scope_snapshot_signature) {
          const canonicalScope = JSON.stringify({
            included: JSON.parse(snapshot.is_included_items || '[]'),
            excluded: JSON.parse(snapshot.is_not_included_items || '[]'),
          });
          const currentSig = await computeHmac(canonicalScope, signingKey);
          if (currentSig !== snapshot.scope_snapshot_signature) {
            console.error(`Scope integrity check FAILED for snapshot ${co.scope_snapshot_id}`);
            return Response.json({ error: 'Scope integrity check failed — snapshot may have been modified after signing.' }, { status: 409 });
          }
        }
      }
    }

    // Approve the change order
    await base44.entities.ChangeOrder.update(change_order_id, {
      status: 'approved',
      approved_at: new Date().toISOString(),
    });

    if (!co.recovered_counted) {
      const coAmount = co.amount || 0;
      await base44.auth.updateMe({
        total_recovered: (user.total_recovered || 0) + coAmount,
        total_creep_recovered: (user.total_creep_recovered || 0) + coAmount,
      });
      await base44.entities.ChangeOrder.update(co.id, { recovered_counted: true });
    }

    // Audit log — approved
    await base44.asServiceRole.entities.AuditLog.create({
      entity_type: 'ChangeOrder',
      entity_id: change_order_id,
      user_id: user.id,
      user_name: user.full_name || user.email || 'Unknown',
      action: 'approved',
      detail: `Change order approved for $${coAmount.toLocaleString()}`,
      project_id: co.project_id || null,
    });

    if (!generate_invoice) return Response.json({ success: true });

    // Generate unique invoice number for this user (use user-scoped list for accurate count)
    const userInvoices = await base44.entities.Invoice.list('-created_date', 500);
    const year = new Date().getFullYear();
    const num = String(userInvoices.length + 1).padStart(3, '0');
    const invoice_number = `INV-${year}-${num}`;

    // Calculate due date based on payment_terms
    const terms = user.payment_terms || 'net_30';
    const days = terms === 'net_15' ? 15 : terms === 'net_60' ? 60 : 30;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + days);

    const invoice = await base44.entities.Invoice.create({
      project_id: co.project_id,
      change_order_id: change_order_id,
      invoice_number,
      amount: coAmount,
      status: 'draft',
      due_date: dueDate.toISOString().slice(0, 10),
    });

    // Audit log — invoice created
    await base44.asServiceRole.entities.AuditLog.create({
      entity_type: 'ChangeOrder',
      entity_id: change_order_id,
      user_id: user.id,
      user_name: user.full_name || user.email || 'Unknown',
      action: 'invoice_created',
      detail: `Invoice ${invoice_number} created for $${coAmount.toLocaleString()}`,
      project_id: co.project_id || null,
    });

    // Generate PDF (non-blocking — don't fail if PDF generation fails)
    try {
      await base44.functions.invoke('generateInvoicePDF', { invoice_id: invoice.id });
    } catch (pdfErr) {
      console.warn('PDF generation failed (non-fatal):', pdfErr.message);
    }

    return Response.json({ success: true, invoice_id: invoice.id, invoice_number });
  } catch (error) {
    console.error('approveChangeOrder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});