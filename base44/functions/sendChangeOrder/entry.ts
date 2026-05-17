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
      from_name: user.full_name || 'Terminus',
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

    // Send follow-up 1 (day 5)
    await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: `Reminder: Follow up on change order sent to ${clientName}`,
      body: `Hi ${user.full_name || 'there'},\n\nJust a reminder — you sent a change order to ${clientName} on ${sentDateStr} for $${(co.amount || co.additional_amount || 0).toLocaleString()}.\n\nNo response yet. Consider sending them a quick nudge:\n\n"Hi ${clientName}, just checking in on the change order I sent on ${sentDateStr}. Let me know if you have any questions!"\n\nYou can view and manage it in Terminus.\n\n— Terminus`,
      from_name: 'Terminus',
    });

    // Send follow-up 2 (day 12)
    await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: `Final reminder: Change order to ${clientName} still pending`,
      body: `Hi ${user.full_name || 'there'},\n\nIt's been 12 days since you sent a change order to ${clientName} for $${(co.amount || co.additional_amount || 0).toLocaleString()}.\n\nThis is your second reminder. If you haven't heard back, consider following up directly or marking this as expired in Terminus.\n\n"Hi ${clientName}, I wanted to follow up one more time on the change order from ${sentDateStr}. Please let me know how you'd like to proceed."\n\n— Terminus`,
      from_name: 'Terminus',
    });

    return Response.json({ success: true, sent_at: sentAt, follow_ups_scheduled: [followUp1Date, followUp2Date] });
  } catch (error) {
    console.error('sendChangeOrder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});