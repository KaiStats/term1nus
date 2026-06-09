import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

/**
 * Daily digest — scheduled function.
 * Sends each user an AI-generated intelligent summary of what actually matters today.
 * Model: gemini_3_flash — aggregation/pattern-surfacing, not tone-sensitive generation.
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const now = new Date();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

    const users = await base44.asServiceRole.entities.User.list('-created_date', 500);
    let digestsSent = 0;

    for (const user of users) {
      if (!user.email) continue;

      const daysSinceSignup = user.created_date
        ? Math.floor((now - new Date(user.created_date)) / (1000 * 60 * 60 * 1000))
        : 0;

      // Fetch all user data in parallel
      const [userProjects, userSnapshots, userRequests, userChangeOrders] = await Promise.all([
        base44.asServiceRole.entities.Project.filter({ user_id: user.id }),
        base44.asServiceRole.entities.ScopeSnapshot.filter({ created_by: user.email }),
        base44.asServiceRole.entities.Request.filter({ created_by: user.email }),
        base44.asServiceRole.entities.ChangeOrder.list('-created_date', 200),
      ]);

      // Scope change orders to this user's projects
      const userProjectIds = new Set(userProjects.map(p => p.id));
      const myChangeOrders = userChangeOrders.filter(co => userProjectIds.has(co.project_id));

      // Today's requests
      const todayRequests = userRequests.filter(r => r.created_date && new Date(r.created_date) >= today);
      const todayOutOfScope = todayRequests.filter(r => r.ai_classification === 'out_of_scope');
      const todayProtected = todayOutOfScope.filter(r => r.was_in_snapshot === 'in_not_included');
      const todayUnprotected = todayOutOfScope.filter(r => r.was_in_snapshot !== 'in_not_included');

      // Skip if nothing to report and user is brand new
      if (todayRequests.length === 0 && daysSinceSignup < 3) continue;

      // This month creep value
      const monthRequests = userRequests.filter(r => r.created_date && new Date(r.created_date) >= monthStart);
      const totalCreepValue = monthRequests
        .filter(r => r.ai_classification === 'out_of_scope')
        .reduce((s, r) => s + (r.estimated_value || 0), 0);

      // Aging change orders (sent, no response in 7+ days)
      const agingCOs = myChangeOrders.filter(co =>
        co.status === 'sent' && co.sent_at && new Date(co.sent_at) <= sevenDaysAgo
      );

      // Projects with no scope snapshot (at risk)
      const snapshotProjectIds = new Set(userSnapshots.map(s => s.project_id));
      const unprotectedProjects = userProjects.filter(p => p.status === 'active' && !snapshotProjectIds.has(p.id));

      // Pending client acknowledgments
      const pendingSnaps = userSnapshots.filter(s => s.client_signature_requested && !s.client_acknowledged);

      // Clients who have been quiet (no requests in 7+ days on active projects)
      const recentRequestProjectIds = new Set(
        userRequests
          .filter(r => r.created_date && new Date(r.created_date) >= sevenDaysAgo)
          .map(r => r.project_id)
          .filter(Boolean)
      );
      const quietClients = userProjects.filter(p =>
        p.status === 'active' && !recentRequestProjectIds.has(p.id)
      );

      // Build the data brief for AI
      const brief = {
        freelancer_name: user.full_name?.split(' ')[0] || 'there',
        date: today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
        today: {
          requests_logged: todayRequests.length,
          out_of_scope: todayOutOfScope.length,
          protected: todayProtected.length,
          unprotected: todayUnprotected.length,
          unprotected_examples: todayUnprotected.slice(0, 2).map(r => (r.raw_text || '').slice(0, 100)),
        },
        month: {
          total_creep_value: totalCreepValue,
        },
        risks: {
          aging_change_orders: agingCOs.map(co => ({
            title: co.title,
            amount: co.amount,
            days_since_sent: Math.floor((now - new Date(co.sent_at)) / (1000 * 60 * 60 * 24)),
          })),
          unprotected_projects: unprotectedProjects.map(p => p.name),
          quiet_clients: quietClients.slice(0, 3).map(p => p.name),
        },
        pending_acknowledgments: pendingSnaps.length,
        active_projects: userProjects.filter(p => p.status === 'active').length,
      };

      const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
        model: "gemini_3_flash",
        prompt: `You are writing a daily digest email for a freelancer using Term1nus, a scope protection tool.

DATA FOR TODAY:
${JSON.stringify(brief, null, 2)}

Write a concise, intelligent daily digest that:
1. Opens with a one-sentence read on the day — not "Here's your update", something that actually reflects the data (e.g. "Quiet day, one flag worth watching." or "Three out-of-scope requests today — two are exposed.")
2. Surfaces the 2-3 things that actually matter. Ignore metrics that are zero or unremarkable. Lead with risks.
3. If there are aging change orders, name them and the dollar amount — these are money sitting uncollected.
4. If there are unprotected active projects, name them — one client dispute without a snapshot is a disaster.
5. If pending acknowledgments exist, mention it briefly.
6. Close with one sharp, specific action item — not generic advice.
7. Tone: senior colleague, not SaaS notification. Plain text, no emoji, no bullet headers with ALL CAPS.
8. Maximum 180 words total.

Return JSON:
{
  "subject": "email subject line (specific, not generic — reference something real from the data)",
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

      const subject = result?.subject || `Your Term1nus digest — ${brief.date}`;
      const body = result?.body || `Hi ${brief.freelancer_name},\n\n${todayRequests.length} requests logged today. ${todayOutOfScope.length} flagged out-of-scope. $${totalCreepValue.toLocaleString()} in scope creep this month.\n\n— Term1nus`;

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: user.email,
        subject,
        body,
        from_name: 'Term1nus',
      });
      digestsSent++;
    }

    return Response.json({ success: true, digests_sent: digestsSent, users_checked: users.length });
  } catch (error) {
    console.error('dailyDigest error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});