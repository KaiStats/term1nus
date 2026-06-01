import React, { useState, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { format } from "date-fns";
import { Plus, Camera, CheckCircle2, Clock, Shield, ExternalLink, Search, Trash2, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { SkeletonList } from "@/components/ui/SkeletonCard";
import NewSnapshotModal from "@/components/snapshots/NewSnapshotModal";

const STATUS = {
  signed:       { label: "Signed",         cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
  acknowledged: { label: "Acknowledged",   cls: "bg-blue-500/15 text-blue-400 border-blue-500/20" },
  sent:         { label: "Sent — pending", cls: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  draft:        { label: "Draft",          cls: "bg-white/5 text-white/40 border-white/10" },
};

function getStatus(snap) {
  if (snap.client_signed) return "signed";
  if (snap.client_acknowledged) return "acknowledged";
  if (snap.client_signature_requested) return "sent";
  return "draft";
}

export default function ScopeSnapshots() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: snapshots, isLoading } = useQuery({
    queryKey: ["scope-snapshots-page"],
    queryFn: () => base44.entities.ScopeSnapshot.list("-created_date", 200),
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

  const filtered = useMemo(() => {
    let list = snapshots || [];
    if (statusFilter !== "all") list = list.filter(s => getStatus(s) === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(s => s.title?.toLowerCase().includes(q));
    }
    return list;
  }, [snapshots, statusFilter, search]);

  const allSnaps = snapshots || [];
  const signedCount = allSnaps.filter(s => s.client_signed).length;
  const ackCount = allSnaps.filter(s => s.client_acknowledged && !s.client_signed).length;
  const pendingCount = allSnaps.filter(s => !s.client_acknowledged && !s.client_signed && s.client_signature_requested).length;
  const draftCount = allSnaps.filter(s => !s.client_signature_requested && !s.client_acknowledged && !s.client_signed).length;

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm("Delete this scope snapshot? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      await base44.entities.ScopeSnapshot.delete(id);
      qc.invalidateQueries({ queryKey: ["scope-snapshots-page"] });
      qc.invalidateQueries({ queryKey: ["scope-snapshots"] });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6 space-y-5 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-white font-extrabold text-2xl">Scope Snapshots</h1>
          <p className="text-white/30 text-sm mt-0.5">Your legally-backed scope agreements with clients</p>
        </div>
        <button
          onClick={() => setNewModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" /> New snapshot
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Total snapshots",  value: allSnaps.length, color: "text-white" },
          { label: "Client signed",    value: signedCount,     color: "text-emerald-400" },
          { label: "Acknowledged",     value: ackCount,        color: "text-blue-400" },
          { label: "Awaiting response",value: pendingCount,    color: "text-amber-400" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-slate-900 border border-white/5 rounded-xl p-4">
            <p className={`font-extrabold text-xl ${color}`}>{value}</p>
            <p className="text-white/30 text-xs mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-slate-900/60 border border-white/5 rounded-xl p-3 space-y-2.5">
        <div className="flex gap-2 flex-wrap">
          {["all", "signed", "acknowledged", "sent", "draft"].map(f => (
            <button key={f} onClick={() => setStatusFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all ${statusFilter === f ? "bg-primary/20 text-primary" : "bg-white/5 text-white/40 hover:text-white/60"}`}>
              {f === "all" ? "All" : f === "sent" ? "Awaiting" : f}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search snapshots…"
            className="w-full bg-slate-800 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white text-sm outline-none placeholder-white/20" />
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <SkeletonList rows={4} />
      ) : filtered.length === 0 && allSnaps.length === 0 ? (
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
            <Camera className="w-7 h-7 text-primary/40" />
          </div>
          <div>
            <p className="text-white font-semibold">No scope snapshots yet</p>
            <p className="text-white/30 text-sm mt-1 max-w-sm mx-auto">
              Create your first snapshot to start protecting your projects. It takes 2 minutes.
            </p>
          </div>
          <button onClick={() => setNewModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary text-sm font-semibold transition-all">
            <Plus className="w-4 h-4" /> Create first snapshot
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-white/20">
          <p className="text-lg font-semibold">No snapshots match your filters</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(snap => {
            const project = projectMap[snap.project_id];
            const client = project ? clientMap[project.client_id] : null;
            const statusKey = getStatus(snap);
            const statusCfg = STATUS[statusKey];

            let includedCount = 0, excludedCount = 0;
            try { includedCount = JSON.parse(snap.is_included_items || "[]").length; } catch (_) {}
            try { excludedCount = JSON.parse(snap.is_not_included_items || "[]").length; } catch (_) {}

            return (
              <div key={snap.id}
                className="bg-slate-900 border border-white/5 rounded-xl p-4 hover:border-white/10 transition-colors cursor-pointer group"
                onClick={() => navigate(`/scope-snapshots/detail?id=${snap.id}`)}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-white font-semibold text-sm truncate">{snap.title}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full border flex-shrink-0 ${statusCfg.cls}`}>{statusCfg.label}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                      {project && <span className="text-primary/60 text-xs">{project.name}</span>}
                      {client && <span className="text-white/30 text-xs">{client.name}</span>}
                      {snap.created_date && !isNaN(new Date(snap.created_date)) && (
                        <span className="text-white/20 text-xs">{format(new Date(snap.created_date), "MMM d, yyyy")}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="flex items-center gap-1 text-emerald-400/60 text-xs">
                        <CheckCircle2 className="w-3 h-3" /> {includedCount} included
                      </span>
                      <span className="flex items-center gap-1 text-red-400/60 text-xs">
                        <Shield className="w-3 h-3" /> {excludedCount} excluded
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {snap.pdf_url && (
                      <a href={snap.pdf_url} target="_blank" rel="noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/40 hover:text-white text-xs font-medium transition-colors">
                        <ExternalLink className="w-3.5 h-3.5" /> PDF
                      </a>
                    )}
                    <button
                      onClick={e => handleDelete(e, snap.id)}
                      disabled={deletingId === snap.id}
                      className="p-2 rounded-lg text-white/15 hover:text-red-400 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100">
                      {deletingId === snap.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {newModalOpen && (
        <NewSnapshotModal
          projects={projects || []}
          onClose={() => setNewModalOpen(false)}
          onCreated={() => {
            setNewModalOpen(false);
            qc.invalidateQueries({ queryKey: ["scope-snapshots-page"] });
            qc.invalidateQueries({ queryKey: ["scope-snapshots"] });
          }}
        />
      )}
    </div>
  );
}