import React, { useMemo } from "react";

function getRing(score) {
  if (score >= 80) return { color: "#10b981", label: "Healthy", ring: "stroke-emerald-400" };
  if (score >= 50) return { color: "#f59e0b", label: "At Risk", ring: "stroke-amber-400" };
  return { color: "#ef4444", label: "Critical", ring: "stroke-red-400" };
}

function ScoreRing({ score, size = 56 }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const { color } = getRing(score);

  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={6} />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none"
        stroke={color}
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circ}`}
        style={{ transition: "stroke-dasharray 0.8s ease" }}
      />
    </svg>
  );
}

function calcProjectScore(project, snapshots, changeOrders, requests) {
  let score = 50; // baseline

  const projectSnapshots = (snapshots || []).filter(s => s.project_id === project.id);
  const projectCOs = (changeOrders || []).filter(co => co.project_id === project.id);
  const projectReqs = (requests || []).filter(r => r.project_id === project.id);

  // Snapshot exists: +20
  if (projectSnapshots.length > 0) score += 20;
  // Snapshot signed: +10 more
  if (projectSnapshots.some(s => s.client_signed)) score += 10;

  // Approved change orders: +5 each (capped at 15)
  const approvedCOs = projectCOs.filter(co => co.status === "approved").length;
  score += Math.min(approvedCOs * 5, 15);

  // Pending/rejected change orders: -5 each (capped at -20)
  const pendingCOs = projectCOs.filter(co => co.status === "sent" || co.status === "draft").length;
  score -= Math.min(pendingCOs * 5, 20);

  // Out-of-scope requests with no decision: -3 each (capped at -15)
  const openOutOfScope = projectReqs.filter(r => r.ai_classification === "out_of_scope" && r.user_decision === "pending").length;
  score -= Math.min(openOutOfScope * 3, 15);

  return Math.max(0, Math.min(100, score));
}

export default function ScopeHealthScore({ projects, snapshots, changeOrders, requests }) {
  const scores = useMemo(() => {
    if (!projects?.length) return [];
    return projects
      .filter(p => p.status === "active")
      .map(p => ({
        project: p,
        score: calcProjectScore(p, snapshots, changeOrders, requests),
      }))
      .sort((a, b) => a.score - b.score) // worst first
      .slice(0, 4);
  }, [projects, snapshots, changeOrders, requests]);

  if (!scores.length) return null;

  const avgScore = Math.round(scores.reduce((s, x) => s + x.score, 0) / scores.length);
  const { color, label } = getRing(avgScore);

  return (
    <div className="bg-slate-900 border border-white/5 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-white font-semibold text-sm">Scope Health</h3>
          <p className="text-white/30 text-xs mt-0.5">Across active projects</p>
        </div>
        <div className="relative flex items-center justify-center">
          <ScoreRing score={avgScore} size={56} />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white font-extrabold text-sm">{avgScore}</span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {scores.map(({ project, score }) => {
          const { color: c, label: lbl } = getRing(score);
          return (
            <div key={project.id} className="flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-white/70 text-xs font-medium truncate">{project.name}</p>
              </div>
              <div className="w-20 h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${score}%`, background: c }} />
              </div>
              <span className="text-xs font-bold w-8 text-right" style={{ color: c }}>{score}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 pt-3 border-t border-white/5 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full" style={{ background: color }} />
        <span className="text-white/40 text-xs">Overall: <span style={{ color }} className="font-semibold">{label}</span></span>
      </div>
    </div>
  );
}