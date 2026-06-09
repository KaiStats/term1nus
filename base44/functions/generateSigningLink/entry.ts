import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { snapshot_id } = await req.json();
    if (!snapshot_id) return Response.json({ error: 'snapshot_id required' }, { status: 400 });

    // Verify ownership
    const snaps = await base44.entities.ScopeSnapshot.filter({ id: snapshot_id });
    const snapshot = snaps[0];
    if (!snapshot) return Response.json({ error: 'Not found' }, { status: 404 });
    if (snapshot.created_by_id !== user.id) return Response.json({ error: 'Forbidden' }, { status: 403 });

    // Reject if already signed
    if (snapshot.client_signed) {
      return Response.json({ error: 'Snapshot already signed' }, { status: 409 });
    }

    // Generate a secure single-use token (two UUIDs concatenated)
    const token = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
    const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();

    await base44.entities.ScopeSnapshot.update(snapshot_id, {
      signing_token: token,
      signing_token_expires_at: expiresAt,
      signing_token_used: false,
    });

    const origin = req.headers.get('origin') || 'https://term1nus.app';
    const signingUrl = `${origin}/sign?id=${snapshot_id}&token=${token}`;

    return Response.json({ signing_url: signingUrl, expires_at: expiresAt });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});