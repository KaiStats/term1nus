import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

/**
 * Nightly Backup — runs daily at 2am UTC
 * Exports a snapshot of all key entities into AuditLog cold storage.
 * In a mass data loss event, query AuditLog where entity_type = "NightlyBackup"
 * and parse the `detail` field to restore records.
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const db = base44.asServiceRole.entities;

    // Fetch all key entities in parallel
    const [projects, requests, changeOrders, invoices, scopeSnapshots, clients] = await Promise.all([
      db.Project.list(),
      db.Request.list(),
      db.ChangeOrder.list(),
      db.Invoice.list(),
      db.ScopeSnapshot.list(),
      db.Client.list(),
    ]);

    const snapshot = {
      exported_at: new Date().toISOString(),
      counts: {
        projects: projects.length,
        requests: requests.length,
        changeOrders: changeOrders.length,
        invoices: invoices.length,
        scopeSnapshots: scopeSnapshots.length,
        clients: clients.length,
      },
      data: {
        projects,
        requests,
        changeOrders,
        invoices,
        scopeSnapshots,
        clients,
      },
    };

    await db.AuditLog.create({
      entity_type: 'NightlyBackup',
      entity_id: 'system',
      action: 'nightly_backup',
      performed_at: new Date().toISOString(),
      detail: JSON.stringify(snapshot),
    });

    return Response.json({
      success: true,
      exported_at: snapshot.exported_at,
      counts: snapshot.counts,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});