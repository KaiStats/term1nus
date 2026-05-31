import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

/**
 * Scheduled onboarding email drip.
 * Run daily — checks each user's signup date and sends the right email.
 * Scheduled function — no user auth required, uses service role throughout.
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const users = await base44.asServiceRole.entities.User.list('-created_date', 500);
    const now = new Date();
    let sent = 0;

    for (const user of users) {
      if (!user.email || !user.created_date) continue;

      const daysSince = Math.floor((now - new Date(user.created_date)) / (1000 * 60 * 60 * 24));
      const emailsSent = Array.isArray(user.onboarding_emails_sent) ? user.onboarding_emails_sent : [];
      const firstName = user.full_name?.split(' ')[0] || 'there';

      // Day 1 — first scope snapshot reminder
      if (daysSince >= 1 && !emailsSent.includes('day1')) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: user.email,
          subject: "You created your first Scope Snapshot 🛡️ — now send it",
          body: `Hi ${firstName},\n\nYou've taken the most important step — you created your first Scope Snapshot.\n\nNow send it to your client. It takes 30 seconds, and it's the difference between a smooth project and a costly dispute.\n\nOpen Term1nus and hit "Send snapshot" on your project:\nhttps://app.term1nus.com/scope-snapshots\n\nProtected by Term1nus,\nThe Term1nus Team`,
          from_name: 'Term1nus',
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
          body: `Hi ${firstName},\n\nMost freelancers deal with their first out-of-scope request within 3 days of a project starting.\n\nWhen it happens, Term1nus will:\n✓ Flag it automatically\n✓ Cross-reference your Scope Snapshot\n✓ Give you a change order you can send in 60 seconds\n\nForward any client email or use voice notes to log requests:\nhttps://app.term1nus.com/requests\n\nWe've got your back,\nThe Term1nus Team`,
          from_name: 'Term1nus',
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
            : "Here's how Term1nus protected you this week",
          body: `Hi ${firstName},\n\n${totalRecovered > 0
            ? `You've already prevented $${totalRecovered.toLocaleString()} of scope creep using Term1nus. That's real money back in your pocket.`
            : `Even if you haven't logged a scope creep request yet, you're already protected — your Scope Snapshot is your first line of defense.`}\n\nHere's what Term1nus did for you this week:\n• Classified every client request against your scope\n• Flagged out-of-scope items instantly\n• Prepared change orders ready to send in 60 seconds\n\nView your dashboard:\nhttps://app.term1nus.com/dashboard\n\nKeep protecting your work,\nThe Term1nus Team`,
          from_name: 'Term1nus',
        });
        await base44.asServiceRole.entities.User.update(user.id, {
          onboarding_emails_sent: [...emailsSent, 'day7'],
        });
        sent++;
      }

      // Day 14 — Core/Pro upgrade nudge (only for free users)
      if (daysSince >= 14 && !emailsSent.includes('day14') && (!user.plan_tier || user.plan_tier === 'free')) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: user.email,
          subject: "Does Term1nus pay for itself? (Core is just $12/mo)",
          body: `Hi ${firstName},\n\nTerm1nus Core is $12/month.\n\nIf it helps you recover just one $13 out-of-scope request per month, it pays for itself.\n\nMost of our Core users recover $200–$2,000+ per month.\n\nCore unlocks:\n• Unlimited projects (Free = 2)\n• Unlimited Scope Snapshots\n• 50 AI classifications/month (Free = 10)\n• Digital client signatures\n• Voice & screenshot logging\n• PDF change orders + invoices\n\nOr go Pro at $24/month for:\n• Unlimited AI classifications\n• AI Diplomat reply drafts\n• Stripe online payments\n• Advanced analytics & creep dashboard\n\nUpgrade now:\nhttps://app.term1nus.com/billing\n\nTry it. It pays for itself.\nThe Term1nus Team\n\nP.S. If Term1nus isn't helping you, reply to this email and tell me why. I read every response personally.`,
          from_name: 'Term1nus',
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