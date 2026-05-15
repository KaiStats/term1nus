import React from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, ShieldAlert, Clock, CheckCircle2, PenLine } from "lucide-react";

const SNAP_STATUS = {
  ready: {
    label: "Ready to send",
    icon: ShieldAlert,
    cls: "text-amber-400",
    bg: "bg-amber-500/10 border-amber-500/20 text-amber-400",
  },
  pending: {
    label: "Pending acknowledgment",
    icon: Clock,
    cls: "text-white/40",
    bg: "bg-white/5 border-white/10 text-white/40",
  },
  acknowledged: {
    label: "Acknowledged",
    icon: CheckCircle2,
    cls: "text-blue-400",
    bg: "bg-blue-500/10 border-blue-500/20 text-blue-400",
  },
  signed: {
    label: "Signed",
    icon: ShieldCheck,
    cls: "text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
  },
};

function getSnapshotStatus(project, snapshotMap) {
  const snap = snapshotMap[project.id];
  if (!snap) return "ready";
  if (snap.client_signed) return "signed";
  if (snap.client_acknowledged) return "acknowledged";
  return "pending";
}

export default function ProjectsGrid({ projects, clients, snapshots }) {
  const navigate = useNavigate();
  const clientMap = Object.fromEntries((clients || []).map(c => [c.id, c]));
  // Map project_id → latest snapshot
  const snapshotMap = {};
  (snapshots || []).forEach(s => {
    if (!snapshotMap[s.project_id] || new Date(s.created_date) > new Date(snapshotMap[s.project_id].created_date)) {
      snapshotMap[s.project_id] = s;
    }
  });

  if (!projects || projects.length === 0) {
    return (
      <div className="bg-slate-900 border border-white/5 rounded-2xl p-8 text-center">
        <p className="text-4xl mb-3">📁</p>
        <p className="text-white/50 text-sm font-medium mb-1">No active projects yet</p>
        <p className="text-white/30 text-xs">Add your first project to start tracking scope creep.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {projects.map(project => {
        const client = clientMap[project.client_id];
        const statusKey = getSnapshotStatus(project, snapshotMap);
        const status = SNAP_STATUS[statusKey];
        const StatusIcon = status.icon;
        const lastActivity = project.updated_date || project.created_date;

        return (
          <button
            key={project.id}
            onClick={() => navigate(`/projects/detail?id=${project.id}`)}
            className="bg-slate-900 border border-white/5 hover:border-white/15 rounded-2xl p-5 text-left flex flex-col gap-3 transition-all hover:bg-slate-800/60 group"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-white font-bold text-base truncate group-hover:text-primary transition-colors">
                  {project.name}
                </p>
                {client && (
                  <p className="text-white/40 text-xs mt-0.5">{client.company || client.name}</p>
                )}
              </div>
              <StatusIcon className={`w-4.5 h-4.5 flex-shrink-0 mt-0.5 ${status.cls}`} style={{ width: "18px", height: "18px" }} />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-white/60 font-semibold text-sm">
                ${(project.contract_amount || 0).toLocaleString()}
              </span>
              {lastActivity && (
                <span className="text-white/25 text-xs">
                  {new Date(lastActivity).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </span>
              )}
            </div>

            {/* Snapshot status pill */}
            <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium ${status.bg}`}>
              <StatusIcon style={{ width: "12px", height: "12px" }} />
              {status.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}