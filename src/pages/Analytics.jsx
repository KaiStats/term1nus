import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";
import { format, startOfMonth, subMonths } from "date-fns";

export default function Analytics() {
  const { data: requests } = useQuery({ queryKey: ["requests"], queryFn: () => base44.entities.Request.list("-created_date", 500) });
  const { data: changeOrders } = useQuery({ queryKey: ["all-change-orders"], queryFn: () => base44.entities.ChangeOrder.list("-created_date", 200) });
  const { data: clients } = useQuery({ queryKey: ["clients"], queryFn: () => base44.entities.Client.list() });
  const { data: projects } = useQuery({ queryKey: ["projects"], queryFn: () => base44.entities.Project.list() });

  const clientMap = useMemo(() => {
    const m = {}; (clients || []).forEach(c => { m[c.id] = c; }); return m;
  }, [clients]);

  const projectMap = useMemo(() => {
    const m = {}; (projects || []).forEach(p => { m[p.id] = p; }); return m;
  }, [projects]);

  // Monthly recovery chart (last 6 months)
  const monthlyData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const month = subMonths(now, 5 - i);
      const start = startOfMonth(month);
      const end = startOfMonth(subMonths(month, -1));
      const recovered = (changeOrders || [])
        .filter(co => co.status === "approved" && co.approved_at && new Date(co.approved_at) >= start && new Date(co.approved_at) < end)
        .reduce((s, co) => s + (co.additional_amount || 0), 0);
      return { month: format(month, "MMM"), recovered };
    });
  }, [changeOrders]);

  // Top creepy clients
  const clientCreep = useMemo(() => {
    const map = {};
    (requests || []).forEach(r => {
      const project = projectMap[r.project_id];
      if (!project?.client_id) return;
      const client = clientMap[project.client_id];
      if (!client) return;
      if (!map[client.id]) map[client.id] = { name: client.company || client.name, value: 0, count: 0 };
      map[client.id].value += r.estimated_value || 0;
      map[client.id].count++;
    });
    return Object.values(map).sort((a, b) => b.value - a.value).slice(0, 5);
  }, [requests, projectMap, clientMap]);

  // Approval rate
  const totalCOs = (changeOrders || []).length;
  const approvedCOs = (changeOrders || []).filter(co => co.status === "approved").length;
  const approvalRate = totalCOs > 0 ? Math.round((approvedCOs / totalCOs) * 100) : 0;

  // Source breakdown
  const sourceData = useMemo(() => {
    const map = {};
    (requests || []).forEach(r => {
      const src = r.source || "manual";
      map[src] = (map[src] || 0) + 1;
    });
    return Object.entries(map).map(([source, count]) => ({ source, count })).sort((a, b) => b.count - a.count);
  }, [requests]);

  const totalRecovered = (changeOrders || []).filter(co => co.status === "approved").reduce((s, co) => s + (co.additional_amount || 0), 0);
  const avgCreepPerProject = (projects || []).length > 0 ? Math.round(totalRecovered / (projects || []).length) : 0;

  const statCard = (label, value, sub, color = "text-white") => (
    <div className="bg-slate-900 border border-white/5 rounded-xl p-4">
      <p className={`font-extrabold text-2xl ${color}`}>{value}</p>
      <p className="text-white/60 text-sm font-medium mt-0.5">{label}</p>
      {sub && <p className="text-white/25 text-xs mt-0.5">{sub}</p>}
    </div>
  );

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6 space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-white font-extrabold text-2xl">Analytics</h1>
        <p className="text-white/30 text-sm mt-0.5">Your scope creep recovery at a glance</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {statCard("Total recovered", `$${totalRecovered.toLocaleString()}`, "All time", "text-emerald-400")}
        {statCard("Total requests", (requests || []).length, `${(requests || []).filter(r => r.ai_classification === "out_of_scope").length} out-of-scope`)}
        {statCard("Approval rate", `${approvalRate}%`, `${approvedCOs} of ${totalCOs} change orders`)}
        {statCard("Avg creep / project", `$${avgCreepPerProject.toLocaleString()}`, `Across ${(projects || []).length} projects`)}
      </div>

      {/* Monthly recovery chart */}
      <div className="bg-slate-900 border border-white/5 rounded-2xl p-5">
        <p className="text-white font-semibold text-sm mb-4">Monthly recovery (last 6 months)</p>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={monthlyData}>
            <XAxis dataKey="month" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
            <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", color: "#fff" }}
              formatter={v => [`$${v.toLocaleString()}`, "Recovered"]} />
            <Line type="monotone" dataKey="recovered" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))", r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Top creepy clients */}
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-5">
          <p className="text-white font-semibold text-sm mb-4">Top creep sources (by client)</p>
          {clientCreep.length === 0 ? (
            <p className="text-white/20 text-sm">No data yet</p>
          ) : (
            <div className="space-y-2">
              {clientCreep.map((c, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-white/20 text-xs w-4">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-white/70 text-xs truncate">{c.name}</p>
                      <p className="text-amber-400 text-xs font-semibold flex-shrink-0 ml-2">${c.value.toLocaleString()}</p>
                    </div>
                    <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-400/60 rounded-full" style={{ width: `${Math.min((c.value / (clientCreep[0]?.value || 1)) * 100, 100)}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Request sources */}
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-5">
          <p className="text-white font-semibold text-sm mb-4">Request sources</p>
          {sourceData.length === 0 ? (
            <p className="text-white/20 text-sm">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={sourceData} layout="vertical">
                <XAxis type="number" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="source" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
                <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", color: "#fff" }} />
                <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                  {sourceData.map((_, i) => <Cell key={i} fill={`rgba(99,102,241,${Math.max(0.2, 1 - i * 0.15)})`} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}