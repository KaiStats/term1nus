import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@14.21.0';

const PRICE_IDS = {
  pro: Deno.env.get("STRIPE_PRICE_PRO"),
  agency: Deno.env.get("STRIPE_PRICE_AGENCY"),
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { plan } = await req.json();
    if (!plan || !['pro', 'agency'].includes(plan)) {
      return Response.json({ error: 'Invalid plan' }, { status: 400 });
    }

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY"));

    // Get or create Stripe customer
    let customerId = user.stripe_customer_id;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.full_name,
        metadata: { base44_user_id: user.id },
      });
      customerId = customer.id;
      await base44.auth.updateMe({ stripe_customer_id: customerId });
    }

    const priceId = PRICE_IDS[plan];

    // If no price ID configured, use dynamic pricing
    const lineItems = priceId
      ? [{ price: priceId, quantity: 1 }]
      : [{ price_data: { currency: 'usd', product_data: { name: `Term1nus ${plan.charAt(0).toUpperCase() + plan.slice(1)} Plan` }, unit_amount: plan === 'pro' ? 1900 : 4900, recurring: { interval: 'month' } }, quantity: 1 }];

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: lineItems,
      success_url: `${req.headers.get('origin') || 'https://app.terminus.ai'}/billing?success=true`,
      cancel_url: `${req.headers.get('origin') || 'https://app.terminus.ai'}/billing?cancelled=true`,
      metadata: { base44_user_id: user.id, plan },
    });

    return Response.json({ url: session.url });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});