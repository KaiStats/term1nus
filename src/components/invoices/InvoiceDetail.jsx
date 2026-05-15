import React, { useState } from "react";
import { X, Download, Send, CheckCircle2, XCircle, Bell, Loader2, ExternalLink } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { format } from "date-fns";
import { useQuery, useQueryClient } from "@tanstack/react-query";

const STATUS_BADGE = {
  draft: "bg-white/5 text-white/40 border-white/10",
  sent: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  paid: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  overdue: "bg-red-500/15 text-red-400 border-red-500/20",
  cancelled: "bg-white/5 text-white/30 border-white/10",
};

export default function InvoiceDetail({ invoice, project, client, onClose, onUpdated }) {
  const [loading, setLoading] = useState(null);
  const qc = useQueryClient();

  const { data: changeOrder } = useQuery({
    queryKey: ["change-order", invoice.change_order_id],
    queryFn: () => base44.entities.ChangeOrder.filter({ id: invoice.change_order_id }).then(r => r[0]),
    enabled: !!invoice.change_order_id,
  });

  const items = (() => {
    try { return JSON.parse(changeOrder?.items_json || "[]"); } catch { return []; }
  })();

  const handleAction = async (action) => {
    setLoading(action);
    try {
      if (action === "send") {
        await base44.functions.invoke("sendInvoiceEmail", { invoice_id: invoice.id });
        await base44.entities.Invoice.update(invoice.id, { status: "sent" });
      } else if (action === "mark_paid") {
        await base44.entities.Invoice.update(invoice.id, {
          status: "paid",
          paid_date: new Date().toISOString().split("T")[0],
        });
        const user = await base44.auth.me();
        await base44.auth.updateMe({
          total_creep_recovered: (user.total_creep_recovered || 0) + (invoice.amount || 0),
          monthly_creep_recovered: (user.monthly_creep_recovered || 0) + (invoice.amount || 0),
        });
      } else if (action === "cancel") {
        await base44.entities.Invoice.update(invoice.id, { status: "cancelled" });
      } else if (action === "reminder") {
        await base44.functions.invoke("sendInvoiceReminder", { invoice_id: invoice.id });
      }
      qc.invalidateQueries({ queryKey: ["all-invoices"] });
      onUpdated?.();
    } finally {
      setLoading(null);
    }
  };

  const btn = (action, label, icon, cls) => (
    <button
      onClick={() => handleAction(action)}
      disabled={!!loading}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-40 ${cls}`}
    >
      {loading === action ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 sticky top-0 bg-slate-900 z-10">
          <div className="flex items-center gap-3">
            <div>
              <p className="text-white/30 text-xs">Invoice</p>
              <p className="text-white font-extrabold text-xl">#{invoice.invoice_number}</p>
            </div>
            <span className={`text-xs px-2.5 py-1 rounded-full border capitalize ${STATUS_BADGE[invoice.status] || STATUS_BADGE.draft}`}>
              {invoice.status}
            </span>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Client + Project */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-800/60 rounded-xl p-4">
              <p className="text-white/30 text-xs font-medium mb-1">Bill to</p>
              {client ? (
                <>
                  <p className="text-white font-semibold text-sm">{client.name}</p>
                  {client.company && <p className="text-white/50 text-xs">{client.company}</p>}
                  <p className="text-white/40 text-xs">{client.email}</p>
                </>
              ) : <p className="text-white/30 text-sm">—</p>}
            </div>
            <div className="bg-slate-800/60 rounded-xl p-4">
              <p className="text-white/30 text-xs font-medium mb-1">Project</p>
              <p className="text-white font-semibold text-sm">{project?.name || "—"}</p>
              {invoice.due_date && (
                <p className="text-white/40 text-xs mt-1">Due {format(new Date(invoice.due_date), "MMM d, yyyy")}</p>
              )}
              {invoice.paid_date && (
                <p className="text-emerald-400 text-xs mt-1">Paid {format(new Date(invoice.paid_date), "MMM d, yyyy")}</p>
              )}
            </div>
          </div>

          {/* Line items */}
          {items.length > 0 && (
            <div className="bg-slate-800/40 rounded-xl overflow-hidden">
              <div className="grid grid-cols-[1fr_60px_80px_80px] gap-3 px-4 py-2.5 border-b border-white/5">
                {["Description", "Hrs", "Rate", "Total"].map(h => (
                  <p key={h} className="text-white/25 text-xs font-semibold uppercase">{h}</p>
                ))}
              </div>
              {items.map((item, i) => (
                <div key={i} className="grid grid-cols-[1fr_60px_80px_80px] gap-3 px-4 py-3 border-b border-white/5 last:border-0">
                  <p className="text-white/70 text-sm">{item.description}</p>
                  <p className="text-white/50 text-sm">{item.hours || "—"}</p>
                  <p className="text-white/50 text-sm">{item.rate ? `$${item.rate}` : "—"}</p>
                  <p className="text-white font-semibold text-sm">${(item.subtotal || 0).toLocaleString()}</p>
                </div>
              ))}
              <div className="flex justify-end px-4 py-3 border-t border-white/10">
                <div className="space-y-1 text-right">
                  <p className="text-white/40 text-xs">Subtotal: <span className="text-white/70">${(invoice.amount || 0).toLocaleString()}</span></p>
                  <p className="text-white font-bold text-base">Total: ${(invoice.amount || 0).toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}

          {items.length === 0 && (
            <div className="bg-slate-800/40 rounded-xl p-4 flex items-center justify-between">
              <p className="text-white/40 text-sm">Invoice total</p>
              <p className="text-white font-bold text-xl">${(invoice.amount || 0).toLocaleString()}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            {invoice.status === "draft" && btn("send", "Send invoice", <Send className="w-4 h-4" />, "bg-primary/15 hover:bg-primary/25 border border-primary/30 text-primary")}
            {(invoice.status === "sent" || invoice.status === "overdue") && btn("mark_paid", "Mark as paid", <CheckCircle2 className="w-4 h-4" />, "bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/20 text-emerald-400")}
            {invoice.status === "overdue" && btn("reminder", "Send reminder", <Bell className="w-4 h-4" />, "bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/20 text-amber-400")}
            {invoice.status !== "paid" && invoice.status !== "cancelled" && btn("cancel", "Cancel", <XCircle className="w-4 h-4" />, "bg-white/5 hover:bg-white/10 border border-white/10 text-white/40")}
            {invoice.pdf_url && (
              <a href={invoice.pdf_url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-white/50 transition-all">
                <Download className="w-4 h-4" /> Download PDF
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}