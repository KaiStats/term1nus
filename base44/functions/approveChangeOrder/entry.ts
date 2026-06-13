import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

// ============= SENTRY HELPER =============
function captureToSentry(error: Error, context: Record<string, any> = {}) {
  const dsn = Deno.env.get('VITE_SENTRY_DSN');
  if (!dsn) return;

  try {
    const sentryUrl = new URL(dsn);
    const projectId = sentryUrl.pathname.split('/').pop();
    const key = sentryUrl.username;
    
    const payload = {
      event_id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      level: context.level || 'error',
      message: error.message,
      exception: {
        values: [
          {
            type: error.constructor.name,
            value: error.message,
            stacktrace: { frames: [] },
          },
        ],
      },
      tags: { product: 'term1nus', function: 'verifyScopeSnapshot', ...context.tags },
      extra: context.extra || {},
    };

    fetch(`https://sentry.io/api/${projectId}/store/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Sentry-Auth': `Sentry key=${key}`,
      },
      body: JSON.stringify(payload),
    }).catch(() => {});
  } catch (e) {
    console.error('[SENTRY_INIT_ERROR]', e);
  }
}

// ============= RATE LIMITER (In-Memory, Per User) =============
const rateLimitMap = new Map<string, number[]>();

function checkRateLimit(userId: string, maxPerMinute: number = 5): boolean {
  const now = Date.now();
  const oneMinuteAgo = now - 60 * 1000;

  if (!rateLimitMap.has(userId)) {
    rateLimitMap.set(userId, []);
  }

  const timestamps = rateLimitMap.get(userId)!;
  const recentTimestamps = timestamps.filter(ts => ts > oneMinuteAgo);

  if (recentTimestamps.length >= maxPerMinute) {
    return false; // Rate limited
  }

  recentTimestamps.push(now);
  rateLimitMap.set(userId, recentTimestamps);
  return true; // OK
}

// ============= HMAC HELPER =============
async function computeHmac(data: string, keyHex: string): Promise<string> {
  const enc = new TextEncoder();
  const keyBytes = Uint8Array.from(keyHex.match(/.{2}/g)!.map(b => parseInt(b, 16)));
  const cryptoKey = await crypto.subtle.importKey(
    'raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(data));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
}

// ============= MAIN HANDLER =============
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Rate limit: 5 verifications per minute per user
    if (!checkRateLimit(user.id, 5)) {
      const err = new Error('Rate limit exceeded: 5 verifications per minute');
      captureToSentry(err, {
        tags: { error_type: 'rate_limit_exceeded', severity: 'warning' },
        extra: { user_id: user.id },
        level: 'warning',
      });
      return Response.json({ error: 'Too many requests. Maximum 5 verifications per minute.' }, { status: 429 });
    }

    const signingKey = Deno.env.get('SCOPE_SIGNING_KEY');
    if (!signingKey) {
      return Response.json({ error: 'SCOPE_SIGNING_KEY not configured' }, { status: 500 });
    }

    const { snapshot_id } = await req.json();
    if (!snapshot_id) {
      const err = new Error('Missing snapshot_id');
      captureToSentry(err, { tags: { error_type: 'missing_param', severity: 'warning' } });
      return Response.json({ error: 'snapshot_id required' }, { status: 400 });
    }

    // Fetch snapshot
    let snapshot;
    try {
      const snaps = await base44.entities.ScopeSnapshot.filter({ id: snapshot_id });
      snapshot = snaps[0];
      if (!snapshot) {
        const err = new Error(`Snapshot not found: ${snapshot_id}`);
        captureToSentry(err, {
          tags: { error_type: 'snapshot_not_found', severity: 'warning' },
          extra: { snapshot_id, user_id: user.id },
          level: 'warning',
        });
        return Response.json({ error: 'Snapshot not found' }, { status: 404 });
      }
    } catch (err) {
      const error = err as Error;
      captureToSentry(error, {
        tags: { error_type: 'snapshot_lookup_failed', severity: 'high' },
        extra: { snapshot_id, user_id: user.id },
      });
      return Response.json({ error: 'Failed to fetch snapshot' }, { status: 500 });
    }

    // Ownership check via project
    let isOwner = false;
    try {
      const projects = await base44.entities.Project.filter({ id: snapshot.project_id });
      if (projects[0] && projects[0].user_id === user.id) {
        isOwner = true;
      }
    } catch (err) {
      const error = err as Error;
      captureToSentry(error, {
        tags: { error_type: 'ownership_check_failed', severity: 'high' },
        extra: { snapshot_id, user_id: user.id },
      });
    }

    if (!isOwner) {
      const err = new Error(`Unauthorized access: user=${user.id} snapshot=${snapshot_id}`);
      captureToSentry(err, {
        tags: { error_type: 'unauthorized_access', severity: 'high' },
        extra: { snapshot_id, user_id: user.id },
        level: 'warning',
      });
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Build canonical scope payload
    let canonicalScope: string;
    try {
      canonicalScope = JSON.stringify({
        included: JSON.parse(snapshot.is_included_items || '[]'),
        excluded: JSON.parse(snapshot.is_not_included_items || '[]'),
      });
    } catch (err) {
      const error = err as Error;
      captureToSentry(error, {
        tags: { error_type: 'scope_parsing_failed', severity: 'high' },
        extra: { snapshot_id, user_id: user.id },
      });
      return Response.json({ error: 'Invalid scope data' }, { status: 422 });
    }

    // Verify HMAC signature
    let computedSignature: string;
    try {
      computedSignature = await computeHmac(canonicalScope, signingKey);
    } catch (err) {
      const error = err as Error;
      captureToSentry(error, {
        tags: { error_type: 'hmac_computation_failed', severity: 'high' },
        extra: { snapshot_id, user_id: user.id },
      });
      return Response.json({ error: 'Signature verification failed' }, { status: 500 });
    }

    const storedSignature = snapshot.scope_snapshot_signature;
    const isValid = computedSignature === storedSignature;

    if (!isValid) {
      const err = new Error(`Scope tampering detected: snapshot=${snapshot_id}`);
      captureToSentry(err, {
        tags: { error_type: 'scope_tampering_detected', severity: 'critical' },
        extra: { snapshot_id, user_id: user.id, stored: storedSignature, computed: computedSignature },
        level: 'error',
      });
      console.error('[SCOPE_TAMPERING]', { snapshot_id, user_id: user.id });
      return Response.json({
        success: false,
        error: 'Scope has been modified since signature creation. Change order denied.',
        reason: 'SCOPE_INTEGRITY_VIOLATION',
      }, { status: 409 });
    }

    console.log(`[SCOPE_VERIFIED] snapshot=${snapshot_id} user=${user.id}`);
    return Response.json({
      success: true,
      snapshot_id,
      verified: true,
      message: 'Scope signature verified. Change order may proceed.',
    });
  } catch (error) {
    const err = error as Error;
    captureToSentry(err, { tags: { severity: 'high' }, level: 'error' });
    console.error('[VERIFY_SCOPE_SNAPSHOT_ERROR]', err.message);
    return Response.json({ error: err.message }, { status: 500 });
  }
});
