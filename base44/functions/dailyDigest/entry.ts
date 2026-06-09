import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

/**
 * Daily digest — scheduled function.
 * Collects all eligible users, runs all LLM calls concurrently (Promise.all),
 * then sends emails. Model: claude_haiku_4_5.
 */

function buildPromptData(user, userProjects, userSnapshots, userRequests, userChangeOrders, now, today, monthStart, sevenDaysAgo) {
  const userProjectIds = new Set(userProjects.map(p => p.id));
  const myChangeOrders = userChangeOrders.filter(co => userProjectIds.has(co.project_id));

  const todayRequests = userRequests.filter(r => r.created_date && new Date(r.created_date) >= today);
  const todayOutOfScope = todayRequests.filter(r => r.ai_classification === 'out_of_scope');
  const todayUnprotected = todayOutOfScope.filter(r => r.was_in_snapshot !== 'in_not_included');

  const monthRequests = userRequests.filter(r => r.created_date && new Date(r.created_date) >= monthStart);
  const totalCreepValue = monthRequests
    .filter(r => r.ai_classification === 'out_of_scope')
    .reduce((s, r) => s + (r.estimated_value || 0), 0);

  const agingCOs = myChangeOrders.filter(co =>
    co.status === 'sent' && co.sent_at && new Date(co.sent_at) <= sevenDaysAgo
  );

  const snapshotProjectIds = new Set(userSnapshots.map(s => s.project_id));
  const unprotectedProjects = userProjects.filter(p => p.status === 'active' && !snapshotProjectIds.has(p.id));

  return {
    todayRequests,
    todayOutOfScope,
    totalCreepValue,
    agingCOs,
    unprotectedProjects,
    promptData: {
      open_requests: todayRequests.map(r => ({ text: (r.raw_text || '').slice(0, 100), classification: r.ai_classification })),
      pending_change_orders: agingCOs.map(co => ({ title: co.title, amount: co.amount, days_since_sent: Math.floor((now - new Date(co.sent_at)) / (1000 * 60 * 60 * 24)) })),
      aging_items: agingCOs.filter(co => Math.floor((now - new Date(co.sent_at)) / (1000 * 60 * 60 * 24)) > 7).map(co => ({ title: co.title, amount: co.amount })),
      revenue_protected_this_month: totalCreepValue,
      projects_at_risk: unprotectedProjects.map(p => p.name),
    },
  };
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const now = new Date();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

    const users = await base44.asServiceRole.entities.User.list('-created_date', 500);

    // Phase 1 — fetch all user data and filter eligible users
    const eligibleWithData = (await Promise.all(users.map(async (user) => {
      if (!user.email) return null;
      const daysSinceSignup = user.created_date
        ? Math.floor((now - new Date(user.created_date)) / (1000 * 60 * 60 * 24))
        : 0;

      const [userProjects, userSnapshots, userRequests, userChangeOrders] = await Promise.all([
        base44.asServiceRole.entities.Project.filter({ user_id: user.id }),
        base44.asServiceRole.entities.ScopeSnapshot.filter({ created_by: user.email }),
        base44.asServiceRole.entities.Request.filter({ created_by: user.email }),
        base44.asServiceRole.entities.ChangeOrder.list('-created_date', 200),
      ]);

      const computed = buildPromptData(user, userProjects, userSnapshots, userRequests, userChangeOrders, now, today, monthStart, sevenDaysAgo);

      if (computed.todayRequests.length === 0 && daysSinceSignup < 3) return null;

      return { user, computed };
    }))).filter(Boolean);

    if (eligibleWithData.length === 0) {
      return Response.json({ success: true, digests_sent: 0, users_checked: users.length });
    }

    // Phase 2 — run all LLM calls concurrently
    const prompt = (promptData) => `You are a project intelligence assistant for a freelance scope management tool. Generate a daily digest email for a freelancer.

Data:
${JSON.stringify(promptData)}

Write a digest that:
1. Opens with one sentence on the most urgent item today
2. Lists 2-3 items that need action, ranked by urgency
3. Closes with one positive metric (revenue protected, change orders approved)
4. Total length: under 150 words
5. Tone: direct, professional, like a trusted advisor — not a newsletter

Return JSON:
{
  "subject": "email subject line with today's date",
  "body": "email body plain text",
  "urgent_count": number
}
Return only JSON.`;

    const llmResults = await Promise.all(eligibleWithData.map(({ computed }) =>
      base44.asServiceRole.integrations.Core.InvokeLLM({
        model: "claude_haiku_4_5",
        prompt: prompt(computed.promptData),
        response_json_schema: {
          type: "object",
          properties: {
            subject: { type: "string" },
            body: { type: "string" },
            urgent_count: { type: "number" },
          },
          required: ["subject", "body"],
        },
      }).catch(() => null)
    ));

    // Phase 3 — send emails
    const dateStr = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    let digestsSent = 0;

    await Promise.all(eligibleWithData.map(async ({ user, computed }, i) => {
      const aiResult = llmResults[i];
      const firstName = user.full_name?.split(' ')[0] || 'there';

      const subject = aiResult?.subject || `Your Term1nus digest — ${dateStr}`;
      const body = aiResult?.body || `Hi ${firstName},\n\n${computed.todayRequests.length} requests logged today. ${computed.todayOutOfScope.length} flagged out-of-scope. $${computed.totalCreepValue.toLocaleString()} in scope creep this month.\n\n— Term1nus`;

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: user.email,
        subject,
        body,
        from_name: 'Term1nus',
      });
      digestsSent++;
    }));

    return Response.json({ success: true, digests_sent: digestsSent, users_checked: users.length });
  } catch (error) {
    console.error('dailyDigest error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});