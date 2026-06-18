import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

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

const ALLOWED_ORIGINS = ['https://term1nus.com', 'https://www.term1nus.com'];

Deno.serve(async (req) => {
  try {
    const origin = req.headers.get('origin') || '';
    if (origin && !ALLOWED_ORIGINS.includes(origin) && !origin.includes('base44.app')) {
      return secJson({ error: 'Forbidden' }, { status: 403 });
    }

    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return secJson({ error: 'Unauthorized' }, { status: 401 });

    const { change_order_id } = await req.json();
    if (!change_order_id || typeof change_order_id !== 'string') return secJson({ error: 'change_order_id required' }, { status: 400 });

    // Validate change order exists
    let cos;
    try {
      cos = await base44.entities.ChangeOrder.filter({ id: change_order_id });
    } catch (_) {
      return Response.json({ error: 'Change order not found' }, { status: 404 });
    }
    
    const co = cos[0];
    if (!co) return secJson({ error: 'Change order not found' }, { status: 404 });

    // Ownership check — prevent IDOR
    if (co.created_by_id !== user.id) return secJson({ error: 'Forbidden' }, { status: 403 });

    // Resolve client email
    let clientEmail = null, clientName = 'Client';
    try {
      if (co.project_id) {
        const projs = await base44.entities.Project.filter({ id: co.project_id });
        const project = projs[0];
        if (project?.client_id) {
          const clients = await base44.entities.Client.filter({ id: project.client_id });
          const client = clients[0];
          clientEmail = client?.email;
          clientName = client?.name || 'Client';
        }
      }
    } catch (err) {
      return secJson({ error: 'Failed to resolve client information' }, { status: 500 });
    }

    if (!clientEmail) return secJson({ error: 'No client email found for this change order' }, { status: 400 });

    // Create a Stripe Payment Link directly for the change order amount
    let paymentLinkUrl = null;
    try {
      const Stripe = (await import('npm:stripe@14.21.0')).default;
      const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
      const amountCents = Math.round((co.amount || 0) * 100);
      if (amountCents > 0) {
        const paymentLink = await stripe.paymentLinks.create({
          line_items: [{
            price_data: {
              currency: user.currency?.toLowerCase() || 'usd',
              product_data: { name: `Change Order: ${co.title}` },
              unit_amount: amountCents,
            },
            quantity: 1,
          }],
          payment_intent_data: {
            metadata: { change_order_id: change_order_id, base44_user_id: user.id },
          },
          after_completion: {
            type: 'hosted_confirmation',
            hosted_confirmation: { custom_message: `Thank you! Your payment for "${co.title}" has been received.` },
          },
        });
        paymentLinkUrl = paymentLink.url;
        await base44.entities.ChangeOrder.update(change_order_id, { pdf_url: co.pdf_url || null });
      }
    } catch (_stripeErr) {
      // non-fatal — proceed without payment link
    }

    const paymentSection = paymentLinkUrl
      ? `\n\n💳 Pay online now:\n${paymentLinkUrl}`
      : '';

    const sendEmail = async ({ to, subject, body, from_name }) => {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: `${from_name || 'Term1nus'} <noreply@term1nus.com>`,
          to: [to],
          subject,
          text: body,
        }),
      });
      if (!res.ok) throw new Error(`Resend error: ${await res.text()}`);
    };

    await sendEmail({
      to: clientEmail,
      subject: co.email_subject || `Change Order: ${co.title}`,
      body: (co.email_body || `Hi ${clientName},\n\nPlease review the attached change order.\n\nTotal: $${co.amount || co.additional_amount}\n\nBest,\n${user.full_name || 'Your Freelancer'}`) + paymentSection,
      from_name: user.full_name || 'Term1nus',
    });

    const sentAt = new Date().toISOString();

    // Schedule follow-up dates (stored on entity for automation to read)
    const followUp1Date = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
    const followUp2Date = new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString();

    // Update status + sent_at + follow-up dates
    await base44.entities.ChangeOrder.update(change_order_id, {
      status: 'sent',
      sent_at: sentAt,
      followup_1_at: followUp1Date,
      followup_2_at: followUp2Date,
    });

    // Audit log — sent
    await base44.asServiceRole.entities.AuditLog.create({
      entity_type: 'ChangeOrder',
      entity_id: change_order_id,
      user_id: user.id,
      user_name: user.full_name || user.email || 'Unknown',
      action: 'sent',
      detail: `Change order emailed to ${clientName} (${clientEmail})`,
      project_id: co.project_id || null,
    });

    const sentDateStr = new Date(sentAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

    // Send one confirmation to the freelancer
    await sendEmail({
      to: user.email,
      subject: `✅ Change order sent to ${clientName}`,
      body: `Hi ${user.full_name || 'there'},\n\nYour change order for $${(co.amount || 0).toLocaleString()} was sent to ${clientName} on ${sentDateStr}.\n\nYou'll receive follow-up reminders at day 5 and day 12 if they haven't responded. You can also log in to Term1nus to track status and send a manual reminder.\n\n— Term1nus`,
      from_name: 'Term1nus',
    });

    return secJson({ success: true, sent_at: sentAt, follow_ups_scheduled: [followUp1Date, followUp2Date] });
  } catch (error) {
    console.error('sendChangeOrder error:', error.message);
    return secJson({ error: 'An error occurred sending the change order' }, { status: 500 });
  }
});