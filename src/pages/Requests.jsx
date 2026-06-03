import React, { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Search, Download, TrendingUp, AlertTriangle, DollarSign, CheckCircle2, Shield } from "lucide-react";
import { format, startOfMonth, endOfMonth, subDays } from "date-fns";
import { toast } from "sonner";
import RequestDetail from "@/components/requests/RequestDetail";
import QuickLogModal from "@/components/requests/QuickLogModal";
import SwipeableRequest from "@/components/requests/SwipeableRequest";
import { SkeletonList } from "@/components/ui/SkeletonCard";
import { EmptyRequests } from "@/components/dashboard/EmptyStates";

const CLASSIFICATION_CONFIG = {
  out_of_scope: { label: "Out of scope", cls: "bg-red-500/15 text-red-400 border-red-500/20" },
  needs_review: { label: "Needs review", cls: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  in_scope: { label: "In scope", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
  minor_revision: { label: "Minor revision", cls: "bg-blue-500/15 text-blue-400 border-blue-500/20" },
};

const DECISION_CONFIG = {
  approved: { label: "In-scope", cls: "bg-emerald-500/10 text-emerald-400" },
  approved_in_scope: { label: "In-scope", cls: "bg-emerald-500/10 text-emerald-400" },
  billed: { label: "Billed", cls: "bg-amber-500/10 text-amber-400" },
  billed_extra: { label: "Billed", cls: "bg-amber-500/10 text-amber-400" },
  rejected: { label: "Rejected", cls: "bg-white/5 text-white/30" },
  pending: { label: "Pending", cls: "bg-blue-500/10 text-blue-400" },
};

const DATE_PRESETS = [
  { key: "all", label: "All time" },
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "month", label: "This month" },
];

export default function Requests() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [bulkSelected, setBulkSelected] = useState(new Set());
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [sortKey, setSortKey] = useState("created_date");
  const [sortDir, setSortDir] = useState("desc");
  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  const { data: requests, isLoading, refetch } = useQuery({
    queryKey: ["all-requests"],
    queryFn: () => base44.entities.Request.list("-created_date", 500),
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
    const m = {};
    (projects || []).forEach(p => { m[p.id] = p; });
    return m;
  }, [projects]);

  const clientMap = useMemo(() => {
    const m = {};
    (clients || []).forEach(c => { m[c.id] = c; });
    return m;
  }, [clients]);

  const now = useMemo(() => new Date(), []);
  const monthStart = useMemo(() => startOfMonth(now), [now]);
  const monthEnd = useMemo(() => endOfMonth(now), [now]);

  const thisMonthReqs = (requests || []).filter(r => {
    if (!r.created_date) return false;
    const d = new Date(r.created_date);
    return d >= monthStart && d <= monthEnd;
  });

  const totalMonth = thisMonthReqs.length;
  const outOfScopeMonth = thisMonthReqs.filter(r => r.ai_classification === "out_of_scope").length;
  const valueFlagged = thisMonthReqs
    .filter(r => r.ai_classification === "out_of_scope" || r.ai_classification === "needs_review")
    .reduce((s, r) => s + (r.estimated_value || 0), 0);
  const valueRecovered = thisMonthReqs
    .filter(r => r.user_decision === "billed" || r.user_decision === "billed_extra")
    .reduce((s, r) => s + (r.estimated_value || 0), 0);

  const filtered = useMemo(() => {
    let list = requests || [];

    if (dateFilter === "7d") list = list.filter(r => r.created_date && new Date(r.created_date) >= subDays(now, 7));
    else if (dateFilter === "30d") list = list.filter(r => r.created_date && new Date(r.created_date) >= subDays(now, 30));
    else if (dateFilter === "month") list = list.filter(r => {
      if (!r.created_date) return false;
      const d = new Date(r.created_date);
      return d >= monthStart && d <= monthEnd;
    });

    if (statusFilter === "pending") list = list.filter(r => r.user_decision === "pending");
    else if (statusFilter === "out_of_scope") list = list.filter(r => r.ai_classification === "out_of_scope");
    else if (statusFilter === "in_scope") list = list.filter(r => r.ai_classification === "in_scope");
    else if (statusFilter === "billed") list = list.filter(r => r.user_decision === "billed" || r.user_decision === "billed_extra");
    else if (statusFilter === "rejected") list = list.filter(r => r.user_decision === "rejected");

    if (projectFilter !== "all") list = list.filter(r => r.project_id === projectFilter);

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(r => r.raw_text?.toLowerCase().includes(q));
    }

    return [...list].sort((a, b) => {
      let av = a[sortKey] || 0;
      let bv = b[sortKey] || 0;
      if (sortKey === "created_date") { av = new Date(av).getTime(); bv = new Date(bv).getTime(); }
      return sortDir === "asc" ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });
  }, [requests, statusFilter, projectFilter, dateFilter, search, sortKey, sortDir]);

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("desc"); }
  };

  const toggleBulk = (id) => {
    setBulkSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const bulkUpdate = async (decision) => {
    await Promise.all([...bulkSelected].map(id =>
      base44.entities.Request.update(id, { user_decision: decision, decided_at: new Date().toISOString() })
    ));
    setBulkSelected(new Set());
    refetch();
  };

  const exportCSV = () => {
    const rows = [
      ["Date", "Project", "Request", "Classification", "Value", "Decision"],
      ...filtered.map(r => [
        r.created_date ? format(new Date(r.created_date), "yyyy-MM-dd") : "",
        projectMap[r.project_id]?.name || "",
        `"${(r.raw_text || "").replace(/"/g, '""')}"`,
        r.ai_classification || "",
        r.estimated_value || 0,
        r.user_decision || "",
      ])
    ];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `requests-${format(now, "yyyy-MM-dd")}.csv`;
    a.click();
  };

  const selProject = selectedRequest ? projectMap[selectedRequest.project_id] : null;
  const selClient = selProject ? clientMap[selProject.client_id] : null;

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6 space-y-5 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-white font-extrabold text-2xl">Requests</h1>
          <p className="text-white/30 text-sm mt-0.5">All client requests across every project</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/50 text-sm font-medium transition-colors">
            <Download className="w-4 h-4" /> Export
          </button>
          <button onClick={() => setLogModalOpen(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary text-sm font-semibold transition-colors">
            + Log request
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Requests this month", value: totalMonth, Icon: TrendingUp, color: "text-white" },
          { label: "Out-of-scope flagged", value: outOfScopeMonth, Icon: AlertTriangle, color: "text-red-400" },
          { label: "Value flagged", value: `$${valueFlagged.toLocaleString()}`, Icon: DollarSign, color: "text-amber-400" },
          { label: "Value recovered", value: `$${valueRecovered.toLocaleString()}`, Icon: CheckCircle2, color: "text-emerald-400" },
        ].map(({ label, value, Icon, color }) => (
          <div key={label} className="bg-slate-900 border border-white/5 rounded-xl p-4 flex items-center gap-3">
            <Icon className={`w-5 h-5 flex-shrink-0 ${color}`} />
            <div className="min-w-0">
              <p className={`font-extrabold text-xl leading-tight ${color}`}>{value}</p>
              <p className="text-white/30 text-xs truncate">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-slate-900/60 border border-white/5 rounded-xl p-3 space-y-2.5">
        <div className="flex gap-2 flex-wrap items-center">
          {["all","pending","out_of_scope","in_scope","billed","rejected"].map(f => (
            <button key={f} onClick={() => setStatusFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${statusFilter === f ? "bg-primary/20 text-primary" : "bg-white/5 text-white/40 hover:text-white/60"}`}>
              {f === "all" ? "All" : f === "out_of_scope" ? "Out of scope" : f === "in_scope" ? "In scope" : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
          <div className="ml-auto flex gap-1.5">
            {DATE_PRESETS.map(p => (
              <button key={p.key} onClick={() => setDateFilter(p.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${dateFilter === p.key ? "bg-white/15 text-white" : "bg-white/5 text-white/25 hover:text-white/50"}`}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <select value={projectFilter} onChange={e => setProjectFilter(e.target.value)}
            className="bg-slate-800 border border-white/10 rounded-xl px-3 py-2 text-white/60 text-sm outline-none">
            <option value="all">All projects</option>
            {(projects || []).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <div className="flex-1 relative min-w-[160px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search requests…"
              className="w-full bg-slate-800 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white text-sm outline-none placeholder-white/20" />
          </div>
        </div>
      </div>

      {/* Bulk actions bar */}
      {bulkSelected.size > 0 && (
        <div className="flex items-center gap-3 bg-primary/10 border border-primary/20 rounded-xl px-4 py-2.5 flex-wrap">
          <span className="text-primary text-sm font-semibold">{bulkSelected.size} selected</span>
          <div className="flex gap-2 ml-auto flex-wrap">
            <button onClick={() => bulkUpdate("approved")} className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 font-medium hover:bg-emerald-500/25">Mark in-scope</button>
            <button onClick={() => bulkUpdate("billed")} className="text-xs px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-400 font-medium hover:bg-amber-500/25">Mark billed</button>
            <button onClick={() => bulkUpdate("rejected")} className="text-xs px-3 py-1.5 rounded-lg bg-white/5 text-white/40 font-medium hover:bg-white/10">Reject all</button>
            <button onClick={() => setBulkSelected(new Set())} className="text-xs px-3 py-1.5 text-white/30">Cancel</button>
          </div>
        </div>
      )}

      {/* Table */}
      {isLoading ? (
        <SkeletonList rows={6} />
      ) : filtered.length === 0 && (requests || []).length === 0 ? (
        <EmptyRequests onLog={() => setLogModalOpen(true)} />
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/20">
          <p className="text-lg font-semibold">No requests match your filters</p>
          <p className="text-sm mt-1">Try adjusting the filter or search.</p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-white/5 rounded-xl overflow-hidden">
          {/* Header row */}
          <div className="hidden md:grid grid-cols-[28px_90px_1fr_140px_80px_90px] gap-4 border-b border-white/5 px-4 py-2.5">
            <input type="checkbox" checked={bulkSelected.size === filtered.length && filtered.length > 0}
              onChange={() => bulkSelected.size === filtered.length ? setBulkSelected(new Set()) : setBulkSelected(new Set(filtered.map(r => r.id)))}
              className="rounded accent-primary" />
            {[
              { key: "created_date", label: "Date" },
              { key: "raw_text", label: "Request" },
              { key: "ai_classification", label: "Classification" },
              { key: "estimated_value", label: "Value" },
              { key: "user_decision", label: "Decision" },
            ].map(col => (
              <button key={col.key} onClick={() => handleSort(col.key)}
                className={`text-left text-xs font-semibold uppercase tracking-wide ${sortKey === col.key ? "text-primary" : "text-white/25 hover:text-white/50"}`}>
                {col.label}{sortKey === col.key ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
              </button>
            ))}
          </div>

          <div className="divide-y divide-white/5">
            {filtered.map(req => {
              const project = projectMap[req.project_id];
              const cfgBadge = CLASSIFICATION_CONFIG[req.ai_classification] || CLASSIFICATION_CONFIG.needs_review;
              const decBadge = DECISION_CONFIG[req.user_decision] || DECISION_CONFIG.pending;
              const isSelected = bulkSelected.has(req.id);

              if (isMobile) {
                return (
                  <div key={req.id} className="px-3 py-1.5">
                    <SwipeableRequest
                      request={req}
                      project={project}
                      onClick={() => setSelectedRequest(req)}
                      onBill={async () => {
                        await base44.entities.Request.update(req.id, { user_decision: "billed", decided_at: new Date().toISOString() });
                        refetch();
                      }}
                      onApprove={async () => {
                        await base44.entities.Request.update(req.id, { user_decision: "approved", decided_at: new Date().toISOString() });
                        refetch();
                      }}
                    />
                  </div>
                );
              }

              return (
                <div key={req.id} onClick={() => setSelectedRequest(req)}
                  className={`grid md:grid-cols-[28px_90px_1fr_140px_80px_90px] grid-cols-[28px_1fr_auto] gap-4 items-center px-4 py-3 cursor-pointer transition-colors hover:bg-white/[0.02] ${isSelected ? "bg-primary/5" : ""}`}>
                  <div onClick={e => e.stopPropagation()}>
                    <input type="checkbox" checked={isSelected} onChange={() => toggleBulk(req.id)} className="rounded accent-primary" />
                  </div>

                  <div className="text-white/30 text-xs hidden md:block">
                    {req.created_date && !isNaN(new Date(req.created_date)) ? format(new Date(req.created_date), "MMM d, yy") : "—"}
                    {project && <p className="text-primary/50 truncate max-w-[80px] text-[10px] mt-0.5">{project.name}</p>}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {req.was_in_snapshot === "in_not_included" && (
                        <Shield className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" title="Protected by scope snapshot" />
                      )}
                      <p className="text-white/70 text-sm line-clamp-2 md:line-clamp-1">{req.raw_text}</p>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 md:hidden">
                      {project && <span className="text-primary/50 text-[10px]">{project.name}</span>}
                      {req.created_date && !isNaN(new Date(req.created_date)) && <span className="text-white/20 text-[10px]">{format(new Date(req.created_date), "MMM d")}</span>}
                    </div>
                  </div>

                  <span className={`text-xs px-2 py-0.5 rounded-full border whitespace-nowrap hidden md:inline-flex ${cfgBadge.cls}`}>
                    {cfgBadge.label}
                  </span>

                  <span className="text-white/50 text-sm font-semibold whitespace-nowrap hidden md:block">
                    {req.estimated_value > 0 ? `$${req.estimated_value.toLocaleString()}` : "—"}
                  </span>

                  <span className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap ${decBadge.cls}`}>
                    {decBadge.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {selectedRequest && (
        <RequestDetail
          request={selectedRequest}
          project={selProject}
          client={selClient}
          onClose={() => setSelectedRequest(null)}
          onDecision={() => { setSelectedRequest(null); refetch(); }}
        />
      )}

      {logModalOpen && (
        <QuickLogModal onClose={() => { setLogModalOpen(false); refetch(); }} />
      )}
    </div>
  );
}