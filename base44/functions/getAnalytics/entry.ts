import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const now = new Date();
    const twentyFourHoursAgo = new Date(now - 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);

    // Fetch all data concurrently
    const [auditLogs, requests, changeOrders, snapshots, projects] = await Promise.all([
      base44.asServiceRole.entities.AuditLog.list('-created_date', 500),
      base44.asServiceRole.entities.Request.list('-created_date', 500),
      base44.asServiceRole.entities.ChangeOrder.list('-created_date', 500),
      base44.asServiceRole.entities.ScopeSnapshot.list('-created_date', 200),
      base44.asServiceRole.entities.Project.list('-created_date', 200),
    ]);

    // --- 24h audit log slices ---
    const recentLogs = auditLogs.filter(l => l.created_date && new Date(l.created_date) >= twentyFourHoursAgo);
    const recentRequests = requests.filter(r => r.created_date && new Date(r.created_date) >= twentyFourHoursAgo);

    // Scope violations (24h)
    const scopeViolations24h = recentLogs.filter(l =>
      l.action && l.action.toLowerCase().includes('scope_tampering')
    ).length;

    // Signing token generations (24h)
    const tokenGenerations24h = recentLogs.filter(l =>
      l.action && (l.action === 'signing_link_generated' || l.action === 'signing_token_created')
    ).length;

    // Verifications (24h) - success vs fail
    const verifications24h = recentLogs.filter(l =>
      l.action && l.action.includes('scope_verified')
    );
    const verificationSuccess24h = verifications24h.filter(l => l.new_state !== 'failed').length;
    const verificationFail24h = recentLogs.filter(l =>
      l.action && (l.action.includes('scope_tampering') || l.action.includes('verification_failed'))
    ).length;

    // Change order stats (30d)
    const recentCOs = changeOrders.filter(co => co.created_date && new Date(co.created_date) >= thirtyDaysAgo);
    const coByStatus = recentCOs.reduce((acc, co) => {
      acc[co.status] = (acc[co.status] || 0) + 1;
      return acc;
    }, {});
    const totalRecovered30d = changeOrders
      .filter(co => co.status === 'approved' && co.approved_at && new Date(co.approved_at) >= thirtyDaysAgo)
      .reduce((sum, co) => sum + (co.amount || 0), 0);

    // Request classification (30d)
    const recentRequestsMonth = requests.filter(r => r.created_date && new Date(r.created_date) >= thirtyDaysAgo);
    const classificationBreakdown = recentRequestsMonth.reduce((acc, r) => {
      const key = r.ai_classification || 'unclassified';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    // Client signing stats
    const signedSnapshots = snapshots.filter(s => s.client_signed).length;
    const pendingSignatures = snapshots.filter(s => s.client_signature_requested && !s.client_signed).length;
    const snapshotsWithSignature = snapshots.filter(s => s.scope_snapshot_signature).length;

    // Project health
    const activeProjects = projects.filter(p => p.status === 'active').length;
    const projectsWithSnapshots = new Set(snapshots.map(s => s.project_id)).size;
    const unprotectedActive = projects.filter(p => {
      if (p.status !== 'active') return false;
      return !snapshots.some(s => s.project_id === p.id);
    }).length;

    // Auth failures (24h) from audit log
    const authFailures24h = recentLogs.filter(l =>
      l.action && (l.action.includes('auth_failed') || l.action.includes('unauthorized'))
    ).length;

    return Response.json({
      generated_at: now.toISOString(),
      realtime_24h: {
        token_generations: tokenGenerations24h,
        verification_success: verificationSuccess24h,
        verification_failures: verificationFail24h,
        scope_violation_attempts: scopeViolations24h,
        auth_failures: authFailures24h,
        requests_logged: recentRequests.length,
        out_of_scope_requests: recentRequests.filter(r => r.ai_classification === 'out_of_scope').length,
      },
      change_orders_30d: {
        total: recentCOs.length,
        by_status: coByStatus,
        total_recovered_usd: totalRecovered30d,
      },
      request_classification_30d: classificationBreakdown,
      scope_snapshots: {
        total: snapshots.length,
        with_integrity_signature: snapshotsWithSignature,
        client_signed: signedSnapshots,
        pending_client_signature: pendingSignatures,
      },
      projects: {
        total: projects.length,
        active: activeProjects,
        with_snapshots: projectsWithSnapshots,
        unprotected_active: unprotectedActive,
      },
    });
  } catch (error) {
    console.error('getAnalytics error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});