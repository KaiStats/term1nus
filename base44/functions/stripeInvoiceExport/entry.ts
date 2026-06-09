import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import Stripe from 'npm:stripe@14.21.0';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

    // Calculate previous month's start and end (unix timestamps)
    const now = new Date();
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const periodStart = Math.floor(firstOfLastMonth.getTime() / 1000);
    const periodEnd = Math.floor(firstOfThisMonth.getTime() / 1000);
    const periodLabel = firstOfLastMonth.toISOString().slice(0, 7); // e.g. "2026-05"

    // Paginate through all invoices for the previous month
    const invoices = [];
    let hasMore = true;
    let startingAfter = undefined;

    while (hasMore) {
      const params = {
        created: { gte: periodStart, lt: periodEnd },
        limit: 100,
      };
      if (startingAfter) params.starting_after = startingAfter;

      const page = await stripe.invoices.list(params);
      invoices.push(...page.data);
      hasMore = page.has_more;
      if (page.data.length > 0) {
        startingAfter = page.data[page.data.length - 1].id;
      }
    }

    // Build summary record
    const totalRevenue = invoices
      .filter(inv => inv.status === 'paid')
      .reduce((sum, inv) => sum + (inv.amount_paid || 0), 0);

    const summary = {
      period: periodLabel,
      exported_at: new Date().toISOString(),
      total_invoices: invoices.length,
      paid_count: invoices.filter(inv => inv.status === 'paid').length,
      total_revenue_cents: totalRevenue,
      total_revenue_usd: (totalRevenue / 100).toFixed(2),
      invoices: invoices.map(inv => ({
        id: inv.id,
        number: inv.number,
        status: inv.status,
        customer_email: inv.customer_email,
        customer_name: inv.customer_name,
        amount_due: inv.amount_due,
        amount_paid: inv.amount_paid,
        currency: inv.currency,
        created: new Date(inv.created * 1000).toISOString(),
        period_start: inv.period_start ? new Date(inv.period_start * 1000).toISOString() : null,
        period_end: inv.period_end ? new Date(inv.period_end * 1000).toISOString() : null,
        hosted_invoice_url: inv.hosted_invoice_url,
        invoice_pdf: inv.invoice_pdf,
        subscription: inv.subscription,
        metadata: inv.metadata,
      })),
    };

    // Persist the full export in AuditLog detail (cold storage)
    await base44.asServiceRole.entities.AuditLog.create({
      entity_type: 'StripeInvoiceExport',
      entity_id: periodLabel,
      user_id: 'system',
      user_name: 'System (Scheduled)',
      action: 'monthly_export',
      detail: JSON.stringify(summary),
      performed_at: new Date().toISOString(),
    });

    return Response.json({
      success: true,
      period: periodLabel,
      total_invoices: invoices.length,
      paid_count: summary.paid_count,
      total_revenue_usd: summary.total_revenue_usd,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});