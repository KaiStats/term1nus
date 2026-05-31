import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@14.21.0';

const PLAN_MAP = {
  // Map Stripe price IDs to plan tiers
  // These will be matched by product name if price IDs aren't set
};

function getPlanFromSubscription(subscription) {
  const items = subscription.items?.data || [];
  for (const item of items) {
    const amount = item.price?.unit_amount;
    const nickname = (item.price?.nickname || '').toLowerCase();
    const productName = (item.price?.product?.name || '').toLowerCase();
    const combined = nickname + productName;
    if (amount === 4900 || amount === 39200 || combined.includes('agency')) return 'agency';
    if (amount === 2400 || amount === 19200 || combined.includes('pro')) return 'pro';
    if (amount === 1200 || amount === 9600 || combined.includes('core')) return 'core';
  }
  return 'core'; // safe default for paid
}

Deno.serve(async (req) => {
  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY"));

    let event;
    try {
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
    } catch (err) {
      return Response.json({ error: `Webhook signature failed: ${err.message}` }, { status: 400 });
    }

    // Create base44 client after webhook validation
    const base44 = createClientFromRequest(req);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const userId = session.metadata?.base44_user_id;
        const plan = session.metadata?.plan;
        const customerId = session.customer;

        if (userId && plan) {
          const users = await base44.asServiceRole.entities.User.filter({ id: userId });
          if (users.length > 0) {
            await base44.asServiceRole.entities.User.update(users[0].id, {
              plan_tier: plan,
              stripe_customer_id: customerId,
              stripe_subscription_id: session.subscription,
            });
          }
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        const customerId = subscription.customer;

        const users = await base44.asServiceRole.entities.User.filter({ stripe_customer_id: customerId });
        if (users.length > 0) {
          const status = subscription.status;
          const plan = status === 'active' ? getPlanFromSubscription(subscription) : 'free';
          await base44.asServiceRole.entities.User.update(users[0].id, {
            plan_tier: plan,
            stripe_subscription_id: subscription.id,
            stripe_subscription_status: status,
          });
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const customerId = subscription.customer;

        const users = await base44.asServiceRole.entities.User.filter({ stripe_customer_id: customerId });
        if (users.length > 0) {
          await base44.asServiceRole.entities.User.update(users[0].id, {
            plan_tier: 'free',
            stripe_subscription_id: null,
            stripe_subscription_status: 'cancelled',
          });
        }
        break;
      }

      default:
        break;
    }

    return Response.json({ received: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});