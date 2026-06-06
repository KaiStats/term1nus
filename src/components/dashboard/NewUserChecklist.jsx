import React from "react";
import { Check, Shield, Camera, FileText, DollarSign, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ITEMS = [
  {
    icon: Shield,
    label: "Create your first project",
    sub: "Name it and link a client",
    key: "hasProjects",
    actionKey: "onNewProject",
    actionLabel: "Create project",
    color: "indigo",
  },
  {
    icon: Camera,
    label: "Add a Scope Snapshot",
    sub: "Define what's in & what's out",
    key: "hasSnapshots",
    actionRoute: "/scope-snapshots",
    actionLabel: "Add snapshot",
    color: "primary",
  },
  {
    icon: FileText,
    label: "Send your first Change Order",
    sub: "Bill a client for out-of-scope work",
    key: "hasChangeOrders",
    actionRoute: "/change-orders",
    actionLabel: "View change orders",
    color: "amber",
  },
  {
    icon: DollarSign,
    label: "Recover $500+ from scope creep",
    sub: "You've got this",
    key: "hasRecovered",
    color: "emerald",
  },
];

const COLOR_MAP = {
  indigo:  { bg: "bg-indigo-500/10",  icon: "text-indigo-400",  pill: "bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-400" },
  primary: { bg: "bg-primary/10",     icon: "text-primary",      pill: "bg-primary/15 hover:bg-primary/25 text-primary" },
  amber:   { bg: "bg-amber-500/10",   icon: "text-amber-400",   pill: "bg-amber-500/15 hover:bg-amber-500/25 text-amber-400" },
  emerald: { bg: "bg-emerald-500/10", icon: "text-emerald-400", pill: "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400" },
};

export default function NewUserChecklist({ hasProjects, hasSnapshots, hasRequests, hasChangeOrders, hasRecovered, onLogRequest, onNewProject }) {
  const navigate = useNavigate();

  const flags = { hasProjects, hasSnapshots, hasChangeOrders, hasRecovered };
  const doneCount = ITEMS.filter(item => flags[item.key]).length;
  const allDone = doneCount === ITEMS.length;

  if (allDone) return null;

  // Find first incomplete item to highlight
  const nextIndex = ITEMS.findIndex(item => !flags[item.key]);

  return (
    <div className="bg-slate-900 border border-white/5 rounded-2xl p-5">
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-white font-bold text-base">Get set up 🚀</h2>
          <span className="text-white/30 text-xs font-medium">{doneCount}/{ITEMS.length} done</span>
        </div>
        <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-700"
            style={{ width: `${(doneCount / ITEMS.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="space-y-2">
        {ITEMS.map((item, i) => {
          const done = !!flags[item.key];
          const isNext = i === nextIndex;
          const c = COLOR_MAP[item.color];
          const Icon = item.icon;

          const handleAction = () => {
            if (item.actionKey === "onNewProject") { onNewProject?.(); return; }
            if (item.actionRoute) navigate(item.actionRoute);
          };

          return (
            <div
              key={item.key}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl border transition-all ${
                done
                  ? "bg-emerald-500/5 border-emerald-500/10 opacity-60"
                  : isNext
                  ? "bg-white/3 border-white/10 ring-1 ring-primary/20"
                  : "bg-white/2 border-white/5"
              }`}
            >
              {/* Icon */}
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${done ? "bg-emerald-500/15" : c.bg}`}>
                {done
                  ? <Check className="w-4 h-4 text-emerald-400" />
                  : <Icon className={`w-4 h-4 ${c.icon}`} />
                }
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold leading-tight ${done ? "text-white/30 line-through" : "text-white/80"}`}>
                  {item.label}
                </p>
                {!done && <p className="text-white/25 text-xs mt-0.5">{item.sub}</p>}
              </div>

              {/* Action */}
              {!done && (item.actionKey || item.actionRoute) && (
                <button
                  onClick={handleAction}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex-shrink-0 ${c.pill}`}
                >
                  {isNext ? item.actionLabel : "→"}
                  {isNext && <ChevronRight className="w-3 h-3" />}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}