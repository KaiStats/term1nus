import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { change_order_id } = await req.json();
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

    // Resolve client email and project name
    let clientEmail = null, clientName = 'Client', projectName = 'your project';
    try {
      if (co.project_id) {
        const projs = await base44.entities.Project.filter({ id: co.project_id });
        const project = projs[0];
        if (project?.client_id) {
          const clients = await base44.entities.Client.filter({ id: project.client_id });
          const client = clients[0];
          clientEmail = client?.email;
          clientName = client?.name || 'Client';
          projectName = project?.name || 'your project';
        }
      }
    } catch (err) {
      return Response.json({ error: 'Failed to resolve client information', detail: err.message }, { status: 500 });
    }

    if (!clientEmail) return Response.json({ error: 'No client email found for this change order', change_order_id }, { status: 400 });

    // Use existing Stripe payment link from CO if available (via invoice), or skip
    // Note: sendChangeOrder creates the payment link on initial send, so we reference it here
    // For now, we don't create a new one — just send the reminder text
    const sentDate = co.sent_at ? format(new Date(co.sent_at), 'MMMM d, yyyy') : 'recently';

    // Send lightweight reminder email via Resend
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: `${user.full_name || 'Term1nus'} <noreply@term1nus.com>`,
        to: [clientEmail],
        subject: `Following up: ${co.title}`,
        text: `Hi ${clientName},\n\nJust following up on the change order I sent for ${projectName} on ${sentDate}. You can review and approve it at your convenience.\n\nLet me know if you have any questions.\n\nBest,\n${user.full_name || 'Your Freelancer'}`,
      }),
    });
    if (!resendRes.ok) throw new Error(`Resend error: ${await resendRes.text()}`);

    // Audit log — reminder sent
    await base44.asServiceRole.entities.AuditLog.create({
      entity_type: 'ChangeOrder',
      entity_id: change_order_id,
      user_id: user.id,
      user_name: user.full_name || user.email || 'Unknown',
      action: 'reminder_sent',
      detail: `Reminder email sent to ${clientName}`,
      project_id: co.project_id || null,
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('sendChangeOrderReminder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

// Helper for date formatting (avoid external dependency)
function format(date, formatStr) {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const month = months[date.getMonth()];
  const day = date.getDate();
  if (formatStr === 'MMMM d, yyyy') return `${month} ${day}, ${date.getFullYear()}`;
  if (formatStr === 'MMMM d') return `${month} ${day}`;
  return date.toLocaleDateString();
}