import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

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

    let clientEmail = null;
    let clientName = null;
    let projectName = null;

    if (invoice.project_id) {
      const projects = await base44.entities.Project.filter({ id: invoice.project_id });
      const project = projects[0];
      projectName = project?.name;
      if (project?.client_id) {
        const clients = await base44.entities.Client.filter({ id: project.client_id });
        const client = clients[0];
        clientEmail = client?.email;
        clientName = client?.name;
      }
    }

    const businessName = user.business_name || user.full_name || 'Term1nus';
    const dueStr = invoice.due_date ? ` due on ${invoice.due_date}` : '';

    if (!clientEmail) {
      return Response.json({ error: 'No client email found for this invoice. Please link a client with an email address to this project.' }, { status: 400 });
    }

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: `${businessName} <noreply@term1nus.com>`,
        to: [clientEmail],
        subject: `Invoice #${invoice.invoice_number} from ${businessName}`,
        text: `Hi ${clientName || 'there'},\n\nPlease find your invoice #${invoice.invoice_number} for $${invoice.amount}${projectName ? ` (${projectName})` : ''}${dueStr}.\n\n${invoice.pdf_url ? `Download PDF: ${invoice.pdf_url}\n\n` : ''}Thank you for your business!\n\n${businessName}`,
      }),
    });
    if (!resendRes.ok) throw new Error(`Resend error: ${await resendRes.text()}`);

    await base44.entities.Invoice.update(invoice_id, { status: 'sent' });

    return Response.json({ success: true, sent_to: clientEmail });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});