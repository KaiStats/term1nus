import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import Stripe from 'npm:stripe@14.21.0';

const SEC_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cache-Control': 'no-store, no-cache, must-revalidate, private',
  'Pragma': 'no-cache',
  'Expires': '0',
};
const secJson = (body, init = {}) =>
  Response.json(body, { ...init, headers: { ...(init.headers || {}), ...SEC_HEADERS } });

const MONTHLY_AMOUNTS = { pawn: 0, knight: 4900, queen: 9900 };
const ANNUAL_AMOUNTS  = { pawn: 0, knight: 46800, queen: 94800 };

// Map plan+interval to product ID env var (legacy support for core/pro/agency)
const PRODUCT_ENV_KEYS = {
  pawn_monthly:   'STRIPE_PRODUCT_CORE_MONTHLY',
  pawn_annual:    'STRIPE_PRODUCT_CORE_ANNUAL',
  knight_monthly: 'STRIPE_PRODUCT_PRO_MONTHLY',
  knight_annual:  'STRIPE_PRODUCT_PRO_ANNUAL',
  queen_monthly:  'STRIPE_PRODUCT_AGENCY',
  queen_annual:   'STRIPE_PRODUCT_AGENCY',
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return secJson({ error: 'Unauthorized' }, { status: 401 });

    const { plan, billing } = await req.json();
    const validPlans = ['pawn', 'knight', 'queen'];
    if (!plan || !validPlans.includes(plan)) {
      return secJson({ error: 'Invalid plan. Must be one of: pawn, knight, queen' }, { status: 400 });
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

    const idempotencyKey = `checkout-${user.id}-${plan}-${isAnnual ? 'annual' : 'monthly'}`;
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: lineItems,
      success_url: `${origin}/billing?success=true`,
      cancel_url: `${origin}/billing?cancelled=true`,
      subscription_data: {
        trial_period_days: 14,
        metadata: { base44_user_id: user.id, plan, billing: isAnnual ? 'annual' : 'monthly' },
      },
      metadata: { base44_user_id: user.id, plan, billing: isAnnual ? 'annual' : 'monthly' },
    }, { idempotencyKey });

    return secJson({ url: session.url });
  } catch (error) {
    console.error('stripeCheckout error:', error.message);
    return secJson({ error: 'Checkout session creation failed' }, { status: 500 });
  }
});