import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { image_url } = await req.json();
    if (!image_url) return Response.json({ error: 'image_url is required' }, { status: 400 });

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Look at this screenshot. It shows a conversation (Slack, iMessage, email, etc.) between a client and a freelancer. Extract ONLY the client's message or request text verbatim. If there are multiple client messages, combine them into one coherent request. Return ONLY the extracted client message text, nothing else — no labels, no explanation.`,
      file_urls: [image_url],
      response_json_schema: {
        type: "object",
        properties: {
          extracted_text: { type: "string" }
        },
        required: ["extracted_text"]
      }
    });

    return Response.json({ extracted_text: result.extracted_text || "" });
  } catch (error) {
    console.error("extractScreenshot error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});