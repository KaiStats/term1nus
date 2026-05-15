import React, { useState, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { Search, Plus, FolderOpen, TrendingUp, Users } from "lucide-react";
import NewProjectModal from "@/components/projects/NewProjectModal";
import { SkeletonList } from "@/components/ui/SkeletonCard";
import { EmptyProjects } from "@/components/dashboard/EmptyStates";

const STATUS_STYLE = {
  active: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  paused: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  completed: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  cancelled: "bg-red-500/15 text-red-400 border-red-500/20",
};

export default function Projects() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const qc = useQueryClient();

  const { data: projects, isLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: () => base44.entities.Project.list("-created_date", 200),
    refetchInterval: 60000,
  });

  const { data: clients } = useQuery({
    queryKey: ["clients"],
    queryFn: () => base44.entities.Client.list(),
  });

  const clientMap = useMemo(() => {
    const m = {};
    (clients || []).forEach(c => { m[c.id] = c; });
    return m;
  }, [clients]);

  const filtered = useMemo(() => {
    let list = projects || [];
    if (statusFilter !== "all") list = list.filter(p => p.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(p => {
        const client = clientMap[p.client_id];
        return (
          p.name?.toLowerCase().includes(q) ||
          client?.name?.toLowerCase().includes(q) ||
          client?.company?.toLowerCase().includes(q)
        );
      });
    }
    return list;
  }, [projects, statusFilter, search, clientMap]);

  const activeCount = (projects || []).filter(p => p.status === "active").length;
  const totalContractValue = (projects || []).filter(p => p.status === "active").reduce((s, p) => s + (p.contract_amount || 0), 0);
  const totalCreepRecovered = (projects || []).reduce((s, p) => s + (p.creep_value_recovered || 0), 0);

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6 space-y-5 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-white font-extrabold text-2xl">Projects</h1>
          <p className="text-white/30 text-sm mt-0.5">All your client projects in one place</p>
        </div>
        <button
          onClick={() => setNewProjectOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" /> New project
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-900 border border-white/5 rounded-xl p-4 flex items-center gap-3">
          <FolderOpen className="w-5 h-5 text-indigo-400 flex-shrink-0" />
          <div>
            <p className="text-white font-extrabold text-xl">{activeCount}</p>
            <p className="text-white/30 text-xs">Active</p>
          </div>
        </div>
        <div className="bg-slate-900 border border-white/5 rounded-xl p-4 flex items-center gap-3">
          <Users className="w-5 h-5 text-blue-400 flex-shrink-0" />
          <div>
            <p className="text-white font-extrabold text-xl">${totalContractValue.toLocaleString()}</p>
            <p className="text-white/30 text-xs">Contract value</p>
          </div>
        </div>
        <div className="bg-slate-900 border border-white/5 rounded-xl p-4 flex items-center gap-3">
          <TrendingUp className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <div>
            <p className="text-emerald-400 font-extrabold text-xl">${totalCreepRecovered.toLocaleString()}</p>
            <p className="text-white/30 text-xs">Creep recovered</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-slate-900/60 border border-white/5 rounded-xl p-3 space-y-2.5">
        <div className="flex gap-2 flex-wrap items-center">
          {["all", "active", "paused", "completed", "cancelled"].map(f => (
            <button key={f} onClick={() => setStatusFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all capitalize ${statusFilter === f ? "bg-primary/20 text-primary" : "bg-white/5 text-white/40 hover:text-white/60"}`}>
              {f === "all" ? "All" : f}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects or clients…"
            className="w-full bg-slate-800 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white text-sm outline-none placeholder-white/20" />
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <SkeletonList rows={5} />
      ) : filtered.length === 0 && (projects || []).length === 0 ? (
        <EmptyProjects onNewProject={() => setNewProjectOpen(true)} />
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/20">
          <p className="text-lg font-semibold">No projects match your filters</p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-white/5 rounded-xl divide-y divide-white/5">
          {filtered.map(p => {
            const client = clientMap[p.client_id];
            const creepPct = p.contract_amount > 0 ? Math.round(((p.creep_value_total || 0) / p.contract_amount) * 100) : 0;
            return (
              <Link
                key={p.id}
                to={`/projects/detail?id=${p.id}`}
                className="flex items-center gap-4 px-4 py-3.5 hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-white font-semibold text-sm">{p.name}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${STATUS_STYLE[p.status] || STATUS_STYLE.active}`}>
                      {p.status || "active"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                    {client && <p className="text-primary/50 text-xs">{client.company || client.name}</p>}
                    {p.start_date && (
                      <p className="text-white/20 text-xs">{format(new Date(p.start_date), "MMM d, yyyy")}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4 flex-shrink-0 text-right">
                  <div className="hidden sm:block">
                    <p className="text-white font-bold text-sm">${(p.contract_amount || 0).toLocaleString()}</p>
                    <p className="text-white/25 text-xs">contract</p>
                  </div>
                  {creepPct > 0 && (
                    <div className="hidden sm:block">
                      <p className="text-amber-400 font-bold text-sm">{creepPct}%</p>
                      <p className="text-white/25 text-xs">creep</p>
                    </div>
                  )}
                  {(p.creep_value_recovered || 0) > 0 && (
                    <div>
                      <p className="text-emerald-400 font-bold text-sm">${(p.creep_value_recovered || 0).toLocaleString()}</p>
                      <p className="text-white/25 text-xs">recovered</p>
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {newProjectOpen && (
        <NewProjectModal
          onClose={() => { setNewProjectOpen(false); qc.invalidateQueries({ queryKey: ["projects"] }); }}
        />
      )}
    </div>
  );
}