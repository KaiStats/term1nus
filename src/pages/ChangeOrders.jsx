import React, { useState, useMemo, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { format } from "date-fns";
import { Search, Plus } from "lucide-react";
import ChangeOrderWizard from "@/components/change-orders/ChangeOrderWizard";
import ChangeOrderDetail from "@/components/change-orders/ChangeOrderDetail";
import { SkeletonList } from "@/components/ui/SkeletonCard";
import { EmptyChangeOrders } from "@/components/dashboard/EmptyStates";
import QuickLogModal from "@/components/requests/QuickLogModal";

const STATUS_BADGE = {
  draft: "bg-white/5 text-white/40 border-white/10",
  sent: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  approved: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  rejected: "bg-red-500/15 text-red-400 border-red-500/20",
  expired: "bg-white/5 text-white/30 border-white/10",
};

export default function ChangeOrders() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [wizardOpen, setWizardOpen] = useState(false);
  const [selectedCO, setSelectedCO] = useState(null);
  const [logOpen, setLogOpen] = useState(false);

  const qc = useQueryClient();

  const { data: changeOrders, isLoading } = useQuery({
    queryKey: ["all-change-orders"],
    queryFn: () => base44.entities.ChangeOrder.list("-created_date", 200),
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
    let list = changeOrders || [];
    if (statusFilter !== "all") list = list.filter(co => co.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(co => co.title?.toLowerCase().includes(q) || co.description?.toLowerCase().includes(q));
    }
    return list;
  }, [changeOrders, statusFilter, search]);

  const allCOs = changeOrders || [];
  const sentCOs = allCOs.filter(co => co.status !== "draft");
  const approvedCOs = allCOs.filter(co => co.status === "approved");
  const totalApproved = approvedCOs.reduce((s, co) => s + (co.amount || 0), 0);
  const totalPending = allCOs.filter(co => co.status === "sent").reduce((s, co) => s + (co.amount || 0), 0);
  const approvalRate = sentCOs.length > 0 ? Math.round((approvedCOs.length / sentCOs.length) * 100) : 0;

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6 space-y-5 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-white font-extrabold text-2xl">Change Orders</h1>
          <p className="text-white/30 text-sm mt-0.5">Track and manage all client change orders</p>
        </div>
        <button
          onClick={() => setWizardOpen(true)}
          className="flex items-center gap-2 px-4 min-h-[44px] py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" /> New change order
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900 border border-white/5 rounded-xl p-4">
          <p className="text-white font-extrabold text-xl">{sentCOs.length}</p>
          <p className="text-white/30 text-xs mt-0.5">Total sent</p>
        </div>
        <div className="bg-slate-900 border border-white/5 rounded-xl p-4">
          <p className="text-emerald-400 font-extrabold text-xl">{approvalRate}%</p>
          <p className="text-white/30 text-xs mt-0.5">Approval rate</p>
        </div>
        <div className="bg-slate-900 border border-white/5 rounded-xl p-4">
          <p className="text-amber-400 font-extrabold text-xl">${totalPending.toLocaleString()}</p>
          <p className="text-white/30 text-xs mt-0.5">Awaiting approval</p>
        </div>
        <div className="bg-slate-900 border border-white/5 rounded-xl p-4">
          <p className="text-emerald-400 font-extrabold text-xl">${totalApproved.toLocaleString()}</p>
          <p className="text-white/30 text-xs mt-0.5">Total recovered</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-slate-900/60 border border-white/5 rounded-xl p-3 space-y-2.5">
        <div className="flex gap-2 flex-wrap items-center">
          {["all", "draft", "sent", "approved", "rejected", "expired"].map(f => (
            <button key={f} onClick={() => setStatusFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all capitalize ${statusFilter === f ? "bg-primary/20 text-primary" : "bg-white/5 text-white/40 hover:text-white/60"}`}>
              {f === "all" ? "All" : f}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search change orders…"
            className="w-full bg-slate-800 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white text-sm outline-none placeholder-white/20" />
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <SkeletonList rows={4} />
      ) : filtered.length === 0 && (changeOrders || []).length === 0 ? (
        <EmptyChangeOrders onLogRequest={() => setLogOpen(true)} />
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/20">
          <p className="text-lg font-semibold">No change orders match your filters</p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-white/5 rounded-xl divide-y divide-white/5">
          {filtered.map(co => {
            const project = projectMap[co.project_id];
            return (
              <div key={co.id} onClick={() => setSelectedCO(co)}
                className="flex items-center gap-4 px-4 py-3.5 cursor-pointer hover:bg-white/[0.02] transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-white font-semibold text-sm">{co.title}</p>
                    {co.order_number && <span className="text-white/25 text-xs">{co.order_number}</span>}
                  </div>
                  {project && <p className="text-primary/50 text-xs mt-0.5">{project.name}</p>}
                  {co.created_date && !isNaN(new Date(co.created_date)) && (
                    <p className="text-white/20 text-xs mt-0.5">{format(new Date(co.created_date), "MMM d, yyyy")}</p>
                  )}
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-white font-bold text-sm">${(co.amount || co.additional_amount || 0).toLocaleString()}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${STATUS_BADGE[co.status] || STATUS_BADGE.draft}`}>
                    {co.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {wizardOpen && (
        <ChangeOrderWizard
          projectId={null}
          requestIds={[]}
          onClose={() => setWizardOpen(false)}
          onCreated={() => { setWizardOpen(false); qc.invalidateQueries({ queryKey: ["all-change-orders"] }); }}
        />
      )}

      {logOpen && <QuickLogModal onClose={() => setLogOpen(false)} onSaved={() => setLogOpen(false)} />}

      {selectedCO && (
        <ChangeOrderDetail
          co={selectedCO}
          project={projectMap[selectedCO.project_id]}
          onClose={() => setSelectedCO(null)}
          onUpdated={() => {
            setSelectedCO(null);
            qc.invalidateQueries({ queryKey: ["all-change-orders"] });
          }}
        />
      )}
    </div>
  );
}