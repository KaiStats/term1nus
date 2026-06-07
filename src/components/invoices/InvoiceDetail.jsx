import React, { useState } from "react";
import * as Sentry from "@sentry/react";
import { X, Download, Send, CheckCircle2, XCircle, Bell, Loader2, CreditCard, Lock } from "lucide-react";
import { hasStripeAccess } from "@/lib/planAccess";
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

const TAX_RATE = 0; // 0% tax by default; can be configurable

export default function InvoiceDetail({ invoice, project, client, onClose, onUpdated }) {
  const [loading, setLoading] = useState(null);
  const qc = useQueryClient();

  const { data: user } = useQuery({ queryKey: ["me"], queryFn: () => base44.auth.me() });

  const { data: changeOrder } = useQuery({
    queryKey: ["change-order", invoice.change_order_id],
    queryFn: () => base44.entities.ChangeOrder.filter({ id: invoice.change_order_id }).then(r => r[0]),
    enabled: !!invoice.change_order_id,
  });

  const items = (() => {
    try { return JSON.parse(changeOrder?.items_json || "[]"); } catch { return []; }
  })();

  const subtotal = invoice.amount || 0;
  const taxAmount = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = subtotal + taxAmount;

  const isStripeConnected = user?.stripe_connected || false;
  const isPro = hasStripeAccess(user?.plan_tier);

  const handleAction = async (action) => {
    setLoading(action);
    try {
      if (action === "send") {
        await base44.functions.invoke("sendInvoiceEmail", { invoice_id: invoice.id });
        // sendInvoiceEmail already sets status to "sent" — no redundant update needed
      } else if (action === "mark_paid") {
        await base44.entities.Invoice.update(invoice.id, {
          status: "paid",
          paid_date: new Date().toISOString().split("T")[0],
        });

        // Guard against double-counting when Stripe webhook also fires.
        // Check the linked ChangeOrder's recovered_counted flag first.
        let shouldIncrement = false;
        if (invoice.change_order_id) {
          const cos = await base44.entities.ChangeOrder.filter({ id: invoice.change_order_id });
          const co = cos?.[0];
          if (co && !co.recovered_counted) {
            shouldIncrement = true;
            await base44.entities.ChangeOrder.update(co.id, { recovered_counted: true });
          }
        } else {
          // No linked CO — use a flag on the invoice itself (recovered_counted stored via description field workaround is not ideal;
          // instead we simply always increment when there's no CO, since no webhook path would have already counted it)
          shouldIncrement = true;
        }

        if (shouldIncrement) {
          await base44.auth.updateMe({
            total_recovered: (user?.total_recovered || 0) + (invoice.amount || 0),
            total_creep_recovered: (user?.total_creep_recovered || 0) + (invoice.amount || 0),
          });
        }
      } else if (action === "cancel") {
        await base44.entities.Invoice.update(invoice.id, { status: "cancelled" });
      } else if (action === "reminder") {
        await base44.functions.invoke("sendInvoiceReminder", { invoice_id: invoice.id });
      }
      qc.invalidateQueries({ queryKey: ["all-invoices"] });
      onUpdated?.();
    } catch (err) {
      console.error("InvoiceDetail action error:", err);
      Sentry.captureException(err, {
        tags: { action: "invoice_payment" },
        extra: { invoiceId: invoice?.id, userEmail: user?.email }
      });
    } finally {
      setLoading(null);
    }
  };

  const handlePayNow = async () => {
    setLoading("pay_now");
    try {
      const res = await base44.functions.invoke("createInvoicePaymentLink", { invoice_id: invoice.id });
      const url = res.data?.url;
      if (url) window.open(url, "_blank");
    } catch (err) {
      console.error("handlePayNow error:", err);
      Sentry.captureException(err, {
        tags: { action: "invoice_payment_link" },
        extra: { invoiceId: invoice?.id, userEmail: user?.email }
      });
    } finally {
      setLoading(null);
    }
  };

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
              <p className="text-white/30 text-xs font-medium mb-1.5">Bill to</p>
              {client ? (
                <>
                  <p className="text-white font-semibold text-sm">{client.name}</p>
                  {client.company && <p className="text-white/50 text-xs">{client.company}</p>}
                  <p className="text-white/40 text-xs">{client.email}</p>
                </>
              ) : <p className="text-white/30 text-sm">—</p>}
            </div>
            <div className="bg-slate-800/60 rounded-xl p-4">
              <p className="text-white/30 text-xs font-medium mb-1.5">Details</p>
              <p className="text-white font-semibold text-sm">{project?.name || "—"}</p>
              {invoice.due_date && !isNaN(new Date(invoice.due_date)) && (
                <p className="text-white/40 text-xs mt-0.5">Due {format(new Date(invoice.due_date), "MMM d, yyyy")}</p>
              )}
              {invoice.paid_date && !isNaN(new Date(invoice.paid_date)) && (
                <p className="text-emerald-400 text-xs mt-0.5">Paid {format(new Date(invoice.paid_date), "MMM d, yyyy")}</p>
              )}
              {invoice.created_date && !isNaN(new Date(invoice.created_date)) && (
                <p className="text-white/25 text-xs mt-0.5">Issued {format(new Date(invoice.created_date), "MMM d, yyyy")}</p>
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
                  <p className="text-white font-semibold text-sm">${((item.hours || 0) * (item.rate || 0)).toLocaleString()}</p>
                </div>
              ))}

              {/* Totals block */}
              <div className="px-4 py-3 border-t border-white/10 space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="text-white/40 text-sm">Subtotal</p>
                  <p className="text-white/70 text-sm">${subtotal.toLocaleString()}</p>
                </div>
                {TAX_RATE > 0 && (
                  <div className="flex items-center justify-between">
                    <p className="text-white/40 text-sm">Tax ({TAX_RATE * 100}%)</p>
                    <p className="text-white/70 text-sm">${taxAmount.toLocaleString()}</p>
                  </div>
                )}
                <div className="flex items-center justify-between pt-1.5 border-t border-white/10">
                  <p className="text-white font-bold text-sm">Total</p>
                  <p className="text-white font-extrabold text-lg">${total.toLocaleString()}</p>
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

          {/* Payment terms */}
          <div className="flex items-center justify-between bg-slate-800/30 rounded-xl px-4 py-3">
            <p className="text-white/30 text-xs">Payment terms</p>
            <p className="text-white/60 text-xs font-medium">Net 30 days</p>
          </div>

          {/* Pay Now (Stripe) */}
          {(invoice.status === "sent" || invoice.status === "overdue") && (
            <div className="bg-[#635BFF]/10 border border-[#635BFF]/20 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#635BFF]" />
                <p className="text-white font-semibold text-sm">Online Payment</p>
                {!isPro && <span className="text-[10px] bg-primary/15 text-primary px-2 py-0.5 rounded-full font-semibold border border-primary/20 ml-auto">PRO</span>}
              </div>
              {isPro ? (
                <button onClick={handlePayNow} disabled={loading === "pay_now"}
                  className="w-full py-2.5 rounded-xl bg-[#635BFF]/20 hover:bg-[#635BFF]/30 border border-[#635BFF]/30 text-[#635BFF] font-semibold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                  {loading === "pay_now" ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                  {loading === "pay_now" ? "Generating payment link…" : `Send Payment Link — $${total.toLocaleString()}`}
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-white/30" />
                  <p className="text-white/30 text-xs">Upgrade to Pro to enable online payments</p>
                </div>
              )}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2">
            {invoice.status === "draft" && (
              <button onClick={() => handleAction("send")} disabled={!!loading}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-primary/15 hover:bg-primary/25 border border-primary/30 text-primary transition-all disabled:opacity-40">
                {loading === "send" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Send invoice
              </button>
            )}
            {(invoice.status === "sent" || invoice.status === "overdue") && (
              <button onClick={() => handleAction("mark_paid")} disabled={!!loading}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/20 text-emerald-400 transition-all disabled:opacity-40">
                {loading === "mark_paid" ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Mark as paid
              </button>
            )}
            {invoice.status === "overdue" && (
              <button onClick={() => handleAction("reminder")} disabled={!!loading}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/20 text-amber-400 transition-all disabled:opacity-40">
                {loading === "reminder" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bell className="w-4 h-4" />}
                Send reminder
              </button>
            )}
            {invoice.status !== "paid" && invoice.status !== "cancelled" && (
              <button onClick={() => handleAction("cancel")} disabled={!!loading}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-white/40 transition-all disabled:opacity-40">
                {loading === "cancel" ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                Cancel
              </button>
            )}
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