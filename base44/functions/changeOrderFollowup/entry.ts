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

      // Helper: resolve snapshot deliverables for this CO
      const getSnapshotDeliverables = async (snapshotId) => {
        if (!snapshotId) return null;
        const snaps = await base44.asServiceRole.entities.ScopeSnapshot.filter({ id: snapshotId });
        const snap = snaps[0];
        if (!snap) return null;
        try {
          const items = JSON.parse(snap.is_included_items || '[]');
          return items.join(', ');
        } catch { return null; }
      };

      // Helper: get freelancer (owner) name for a project
      const getFreelancerName = async (projectId) => {
        if (!projectId) return 'Your Freelancer';
        const projs = await base44.asServiceRole.entities.Project.filter({ id: projectId });
        const proj = projs[0];
        if (!proj?.user_id) return 'Your Freelancer';
        const users = await base44.asServiceRole.entities.User.filter({ id: proj.user_id });
        return users[0]?.full_name || 'Your Freelancer';
      };

      // Follow-up 1 — day 5, warm urgency
      if (!co.followup_1_sent && co.followup_1_at && new Date(co.followup_1_at) <= now) {
        const { clientEmail, clientName } = await getClientInfo(co.project_id);
        if (clientEmail) {
          const [snapshotDeliverables, freelancerName, projectName] = await Promise.all([
            getSnapshotDeliverables(co.scope_snapshot_id),
            getFreelancerName(co.project_id),
            (async () => {
              const projs = await base44.asServiceRole.entities.Project.filter({ id: co.project_id });
              return projs[0]?.name || 'your project';
            })(),
          ]);

          const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
            model: "claude_sonnet_4_6",
            prompt: `You are a professional project manager following up on an unresolved change order for a freelance project.

Context:
- Original scope: ${snapshotDeliverables || 'As agreed in the project contract'}
- Change requested: ${co.description || co.title}
- Change order amount: $${(co.amount || 0).toLocaleString()}
- Days since sent: 5
- Client name: ${clientName}
- Freelancer name: ${freelancerName}
- Project name: ${projectName}

Write a follow-up email that:
1. Is warm but creates urgency without being aggressive
2. Reminds them the project cannot proceed on this item until resolved
3. Makes approving the change order the path of least resistance
4. Is 3-4 sentences maximum — no walls of text

Return JSON:
{
  "subject": "email subject line",
  "body": "email body plain text"
}
Return only JSON.`,
            response_json_schema: {
              type: "object",
              properties: {
                subject: { type: "string" },
                body: { type: "string" },
              },
              required: ["subject", "body"],
            },
          });

          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              from: `${freelancerName} <noreply@term1nus.com>`,
              to: [clientEmail],
              subject: result?.subject || `Following up: ${co.title}`,
              text: result?.body || `Hi ${clientName},\n\nJust following up on the change order for "${co.title}" ($${(co.amount || 0).toLocaleString()}). Please let me know if you have any questions.\n\nBest,\n${freelancerName}`,
            }),
          });
          await base44.asServiceRole.entities.ChangeOrder.update(co.id, { followup_1_sent: true });
          followUpsSent++;
        }
      }

      // Follow-up 2 — day 12, final notice / escalation
      if (!co.followup_2_sent && co.followup_2_at && new Date(co.followup_2_at) <= now) {
        const { clientEmail, clientName } = await getClientInfo(co.project_id);
        if (clientEmail) {
          const [snapshotDeliverables, freelancerName, projectName] = await Promise.all([
            getSnapshotDeliverables(co.scope_snapshot_id),
            getFreelancerName(co.project_id),
            (async () => {
              const projs = await base44.asServiceRole.entities.Project.filter({ id: co.project_id });
              return projs[0]?.name || 'your project';
            })(),
          ]);

          const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
            model: "claude_sonnet_4_6",
            prompt: `You are a professional project manager sending a final follow-up on an unresolved change order.

Context:
- Original scope: ${snapshotDeliverables || 'As agreed in the project contract'}
- Change requested: ${co.description || co.title}
- Change order amount: $${(co.amount || 0).toLocaleString()}
- Days since sent: 12
- Client name: ${clientName}
- Freelancer name: ${freelancerName}
- Project name: ${projectName}

Write a final follow-up that:
1. Is professional and firm — not apologetic
2. States clearly this is the final notice before the item is removed from project scope
3. Gives them one clear action: approve the change order or confirm removal
4. Is 3-4 sentences maximum

Return JSON:
{
  "subject": "email subject line",
  "body": "email body plain text"
}
Return only JSON.`,
            response_json_schema: {
              type: "object",
              properties: {
                subject: { type: "string" },
                body: { type: "string" },
              },
              required: ["subject", "body"],
            },
          });

          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              from: `${freelancerName} <noreply@term1nus.com>`,
              to: [clientEmail],
              subject: result?.subject || `Final reminder: ${co.title}`,
              text: result?.body || `Hi ${clientName},\n\nThis is a final reminder regarding the change order for "${co.title}" ($${(co.amount || 0).toLocaleString()}). Please approve or let me know to remove it from scope.\n\nBest,\n${freelancerName}`,
            }),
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