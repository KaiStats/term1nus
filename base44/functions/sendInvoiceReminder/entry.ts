import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { invoice_id } = await req.json();
    if (!invoice_id) return Response.json({ error: 'invoice_id required' }, { status: 400 });

    let invoices;
    try { invoices = await base44.entities.Invoice.filter({ id: invoice_id }); } catch (_) {
      return Response.json({ error: 'Invoice not found' }, { status: 404 });
    }
    const invoice = invoices?.[0];
    if (!invoice) return Response.json({ error: 'Invoice not found' }, { status: 404 });

    // Ownership check — prevent IDOR
    if (invoice.created_by_id !== user.id) return Response.json({ error: 'Forbidden' }, { status: 403 });

    // Get project and client
    let clientEmail = null;
    let clientName = null;
    if (invoice.project_id) {
      const projects = await base44.entities.Project.filter({ id: invoice.project_id });
      const project = projects[0];
      if (project?.client_id) {
        const clients = await base44.entities.Client.filter({ id: project.client_id });
        const client = clients[0];
        clientEmail = client?.email;
        clientName = client?.name;
      }
    }

    if (!clientEmail) {
      return Response.json({ error: 'No client email found for this invoice.' }, { status: 400 });
    }

    await base44.integrations.Core.SendEmail({
      to: clientEmail,
      subject: `Reminder: Invoice #${invoice.invoice_number} is outstanding`,
      body: `Hi ${clientName || 'there'},\n\nThis is a friendly reminder that Invoice #${invoice.invoice_number} for $${invoice.amount} is currently outstanding${invoice.due_date ? ` (due ${invoice.due_date})` : ''}.\n\nPlease remit payment at your earliest convenience.\n\nThank you!`,
    });

    // Also notify the user
    await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: `Reminder sent for Invoice #${invoice.invoice_number}`,
      body: `A payment reminder has been sent to ${clientEmail || 'the client'} for Invoice #${invoice.invoice_number} ($${invoice.amount}).`,
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});