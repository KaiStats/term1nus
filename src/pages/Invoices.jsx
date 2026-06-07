import React, { useState, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { format } from "date-fns";
import { Search, CheckCircle2, Clock, AlertTriangle, Download } from "lucide-react";
import { toast } from "sonner";
import InvoiceDetail from "@/components/invoices/InvoiceDetail";
import { SkeletonList } from "@/components/ui/SkeletonCard";
import { EmptyInvoices } from "@/components/dashboard/EmptyStates";

const STATUS_BADGE = {
  draft: "bg-white/5 text-white/40 border-white/10",
  sent: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  paid: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  overdue: "bg-red-500/15 text-red-400 border-red-500/20",
  cancelled: "bg-white/5 text-white/30 border-white/10",
};

export default function Invoices() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const qc = useQueryClient();

  const { data: invoices, isLoading } = useQuery({
    queryKey: ["all-invoices"],
    queryFn: () => base44.entities.Invoice.list("-created_date", 200),
    refetchInterval: 30000,
  });

  const { data: projects } = useQuery({
    queryKey: ["projects"],
    queryFn: () => base44.entities.Project.list(),
  });

  const { data: clients } = useQuery({
    queryKey: ["clients"],
    queryFn: () => base44.entities.Client.list(),
  });

  const projectMap = useMemo(() => {
    const m = {}; (projects || []).forEach(p => { m[p.id] = p; }); return m;
  }, [projects]);

  const clientMap = useMemo(() => {
    const m = {}; (clients || []).forEach(c => { m[c.id] = c; }); return m;
  }, [clients]);

  const filtered = useMemo(() => {
    let list = invoices || [];
    if (statusFilter !== "all") list = list.filter(inv => inv.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(inv => {
        const project = projectMap[inv.project_id];
        const client = project ? clientMap[project.client_id] : null;
        return (
          inv.invoice_number?.toLowerCase().includes(q) ||
          project?.name?.toLowerCase().includes(q) ||
          client?.name?.toLowerCase().includes(q) ||
          client?.company?.toLowerCase().includes(q)
        );
      });
    }
    return list;
  }, [invoices, statusFilter, search, projectMap, clientMap]);

  const totalOutstanding = (invoices || [])
    .filter(i => i.status === "sent" || i.status === "overdue")
    .reduce((s, i) => s + (i.amount || 0), 0);

  const totalPaidThisMonth = useMemo(() => {
    const now = new Date();
    return (invoices || [])
      .filter(i => {
        if (i.status !== "paid" || !i.paid_date) return false;
        const d = new Date(i.paid_date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((s, i) => s + (i.amount || 0), 0);
  }, [invoices]);

  const avgDaysToPayment = useMemo(() => {
    const paidWithBoth = (invoices || []).filter(i => i.status === "paid" && i.paid_date && (i.due_date || i.created_date));
    if (!paidWithBoth.length) return null;
    const avg = paidWithBoth.reduce((s, i) => {
      const from = i.due_date ? new Date(i.due_date) : new Date(i.created_date);
      const days = Math.round((new Date(i.paid_date) - from) / (1000 * 60 * 60 * 24));
      return s + Math.abs(days);
    }, 0) / paidWithBoth.length;
    return Math.round(avg);
  }, [invoices]);

  const exportCSV = () => {
    const rows = [
      ["Invoice #", "Date", "Client", "Project", "Amount", "Status", "Due Date"],
      ...filtered.map(inv => {
        const project = projectMap[inv.project_id];
        const client = project ? clientMap[project.client_id] : null;
        return [
          inv.invoice_number || "",
          inv.created_date ? format(new Date(inv.created_date), "yyyy-MM-dd") : "",
          client?.name || "",
          project?.name || "",
          inv.amount || 0,
          inv.status || "",
          inv.due_date || "",
        ].map(cell => {
          const str = String(cell);
          return str.includes(",") || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str;
        });
      }),
    ];
    const csv = rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `invoices-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    toast.success("CSV exported successfully", { description: `${filtered.length} invoices downloaded` });
  };

  const selProject = selected ? projectMap[selected.project_id] : null;
  const selClient = selProject ? clientMap[selProject.client_id] : null;

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6 space-y-5 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-white font-extrabold text-2xl">Invoices</h1>
          <p className="text-white/30 text-sm mt-0.5">All invoices generated from approved change orders</p>
        </div>
        <button onClick={exportCSV} className="flex items-center gap-2 px-3 min-h-[44px] py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/50 text-sm font-medium transition-colors">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <div className="bg-slate-900 border border-white/5 rounded-xl p-4 flex items-center gap-3">
          <Clock className="w-5 h-5 text-amber-400 flex-shrink-0" />
          <div>
            <p className="text-amber-400 font-extrabold text-xl">${totalOutstanding.toLocaleString()}</p>
            <p className="text-white/30 text-xs">Outstanding</p>
          </div>
        </div>
        <div className="bg-slate-900 border border-white/5 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <div>
            <p className="text-emerald-400 font-extrabold text-xl">${totalPaidThisMonth.toLocaleString()}</p>
            <p className="text-white/30 text-xs">Paid this month</p>
          </div>
        </div>
        <div className="bg-slate-900 border border-white/5 rounded-xl p-4 flex items-center gap-3">
          <Clock className="w-5 h-5 text-blue-400 flex-shrink-0" />
          <div>
            <p className="text-blue-400 font-extrabold text-xl">{avgDaysToPayment !== null ? `${avgDaysToPayment}d` : "—"}</p>
            <p className="text-white/30 text-xs">Avg days to payment</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-slate-900/60 border border-white/5 rounded-xl p-3 space-y-2.5">
        <div className="flex gap-2 flex-wrap">
          {["all", "draft", "sent", "paid", "overdue", "cancelled"].map(f => (
            <button key={f} onClick={() => setStatusFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all capitalize ${statusFilter === f ? "bg-primary/20 text-primary" : "bg-white/5 text-white/40 hover:text-white/60"}`}>
              {f === "all" ? "All" : f}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search invoice #, client, project…"
            className="w-full bg-slate-800 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white text-sm outline-none placeholder-white/20" />
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <SkeletonList rows={5} />
      ) : filtered.length === 0 && (invoices || []).length === 0 ? (
        <EmptyInvoices />
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/20">
          <p className="text-lg font-semibold">No invoices match your filters</p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-white/5 rounded-xl overflow-hidden">
          <div className="hidden md:grid grid-cols-[90px_1fr_1fr_100px_100px_100px] gap-4 border-b border-white/5 px-4 py-2.5">
            {["Invoice #", "Client", "Project", "Amount", "Status", "Due Date"].map(h => (
              <p key={h} className="text-white/25 text-xs font-semibold uppercase">{h}</p>
            ))}
          </div>
          <div className="divide-y divide-white/5">
            {filtered.map(inv => {
              const project = projectMap[inv.project_id];
              const client = project ? clientMap[project.client_id] : null;
              return (
                <div key={inv.id} onClick={() => setSelected(inv)}
                  className="grid md:grid-cols-[90px_1fr_1fr_100px_100px_100px] grid-cols-[1fr_auto] gap-4 items-center px-4 py-3 cursor-pointer hover:bg-white/[0.02] transition-colors">
                  <p className="text-primary/70 font-mono text-sm">#{inv.invoice_number}</p>
                  <p className="text-white/70 text-sm truncate">{client?.company || client?.name || "—"}</p>
                  <p className="text-white/40 text-sm truncate hidden md:block">{project?.name || "—"}</p>
                  <p className="text-white font-bold text-sm">${(inv.amount || 0).toLocaleString()}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${STATUS_BADGE[inv.status] || STATUS_BADGE.draft}`}>
                    {inv.status}
                  </span>
                  <p className="text-white/30 text-xs hidden md:block">
                    {inv.due_date && !isNaN(new Date(inv.due_date)) ? format(new Date(inv.due_date), "MMM d, yy") : "—"}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {selected && (
        <InvoiceDetail
          invoice={selected}
          project={selProject}
          client={selClient}
          onClose={() => setSelected(null)}
          onUpdated={() => { setSelected(null); qc.invalidateQueries({ queryKey: ["all-invoices"] }); }}
        />
      )}
    </div>
  );
}