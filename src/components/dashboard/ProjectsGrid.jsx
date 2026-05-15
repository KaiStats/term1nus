import React from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle } from "lucide-react";

export default function ProjectsGrid({ projects, clients }) {
  const navigate = useNavigate();
  const clientMap = Object.fromEntries((clients || []).map(c => [c.id, c]));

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
        const progress = project.contract_hours
          ? Math.min(100, Math.round(((project.creep_count || 0) / Math.max(project.contract_hours, 1)) * 100))
          : 0;
        const alertCount = project.creep_count || 0;

        return (
          <button
            key={project.id}
            onClick={() => navigate(`/projects/detail?id=${project.id}`)}
            className="bg-slate-900 border border-white/5 hover:border-white/15 rounded-2xl p-5 text-left flex flex-col gap-3 transition-all hover:bg-slate-800/60 group"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-white font-bold text-base truncate group-hover:text-primary transition-colors">{project.name}</p>
                {client && <p className="text-white/40 text-xs mt-0.5">{client.company || client.name}</p>}
              </div>
              {alertCount > 0 && (
                <span className="flex items-center gap-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs px-2 py-0.5 rounded-full flex-shrink-0">
                  <AlertTriangle className="w-3 h-3" />
                  {alertCount} alert{alertCount !== 1 ? "s" : ""}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-white/60 font-medium">${(project.contract_amount || 0).toLocaleString()}</span>
              <span className="text-white/30 text-xs">
                {project.start_date ? new Date(project.start_date).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "—"}
              </span>
            </div>

            {/* Progress bar */}
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="text-white/30 text-xs">Scope health</span>
                <span className="text-white/30 text-xs">{100 - Math.min(alertCount * 5, 100)}%</span>
              </div>
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${Math.max(0, 100 - Math.min(alertCount * 5, 100))}%` }}
                />
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}