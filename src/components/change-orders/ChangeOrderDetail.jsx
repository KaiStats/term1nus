import React, { useState } from "react";
import { X, Download, Send, CheckCircle2, XCircle, RotateCcw, Loader2, FileText, Clock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import * as Sentry from "@sentry/react";
import { format } from "date-fns";
import ChangeOrderAuditLog from "./ChangeOrderAuditLog";

const STATUS_CONFIG = {
  draft: { label: "Draft", cls: "bg-white/5 text-white/40 border-white/10" },
  sent: { label: "Sent", cls: "bg-blue-500/15 text-blue-400 border-blue-500/20" },
  approved: { label: "Approved", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
  rejected: { label: "Rejected", cls: "bg-red-500/15 text-red-400 border-red-500/20" },
  expired: { label: "Expired", cls: "bg-white/5 text-white/25 border-white/10" },
};

export default function ChangeOrderDetail({ co, project, client, onClose, onUpdated }) {
  const [approving, setApproving] = useState(false);
  const [showInvoicePrompt, setShowInvoicePrompt] = useState(false);
  const [invoiceCreated, setInvoiceCreated] = useState(null);
  const [rejecting, setRejecting] = useState(false);
  const [sending, setSending] = useState(false);

  if (!co) return null;

  const statusCfg = STATUS_CONFIG[co.status] || STATUS_CONFIG.draft;

  let items = [];
  try { items = JSON.parse(co.items_json || "[]"); } catch (_) {}

  const handleApprove = async (generateInvoice) => {
    setApproving(true);
    try {
      const res = await base44.functions.invoke("approveChangeOrder", {
        change_order_id: co.id,
        generate_invoice: generateInvoice,
      });
      if (generateInvoice && res.data?.invoice_number) {
        setInvoiceCreated(res.data.invoice_number);
      }
      onUpdated?.();
    } catch (err) {
      console.error(err);
    } finally {
      setApproving(false);
      setShowInvoicePrompt(false);
    }
  };

  const handleReject = async () => {
    setRejecting(true);
    try {
      await base44.entities.ChangeOrder.update(co.id, { status: "rejected" });
      // Audit log
      const user = await base44.auth.me();
      await base44.entities.AuditLog.create({
        entity_type: "ChangeOrder",
        entity_id: co.id,
        user_id: user?.id,
        user_name: user?.full_name || user?.email || "Unknown",
        action: "rejected",
        detail: `Change order marked as rejected`,
        project_id: co.project_id || null,
      });
      onUpdated?.();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setRejecting(false);
    }
  };

  const handleSendReminder = async () => {
    setSending(true);
    try {
      await base44.functions.invoke("sendChangeOrderReminder", { change_order_id: co.id });
      Sentry.addBreadcrumb({ category: 'changeorder', message: 'Change order sent to client', level: 'info' });
      onUpdated?.();
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className={`text-xs px-2.5 py-1 rounded-full border font-semibold ${statusCfg.cls}`}>{statusCfg.label}</span>
            <span className="text-white/30 text-sm">{co.order_number || co.id?.slice(0, 8)}</span>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-5 space-y-4">
          {/* Invoice created notice */}
          {invoiceCreated && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <p className="text-emerald-400 text-sm">Invoice {invoiceCreated} created!</p>
            </div>
          )}

          {/* Invoice prompt */}
          {showInvoicePrompt && (
            <div className="bg-slate-800 border border-primary/20 rounded-xl p-4 space-y-3">
              <p className="text-white font-semibold text-sm">Generate invoice for ${(co.amount || co.additional_amount || 0).toLocaleString()}?</p>
              <p className="text-white/40 text-xs">This will create an invoice and mark the change order as approved.</p>
              <div className="flex gap-2">
                <button onClick={() => handleApprove(true)} disabled={approving}
                  className="flex-1 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/20 text-emerald-400 text-sm font-semibold py-2 rounded-xl disabled:opacity-40 flex items-center justify-center gap-1.5">
                  {approving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null} Yes, generate invoice
                </button>
                <button onClick={() => handleApprove(false)} disabled={approving}
                  className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white/50 text-sm font-semibold py-2 rounded-xl disabled:opacity-40">
                  Just approve
                </button>
              </div>
            </div>
          )}

          {/* Title */}
          <div>
            <h2 className="text-white font-bold text-lg">{co.title}</h2>
            {co.description && <p className="text-white/40 text-sm mt-1">{co.description}</p>}
          </div>

          {/* Meta */}
          <div className="flex flex-wrap gap-3 text-xs text-white/30">
            {project && <span className="bg-white/5 px-2.5 py-1 rounded-full">{project.name}</span>}
            {client && <span>{client.name}</span>}
            {co.created_date && !isNaN(new Date(co.created_date)) && <span>{format(new Date(co.created_date), "MMM d, yyyy")}</span>}
            {co.sent_at && !isNaN(new Date(co.sent_at)) && <span className="text-blue-400">Sent {format(new Date(co.sent_at), "MMM d")}</span>}
            {co.approved_at && !isNaN(new Date(co.approved_at)) && <span className="text-emerald-400">Approved {format(new Date(co.approved_at), "MMM d")}</span>}
          </div>

          {/* Line items */}
          {items.length > 0 && (
            <div className="bg-slate-800/50 rounded-xl overflow-hidden border border-white/5">
              <div className="grid grid-cols-[1fr_auto_auto_auto] gap-3 px-4 py-2.5 border-b border-white/5 text-xs text-white/30 font-semibold uppercase">
                <span>Description</span><span>Hrs</span><span>Rate</span><span>Subtotal</span>
              </div>
              {items.map((item, i) => (
                <div key={i} className="grid grid-cols-[1fr_auto_auto_auto] gap-3 px-4 py-2.5 border-b border-white/5 last:border-0">
                  <span className="text-white/70 text-sm">{item.description}</span>
                  <span className="text-white/40 text-sm">{item.hours}h</span>
                  <span className="text-white/40 text-sm">${item.rate}/hr</span>
                  <span className="text-white font-semibold text-sm">${((item.hours || 0) * (item.rate || 0)).toLocaleString()}</span>
                </div>
              ))}
              <div className="flex items-center justify-between px-4 py-3 bg-white/5">
                <span className="text-white/40 text-sm font-semibold">Total additional</span>
                <span className="text-white font-extrabold text-lg">${(co.amount || co.additional_amount || 0).toLocaleString()}</span>
              </div>
            </div>
          )}

          {/* PDF preview */}
          {co.pdf_url && (
            <div className="bg-slate-800/50 border border-white/5 rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-white text-sm font-semibold">Change Order PDF</p>
                  <p className="text-white/30 text-xs">Ready to download</p>
                </div>
              </div>
              <a href={co.pdf_url} target="_blank" rel="noreferrer"
                className="flex items-center gap-1.5 text-primary text-sm font-semibold hover:text-primary/80 transition-colors">
                <Download className="w-4 h-4" /> Download
              </a>
            </div>
          )}

          {/* Email preview */}
          {co.email_body && (
            <div className="bg-slate-800/40 border border-white/5 rounded-xl p-4">
              <p className="text-white/30 text-xs font-semibold mb-2 uppercase">Email sent to client</p>
              <p className="text-white/30 text-xs font-medium mb-1">Subject: {co.email_subject}</p>
              <p className="text-white/50 text-xs leading-relaxed whitespace-pre-wrap line-clamp-6">{co.email_body}</p>
            </div>
          )}

          {/* Audit log */}
          <div className="border-t border-white/5 pt-4">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-3.5 h-3.5 text-white/25" />
              <p className="text-white/25 text-xs font-semibold uppercase tracking-wide">Activity log</p>
            </div>
            <ChangeOrderAuditLog changeOrderId={co.id} />
          </div>
        </div>

        {/* Actions */}
        {!invoiceCreated && (
          <div className="px-5 py-4 border-t border-white/5 flex-shrink-0 space-y-2">
            {co.status === "sent" && !showInvoicePrompt && (
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setShowInvoicePrompt(true)} className="py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/20 text-emerald-400 text-sm font-semibold transition-all flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Mark approved
                </button>
                <button onClick={handleReject} disabled={rejecting} className="py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/15 text-red-400 text-sm font-semibold transition-all disabled:opacity-40 flex items-center justify-center gap-1.5">
                  {rejecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-4 h-4" />} Mark rejected
                </button>
                <button onClick={handleSendReminder} disabled={sending} className="col-span-2 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/40 text-sm font-semibold transition-all disabled:opacity-40 flex items-center justify-center gap-1.5">
                  {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />} Send reminder
                </button>
              </div>
            )}
            {co.status === "draft" && (
              <button onClick={handleSendReminder} disabled={sending} className="w-full py-2.5 rounded-xl bg-primary/15 hover:bg-primary/25 border border-primary/30 text-primary text-sm font-semibold transition-all disabled:opacity-40 flex items-center justify-center gap-2">
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Send to client
              </button>
            )}
            {co.status === "approved" && !invoiceCreated && (
              <button onClick={() => setShowInvoicePrompt(true)} className="w-full py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/20 text-emerald-400 text-sm font-semibold transition-all flex items-center justify-center gap-2">
                Generate invoice
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}