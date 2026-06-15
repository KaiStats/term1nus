import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { jsPDF } from 'npm:jspdf@4.0.0';

const SEC_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cache-Control': 'no-store, no-cache, must-revalidate, private',
  'Pragma': 'no-cache',
  'Expires': '0',
};
const secJson = (body, init = {}) =>
  Response.json(body, { ...init, headers: { ...(init.headers || {}), ...SEC_HEADERS } });

// Helper: wrap text and return new Y position
function drawWrappedText(doc, text, x, y, maxWidth, lineHeight = 13) {
  const lines = doc.splitTextToSize(text, maxWidth);
  doc.text(lines, x, y);
  return y + lines.length * lineHeight;
}

// Helper: draw a section header bar
function drawSectionHeader(doc, label, y, W, margin, color = [79, 70, 229]) {
  doc.setFillColor(...color);
  doc.roundedRect(margin, y, W - margin * 2, 24, 3, 3, 'F');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(label, margin + 10, y + 15.5);
  return y + 32;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return secJson({ error: 'Unauthorized' }, { status: 401 });

    const { snapshot_id } = await req.json();
    if (!snapshot_id || typeof snapshot_id !== 'string') return secJson({ error: 'snapshot_id required' }, { status: 400 });

    const snaps = await base44.entities.ScopeSnapshot.filter({ id: snapshot_id });
    const snapshot = snaps[0];
    if (!snapshot) return secJson({ error: 'Snapshot not found' }, { status: 404 });

    // Ownership check via project chain (consistent with verifyScopeSnapshot)
    const ownerProjects = await base44.entities.Project.filter({ id: snapshot.project_id });
    const isOwner = ownerProjects[0]?.user_id === user.id;
    if (!isOwner) return secJson({ error: 'Forbidden' }, { status: 403 });

    // Increment version number on each regeneration
    const newVersion = (snapshot.pdf_version || 0) + 1;
    await base44.entities.ScopeSnapshot.update(snapshot_id, { pdf_version: newVersion });

    let project = null, client = null;
    if (snapshot.project_id) {
      const projs = await base44.entities.Project.filter({ id: snapshot.project_id });
      project = projs[0] || null;
    }
    if (project?.client_id) {
      const clients = await base44.entities.Client.filter({ id: project.client_id });
      client = clients[0] || null;
    }

    let includedItems = [];
    let excludedItems = [];
    try { includedItems = JSON.parse(snapshot.is_included_items || '[]'); } catch (_) {}
    try { excludedItems = JSON.parse(snapshot.is_not_included_items || '[]'); } catch (_) {}

    // Version string — now uses real incrementing version number
    const createdDate = snapshot.created_date ? new Date(snapshot.created_date) : new Date();
    const versionStr = `v${newVersion} — ${createdDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}`;
    const generatedAt = new Date().toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    const docId = snapshot_id.slice(-8).toUpperCase();

    const doc = new jsPDF({ unit: 'pt', format: 'letter' });
    const W = 612, margin = 50;
    let y = 0;

    // ── HEADER BAND ──────────────────────────────────────────────────
    doc.setFillColor(15, 23, 42); // slate-950
    doc.rect(0, 0, W, 90, 'F');

    // Accent stripe
    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, 5, 90, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('Term1nus', margin, 36);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text('Scope Protection for Freelancers', margin, 51);
    doc.text(user.full_name || user.email || '', margin, 64);

    // Document type — right aligned
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text('SCOPE SNAPSHOT', W - margin, 36, { align: 'right' });
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text(`Doc ID: ${docId}`, W - margin, 51, { align: 'right' });
    doc.text(versionStr, W - margin, 64, { align: 'right' });

    y = 110;
    doc.setTextColor(30, 30, 30);

    // ── META BLOCK ───────────────────────────────────────────────────
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(120, 120, 120);
    doc.text('PREPARED FOR', margin, y);
    y += 13;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 30, 30);
    if (client) {
      doc.text(client.name || 'Client', margin, y); y += 14;
      if (client.company) { doc.text(client.company, margin, y); y += 14; }
      if (client.email) {
        doc.setTextColor(79, 70, 229);
        doc.text(client.email, margin, y); y += 14;
        doc.setTextColor(30, 30, 30);
      }
    } else {
      doc.text('Client', margin, y); y += 14;
    }

    // Right: meta info
    const metaRight = [
      ['Project', project?.name || '—'],
      ['Contract Value', project?.contract_amount ? `$${project.contract_amount.toLocaleString()}` : '—'],
      ['Version', `v${newVersion}`],
      ['Generated', generatedAt],
    ];
    let ry = 110;
    metaRight.forEach(([label, val]) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 120);
      doc.text(label.toUpperCase(), W - margin, ry, { align: 'right' });
      ry += 11;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(30, 30, 30);
      doc.text(String(val), W - margin, ry, { align: 'right' });
      ry += 17;
    });

    y = Math.max(y, ry) + 16;

    // Thin divider
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(margin, y, W - margin, y);
    y += 18;

    // ── SNAPSHOT TITLE ───────────────────────────────────────────────
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(snapshot.title || 'Project Scope Snapshot', margin, y);
    y += 18;

    if (snapshot.description) {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      y = drawWrappedText(doc, snapshot.description, margin, y, W - margin * 2, 13);
      y += 6;
    }

    y += 12;

    // ── SECTION 1: DELIVERABLES — WHAT IS INCLUDED ───────────────────
    y = drawSectionHeader(doc, '1  DELIVERABLES — WHAT IS INCLUDED', y, W, margin, [22, 163, 74]);
    if (includedItems.length === 0) {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(100, 116, 139);
      doc.text('No included items defined.', margin + 10, y);
      y += 18;
    } else {
      includedItems.forEach((item, i) => {
        if (i % 2 === 0) {
          doc.setFillColor(240, 253, 244);
          doc.rect(margin, y - 4, W - margin * 2, 18, 'F');
        }
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(22, 163, 74);
        doc.text('✓', margin + 6, y + 7);
        doc.setTextColor(15, 23, 42);
        const lines = doc.splitTextToSize(String(item), W - margin * 2 - 24);
        doc.text(lines, margin + 20, y + 7);
        y += Math.max(lines.length * 13, 18);
      });
    }
    y += 14;

    // ── SECTION 2: EXCLUSIONS — WHAT IS NOT INCLUDED ─────────────────
    y = drawSectionHeader(doc, '2  EXCLUSIONS — WHAT IS NOT INCLUDED', y, W, margin, [220, 38, 38]);
    if (excludedItems.length === 0) {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(100, 116, 139);
      doc.text('No exclusions defined.', margin + 10, y);
      y += 18;
    } else {
      excludedItems.forEach((item, i) => {
        if (i % 2 === 0) {
          doc.setFillColor(254, 242, 242);
          doc.rect(margin, y - 4, W - margin * 2, 18, 'F');
        }
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(220, 38, 38);
        doc.text('✕', margin + 6, y + 7);
        doc.setTextColor(15, 23, 42);
        const lines = doc.splitTextToSize(String(item), W - margin * 2 - 24);
        doc.text(lines, margin + 20, y + 7);
        y += Math.max(lines.length * 13, 18);
      });
    }
    y += 14;

    // ── SECTION 3: ASSUMPTIONS & NOTES ───────────────────────────────
    y = drawSectionHeader(doc, '3  ASSUMPTIONS & NOTES', y, W, margin, [100, 116, 139]);
    const assumptions = [
      'Any work not listed above will be considered out of scope and subject to a separate change order.',
      'Additional revision rounds beyond what is listed above will be billed at the agreed hourly rate.',
      'Timelines assume timely client feedback (within 48 hours of delivery).',
      'Third-party costs (hosting, stock assets, plugins, etc.) are not included unless explicitly stated.',
    ];
    assumptions.forEach((a, i) => {
      if (i % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y - 4, W - margin * 2, 18, 'F');
      }
      doc.setFontSize(8.5);
      doc.setTextColor(79, 70, 229);
      doc.text('•', margin + 6, y + 7);
      doc.setTextColor(51, 65, 85);
      const lines = doc.splitTextToSize(a, W - margin * 2 - 22);
      doc.text(lines, margin + 16, y + 7);
      y += Math.max(lines.length * 13, 18);
    });
    y += 18;

    // ── SECTION 4: CLIENT ACKNOWLEDGMENT ─────────────────────────────
    if (y > 620) {
      doc.addPage();
      y = margin;
    }

    y = drawSectionHeader(doc, '4  CLIENT ACKNOWLEDGMENT', y, W, margin, [79, 70, 229]);

    doc.setFillColor(245, 247, 255);
    doc.roundedRect(margin, y, W - margin * 2, 140, 4, 4, 'F');
    doc.setDrawColor(199, 210, 254);
    doc.setLineWidth(0.5);
    doc.roundedRect(margin, y, W - margin * 2, 140, 4, 4, 'S');

    y += 14;
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    const ackText = 'By signing below, the client acknowledges they have read and understood the scope of work defined in this document (version ' + `v${newVersion}` + '). Any work not explicitly listed in Section 1 above is considered out of scope. Changes to scope will require a written change order and may incur additional fees.';
    y = drawWrappedText(doc, ackText, margin + 12, y, W - margin * 2 - 24, 13);
    y += 18;

    const sigY = y;
    const col1 = margin + 12;
    const col2 = col1 + 170 + 20;
    const col3 = col2 + 110 + 20;

    doc.setDrawColor(150, 150, 150);
    doc.setLineWidth(0.75);
    doc.line(col1, sigY + 24, col1 + 170, sigY + 24);
    doc.line(col2, sigY + 24, col2 + 110, sigY + 24);
    doc.line(col3, sigY + 24, col3 + 80, sigY + 24);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text('CLIENT SIGNATURE', col1, sigY + 36);
    doc.text('PRINTED NAME', col2, sigY + 36);
    doc.text('DATE', col3, sigY + 36);

    // Pre-fill if already signed
    if (snapshot.client_signed && snapshot.client_signed_at) {
      const signedDate = new Date(snapshot.client_signed_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(22, 163, 74);
      doc.text('Electronically Signed', col1, sigY + 18);
      doc.text(client?.name || '', col2, sigY + 18);
      doc.text(signedDate, col3, sigY + 18);
    }

    y = sigY + 55;

    // ── FOOTER ───────────────────────────────────────────────────────
    const footerY = 742;
    doc.setFillColor(248, 250, 252);
    doc.rect(0, footerY - 8, W, 60, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(0, footerY - 8, W, footerY - 8);

    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(`Document ID: ${docId}  |  ${versionStr}  |  Generated: ${generatedAt}`, margin, footerY + 4);
    doc.text('Generated by Term1nus — scope protection for freelancers', margin, footerY + 16);
    doc.setTextColor(79, 70, 229);
    doc.text('term1nus.app', W - margin, footerY + 4, { align: 'right' });
    doc.setTextColor(100, 116, 139);
    doc.text('Not legal advice. Consult your contracts and legal counsel.', W - margin, footerY + 16, { align: 'right' });

    const pdfBytes = doc.output('arraybuffer');
    const pdfFile = new File([pdfBytes], `scope-snapshot-${snapshot_id}-v${newVersion}.pdf`, { type: 'application/pdf' });
    const { file_url } = await base44.integrations.Core.UploadFile({ file: pdfFile });
    await base44.entities.ScopeSnapshot.update(snapshot_id, { pdf_url: file_url });

    return secJson({ pdf_url: file_url, version: newVersion });
  } catch (error) {
    console.error('generateSnapshotPDF error:', error.message);
    return secJson({ error: 'PDF generation failed' }, { status: 500 });
  }
});