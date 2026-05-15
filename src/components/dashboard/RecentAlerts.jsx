import React from "react";
import { formatDistanceToNow } from "date-fns";

const BADGE = {
  out_of_scope: { label: "Out of scope", cls: "bg-red-500/15 text-red-400 border-red-500/20" },
  needs_review: { label: "Needs review", cls: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  in_scope: { label: "In scope", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
  minor_revision: { label: "Minor revision", cls: "bg-blue-500/15 text-blue-400 border-blue-500/20" },
};

export default function RecentAlerts({ requests, projects, onSelectRequest }) {
  const projectMap = Object.fromEntries((projects || []).map(p => [p.id, p]));

  const alerts = (requests || [])
    .filter(r => r.ai_classification === "out_of_scope" || r.ai_classification === "needs_review")
    .slice(0, 5);

  return (
    <div className="bg-slate-900 border border-white/5 rounded-2xl p-5 flex flex-col gap-4">
      <h2 className="text-white font-semibold text-base">Recent alerts</h2>

      {alerts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center gap-2">
          <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center mb-1">
            <span className="text-2xl">🛡️</span>
          </div>
          <p className="text-white/50 text-sm">No recent alerts.</p>
          <p className="text-white/30 text-xs">We'll notify you the moment a client requests extra work.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {alerts.map(req => {
            const badge = BADGE[req.ai_classification] || BADGE.needs_review;
            const project = projectMap[req.project_id];
            const timeAgo = req.created_date
              ? formatDistanceToNow(new Date(req.created_date), { addSuffix: true })
              : "recently";
            const snippet = (req.raw_text || "").slice(0, 80) + ((req.raw_text || "").length > 80 ? "…" : "");

            return (
              <button
                key={req.id}
                onClick={() => onSelectRequest && onSelectRequest(req)}
                className="w-full text-left flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] hover:bg-white/5 border border-transparent hover:border-white/10 transition-all"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-white/30 text-xs">{timeAgo}</span>
                    {project && <span className="text-white/50 text-xs font-medium truncate">{project.name}</span>}
                  </div>
                  <p className="text-white/70 text-sm leading-relaxed line-clamp-2">{snippet || "No text"}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${badge.cls}`}>
                    {badge.label}
                  </span>
                  {req.estimated_value > 0 && (
                    <span className="text-amber-400 text-xs font-semibold">${req.estimated_value}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}