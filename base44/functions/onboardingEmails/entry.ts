import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

/**
 * Scheduled onboarding email drip.
 * Run daily — checks each user's signup date and sends the right email.
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Service-role: iterate all users
    const users = await base44.asServiceRole.entities.User.list('-created_date', 500);
    const now = new Date();
    let sent = 0;

    for (const user of users) {
      if (!user.email || !user.created_date) continue;

      const daysSince = Math.floor((now - new Date(user.created_date)) / (1000 * 60 * 60 * 24));
      const emailsSent = user.onboarding_emails_sent || [];

      // Day 1 — first scope snapshot reminder
      if (daysSince >= 1 && !emailsSent.includes('day1')) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: user.email,
          subject: "You created your first Scope Snapshot 🛡️ — now send it",
          body: `Hi ${user.full_name?.split(' ')[0] || 'there'},\n\nYou've taken the most important step — you created your first Scope Snapshot.\n\nNow send it to your client. It takes 30 seconds, and it's the difference between a smooth project and a costly dispute.\n\nOpen Terminus and hit "Send snapshot" on your project 👇\nhttps://term1nus.com/scope-snapshots\n\nProtected by Terminus,\nThe Terminus Team`,
          from_name: 'Terminus',
        });
        await base44.asServiceRole.entities.User.update(user.id, {
          onboarding_emails_sent: [...emailsSent, 'day1'],
        });
        sent++;
      }

      // Day 3 — creep check-in
      if (daysSince >= 3 && !emailsSent.includes('day3')) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: user.email,
          subject: "Most freelancers hit scope creep by day 3 — has it happened yet?",
          body: `Hi ${user.full_name?.split(' ')[0] || 'there'},\n\nMost freelancers deal with their first out-of-scope request within 3 days of a project starting.\n\nWhen it happens, Terminus will:\n✓ Flag it automatically\n✓ Cross-reference your Scope Snapshot\n✓ Give you a change order you can send in 60 seconds\n\nForward any client email or use voice notes to log requests:\nhttps://term1nus.com/requests\n\nWe've got your back,\nThe Terminus Team`,
          from_name: 'Terminus',
        });
        await base44.asServiceRole.entities.User.update(user.id, {
          onboarding_emails_sent: [...emailsSent, 'day3'],
        });
        sent++;
      }

      // Day 7 — recovery summary
      if (daysSince >= 7 && !emailsSent.includes('day7')) {
        const totalRecovered = user.total_recovered || 0;
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: user.email,
          subject: totalRecovered > 0
            ? `You prevented $${totalRecovered.toLocaleString()} of scope creep this week 💪`
            : "Here's how Terminus prevented scope creep this week",
          body: `Hi ${user.full_name?.split(' ')[0] || 'there'},\n\n${totalRecovered > 0
            ? `You've already prevented $${totalRecovered.toLocaleString()} of scope creep using Terminus. That's real money back in your pocket.`
            : `Even if you haven't logged a scope creep request yet, you're already protected — your Scope Snapshot is your first line of defense.`}\n\nHere's what Terminus did for you this week:\n• Classified every client request against your scope\n• Flagged out-of-scope items instantly\n• Prepared change orders ready to send in 60 seconds\n\nView your dashboard:\nhttps://term1nus.com/dashboard\n\nKeep protecting your work,\nThe Terminus Team`,
          from_name: 'Terminus',
        });
        await base44.asServiceRole.entities.User.update(user.id, {
          onboarding_emails_sent: [...emailsSent, 'day7'],
        });
        sent++;
      }

      // Day 14 — Pro upgrade
      if (daysSince >= 14 && !emailsSent.includes('day14') && user.plan_tier !== 'pro' && user.plan_tier !== 'agency') {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: user.email,
          subject: "Does Terminus pay for itself? (Try Pro free for 14 days)",
          body: `Hi ${user.full_name?.split(' ')[0] || 'there'},\n\nTerminus Pro is $19/month.\n\nIf it helps you recover just one $20 out-of-scope request per month, it pays for itself.\n\nMost of our Pro users recover $200–$2,000+ per month.\n\nPro unlocks:\n• Unlimited projects (Free = 1)\n• Stripe payments on invoices — get paid online\n• Digital client signatures on Scope Snapshots\n• Advanced analytics\n• Custom templates\n\nUpgrade to Pro:\nhttps://term1nus.com/billing\n\nTry it. It pays for itself.\nThe Terminus Team\n\nP.S. If Terminus isn't helping you, reply to this email and tell me why. I read every response personally.`,
          from_name: 'Terminus',
        });
        await base44.asServiceRole.entities.User.update(user.id, {
          onboarding_emails_sent: [...emailsSent, 'day14'],
        });
        sent++;
      }
    }

    return Response.json({ success: true, emails_sent: sent, users_checked: users.length });
  } catch (error) {
    console.error('onboardingEmails error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});