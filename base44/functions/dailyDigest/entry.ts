import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

/**
 * Daily digest — scheduled function. Sends each user a summary of their daily activity.
 * Uses service role (no user auth required for scheduled tasks).
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Fetch all users (service role)
    const users = await base44.asServiceRole.entities.User.list('-created_date', 500);
    let digestsSent = 0;

    for (const user of users) {
      if (!user.email) continue;

      // Fetch data scoped to this user
      const [snapshots, requests, projects] = await Promise.all([
        base44.asServiceRole.entities.ScopeSnapshot.list('-created_date', 200),
        base44.asServiceRole.entities.Request.list('-created_date', 200),
        base44.asServiceRole.entities.Project.list('-created_date', 100),
      ]);

      // Filter to this user's data (created_by matches email)
      const userSnapshots = snapshots.filter(s => s.created_by === user.email);
      const userRequests = requests.filter(r => r.created_by === user.email);

      // Today's requests
      const todayRequests = userRequests.filter(r => r.created_date && new Date(r.created_date) >= today);
      const todayOutOfScope = todayRequests.filter(r => r.ai_classification === 'out_of_scope');
      const protectedItems = todayOutOfScope.filter(r => r.was_in_snapshot === 'in_not_included');
      const unprotectedItems = todayOutOfScope.filter(r => r.was_in_snapshot !== 'in_not_included');

      // Skip if nothing happened today and user has been around < 3 days
      const daysSinceSignup = user.created_date
        ? Math.floor((now - new Date(user.created_date)) / (1000 * 60 * 60 * 24))
        : 0;
      if (todayRequests.length === 0 && daysSinceSignup < 3) continue;

      // Pending acknowledgment snapshots
      const pendingSnaps = userSnapshots.filter(s => s.client_signature_requested && !s.client_acknowledged);

      // This month total value flagged
      const monthRequests = userRequests.filter(r => r.created_date && new Date(r.created_date) >= monthStart);
      const totalCreepValue = monthRequests
        .filter(r => r.ai_classification === 'out_of_scope')
        .reduce((s, r) => s + (r.estimated_value || 0), 0);

      const digestBody = `Hi ${user.full_name?.split(' ')[0] || 'there'},

Here's your Term1nus daily update:

📋 TODAY'S REQUESTS
• ${todayRequests.length} new request${todayRequests.length !== 1 ? 's' : ''} logged
• ${todayOutOfScope.length} flagged as out-of-scope

🛡️ PROTECTED ITEMS (backed by scope snapshot): ${protectedItems.length}
${protectedItems.length > 0 ? protectedItems.slice(0, 3).map(r => `  - "${(r.raw_text || '').slice(0, 80)}…"`).join('\n') : '  None today — great!'}

⚠️ UNPROTECTED ITEMS (not in scope snapshot): ${unprotectedItems.length}
${unprotectedItems.length > 0 ? '  Create scope snapshots to protect yourself on future disputes.' : '  All out-of-scope items are covered by snapshots. ✓'}

📊 PENDING CLIENT ACKNOWLEDGMENTS: ${pendingSnaps.length} snapshot${pendingSnaps.length !== 1 ? 's' : ''} waiting

💰 THIS MONTH: $${totalCreepValue.toLocaleString()} in scope creep flagged

${unprotectedItems.length > 0 ? '👉 Tip: Create scope snapshots for your active projects to prevent future disputes and charge with confidence.' : ''}

Stay protected,
The Term1nus Team`.trim();

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: user.email,
        subject: `Your Term1nus daily update — ${today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
        body: digestBody,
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