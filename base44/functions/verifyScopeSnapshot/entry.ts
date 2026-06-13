import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

/**
 * Verifies a scope snapshot signature hasn't been tampered with.
 * Call before approving a change order to ensure scope matches original.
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
    const projects = await base44.entities.Project.filter({ id: snapshot.project_id });
    if (!projects[0] || projects[0].user_id !== user.id) return Response.json({ error: 'Forbidden' }, { status: 403 });

    // Build canonical scope payload — must match signScopeSnapshot exactly
    const canonicalScope = JSON.stringify({
      included: JSON.parse(snapshot.is_included_items || '[]'),
      excluded: JSON.parse(snapshot.is_not_included_items || '[]'),
    });

    const computedSignature = await computeHmac(canonicalScope, signingKey);
    const storedSignature = snapshot.scope_snapshot_signature;

    const isValid = computedSignature === storedSignature;

    if (!isValid) {
      console.error('Scope tampering detected', { snapshot_id, stored: storedSignature, computed: computedSignature });
      return Response.json({
        success: false,
        error: 'Scope has been modified since signature creation. Change order denied.',
        reason: 'SCOPE_INTEGRITY_VIOLATION',
      }, { status: 403 });
    }

    return Response.json({
      success: true,
      snapshot_id,
      verified: true,
      message: 'Scope signature verified. Change order may proceed.',
    });
  } catch (error) {
    console.error('verifyScopeSnapshot error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});