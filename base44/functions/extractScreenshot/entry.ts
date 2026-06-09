import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { image_url } = await req.json();
    if (!image_url) return Response.json({ error: 'image_url is required' }, { status: 400 });

    const result = await base44.integrations.Core.InvokeLLM({
      model: "gemini_2_5_flash",
      prompt: `Extract all text from this screenshot exactly as written. 
Return JSON:
{
  "extracted_text": "full raw text from image",
  "sender_name": "string or null",
  "request_summary": "one sentence description of what client is asking",
  "confidence": 0.0-1.0
}
Return only JSON. No preamble.`,
      file_urls: [image_url],
      response_json_schema: {
        type: "object",
        properties: {
          extracted_text: { type: "string" },
          sender_name: { type: "string" },
          request_summary: { type: "string" },
          confidence: { type: "number" }
        },
        required: ["extracted_text"]
      }
    });

    const confidence = result.confidence || 0;

    return Response.json({
      extracted_text: result.extracted_text || "",
      sender_name: result.sender_name || null,
      request_summary: result.request_summary || "",
      confidence,
      // Downstream callers should check this flag before auto-classifying.
      // A misread screenshot producing a wrong change order is product-destroying.
      requires_manual_review: confidence < 0.7,
    });
  } catch (error) {
    console.error("extractScreenshot error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});