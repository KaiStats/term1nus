import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import Stripe from 'npm:stripe@14.21.0';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { invoice_id } = await req.json();
    if (!invoice_id) return Response.json({ error: 'invoice_id required' }, { status: 400 });

    const invoices = await base44.entities.Invoice.filter({ id: invoice_id });
    const invoice = invoices[0];
    if (!invoice) return Response.json({ error: 'Invoice not found' }, { status: 404 });

    // Ownership check — prevent IDOR
    if (invoice.created_by_id !== user.id) return Response.json({ error: 'Forbidden' }, { status: 403 });

    // Return cached payment link if already generated
    if (invoice.stripe_payment_link) {
      return Response.json({ url: invoice.stripe_payment_link });
    }

    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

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
      return Response.json({ error: 'Invoice amount must be greater than 0' }, { status: 400 });
    }

    // Create a one-time Stripe Payment Link
    const paymentLink = await stripe.paymentLinks.create({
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

    // Cache the payment link on the invoice
    await base44.entities.Invoice.update(invoice.id, {
      stripe_payment_link: paymentLink.url,
      stripe_payment_link_id: paymentLink.id,
    });

    return Response.json({ url: paymentLink.url });
  } catch (error) {
    console.error('createInvoicePaymentLink error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});