import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // This is a scheduled function — use service role
    const now = new Date();

    const allCOs = await base44.asServiceRole.entities.ChangeOrder.list('-created_date', 500);
    const sentCOs = allCOs.filter(co => co.status === 'sent' && co.sent_at && !isNaN(new Date(co.sent_at)));

    let processed = 0;
    let followUpsSent = 0;
    let expired = 0;

    for (const co of sentCOs) {
      const sentDate = new Date(co.sent_at);
      if (isNaN(sentDate)) continue;
      const daysSinceSent = Math.floor((now - sentDate) / (1000 * 60 * 60 * 24));

      // Expire after 14 days with no response
      if (daysSinceSent >= 14) {
        await base44.asServiceRole.entities.ChangeOrder.update(co.id, { status: 'expired' });
        expired++;
        continue;
      }

      // Helper to get client email + name for a CO
      const getClientInfo = async (projectId) => {
        if (!projectId) return { clientEmail: null, clientName: 'Client' };
        const projs = await base44.asServiceRole.entities.Project.filter({ id: projectId });
        const project = projs[0];
        if (!project?.client_id) return { clientEmail: null, clientName: 'Client' };
        const clients = await base44.asServiceRole.entities.Client.filter({ id: project.client_id });
        const client = clients[0];
        return { clientEmail: client?.email || null, clientName: client?.name || 'Client' };
      };

      // Follow-up 1: due when followup_1_at has passed AND not yet sent
      if (!co.followup_1_sent && co.followup_1_at && new Date(co.followup_1_at) <= now) {
        const { clientEmail, clientName } = await getClientInfo(co.project_id);
        if (clientEmail) {
          const sentDate = new Date(co.sent_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: clientEmail,
            subject: `Following up: ${co.title}`,
            body: `Hi ${clientName},\n\nJust following up on the change order I sent on ${sentDate}.\n\n"${co.title}" — $${(co.amount || 0).toLocaleString()}\n\nPlease let me know if you have any questions or would like to discuss further. Happy to hop on a quick call if that helps.\n\nBest,`,
            from_name: 'Term1nus',
          });
          await base44.asServiceRole.entities.ChangeOrder.update(co.id, { followup_1_sent: true });
          followUpsSent++;
        }
      }

      // Follow-up 2: due when followup_2_at has passed AND not yet sent
      if (!co.followup_2_sent && co.followup_2_at && new Date(co.followup_2_at) <= now) {
        const { clientEmail, clientName } = await getClientInfo(co.project_id);
        if (clientEmail) {
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: clientEmail,
            subject: `Final reminder: ${co.title}`,
            body: `Hi ${clientName},\n\nThis is a final reminder regarding the change order for "${co.title}" ($${(co.amount || 0).toLocaleString()}).\n\nIf I don't hear back by end of week, I'll assume this additional work is on hold and pause accordingly.\n\nPlease don't hesitate to reach out with any questions.\n\nBest,`,
            from_name: 'Term1nus',
          });
          await base44.asServiceRole.entities.ChangeOrder.update(co.id, { followup_2_sent: true });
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