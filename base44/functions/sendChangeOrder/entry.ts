import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { change_order_id } = await req.json();
    if (!change_order_id) return Response.json({ error: 'change_order_id required' }, { status: 400 });

    // Validate change order exists
    let cos;
    try {
      cos = await base44.entities.ChangeOrder.filter({ id: change_order_id });
    } catch (err) {
      return Response.json({ error: 'Failed to fetch change order', detail: err.message }, { status: 500 });
    }
    
    const co = cos[0];
    if (!co) return Response.json({ error: 'Change order not found', change_order_id }, { status: 404 });

    // Resolve client email
    let clientEmail = null, clientName = 'Client';
    try {
      if (co.project_id) {
        const projs = await base44.entities.Project.filter({ id: co.project_id });
        const project = projs[0];
        if (project?.client_id) {
          const clients = await base44.entities.Client.filter({ id: project.client_id });
          const client = clients[0];
          clientEmail = client?.email;
          clientName = client?.name || 'Client';
        }
      }
    } catch (err) {
      return Response.json({ error: 'Failed to resolve client information', detail: err.message }, { status: 500 });
    }

    if (!clientEmail) return Response.json({ error: 'No client email found for this change order', change_order_id }, { status: 400 });

    // Send the main email
    await base44.integrations.Core.SendEmail({
      to: clientEmail,
      subject: co.email_subject || `Change Order: ${co.title}`,
      body: co.email_body || `Hi ${clientName},\n\nPlease review the attached change order.\n\nTotal: $${co.amount || co.additional_amount}\n\nBest,\n${user.full_name || 'Your Freelancer'}`,
      from_name: user.full_name || 'Term1nus',
    });

    const sentAt = new Date().toISOString();

    // Update status + sent_at
    await base44.entities.ChangeOrder.update(change_order_id, {
      status: 'sent',
      sent_at: sentAt,
    });

    // Schedule follow-up 1: 5 days
    const followUp1Date = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
    // Schedule follow-up 2: 12 days
    const followUp2Date = new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString();

    const sentDateStr = new Date(sentAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

    // Send one confirmation to the freelancer noting follow-ups will come via the changeOrderFollowup automation
    await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: `✅ Change order sent to ${clientName}`,
      body: `Hi ${user.full_name || 'there'},\n\nYour change order for $${(co.amount || co.additional_amount || 0).toLocaleString()} was sent to ${clientName} on ${sentDateStr}.\n\nYou'll receive follow-up reminders at day 5 and day 12 if they haven't responded. You can also log in to Term1nus to track status and send a manual reminder.\n\n— Term1nus`,
      from_name: 'Term1nus',
    });

    return Response.json({ success: true, sent_at: sentAt, follow_ups_scheduled: [followUp1Date, followUp2Date] });
  } catch (error) {
    console.error('sendChangeOrder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});