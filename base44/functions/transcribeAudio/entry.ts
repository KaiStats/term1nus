import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { audio_url } = await req.json();
    if (!audio_url) return Response.json({ error: 'audio_url is required' }, { status: 400 });

    const transcript = await base44.integrations.Core.TranscribeAudio({ audio_url });

    return Response.json({ transcript });
  } catch (error) {
    console.error("transcribeAudio error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});