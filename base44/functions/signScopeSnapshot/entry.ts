import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

/**
 * Signs a scope snapshot with HMAC-SHA256 using SCOPE_SIGNING_KEY.
 * Call this after creating a ScopeSnapshot to lock in the original scope content.
 * Stores the signature on the snapshot entity.
 */
async function computeHmac(data, keyHex) {
  const enc = new TextEncoder();
  const keyBytes = Uint8Array.from(keyHex.match(/.{2}/g).map(b => parseInt(b, 16)));
  const cryptoKey = await crypto.subtle.importKey(
    'raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(data));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const signingKey = Deno.env.get('SCOPE_SIGNING_KEY');
    if (!signingKey) return Response.json({ error: 'SCOPE_SIGNING_KEY not configured' }, { status: 500 });

    const { snapshot_id } = await req.json();
    if (!snapshot_id) return Response.json({ error: 'snapshot_id required' }, { status: 400 });

    const snaps = await base44.entities.ScopeSnapshot.filter({ id: snapshot_id });
    const snapshot = snaps[0];
    if (!snapshot) return Response.json({ error: 'Snapshot not found' }, { status: 404 });

    // Ownership check
    if (snapshot.created_by_id !== user.id) return Response.json({ error: 'Forbidden' }, { status: 403 });

    // Build canonical scope payload — deterministic JSON of the two scope arrays
    const canonicalScope = JSON.stringify({
      included: JSON.parse(snapshot.is_included_items || '[]'),
      excluded: JSON.parse(snapshot.is_not_included_items || '[]'),
    });

    const signature = await computeHmac(canonicalScope, signingKey);

    await base44.entities.ScopeSnapshot.update(snapshot_id, { scope_snapshot_signature: signature });

    return Response.json({ success: true, snapshot_id, scope_snapshot_signature: signature });
  } catch (error) {
    console.error('signScopeSnapshot error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});