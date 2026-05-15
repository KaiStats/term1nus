import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { change_order_id } = await req.json();
    if (!change_order_id) return Response.json({ error: 'change_order_id required' }, { status: 400 });

    const cos = await base44.entities.ChangeOrder.filter({ id: change_order_id });
    const co = cos[0];
    if (!co) return Response.json({ error: 'Not found' }, { status: 404 });

    // Find client email
    let clientEmail = null, clientName = 'Client';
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

    if (!clientEmail) return Response.json({ error: 'No client email found' }, { status: 400 });

    // Send email
    await base44.integrations.Core.SendEmail({
      to: clientEmail,
      subject: co.email_subject || `Change Order: ${co.title}`,
      body: co.email_body || `Hi ${clientName},\n\nPlease review the attached change order.\n\nTotal: $${co.additional_amount}\n\nBest,\n${user.full_name || 'Your Freelancer'}`,
      from_name: user.full_name || 'ScopeGuard',
    });

    // Update status
    await base44.entities.ChangeOrder.update(change_order_id, {
      status: 'sent',
      sent_at: new Date().toISOString(),
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('sendChangeOrder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});