import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // This is a scheduled function — use service role
    const now = new Date();

    const allCOs = await base44.asServiceRole.entities.ChangeOrder.list('-created_date', 500);
    const sentCOs = allCOs.filter(co => co.status === 'sent' && co.sent_at);

    let processed = 0;
    let followUpsSent = 0;
    let expired = 0;

    for (const co of sentCOs) {
      const daysSinceSent = Math.floor((now - new Date(co.sent_at)) / (1000 * 60 * 60 * 24));

      if (daysSinceSent >= 14) {
        // Mark as expired after 14 days with no response
        await base44.asServiceRole.entities.ChangeOrder.update(co.id, { status: 'expired' });
        expired++;
        continue;
      }

      // Send follow-up on day 5 (±0 tolerance — check exact day)
      if (daysSinceSent === 5) {
        let clientEmail = null;
        let clientName = 'Client';
        let freelancerName = 'Your Freelancer';

        if (co.project_id) {
          const projs = await base44.asServiceRole.entities.Project.filter({ id: co.project_id });
          const project = projs[0];
          if (project) {
            // Get freelancer name from created_by
            if (project.client_id) {
              const clients = await base44.asServiceRole.entities.Client.filter({ id: project.client_id });
              const client = clients[0];
              clientEmail = client?.email || null;
              clientName = client?.name || 'Client';
            }
          }
        }

        if (clientEmail) {
          const sentDate = new Date(co.sent_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: clientEmail,
            subject: `Following up: ${co.title}`,
            body: `Hi ${clientName},\n\nJust following up on the change order I sent on ${sentDate}.\n\n"${co.title}" — $${(co.amount || 0).toLocaleString()}\n\nPlease let me know if you have any questions or would like to discuss further. Happy to hop on a quick call if that helps.\n\nBest,\n${freelancerName}`,
            from_name: 'Term1nus',
          });
          followUpsSent++;
        }
      }

      // Send second follow-up on day 10
      if (daysSinceSent === 10) {
        let clientEmail = null;
        let clientName = 'Client';

        if (co.project_id) {
          const projs = await base44.asServiceRole.entities.Project.filter({ id: co.project_id });
          const project = projs[0];
          if (project?.client_id) {
            const clients = await base44.asServiceRole.entities.Client.filter({ id: project.client_id });
            const client = clients[0];
            clientEmail = client?.email || null;
            clientName = client?.name || 'Client';
          }
        }

        if (clientEmail) {
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: clientEmail,
            subject: `Final reminder: ${co.title}`,
            body: `Hi ${clientName},\n\nThis is a final reminder regarding the change order for "${co.title}" ($${(co.amount || 0).toLocaleString()}).\n\nIf I don't hear back by end of week, I'll assume this additional work is on hold and pause accordingly.\n\nPlease don't hesitate to reach out with any questions.\n\nBest,`,
            from_name: 'Term1nus',
          });
          followUpsSent++;
        }
      }

      processed++;
    }

    return Response.json({ processed, follow_ups_sent: followUpsSent, expired });
  } catch (error) {
    console.error('changeOrderFollowup error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});