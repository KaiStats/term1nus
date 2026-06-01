import React from "react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { Bell } from "lucide-react";

const BADGE = {
  out_of_scope: { label: "Out of scope", cls: "bg-red-500/15 text-red-400 border-red-500/20" },
  needs_review: { label: "Needs review", cls: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  in_scope: { label: "In scope", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
};

export default function IncomingRequestsPanel({ requests, projects }) {
  const navigate = useNavigate();
  const projectMap = Object.fromEntries((projects || []).map(p => [p.id, p]));

  const recent = (requests || [])
    .filter(r => r.user_decision === "pending")
    .slice(0, 5);

  return (
    <div className="bg-slate-900 border border-white/5 rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-white font-semibold text-base">New requests on your projects</h2>
        <button
          onClick={() => navigate("/requests")}
          className="text-white/30 hover:text-white/60 text-xs transition-colors"
        >
          View all →
        </button>
      </div>

      {recent.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center gap-2">
          <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center mb-1">
            <Bell className="w-5 h-5 text-white/20" />
          </div>
          <p className="text-white/50 text-sm">No new requests yet.</p>
          <p className="text-white/30 text-xs">We'll flag out-of-scope items the moment they arrive.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {recent.map(req => {
            const badge = BADGE[req.ai_classification] || BADGE.needs_review;
            const project = projectMap[req.project_id];
            const timeAgo = req.created_date && !isNaN(new Date(req.created_date))
              ? formatDistanceToNow(new Date(req.created_date), { addSuffix: true })
              : "recently";
            const snippet = (req.raw_text || "").slice(0, 90) + ((req.raw_text || "").length > 90 ? "…" : "");

            return (
              <div
                key={req.id}
                className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition-all"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {project && (
                      <span className="text-white/50 text-xs font-medium truncate max-w-[120px]">{project.name}</span>
                    )}
                    <span className="text-white/25 text-xs flex-shrink-0">{timeAgo}</span>
                  </div>
                  <p className="text-white/60 text-sm leading-relaxed line-clamp-2">{snippet || "No text"}</p>
                </div>
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${badge.cls}`}>
                    {badge.label}
                  </span>
                  <button
                    onClick={() => navigate("/requests")}
                    className="text-xs text-primary hover:text-primary/80 font-semibold transition-colors"
                  >
                    Review →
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