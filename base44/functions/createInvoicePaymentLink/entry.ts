import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import Stripe from 'npm:stripe@14.21.0';

// ============= SENTRY HELPER =============
function captureToSentry(error: Error, context: Record<string, any> = {}) {
  const dsn = Deno.env.get('VITE_SENTRY_DSN');
  if (!dsn) return;

  try {
    const sentryUrl = new URL(dsn);
    const projectId = sentryUrl.pathname.split('/').pop();
    const key = sentryUrl.username;
    
    const payload = {
      event_id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      level: context.level || 'error',
      message: error.message,
      exception: {
        values: [
          {
            type: error.constructor.name,
            value: error.message,
            stacktrace: { frames: [] },
          },
        ],
      },
      tags: { product: 'term1nus', function: 'createInvoicePaymentLink', ...context.tags },
      extra: context.extra || {},
    };

    fetch(`https://sentry.io/api/${projectId}/store/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Sentry-Auth': `Sentry key=${key}`,
      },
      body: JSON.stringify(payload),
    }).catch(() => {});
  } catch (e) {
    console.error('[SENTRY_INIT_ERROR]', e);
  }
}

// ============= RATE LIMITER (In-Memory, Per User, 3 per hour) =============
const rateLimitMap = new Map<string, number[]>();

function checkRateLimit(userId: string, maxPerHour: number = 3): boolean {
  const now = Date.now();
  const oneHourAgo = now - 60 * 60 * 1000;

  if (!rateLimitMap.has(userId)) {
    rateLimitMap.set(userId, []);
  }

  const timestamps = rateLimitMap.get(userId)!;
  const recentTimestamps = timestamps.filter(ts => ts > oneHourAgo);

  if (recentTimestamps.length >= maxPerHour) {
    return false; // Rate limited
  }

  recentTimestamps.push(now);
  rateLimitMap.set(userId, recentTimestamps);
  return true; // OK
}

// ============= MAIN HANDLER =============
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Rate limit: 3 payment links per hour per user
    if (!checkRateLimit(user.id, 3)) {
      const err = new Error('Rate limit exceeded: 3 payment links per hour');
      captureToSentry(err, {
        tags: { error_type: 'rate_limit_exceeded', severity: 'warning' },
        extra: { user_id: user.id },
        level: 'warning',
      });
      return Response.json({
        error: 'Too many requests. Maximum 3 payment links per hour.',
      }, { status: 429 });
    }

    const { invoice_id } = await req.json();
    if (!invoice_id) {
      const err = new Error('Missing invoice_id');
      captureToSentry(err, { tags: { error_type: 'missing_param', severity: 'warning' } });
      return Response.json({ error: 'invoice_id required' }, { status: 400 });
    }

    // Fetch invoice
    let invoice;
    try {
      const invoices = await base44.entities.Invoice.filter({ id: invoice_id });
      invoice = invoices[0];
      if (!invoice) {
        const err = new Error(`Invoice not found: ${invoice_id}`);
        captureToSentry(err, {
          tags: { error_type: 'invoice_not_found', severity: 'warning' },
          extra: { invoice_id, user_id: user.id },
          level: 'warning',
        });
        return Response.json({ error: 'Invoice not found' }, { status: 404 });
      }
    } catch (err) {
      const error = err as Error;
      captureToSentry(error, {
        tags: { error_type: 'invoice_lookup_failed', severity: 'high' },
        extra: { invoice_id, user_id: user.id },
      });
      return Response.json({ error: 'Failed to fetch invoice' }, { status: 500 });
    }

    // Ownership check via ChangeOrder or Project (prevent IDOR)
    let isOwner = false;
    try {
      if (invoice.change_order_id) {
        const cos = await base44.entities.ChangeOrder.filter({ id: invoice.change_order_id });
        if (cos[0] && cos[0].created_by_id === user.id) {
          isOwner = true;
        }
      }
      if (!isOwner && invoice.project_id) {
        const projects = await base44.entities.Project.filter({ id: invoice.project_id });
        if (projects[0] && projects[0].user_id === user.id) {
          isOwner = true;
        }
      }
    } catch (err) {
      const error = err as Error;
      captureToSentry(error, {
        tags: { error_type: 'ownership_check_failed', severity: 'high' },
        extra: { invoice_id, user_id: user.id },
      });
    }

    if (!isOwner) {
      const err = new Error(`Unauthorized access: user=${user.id} invoice=${invoice_id}`);
      captureToSentry(err, {
        tags: { error_type: 'unauthorized_access', severity: 'high' },
        extra: { invoice_id, user_id: user.id },
        level: 'warning',
      });
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Return cached payment link if exists
    if (invoice.stripe_payment_link) {
      console.log(`[PAYMENT_LINK_CACHED] invoice=${invoice_id} user=${user.id}`);
      return Response.json({ url: invoice.stripe_payment_link });
    }

    // Create Stripe payment link
    let stripe;
    let paymentLink;
    try {
      stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

      // Look up project + client for metadata
      let projectName = 'Invoice';
      let clientEmail = null;
      if (invoice.project_id) {
        const projects = await base44.entities.Project.filter({ id: invoice.project_id });
        const project = projects[0];
        if (project) {
          projectName = project.name;
          if (project.client_id) {
            const clients = await base44.entities.Client.filter({ id: project.client_id });
            const client = clients[0];
            if (client?.email) clientEmail = client.email;
          }
        }
      }

      const amountCents = Math.round((invoice.amount || 0) * 100);
      if (amountCents <= 0) {
        const err = new Error('Invoice amount must be greater than 0');
        captureToSentry(err, {
          tags: { error_type: 'invalid_amount', severity: 'warning' },
          extra: { invoice_id, amount: invoice.amount, user_id: user.id },
        });
        return Response.json({ error: 'Invoice amount must be greater than 0' }, { status: 400 });
      }

      // Create payment link
      paymentLink = await stripe.paymentLinks.create({
        line_items: [{
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Invoice #${invoice.invoice_number} — ${projectName}`,
              metadata: {
                invoice_id: invoice.id,
                invoice_number: invoice.invoice_number,
                base44_user_id: user.id,
              },
            },
            unit_amount: amountCents,
          },
          quantity: 1,
        }],
        payment_intent_data: {
          metadata: {
            invoice_id: invoice.id,
            invoice_number: invoice.invoice_number,
            base44_user_id: user.id,
          },
        },
        metadata: {
          invoice_id: invoice.id,
          invoice_number: invoice.invoice_number,
          base44_user_id: user.id,
        },
        after_completion: {
          type: 'hosted_confirmation',
          hosted_confirmation: {
            custom_message: `Thank you! Payment for Invoice #${invoice.invoice_number} has been received.`,
          },
        },
      });
    } catch (err) {
      const error = err as Error;
      captureToSentry(error, {
        tags: { error_type: 'stripe_payment_link_creation_failed', severity: 'high' },
        extra: { invoice_id, amount: invoice.amount, user_id: user.id },
      });
      return Response.json({ error: 'Failed to create payment link' }, { status: 500 });
    }

    // Cache payment link on invoice
    try {
      await base44.entities.Invoice.update(invoice.id, {
        stripe_payment_link: paymentLink.url,
        stripe_payment_link_id: paymentLink.id,
      });
    } catch (err) {
      const error = err as Error;
      captureToSentry(error, {
        tags: { error_type: 'invoice_update_failed', severity: 'medium' },
        extra: { invoice_id, payment_link_id: paymentLink.id, user_id: user.id },
        level: 'warning',
      });
      // Non-fatal: still return link even if cache fails
      console.warn(`[CACHE_UPDATE_WARN] invoice=${invoice_id}: ${error.message}`);
    }

    console.log(`[PAYMENT_LINK_CREATED] invoice=${invoice_id} user=${user.id} link_id=${paymentLink.id}`);
    return Response.json({ url: paymentLink.url });
  } catch (error) {
    const err = error as Error;
    captureToSentry(err, { tags: { severity: 'high' }, level: 'error' });
    console.error('[CREATE_INVOICE_PAYMENT_LINK_ERROR]', err.message);
    return Response.json({ error: err.message }, { status: 500 });
  }
});