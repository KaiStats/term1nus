import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { invoice_id } = await req.json();
    if (!invoice_id) return Response.json({ error: 'invoice_id required' }, { status: 400 });

    let invs;
    try { invs = await base44.entities.Invoice.filter({ id: invoice_id }); } catch (_) {
      return Response.json({ error: 'Invoice not found' }, { status: 404 });
    }
    const inv = invs?.[0];
    if (!inv) return Response.json({ error: 'Invoice not found' }, { status: 404 });

    // Ownership check — prevent IDOR
    if (inv.created_by_id !== user.id) return Response.json({ error: 'Forbidden' }, { status: 403 });

    let project = null, client = null, co = null;
    if (inv.project_id) {
      const projs = await base44.entities.Project.filter({ id: inv.project_id });
      project = projs[0] || null;
    }
    if (inv.change_order_id) {
      const cos = await base44.entities.ChangeOrder.filter({ id: inv.change_order_id });
      co = cos[0] || null;
    }
    if (project?.client_id) {
      const clients = await base44.entities.Client.filter({ id: project.client_id });
      client = clients[0] || null;
    }

    const doc = new jsPDF({ unit: 'pt', format: 'letter' });
    const W = 612, margin = 50;
    let y = margin;

    // Header
    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, W, 80, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('Term1nus', margin, 35);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(user.email || '', margin, 52);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('INVOICE', W - margin, 35, { align: 'right' });
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`#${inv.invoice_number}`, W - margin, 52, { align: 'right' });

    y = 110;
    doc.setTextColor(30, 30, 30);

    // Billed to
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(120, 120, 120);
    doc.text('BILLED TO', margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 30, 30);
    if (client) {
      doc.text(client.name || '', margin, y); y += 14;
      if (client.company) { doc.text(client.company, margin, y); y += 14; }
      if (client.email) { doc.text(client.email, margin, y); y += 14; }
    }

    // Right meta
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    // Append T00:00:00 to prevent UTC offset shifting the date by one day
    const dueDate = inv.due_date
      ? new Date(inv.due_date + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
      : 'Net 30';
    let ry = 110;
    [['Invoice Date', today], ['Due Date', dueDate], ['Project', project?.name || 'N/A']].forEach(([label, val]) => {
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

    // Items table
    doc.setFillColor(243, 244, 246);
    doc.rect(margin, y - 8, W - margin * 2, 22, 'F');
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(80, 80, 80);
    doc.text('DESCRIPTION', margin + 6, y + 6);
    doc.text('AMOUNT', W - margin, y + 6, { align: 'right' });
    y += 22;

    const desc = co ? `Additional work per Change Order #${co.order_number || inv.change_order_id?.slice(0, 8).toUpperCase()}: ${co.title}` : `Additional project work`;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(30, 30, 30);
    const descLines = doc.splitTextToSize(desc, W - margin * 2 - 100);
    doc.text(descLines, margin + 6, y + 4);
    doc.text(`$${(inv.amount || 0).toLocaleString()}`, W - margin, y + 4, { align: 'right' });
    y += Math.max(descLines.length * 13, 22) + 10;

    // Total
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, y, W - margin, y);
    y += 16;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(79, 70, 229);
    doc.text('Total Due:', W - 200, y);
    doc.text(`$${(inv.amount || 0).toLocaleString()}`, W - margin, y, { align: 'right' });
    y += 40;

    // Payment instructions
    doc.setFillColor(248, 249, 250);
    doc.roundedRect(margin, y, W - margin * 2, 60, 4, 4, 'F');
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 30, 30);
    doc.text('Payment Instructions', margin + 16, y + 18);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(80, 80, 80);
    doc.text(`Please remit payment by ${dueDate}. Contact ${user.email} with any questions.`, margin + 16, y + 34);
    y += 80;

    // Footer
    doc.setDrawColor(230, 230, 230);
    doc.line(margin, 750, W - margin, 750);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`${user.email || ''}`, margin, 762);
    doc.text('Generated by Term1nus', W - margin, 762, { align: 'right' });

    const pdfBytes = doc.output('arraybuffer');
    const pdfFile = new File([pdfBytes], `invoice-${invoice_id}.pdf`, { type: 'application/pdf' });
    const { file_url } = await base44.integrations.Core.UploadFile({ file: pdfFile });

    await base44.entities.Invoice.update(invoice_id, { pdf_url: file_url });

    return Response.json({ pdf_url: file_url });
  } catch (error) {
    console.error('generateInvoicePDF error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});