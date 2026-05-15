import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // This is a scheduled function — use service role
    const now = new Date();

    const allCOs = await base44.asServiceRole.entities.ChangeOrder.list();
    const sentCOs = allCOs.filter(co => co.status === 'sent' && co.sent_at);

    for (const co of sentCOs) {
      const daysSinceSent = Math.floor((now - new Date(co.sent_at)) / (1000 * 60 * 60 * 24));

      if (daysSinceSent >= 12) {
        // Mark as expired
        await base44.asServiceRole.entities.ChangeOrder.update(co.id, { status: 'expired' });
        console.log(`Expired CO ${co.id} (${daysSinceSent} days since sent)`);
        continue;
      }

      if (daysSinceSent === 5) {
        // Send follow-up reminder
        let clientEmail = null, clientName = 'Client', userName = '', userEmail = '';

        if (co.project_id) {
          const projs = await base44.asServiceRole.entities.Project.filter({ id: co.project_id });
          const project = projs[0];
          if (project?.client_id) {
            const clients = await base44.asServiceRole.entities.Client.filter({ id: project.client_id });
            const client = clients[0];
            clientEmail = client?.email;
            clientName = client?.name || 'Client';
          }
        }

        if (clientEmail) {
          const sentDate = new Date(co.sent_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: clientEmail,
            subject: `Following up: ${co.title}`,
            body: `Hi ${clientName},\n\nJust following up on the change order I sent on ${sentDate}.\n\n"${co.title}" — $${co.additional_amount}\n\nPlease let me know if you have any questions or would like to discuss further.\n\nBest,`,
            from_name: 'ScopeGuard',
          });
          console.log(`Sent follow-up for CO ${co.id} to ${clientEmail}`);
        }
      }
    }

    return Response.json({ processed: sentCOs.length });
  } catch (error) {
    console.error('changeOrderFollowup error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});