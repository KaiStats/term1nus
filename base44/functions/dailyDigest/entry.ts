import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // Fetch all needed data
    const [snapshots, requests, changeOrders, clients, projects] = await Promise.all([
      base44.entities.ScopeSnapshot.list('-created_date', 200),
      base44.entities.Request.list('-created_date', 200),
      base44.entities.ChangeOrder.list('-created_date', 200),
      base44.entities.Client.list(),
      base44.entities.Project.list(),
    ]);

    const clientMap = Object.fromEntries(clients.map(c => [c.id, c]));
    const projectMap = Object.fromEntries(projects.map(p => [p.id, p]));

    // Pending acknowledgment snapshots
    const pendingSnaps = snapshots.filter(s => !s.client_acknowledged && !s.client_signed);

    // Out-of-scope requests this month
    const outOfScopeMonth = requests.filter(r => {
      if (r.ai_classification !== 'out_of_scope') return false;
      return r.created_date && new Date(r.created_date) >= monthStart;
    });

    // Total creep value flagged
    const totalCreepValue = outOfScopeMonth.reduce((sum, r) => sum + (r.estimated_value || 0), 0);

    // Clients with pending acknowledgments
    const pendingClientNames = [...new Set(
      pendingSnaps
        .map(s => {
          const project = projectMap[s.project_id];
          if (!project) return null;
          const client = clientMap[project.client_id];
          return client ? (client.company || client.name) : null;
        })
        .filter(Boolean)
    )];

    const digestBody = `
Hi ${user.full_name || 'there'},

Here's your Terminus daily summary:

📋 SCOPE SNAPSHOT STATUS
• ${pendingSnaps.length} scope snapshot${pendingSnaps.length !== 1 ? 's' : ''} pending client acknowledgment
${pendingClientNames.length > 0 ? `  Clients still waiting: ${pendingClientNames.join(', ')}` : ''}

🚨 OUT-OF-SCOPE REQUESTS
• ${outOfScopeMonth.length} new request${outOfScopeMonth.length !== 1 ? 's' : ''} flagged as out-of-scope this month
• Total scope creep flagged: $${totalCreepValue.toLocaleString()}

Stay protected,
The Terminus Team
    `.trim();

    await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: 'Your Terminus daily summary',
      body: digestBody,
    });

    return Response.json({
      success: true,
      pending_snapshots: pendingSnaps.length,
      out_of_scope_count: outOfScopeMonth.length,
      total_creep_value: totalCreepValue,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});