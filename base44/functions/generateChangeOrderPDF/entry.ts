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

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return secJson({ error: 'Unauthorized' }, { status: 401 });

    const { change_order_id } = await req.json();
    if (!change_order_id || typeof change_order_id !== 'string') return secJson({ error: 'change_order_id required' }, { status: 400 });

    let cos;
    try {
      cos = await base44.entities.ChangeOrder.filter({ id: change_order_id });
    } catch (_) {
      return Response.json({ error: 'Change order not found' }, { status: 404 });
    }
    
    const co = cos[0];
    if (!co) return secJson({ error: 'Change order not found' }, { status: 404 });

    // Ownership check — prevent IDOR
    if (co.created_by_id !== user.id) return secJson({ error: 'Forbidden' }, { status: 403 });

    let project = null, client = null, linkedSnapshot = null, triggeringRequest = null;

    if (co.project_id) {
      const projs = await base44.entities.Project.filter({ id: co.project_id });
      project = projs[0] || null;
    }
    if (project?.client_id) {
      const clients = await base44.entities.Client.filter({ id: project.client_id });
      client = clients[0] || null;
    }
    if (co.scope_snapshot_id) {
      const snaps = await base44.entities.ScopeSnapshot.filter({ id: co.scope_snapshot_id });
      linkedSnapshot = snaps[0] || null;
    }
    if (co.request_id) {
      const reqs = await base44.entities.Request.filter({ id: co.request_id });
      triggeringRequest = reqs[0] || null;
    }

    const isProtected = triggeringRequest?.was_in_snapshot === 'in_not_included' && linkedSnapshot;

    let items = [];
    try { items = JSON.parse(co.items_json || '[]'); } catch (_) {}

    const doc = new jsPDF({ unit: 'pt', format: 'letter' });
    const W = 612, margin = 50;
    let y = margin;

    // Header background
    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, W, 80, 'F');

    // Logo / company
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('Term1nus', margin, 35);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(user.email || '', margin, 52);

    // CHANGE ORDER title
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('CHANGE ORDER', W - margin, 35, { align: 'right' });
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`#${co.order_number || change_order_id.slice(0, 8).toUpperCase()}`, W - margin, 52, { align: 'right' });

    y = 110;
    doc.setTextColor(30, 30, 30);

    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const metaItems = [
      ['Date Issued', today],
      ['Project', project?.name || 'N/A'],
      ['Original Contract', `$${(project?.contract_amount || 0).toLocaleString()}`],
    ];

    // Billed to
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(120, 120, 120);
    doc.text('BILLED TO', margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 30, 30);
    doc.setFontSize(10);
    if (client) {
      doc.text(client.name || '', margin, y); y += 14;
      if (client.company) { doc.text(client.company, margin, y); y += 14; }
      if (client.email) { doc.text(client.email, margin, y); y += 14; }
    } else {
      doc.text('Client', margin, y); y += 14;
    }

    // Right meta
    let ry = 110;
    metaItems.forEach(([label, val]) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(120, 120, 120);
      doc.text(label, W - margin, ry, { align: 'right' });
      ry += 12;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(30, 30, 30);
      doc.text(String(val), W - margin, ry, { align: 'right' });
      ry += 18;
    });

    y = Math.max(y, ry) + 20;

    // Title
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 30, 30);
    doc.text(co.title || 'Change Order', margin, y);
    y += 18;

    if (co.description) {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(80, 80, 80);
      const descLines = doc.splitTextToSize(co.description, W - margin * 2);
      doc.text(descLines, margin, y);
      y += descLines.length * 13 + 10;
    }

    y += 10;

    // Items table header
    doc.setFillColor(243, 244, 246);
    doc.rect(margin, y - 8, W - margin * 2, 22, 'F');
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(80, 80, 80);
    doc.text('DESCRIPTION', margin + 6, y + 6);
    doc.text('HRS', W - 220, y + 6, { align: 'right' });
    doc.text('RATE', W - 150, y + 6, { align: 'right' });
    doc.text('SUBTOTAL', W - margin, y + 6, { align: 'right' });
    y += 22;

    const hourlyRate = user.hourly_rate || 100;
    items.forEach((item, i) => {
      const subtotal = (item.hours || 0) * (item.rate || hourlyRate);
      if (i % 2 === 1) {
        doc.setFillColor(249, 250, 251);
        doc.rect(margin, y - 6, W - margin * 2, 20, 'F');
      }
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(30, 30, 30);
      const descText = doc.splitTextToSize(item.description || '', W - 310);
      doc.text(descText, margin + 6, y + 4);
      doc.text(String(item.hours || 0), W - 220, y + 4, { align: 'right' });
      doc.text(`$${(item.rate || hourlyRate).toFixed(0)}/hr`, W - 150, y + 4, { align: 'right' });
      doc.text(`$${subtotal.toLocaleString()}`, W - margin, y + 4, { align: 'right' });
      y += Math.max(descText.length * 13, 22);
    });

    // Totals
    y += 8;
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, y, W - margin, y);
    y += 16;

    const total = co.amount || co.additional_amount || items.reduce((s, i) => s + (i.hours || 0) * (i.rate || hourlyRate), 0);
    const newTotal = (project?.contract_amount || 0) + total;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(80, 80, 80);
    doc.text('Additional amount:', W - 200, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 30, 30);
    doc.text(`$${total.toLocaleString()}`, W - margin, y, { align: 'right' });
    y += 18;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(79, 70, 229);
    doc.text('New contract total:', W - 200, y);
    doc.text(`$${newTotal.toLocaleString()}`, W - margin, y, { align: 'right' });
    y += 24;

    // Scope snapshot legal backing note (in red)
    if (isProtected && linkedSnapshot) {
      y += 8;
      const snapshotDate = new Date(linkedSnapshot.created_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      doc.setFillColor(254, 242, 242);
      const noteLines = doc.splitTextToSize(
        `NOTE: This item was explicitly listed in the "NOT INCLUDED" section of the Scope Snapshot dated ${snapshotDate} that the client acknowledged.`,
        W - margin * 2 - 24
      );
      const noteH = noteLines.length * 13 + 16;
      doc.roundedRect(margin, y, W - margin * 2, noteH, 3, 3, 'F');
      doc.setDrawColor(220, 38, 38);
      doc.setLineWidth(0.5);
      doc.roundedRect(margin, y, W - margin * 2, noteH, 3, 3, 'S');
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(185, 28, 28);
      doc.text(noteLines, margin + 12, y + 12);
      y += noteH + 16;
    }

    y += 16;

    // Signature block
    doc.setFillColor(248, 249, 250);
    doc.roundedRect(margin, y, W - margin * 2, 90, 4, 4, 'F');
    y += 20;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 30, 30);
    doc.text('APPROVAL', margin + 16, y);
    y += 16;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(80, 80, 80);
    doc.text('By signing below, client agrees to the additional scope and costs outlined above.', margin + 16, y);
    y += 20;

    const sigX1 = margin + 16, sigX2 = W / 2 + 20;
    doc.setDrawColor(150, 150, 150);
    doc.setLineWidth(0.5);
    doc.line(sigX1, y + 10, sigX1 + 160, y + 10);
    doc.line(sigX2, y + 10, sigX2 + 120, y + 10);
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text('Client Signature', sigX1, y + 22);
    doc.text('Date', sigX2, y + 22);

    // Footer
    const footerY = 740;
    doc.setDrawColor(230, 230, 230);
    doc.line(margin, footerY, W - margin, footerY);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(150, 150, 150);
    doc.text('Payment terms: Net 30 days after approval. Questions? Contact us at ' + (user.email || 'your@email.com'), margin, footerY + 12);
    doc.text('Generated by Term1nus', W - margin, footerY + 12, { align: 'right' });

    const pdfBytes = doc.output('arraybuffer');
    const pdfFile = new File([pdfBytes], `change-order-${change_order_id}.pdf`, { type: 'application/pdf' });
    const { file_url } = await base44.integrations.Core.UploadFile({ file: pdfFile });
    await base44.entities.ChangeOrder.update(change_order_id, { pdf_url: file_url });

    return secJson({ pdf_url: file_url });
  } catch (error) {
    console.error('generateChangeOrderPDF error:', error.message);
    return secJson({ error: 'PDF generation failed' }, { status: 500 });
  }
});