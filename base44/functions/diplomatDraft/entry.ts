import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Enforce Knight+ feature
    const allowedTiers = ['knight', 'queen', 'pro', 'agency'];
    if (!allowedTiers.includes(user.plan_tier)) {
      return Response.json({ error: 'AI Diplomat is a Pro feature. Please upgrade to access it.' }, { status: 403 });
    }

    const { request_text, reasoning, snapshot_title, estimated_value, project_name, tone } = await req.json();
    if (!request_text) return Response.json({ error: 'request_text is required' }, { status: 400 });

    const toneGuide = {
      friendly: "Warm, professional, and collaborative. Acknowledge the request kindly, explain scope clearly, and offer a solution.",
      formal: "Formal and direct. Reference the contract scope explicitly. Professional distance maintained throughout.",
      soft: "Empathetic and gentle. Ease the client into understanding the scope boundary without making them feel bad.",
    }[tone || 'friendly'] || "Warm, professional, and collaborative.";

    const prompt = `You are an expert freelance communicator — a "scope diplomat." Your job is to write a perfect client reply email for a freelancer.

SITUATION:
- The client requested something OUTSIDE the agreed project scope.
- The freelancer needs to professionally communicate this, reference their scope document, and offer to do the work as a billable change order.

CLIENT'S REQUEST: "${request_text}"
${reasoning ? `AI ANALYSIS: ${reasoning}` : ''}
${snapshot_title ? `SCOPE DOCUMENT: "${snapshot_title}"` : ''}
${estimated_value ? `ESTIMATED ADDITIONAL COST: $${estimated_value}` : ''}
${project_name ? `PROJECT NAME: ${project_name}` : ''}

TONE: ${toneGuide}

RULES:
- Keep it under 150 words
- Do NOT be passive-aggressive or confrontational
- Reference the scope agreement naturally (not legalistically)
- End with a clear, positive call to action (approve the change order)
- Use [Client Name] and [Your Name] as placeholders
- Do NOT use subject line — body only
- Sound human, not AI-generated

Write the email body now:`;

    const draft = await base44.integrations.Core.InvokeLLM({ model: "claude_sonnet_4_6", prompt });

    return Response.json({ draft });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});