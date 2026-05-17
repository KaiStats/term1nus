import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [snapshots, requests, clients, projects] = await Promise.all([
      base44.entities.ScopeSnapshot.list('-created_date', 200),
      base44.entities.Request.list('-created_date', 200),
      base44.entities.Client.list(),
      base44.entities.Project.list(),
    ]);

    const clientMap = Object.fromEntries(clients.map(c => [c.id, c]));
    const projectMap = Object.fromEntries(projects.map(p => [p.id, p]));

    // Today's requests
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayRequests = requests.filter(r => r.created_date && new Date(r.created_date) >= today);
    const todayOutOfScope = todayRequests.filter(r => r.ai_classification === 'out_of_scope');
    const protectedItems = todayOutOfScope.filter(r => r.was_in_snapshot === 'in_not_included');
    const unprotectedItems = todayOutOfScope.filter(r => r.was_in_snapshot !== 'in_not_included');

    // Pending acknowledgment snapshots
    const pendingSnaps = snapshots.filter(s => !s.client_acknowledged && !s.client_signed);
    const pendingClientNames = [...new Set(
      pendingSnaps.map(s => {
        const project = projectMap[s.project_id];
        if (!project) return null;
        const client = clientMap[project.client_id];
        return client ? (client.company || client.name) : project.name;
      }).filter(Boolean)
    )];

    // This month total value flagged
    const monthRequests = requests.filter(r => r.created_date && new Date(r.created_date) >= monthStart);
    const totalCreepValue = monthRequests.filter(r => r.ai_classification === 'out_of_scope').reduce((s, r) => s + (r.estimated_value || 0), 0);

    const digestBody = `
Hi ${user.full_name || 'there'},

Here's your Term1nus daily update:

📋 TODAY'S REQUESTS
• ${todayRequests.length} new request${todayRequests.length !== 1 ? 's' : ''} logged
• ${todayOutOfScope.length} flagged as out-of-scope

🛡️ PROTECTED ITEMS (in scope snapshot): ${protectedItems.length}
${protectedItems.length > 0 ? protectedItems.slice(0, 3).map(r => `  - "${r.raw_text?.slice(0, 80)}..."`).join('\n') : '  None today — great!'}

⚠️ UNPROTECTED ITEMS (not in scope snapshot): ${unprotectedItems.length}
${unprotectedItems.length > 0 ? `  These items are out-of-scope but not backed by a snapshot.\n  Create scope snapshots to protect yourself on future disputes.` : '  All out-of-scope items are covered by snapshots.'}

📊 PENDING ACKNOWLEDGMENTS
• ${pendingSnaps.length} snapshot${pendingSnaps.length !== 1 ? 's' : ''} awaiting client confirmation
${pendingClientNames.length > 0 ? `  Waiting on: ${pendingClientNames.join(', ')}` : ''}

💰 THIS MONTH: $${totalCreepValue.toLocaleString()} in scope creep flagged

${unprotectedItems.length > 0 ? '👉 Tip: Create scope snapshots for unprotected items to prevent future disputes and charge with confidence.' : ''}

Stay protected,
The Term1nus Team
    `.trim();

    await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: 'Your Term1nus daily update',
      body: digestBody,
    });

    return Response.json({
      success: true,
      today_requests: todayRequests.length,
      out_of_scope: todayOutOfScope.length,
      protected: protectedItems.length,
      unprotected: unprotectedItems.length,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});