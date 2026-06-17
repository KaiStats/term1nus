import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import Stripe from 'npm:stripe@14.21.0';

/**
 * Maps a Stripe subscription to an internal plan tier.
 * Matches by: price nickname/product name first, then falls back to unit_amount.
 */
function getPlanFromSubscription(subscription) {
  const items = subscription.items?.data || [];
  for (const item of items) {
    const amount = item.price?.unit_amount || 0;
    const nickname = (item.price?.nickname || '').toLowerCase();
    const productName = (item.price?.product?.name || '').toLowerCase();
    const combined = nickname + ' ' + productName;

    // Name-based matching (most reliable)
    if (combined.includes('queen')) return 'queen';
    if (combined.includes('knight')) return 'knight';
    if (combined.includes('pawn')) return 'pawn';
    // Legacy fallback
    if (combined.includes('agency') || combined.includes('pro')) return 'queen';
    if (combined.includes('core')) return 'knight';

    // Amount-based matching (fallback)
    // Monthly: knight=$49 (4900), queen=$99 (9900)
    // Annual:  knight=$39/mo billed $468/yr (46800), queen=$79/mo billed $948/yr (94800)
    if (amount === 9900 || amount === 94800) return 'queen';
    if (amount === 4900 || amount === 46800) return 'knight';
    if (amount === 0) return 'pawn';
    // Legacy fallbacks (old price points)
    if (amount === 3900 || amount === 39200 || amount === 58800) return 'queen';
    if (amount === 2400 || amount === 19200 || amount === 28800) return 'knight';
  }
  // Default to knight for any unknown paid subscription (safe — don't downgrade to free/pawn)
  return 'knight';
}

Deno.serve(async (req) => {
  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');

    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

    let event;
    try {
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message);
      return Response.json({ error: `Webhook signature failed: ${err.message}` }, { status: 400 });
    }

    // Idempotency check — prevent duplicate processing
    const base44 = createClientFromRequest(req);
    const existingEvents = await base44.asServiceRole.entities.ProcessedWebhookEvent.filter({ event_id: event.id });
    if (existingEvents.length > 0) {
      console.log(`Duplicate event ${event.id} — skipping`);
      return Response.json({ received: true, duplicate: true }, { status: 200 });
    }

    // Record event before processing (prevents race conditions)
    await base44.asServiceRole.entities.ProcessedWebhookEvent.create({
      event_id: event.id,
      event_type: event.type,
      processed_at: new Date().toISOString(),
    });

    console.log(`Processing Stripe event: ${event.type}`);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const userId = session.metadata?.base44_user_id;
        const plan = session.metadata?.plan;
        const customerId = session.customer;

        if (!userId || !plan) {
          console.warn('checkout.session.completed missing metadata', { userId, plan });
          break;
        }

        const users = await base44.asServiceRole.entities.User.filter({ id: userId });
        if (users.length > 0) {
          // Fetch the actual subscription to get its real status (may be 'trialing')
          let subscriptionStatus = 'active';
          if (session.subscription) {
            try {
              const sub = await stripe.subscriptions.retrieve(session.subscription);
              subscriptionStatus = sub.status || 'active';
            } catch (_) {}
          }
          await base44.asServiceRole.entities.User.update(users[0].id, {
            plan_tier: plan,
            stripe_customer_id: customerId,
            stripe_subscription_id: session.subscription,
            stripe_subscription_status: subscriptionStatus,
          });
          console.log(`Updated user ${userId} to plan: ${plan}`);
        } else {
          console.error(`User not found for id: ${userId}`);
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        const customerId = subscription.customer;
        const status = subscription.status;

        const users = await base44.asServiceRole.entities.User.filter({ stripe_customer_id: customerId });
        if (users.length > 0) {
          const plan = status === 'active' || status === 'trialing'
            ? getPlanFromSubscription(subscription)
            : 'pawn';

          await base44.asServiceRole.entities.User.update(users[0].id, {
            plan_tier: plan,
            stripe_subscription_id: subscription.id,
            stripe_subscription_status: status,
          });
          console.log(`Subscription updated for customer ${customerId}: status=${status}, plan=${plan}`);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const customerId = subscription.customer;

        const users = await base44.asServiceRole.entities.User.filter({ stripe_customer_id: customerId });
        if (users.length > 0) {
          await base44.asServiceRole.entities.User.update(users[0].id, {
            plan_tier: 'pawn',
            stripe_subscription_id: null,
            stripe_subscription_status: 'cancelled',
          });
          console.log(`Subscription cancelled for customer ${customerId}`);
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        const customerId = invoice.customer;
        const users = await base44.asServiceRole.entities.User.filter({ stripe_customer_id: customerId });
        if (users.length > 0) {
          await base44.asServiceRole.entities.User.update(users[0].id, {
            stripe_subscription_status: 'past_due',
          });
          console.log(`Payment failed for customer ${customerId}`);
        }
        break;
      }

      // Client invoice payment via Payment Link
      case 'payment_intent.succeeded': {
        const pi = event.data.object;
        const invoiceId = pi.metadata?.invoice_id;
        const base44UserId = pi.metadata?.base44_user_id;

        if (invoiceId) {
          const invoices = await base44.asServiceRole.entities.Invoice.filter({ id: invoiceId });
          if (invoices.length > 0 && invoices[0].status !== 'paid') {
            await base44.asServiceRole.entities.Invoice.update(invoices[0].id, {
              status: 'paid',
              paid_date: new Date().toISOString().split('T')[0],
              stripe_payment_intent_id: pi.id,
            });
            console.log(`Invoice ${invoiceId} marked as paid via Stripe`);

            // Update freelancer's recovered total (guarded by recovered_counted to prevent double-count)
            if (base44UserId && invoices.length > 0) {
              const cos = await base44.asServiceRole.entities.ChangeOrder.filter({ id: invoices[0].change_order_id });
              const co = cos?.[0];
              if (co && !co.recovered_counted) {
                const users = await base44.asServiceRole.entities.User.filter({ id: base44UserId });
                if (users.length > 0) {
                  const u = users[0];
                  await base44.asServiceRole.entities.User.update(u.id, {
                    total_recovered: (u.total_recovered || 0) + (invoices[0].amount || 0),
                    total_creep_recovered: (u.total_creep_recovered || 0) + (invoices[0].amount || 0),
                  });
                  await base44.asServiceRole.entities.ChangeOrder.update(co.id, { recovered_counted: true });
                }
              }
            }
          }
        }
        break;
      }

      default:
        // Ignore unhandled event types
        break;
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('stripeWebhook error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});