import React from "react";
import { Check, Circle } from "lucide-react";

export default function NewUserChecklist({ hasProjects, hasRequests, hasChangeOrders, hasRecovered, onLogRequest, onNewProject }) {
  const items = [
    {
      label: "Add your first project",
      done: hasProjects,
      action: onNewProject,
    },
    {
      label: "Log your first client request",
      done: hasRequests,
      action: onLogRequest,
    },
    {
      label: "Send your first change order",
      done: hasChangeOrders,
      action: null,
    },
    {
      label: "Recover your first $500 of creep",
      done: hasRecovered,
      action: null,
    },
  ];

  const doneCount = items.filter(i => i.done).length;

  return (
    <div className="bg-slate-900 border border-white/5 rounded-2xl p-6">
      <div className="mb-5">
        <h2 className="text-white font-bold text-lg mb-1">Welcome to ScopeGuard 👋</h2>
        <p className="text-white/40 text-sm">Here's how to win in 7 days:</p>
        <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-700"
            style={{ width: `${(doneCount / items.length) * 100}%` }}
          />
        </div>
        <p className="text-white/30 text-xs mt-1.5">{doneCount} of {items.length} complete</p>
      </div>

      <div className="space-y-3">
        {items.map(({ label, done, action }) => (
          <div
            key={label}
            className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
              done
                ? "bg-emerald-500/5 border-emerald-500/15"
                : "bg-white/3 border-white/5 hover:border-white/10"
            }`}
          >
            <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${done ? "bg-emerald-500/20" : "bg-white/5"}`}>
              {done ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Circle className="w-3.5 h-3.5 text-white/20" />}
            </div>
            <span className={`text-sm flex-1 ${done ? "text-white/40 line-through" : "text-white/70"}`}>{label}</span>
            {!done && action && (
              <button
                onClick={action}
                className="text-xs text-primary hover:text-primary/80 font-semibold transition-colors flex-shrink-0"
              >
                Start →
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}