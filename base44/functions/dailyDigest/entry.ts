import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import Anthropic from 'npm:@anthropic-ai/sdk@0.52.0';

/**
 * Daily digest — scheduled function.
 * Uses Anthropic Batch API (50% discount) — all user prompts submitted in one batch,
 * polled to completion, then emails sent. Model: claude-haiku-4-5.
 */

const BATCH_POLL_INTERVAL_MS = 5000;
const BATCH_POLL_TIMEOUT_MS = 4 * 60 * 1000; // 4 min max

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
    todayUnprotected,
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

function buildPrompt(promptData) {
  return `You are a project intelligence assistant for a freelance scope management tool. Generate a daily digest email for a freelancer.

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
}

async function pollBatch(anthropic, batchId) {
  const deadline = Date.now() + BATCH_POLL_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const batch = await anthropic.messages.batches.retrieve(batchId);
    if (batch.processing_status === 'ended') return batch;
    await new Promise(r => setTimeout(r, BATCH_POLL_INTERVAL_MS));
  }
  throw new Error(`Batch ${batchId} did not complete within timeout`);
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const anthropic = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY') });

    const now = new Date();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

    const users = await base44.asServiceRole.entities.User.list('-created_date', 500);

    // Collect eligible users and their data
    const eligible = [];
    for (const user of users) {
      if (!user.email) continue;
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

      // Skip brand-new users with nothing to report
      if (computed.todayRequests.length === 0 && daysSinceSignup < 3) continue;

      eligible.push({ user, computed });
    }

    if (eligible.length === 0) {
      return Response.json({ success: true, digests_sent: 0, users_checked: users.length });
    }

    // Build batch requests — one per eligible user
    const batchRequests = eligible.map(({ user, computed }) => ({
      custom_id: user.id,
      params: {
        model: 'claude-haiku-4-5',
        max_tokens: 512,
        messages: [{ role: 'user', content: buildPrompt(computed.promptData) }],
      },
    }));

    // Submit batch
    const batch = await anthropic.messages.batches.create({ requests: batchRequests });
    console.log(`Batch submitted: ${batch.id}, ${batchRequests.length} requests`);

    // Poll until done
    await pollBatch(anthropic, batch.id);

    // Collect results keyed by user_id
    const results = {};
    for await (const result of await anthropic.messages.batches.results(batch.id)) {
      if (result.result.type === 'succeeded') {
        const text = result.result.message.content[0]?.text || '{}';
        try {
          results[result.custom_id] = JSON.parse(text);
        } catch (_) {
          results[result.custom_id] = null;
        }
      }
    }

    // Send emails
    let digestsSent = 0;
    for (const { user, computed } of eligible) {
      const aiResult = results[user.id];
      const dateStr = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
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
    }

    return Response.json({ success: true, digests_sent: digestsSent, users_checked: users.length, batch_id: batch.id });
  } catch (error) {
    console.error('dailyDigest error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});