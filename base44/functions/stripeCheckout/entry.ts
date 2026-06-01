import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@14.21.0';

const MONTHLY_AMOUNTS = { core: 1200, pro: 2400, agency: 4900 };
const ANNUAL_AMOUNTS  = { core: 9600, pro: 19200, agency: 39200 };

// Map plan+interval to product ID env var
const PRODUCT_ENV_KEYS = {
  core_monthly:   'STRIPE_PRODUCT_CORE_MONTHLY',
  core_annual:    'STRIPE_PRODUCT_CORE_ANNUAL',
  pro_monthly:    'STRIPE_PRODUCT_PRO_MONTHLY',
  pro_annual:     'STRIPE_PRODUCT_PRO_ANNUAL',
  agency_monthly: 'STRIPE_PRODUCT_AGENCY',
  agency_annual:  'STRIPE_PRODUCT_AGENCY', // same product, no annual variant
};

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

    const priceKey = `${plan}_${isAnnual ? 'annual' : 'monthly'}`;
    const productId = Deno.env.get(PRODUCT_ENV_KEYS[priceKey]);

    let lineItems;

    if (productId) {
      // Fetch all prices for this product and pick the right one by interval
      const prices = await stripe.prices.list({ product: productId, active: true, limit: 10 });
      const interval = isAnnual ? 'year' : 'month';
      // Only use a price if it has a matching recurring interval
      const price = prices.data.find(p => p.recurring?.interval === interval);

      if (price) {
        lineItems = [{ price: price.id, quantity: 1 }];
      }
    }

    // Fallback: dynamic pricing if no product/price found
    if (!lineItems) {
      const unitAmount = isAnnual ? ANNUAL_AMOUNTS[plan] : MONTHLY_AMOUNTS[plan];
      const interval = isAnnual ? 'year' : 'month';
      const planLabel = plan.charAt(0).toUpperCase() + plan.slice(1);
      lineItems = [{
        price_data: {
          currency: 'usd',
          product_data: { name: `Term1nus ${planLabel} (${isAnnual ? 'Annual' : 'Monthly'})` },
          unit_amount: unitAmount,
          recurring: { interval },
        },
        quantity: 1,
      }];
    }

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