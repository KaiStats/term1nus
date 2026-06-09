import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const { snapshot_id, token, action, client_name } = body;

    if (!snapshot_id || !token) {
      return Response.json({ error: 'Not found' }, { status: 404 });
    }

    // Service role — client has no auth session
    let snapshot = null;
    try {
      const snaps = await base44.asServiceRole.entities.ScopeSnapshot.filter({ id: snapshot_id });
      snapshot = snaps[0] || null;
    } catch (_) {
      return Response.json({ error: 'Not found' }, { status: 404 });
    }

    // All failure cases return 404 to avoid leaking info
    if (!snapshot) return Response.json({ error: 'Not found' }, { status: 404 });
    if (!snapshot.signing_token) return Response.json({ error: 'Not found' }, { status: 404 });
    if (snapshot.signing_token !== token) return Response.json({ error: 'Not found' }, { status: 404 });
    if (snapshot.signing_token_used) return Response.json({ error: 'Not found' }, { status: 404 });
    if (!snapshot.signing_token_expires_at || new Date() > new Date(snapshot.signing_token_expires_at)) {
      return Response.json({ error: 'Not found' }, { status: 404 });
    }

    if (action === 'preview') {
      // Return scope details so the client can review before signing
      let includedItems = [];
      let excludedItems = [];
      try { includedItems = JSON.parse(snapshot.is_included_items || '[]'); } catch (_) {}
      try { excludedItems = JSON.parse(snapshot.is_not_included_items || '[]'); } catch (_) {}

      return Response.json({
        title: snapshot.title,
        description: snapshot.description || '',
        included_items: includedItems,
        excluded_items: excludedItems,
        expires_at: snapshot.signing_token_expires_at,
      });
    }

    if (action === 'sign') {
      // Consume token and mark signed
      await base44.asServiceRole.entities.ScopeSnapshot.update(snapshot_id, {
        client_signed: true,
        client_signed_at: new Date().toISOString(),
        client_acknowledged: true,
        client_acknowledged_at: new Date().toISOString(),
        signing_token_used: true,
      });

      return Response.json({ success: true });
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});