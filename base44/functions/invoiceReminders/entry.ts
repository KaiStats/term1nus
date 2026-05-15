import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const invoices = await base44.asServiceRole.entities.Invoice.list('-created_date', 500);
    const now = new Date();
    const sentCount = { reminders: 0, overdue_updates: 0 };

    for (const invoice of invoices) {
      if (invoice.status !== 'sent' && invoice.status !== 'overdue') continue;
      if (!invoice.due_date) continue;

      const due = new Date(invoice.due_date);
      const diffDays = Math.round((now - due) / (1000 * 60 * 60 * 24));

      // Get project + client
      let clientEmail = null, clientName = null, projectName = null;
      if (invoice.project_id) {
        const projects = await base44.asServiceRole.entities.Project.filter({ id: invoice.project_id });
        const project = projects[0];
        projectName = project?.name;
        if (project?.client_id) {
          const clients = await base44.asServiceRole.entities.Client.filter({ id: project.client_id });
          const client = clients[0];
          clientEmail = client?.email;
          clientName = client?.name;
        }
      }

      // Mark overdue
      if (diffDays > 0 && invoice.status === 'sent') {
        await base44.asServiceRole.entities.Invoice.update(invoice.id, { status: 'overdue' });
        sentCount.overdue_updates++;
      }

      if (!clientEmail) continue;

      // Reminder schedule: -3, 0, +3, +7 days
      const reminderDays = [-3, 0, 3, 7];
      if (!reminderDays.includes(diffDays)) continue;

      let subject, body;
      if (diffDays === -3) {
        subject = `Friendly reminder: Invoice #${invoice.invoice_number} due in 3 days`;
        body = `Hi ${clientName || 'there'},\n\nJust a heads up — Invoice #${invoice.invoice_number} for $${invoice.amount} is due on ${invoice.due_date}. Please let us know if you have any questions.\n\nThank you!`;
      } else if (diffDays === 0) {
        subject = `Invoice #${invoice.invoice_number} is due today`;
        body = `Hi ${clientName || 'there'},\n\nInvoice #${invoice.invoice_number} for $${invoice.amount} is due today. Please remit payment at your earliest convenience.\n\nThank you!`;
      } else if (diffDays === 3) {
        subject = `Invoice #${invoice.invoice_number} is now 3 days overdue`;
        body = `Hi ${clientName || 'there'},\n\nInvoice #${invoice.invoice_number} for $${invoice.amount} is now 3 days past due. Please arrange payment as soon as possible.\n\nThank you!`;
      } else {
        subject = `Please remit payment: Invoice #${invoice.invoice_number}`;
        body = `Hi ${clientName || 'there'},\n\nInvoice #${invoice.invoice_number} for $${invoice.amount} is now 7 days overdue. Please remit payment immediately or contact us to discuss payment arrangements.\n\nThank you!`;
      }

      await base44.asServiceRole.integrations.Core.SendEmail({ to: clientEmail, subject, body });
      sentCount.reminders++;
    }

    return Response.json({ success: true, ...sentCount });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});