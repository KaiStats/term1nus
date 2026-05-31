import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@14.21.0';

const MONTHLY_AMOUNTS = { core: 1200, pro: 2400, agency: 4900 };
const ANNUAL_AMOUNTS  = { core: 9600, pro: 19200, agency: 39200 }; // 2 months free

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { plan, billing } = await req.json();
    const validPlans = ['core', 'pro', 'agency'];
    if (!plan || !validPlans.includes(plan)) {
      return Response.json({ error: 'Invalid plan. Must be one of: core, pro, agency' }, { status: 400 });
    }

    const isAnnual = billing === 'annual';
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

    // Get or create Stripe customer
    let customerId = user.stripe_customer_id;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.full_name || '',
        metadata: { base44_user_id: user.id },
      });
      customerId = customer.id;
      await base44.auth.updateMe({ stripe_customer_id: customerId });
    }

    // Resolve price ID from env (optional) or fall back to dynamic pricing
    const PRICE_IDS = {
      core_monthly:  Deno.env.get('STRIPE_PRICE_CORE_MONTHLY'),
      core_annual:   Deno.env.get('STRIPE_PRICE_CORE_ANNUAL'),
      pro_monthly:   Deno.env.get('STRIPE_PRICE_PRO_MONTHLY') || Deno.env.get('STRIPE_PRICE_PRO'),
      pro_annual:    Deno.env.get('STRIPE_PRICE_PRO_ANNUAL'),
      agency_monthly: Deno.env.get('STRIPE_PRICE_AGENCY'),
      agency_annual:  Deno.env.get('STRIPE_PRICE_AGENCY_ANNUAL'),
    };

    const priceKey = `${plan}_${isAnnual ? 'annual' : 'monthly'}`;
    const priceId = PRICE_IDS[priceKey];
    const unitAmount = isAnnual ? ANNUAL_AMOUNTS[plan] : MONTHLY_AMOUNTS[plan];
    const interval = isAnnual ? 'year' : 'month';
    const planLabel = plan.charAt(0).toUpperCase() + plan.slice(1);

    const lineItems = priceId
      ? [{ price: priceId, quantity: 1 }]
      : [{
          price_data: {
            currency: 'usd',
            product_data: { name: `Term1nus ${planLabel} (${isAnnual ? 'Annual' : 'Monthly'})` },
            unit_amount: unitAmount,
            recurring: { interval },
          },
          quantity: 1,
        }];

    const origin = req.headers.get('origin') || 'https://app.term1nus.com';

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: lineItems,
      success_url: `${origin}/billing?success=true`,
      cancel_url: `${origin}/billing?cancelled=true`,
      subscription_data: {
        metadata: { base44_user_id: user.id, plan, billing: isAnnual ? 'annual' : 'monthly' },
      },
      metadata: { base44_user_id: user.id, plan, billing: isAnnual ? 'annual' : 'monthly' },
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('stripeCheckout error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});