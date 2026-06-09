import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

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

      // Helper: generate a Sonnet follow-up for this CO
      const generateFollowUp = async (clientName, followUpNumber, daysSinceSent) => {
        const isFirst = followUpNumber === 1;
        const prompt = `You are writing a follow-up email on behalf of a freelancer. The client has not responded to a change order.

CONTEXT:
- Change order title: "${co.title}"
- Amount: $${(co.amount || 0).toLocaleString()}
- Days since sent: ${daysSinceSent}
- Follow-up number: ${followUpNumber} of 2
- Client name: ${clientName}
${co.description ? `- Change order description: ${co.description}` : ''}

TONE: ${isFirst
  ? 'Warm and curious. Light check-in. Assume they got busy, not that they are ignoring you. Offer to answer questions or hop on a call. No pressure.'
  : 'Calm and firm. This is the final reminder. Acknowledge that if you don\'t hear back, you\'ll pause the additional work. Not aggressive — just honest about the business reality. Professional close.'}

RULES:
- Under 120 words
- Do NOT use hollow phrases like "I hope this finds you well" or "Just circling back"
- Do NOT be passive-aggressive
- Reference the change order title naturally — don't just paste "$${(co.amount || 0).toLocaleString()}" coldly
- Use [Your Name] as placeholder for the freelancer's sign-off
- Body only, no subject line
- Sound like a real human freelancer, not a SaaS notification

Write the email body now:`;

        const draft = await base44.asServiceRole.integrations.Core.InvokeLLM({
          model: "claude_sonnet_4_6",
          prompt,
        });
        return typeof draft === 'string' ? draft : (draft?.draft || draft?.content || String(draft));
      };

      // Follow-up 1: due when followup_1_at has passed AND not yet sent
      if (!co.followup_1_sent && co.followup_1_at && new Date(co.followup_1_at) <= now) {
        const { clientEmail, clientName } = await getClientInfo(co.project_id);
        if (clientEmail) {
          const body = await generateFollowUp(clientName, 1, daysSinceSent);
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: clientEmail,
            subject: `Following up: ${co.title}`,
            body,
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
          const body = await generateFollowUp(clientName, 2, daysSinceSent);
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: clientEmail,
            subject: `Final reminder: ${co.title}`,
            body,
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