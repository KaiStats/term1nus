import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { format } from "date-fns";
import { Search, DollarSign, Clock, CheckCircle2, AlertTriangle } from "lucide-react";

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

  const { data: invoices, isLoading } = useQuery({
    queryKey: ["all-invoices"],
    queryFn: () => base44.entities.Invoice.list("-created_date", 200),
    refetchInterval: 30000,
  });

  const { data: projects } = useQuery({
    queryKey: ["projects"],
    queryFn: () => base44.entities.Project.list(),
  });

  const projectMap = useMemo(() => {
    const m = {};
    (projects || []).forEach(p => { m[p.id] = p; });
    return m;
  }, [projects]);

  const filtered = useMemo(() => {
    let list = invoices || [];
    if (statusFilter !== "all") list = list.filter(inv => inv.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(inv => inv.invoice_number?.toLowerCase().includes(q));
    }
    return list;
  }, [invoices, statusFilter, search]);

  const totalPaid = (invoices || []).filter(i => i.status === "paid").reduce((s, i) => s + (i.amount || 0), 0);
  const totalSent = (invoices || []).filter(i => i.status === "sent").reduce((s, i) => s + (i.amount || 0), 0);
  const totalOverdue = (invoices || []).filter(i => i.status === "overdue").reduce((s, i) => s + (i.amount || 0), 0);

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6 space-y-5 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-white font-extrabold text-2xl">Invoices</h1>
        <p className="text-white/30 text-sm mt-0.5">All invoices generated from approved change orders</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <div className="bg-slate-900 border border-white/5 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <div>
            <p className="text-emerald-400 font-extrabold text-xl">${totalPaid.toLocaleString()}</p>
            <p className="text-white/30 text-xs">Paid</p>
          </div>
        </div>
        <div className="bg-slate-900 border border-white/5 rounded-xl p-4 flex items-center gap-3">
          <Clock className="w-5 h-5 text-blue-400 flex-shrink-0" />
          <div>
            <p className="text-blue-400 font-extrabold text-xl">${totalSent.toLocaleString()}</p>
            <p className="text-white/30 text-xs">Awaiting payment</p>
          </div>
        </div>
        <div className="bg-slate-900 border border-white/5 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <div>
            <p className="text-red-400 font-extrabold text-xl">${totalOverdue.toLocaleString()}</p>
            <p className="text-white/30 text-xs">Overdue</p>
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
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by invoice number…"
            className="w-full bg-slate-800 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white text-sm outline-none placeholder-white/20" />
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/20">
          <p className="text-lg font-semibold">No invoices yet</p>
          <p className="text-sm mt-1">Invoices are generated when change orders are approved.</p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-white/5 rounded-xl divide-y divide-white/5">
          {filtered.map(inv => {
            const project = projectMap[inv.project_id];
            return (
              <div key={inv.id} className="flex items-center gap-4 px-4 py-3.5">
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-sm">Invoice #{inv.invoice_number}</p>
                  {project && <p className="text-primary/50 text-xs mt-0.5">{project.name}</p>}
                  <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                    {inv.due_date && (
                      <span className="text-white/25 text-xs">Due {format(new Date(inv.due_date), "MMM d, yyyy")}</span>
                    )}
                    {inv.paid_date && (
                      <span className="text-emerald-400/60 text-xs">Paid {format(new Date(inv.paid_date), "MMM d, yyyy")}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-white font-bold text-sm">${(inv.amount || 0).toLocaleString()}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${STATUS_BADGE[inv.status] || STATUS_BADGE.draft}`}>
                    {inv.status}
                  </span>
                  {inv.pdf_url && (
                    <a href={inv.pdf_url} target="_blank" rel="noopener noreferrer"
                      className="text-white/30 hover:text-white/60 text-xs underline transition-colors">
                      PDF
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}