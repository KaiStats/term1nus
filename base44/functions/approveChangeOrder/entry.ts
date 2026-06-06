import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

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