import React from "react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { Camera, ExternalLink, Send } from "lucide-react";

const STATUS = {
  pending: { label: "Pending acknowledgment", cls: "bg-white/5 text-white/40 border-white/10" },
  acknowledged: { label: "Acknowledged", cls: "bg-blue-500/15 text-blue-400 border-blue-500/20" },
  signed: { label: "Signed", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
};

function getSnapshotStatus(snapshot) {
  if (snapshot.client_signed) return "signed";
  if (snapshot.client_acknowledged) return "acknowledged";
  return "pending";
}

export default function ScopeSnapshotPanel({ snapshots, projects, clients }) {
  const navigate = useNavigate();
  const projectMap = Object.fromEntries((projects || []).map(p => [p.id, p]));
  const clientMap = Object.fromEntries((clients || []).map(c => [c.id, c]));

  const recent = [...(snapshots || [])]
    .sort((a, b) => new Date(b.created_date || 0) - new Date(a.created_date || 0))
    .slice(0, 5);

  return (
    <div className="bg-slate-900 border border-white/5 rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-white font-semibold text-base">Scope Snapshots</h2>
        <button
          onClick={() => navigate("/scope-snapshots")}
          className="text-white/30 hover:text-white/60 text-xs transition-colors"
        >
          View all →
        </button>
      </div>

      {recent.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center gap-2">
          <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center mb-1">
            <Camera className="w-5 h-5 text-primary/50" />
          </div>
          <p className="text-white/50 text-sm font-medium">No scope snapshots yet</p>
          <p className="text-white/30 text-xs max-w-xs">
            Send a Scope Snapshot to prevent scope creep before it starts — it's your first line of legal defense.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {recent.map(snap => {
            const project = projectMap[snap.project_id];
            const client = project ? clientMap[project.client_id] : null;
            const status = getSnapshotStatus(snap);
            const cfg = STATUS[status];
            const timeAgo = snap.created_date && !isNaN(new Date(snap.created_date))
              ? formatDistanceToNow(new Date(snap.created_date), { addSuffix: true })
              : "";

            return (
              <div
                key={snap.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition-all"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-white/80 text-sm font-medium truncate">
                    {project?.name || snap.title || "Untitled"}
                  </p>
                  <p className="text-white/30 text-xs mt-0.5">
                    {client?.company || client?.name || "No client"} · {timeAgo}
                  </p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ${cfg.cls}`}>
                  {cfg.label}
                </span>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {snap.pdf_url && (
                    <a
                      href={snap.pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={e => e.stopPropagation()}
                      className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/30 hover:text-white/60 transition-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    onClick={() => navigate(`/scope-snapshots/detail?id=${snap.id}`)}
                    className="w-7 h-7 rounded-lg bg-primary/10 hover:bg-primary/20 flex items-center justify-center text-primary transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}