import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { change_order_id, generate_invoice } = await req.json();
    if (!change_order_id) return Response.json({ error: 'change_order_id required' }, { status: 400 });

    // Validate change order exists before approving
    let cos;
    try {
      cos = await base44.entities.ChangeOrder.filter({ id: change_order_id });
    } catch (err) {
      return Response.json({ error: 'Failed to fetch change order', detail: err.message }, { status: 500 });
    }
    
    const co = cos[0];
    if (!co) return Response.json({ error: 'Change order not found', change_order_id }, { status: 404 });

    // Approve the change order
    try {
      await base44.entities.ChangeOrder.update(change_order_id, {
        status: 'approved',
        approved_at: new Date().toISOString(),
      });
    } catch (err) {
      return Response.json({ error: 'Failed to approve change order', detail: err.message }, { status: 500 });
    }

    if (!generate_invoice) return Response.json({ success: true });

    // Generate invoice number: count existing invoices for this user
    const allInvoices = await base44.entities.Invoice.list();
    const userInvoices = allInvoices.filter(i => i.created_by === user.email);
    const year = new Date().getFullYear();
    const num = String(userInvoices.length + 1).padStart(3, '0');
    const invoice_number = `INV-${year}-${num}`;

    // Calculate due date
    const terms = user.payment_terms || 'net_30';
    const days = terms === 'net_15' ? 15 : terms === 'net_60' ? 60 : 30;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + days);

    const invoice = await base44.entities.Invoice.create({
      project_id: co.project_id,
      change_order_id: change_order_id,
      invoice_number,
      amount: co.amount || co.additional_amount || 0,
      status: 'draft',
      due_date: dueDate.toISOString().slice(0, 10),
    });

    // Update project creep_value_recovered
    if (co.project_id) {
      const projs = await base44.entities.Project.filter({ id: co.project_id });
      const project = projs[0];
      if (project) {
        await base44.entities.Project.update(co.project_id, {
          creep_value_recovered: (project.creep_value_recovered || 0) + (co.additional_amount || 0),
        });
      }
    }

    // Generate PDF
    try {
      await base44.functions.invoke('generateInvoicePDF', { invoice_id: invoice.id });
    } catch (_) {}

    return Response.json({ success: true, invoice_id: invoice.id, invoice_number });
  } catch (error) {
    console.error('approveChangeOrder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});