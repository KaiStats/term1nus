import React from "react";

export default function MetricCard({ icon: Icon, label, value, subtext, color }) {
  const colorMap = {
    emerald: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
    indigo: "bg-indigo-500/15 text-indigo-400 border-indigo-500/20",
    amber: "bg-amber-500/15 text-amber-400 border-amber-500/20",
    gray: "bg-white/5 text-white/30 border-white/10",
  };

  const iconBg = {
    emerald: "bg-emerald-500/20",
    indigo: "bg-indigo-500/20",
    amber: "bg-amber-500/20",
    gray: "bg-white/10",
  };

  const valueColor = {
    emerald: "text-emerald-400",
    indigo: "text-indigo-400",
    amber: "text-amber-400",
    gray: "text-white/30",
  };

  return (
    <div className={`rounded-2xl border p-5 flex flex-col gap-3 bg-slate-900 ${colorMap[color]}`}>
      <div className="flex items-center justify-between">
        <span className="text-white/50 text-sm font-medium">{label}</span>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${iconBg[color]}`}>
          <Icon className={`w-4.5 h-4.5 ${valueColor[color]}`} style={{ width: "18px", height: "18px" }} />
        </div>
      </div>
      <div>
        <p className={`text-3xl font-extrabold ${valueColor[color]}`}>{value}</p>
        <p className="text-white/40 text-xs mt-1">{subtext}</p>
      </div>
    </div>
  );
}