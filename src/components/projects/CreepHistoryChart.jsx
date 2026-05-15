import React from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceDot } from "recharts";
import { differenceInWeeks, addWeeks, format } from "date-fns";

export default function CreepHistoryChart({ project, requests }) {
  if (!project?.start_date) return null;

  const start = new Date(project.start_date);
  const outOfScopeRequests = (requests || [])
    .filter(r => r.ai_classification === "out_of_scope" || r.user_decision === "billed_extra")
    .sort((a, b) => new Date(a.created_date) - new Date(b.created_date));

  const totalWeeks = Math.max(differenceInWeeks(new Date(), start) + 1, 4);

  // Build cumulative data
  let cumulative = 0;
  const weeklyData = [];
  for (let w = 0; w <= totalWeeks; w++) {
    const weekEnd = addWeeks(start, w + 1);
    const events = outOfScopeRequests.filter(r => {
      const d = new Date(r.created_date);
      const weekStart = addWeeks(start, w);
      return d >= weekStart && d < weekEnd;
    });
    const weekValue = events.reduce((s, r) => s + (r.estimated_value || 0), 0);
    cumulative += weekValue;
    weeklyData.push({
      week: `W${w + 1}`,
      value: cumulative,
      events: events.length,
      label: events.length > 0 ? events[0].raw_text?.slice(0, 30) + "…" : null,
    });
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-slate-800 border border-white/10 rounded-xl px-3 py-2 shadow-xl">
        <p className="text-white/50 text-xs">{label}</p>
        <p className="text-emerald-400 font-bold text-sm">${payload[0].value?.toLocaleString()}</p>
        {payload[0].payload.label && (
          <p className="text-white/30 text-xs mt-1 max-w-[160px]">{payload[0].payload.label}</p>
        )}
      </div>
    );
  };

  const spikes = weeklyData.filter(d => d.events > 0);

  return (
    <div className="bg-slate-800/50 rounded-xl p-4">
      <p className="text-white/50 text-xs font-medium mb-4">Cumulative scope creep value over time</p>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={weeklyData}>
          <XAxis
            dataKey="week"
            tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={v => `$${v}`}
            width={50}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#34d399"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "#34d399" }}
          />
          {spikes.map((spike, i) => (
            <ReferenceDot
              key={i}
              x={spike.week}
              y={spike.value}
              r={4}
              fill="#f59e0b"
              stroke="#f59e0b"
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
      {spikes.length > 0 && (
        <p className="text-white/20 text-xs mt-2">🟡 Amber dots = scope creep events</p>
      )}
    </div>
  );
}