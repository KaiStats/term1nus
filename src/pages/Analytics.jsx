import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie } from "recharts";
import { format, startOfMonth, subMonths } from "date-fns";
import { TrendingUp, AlertTriangle, FileText, Shield } from "lucide-react";
import { SkeletonMetricCards } from "@/components/ui/SkeletonCard";

const CHART_TOOLTIP_STYLE = { background: "#1e293b", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", color: "#fff", fontSize: 12 };

export default function Analytics() {
  const { data: requests, isLoading: loadingRequests } = useQuery({ queryKey: ["requests"], queryFn: () => base44.entities.Request.list("-created_date", 500) });
  const { data: changeOrders, isLoading: loadingCOs } = useQuery({ queryKey: ["all-change-orders"], queryFn: () => base44.entities.ChangeOrder.list("-created_date", 200) });
  const { data: snapshots, isLoading: loadingSnapshots } = useQuery({ queryKey: ["scope-snapshots"], queryFn: () => base44.entities.ScopeSnapshot.list("-created_date", 200) });
  const { data: clients } = useQuery({ queryKey: ["clients"], queryFn: () => base44.entities.Client.list() });
  const { data: projects } = useQuery({ queryKey: ["projects"], queryFn: () => base44.entities.Project.list() });
  const { data: currentUser } = useQuery({ queryKey: ["me"], queryFn: () => base44.auth.me() });

  const isLoading = loadingRequests || loadingCOs || loadingSnapshots;

  const clientMap = useMemo(() => { const m = {}; (clients || []).forEach(c => { m[c.id] = c; }); return m; }, [clients]);
  const projectMap = useMemo(() => { const m = {}; (projects || []).forEach(p => { m[p.id] = p; }); return m; }, [projects]);

  // Last 6 months recovery
  const recoveryData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const month = subMonths(now, 5 - i);
      const start = startOfMonth(month);
      const end = startOfMonth(subMonths(month, -1));
      const recovered = (changeOrders || [])
        .filter(co => co.status === "approved" && co.approved_at && new Date(co.approved_at) >= start && new Date(co.approved_at) < end)
        .reduce((s, co) => s + (co.amount || co.additional_amount || 0), 0);
      return { month: format(month, "MMM"), recovered };
    });
  }, [changeOrders]);

  // Snapshots created per month
  const snapshotData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const month = subMonths(now, 5 - i);
      const start = startOfMonth(month);
      const end = startOfMonth(subMonths(month, -1));
      const count = (snapshots || []).filter(s => s.created_date && new Date(s.created_date) >= start && new Date(s.created_date) < end).length;
      const acked = (snapshots || []).filter(s => s.client_acknowledged && s.created_date && new Date(s.created_date) >= start && new Date(s.created_date) < end).length;
      return { month: format(month, "MMM"), created: count, acknowledged: acked };
    });
  }, [snapshots]);

  // Scope creep reasons
  const creepReasons = useMemo(() => {
    const map = {};
    (requests || [])
      .filter(r => r.ai_classification === "out_of_scope")
      .forEach(r => {
        const text = r.raw_text || "";
        let category = "Other";
        if (/design|style|color|font|ui|ux|visual|look/i.test(text)) category = "Design changes";
        else if (/add|new|feature|function|integrat/i.test(text)) category = "New features";
        else if (/content|copy|text|write|blog/i.test(text)) category = "Content requests";
        else if (/fix|bug|broken|error|issue/i.test(text)) category = "Bug fixes";
        else if (/timeline|deadline|rush|urgent|fast/i.test(text)) category = "Rush requests";
        map[category] = (map[category] || 0) + 1;
      });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5);
  }, [requests]);

  // Acknowledgment rate
  const totalSnaps = (snapshots || []).length;
  const ackedSnaps = (snapshots || []).filter(s => s.client_acknowledged).length;
  const ackRate = totalSnaps > 0 ? Math.round((ackedSnaps / totalSnaps) * 100) : 0;

  // Avg change order
  const approvedCOs = (changeOrders || []).filter(co => co.status === "approved");
  const avgCOAmount = approvedCOs.length > 0
    ? Math.round(approvedCOs.reduce((s, co) => s + (co.amount || co.additional_amount || 0), 0) / approvedCOs.length)
    : 0;

  const totalRecovered = currentUser?.total_recovered || 0;
  const totalCOs = (changeOrders || []).length;
  const approvalRate = totalCOs > 0 ? Math.round((approvedCOs.length / totalCOs) * 100) : 0;

  const COLORS = ["#6366f1", "#8b5cf6", "#f59e0b", "#10b981", "#ef4444"];

  const statCard = (Icon, label, value, sub, color = "text-white") => (
    <div className="bg-slate-900 border border-white/5 rounded-xl p-4 flex items-start gap-3">
      <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
        <Icon className={`w-4.5 h-4.5 ${color}`} />
      </div>
      <div>
        <p className={`font-extrabold text-2xl leading-tight ${color}`}>{value}</p>
        <p className="text-white/60 text-sm font-medium">{label}</p>
        {sub && <p className="text-white/25 text-xs mt-0.5">{sub}</p>}
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 pb-24 md:pb-6 space-y-6 max-w-6xl mx-auto">
        <div>
          <h1 className="text-white font-extrabold text-2xl">Analytics</h1>
          <p className="text-white/30 text-sm mt-0.5">Scope protection and revenue recovery at a glance</p>
        </div>
        <SkeletonMetricCards />
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-slate-900 border border-white/5 rounded-2xl p-5 h-56 animate-pulse" />
          <div className="bg-slate-900 border border-white/5 rounded-2xl p-5 h-56 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-white font-extrabold text-2xl">Analytics</h1>
        <p className="text-white/30 text-sm mt-0.5">Scope protection and revenue recovery at a glance</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {statCard(TrendingUp, "Total recovered", `$${totalRecovered.toLocaleString()}`, "All time", "text-emerald-400")}
        {statCard(AlertTriangle, "Requests logged", (requests || []).length, `${(requests || []).filter(r => r.ai_classification === "out_of_scope").length} out-of-scope`)}
        {statCard(FileText, "Avg change order", `$${avgCOAmount.toLocaleString()}`, `${approvalRate}% approval rate`, "text-amber-400")}
        {statCard(Shield, "Snapshot ack rate", `${ackRate}%`, `${ackedSnaps} of ${totalSnaps} acknowledged`, "text-primary")}
      </div>

      {/* Recovery + Snapshots charts */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-5">
          <p className="text-white font-semibold text-sm mb-4">Monthly recovery (last 6 months)</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={recoveryData}>
              <XAxis dataKey="month" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={v => [`$${v.toLocaleString()}`, "Recovered"]} />
              <Line type="monotone" dataKey="recovered" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ fill: "hsl(var(--primary))", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-900 border border-white/5 rounded-2xl p-5">
          <p className="text-white font-semibold text-sm mb-4">Scope snapshots created vs acknowledged</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={snapshotData} barGap={2}>
              <XAxis dataKey="month" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
              <Bar dataKey="created" name="Created" fill="rgba(99,102,241,0.4)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="acknowledged" name="Acknowledged" fill="rgba(16,185,129,0.6)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Creep reasons */}
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-5">
          <p className="text-white font-semibold text-sm mb-4">Top reasons for scope creep</p>
          {creepReasons.length === 0 ? (
            <p className="text-white/20 text-sm">No out-of-scope requests yet</p>
          ) : (
            <div className="space-y-3">
              {creepReasons.map((r, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-white/70 text-xs">{r.name}</p>
                    <p className="text-white/50 text-xs font-semibold">{r.value}</p>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${Math.min((r.value / (creepReasons[0]?.value || 1)) * 100, 100)}%`, background: COLORS[i % COLORS.length] }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Change order outcomes */}
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-5">
          <p className="text-white font-semibold text-sm mb-4">Change order outcomes</p>
          {totalCOs === 0 ? (
            <p className="text-white/20 text-sm">No change orders yet</p>
          ) : (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width={140} height={140}>
                <PieChart>
                  <Pie
                    data={[
                      { name: "Approved", value: approvedCOs.length },
                      { name: "Sent", value: (changeOrders || []).filter(co => co.status === "sent").length },
                      { name: "Draft", value: (changeOrders || []).filter(co => co.status === "draft").length },
                      { name: "Rejected", value: (changeOrders || []).filter(co => co.status === "rejected").length },
                    ].filter(d => d.value > 0)}
                    cx="50%" cy="50%" innerRadius={40} outerRadius={65}
                    dataKey="value" paddingAngle={2}
                  >
                    {["#10b981", "#6366f1", "#6b7280", "#ef4444"].map((color, i) => (
                      <Cell key={i} fill={color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 flex-1">
                {[
                  { label: "Approved", color: "bg-emerald-400", count: approvedCOs.length },
                  { label: "Sent / Pending", color: "bg-primary", count: (changeOrders || []).filter(co => co.status === "sent").length },
                  { label: "Draft", color: "bg-white/20", count: (changeOrders || []).filter(co => co.status === "draft").length },
                  { label: "Rejected", color: "bg-red-400", count: (changeOrders || []).filter(co => co.status === "rejected").length },
                ].map(s => (
                  <div key={s.label} className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${s.color}`} />
                    <p className="text-white/50 text-xs flex-1">{s.label}</p>
                    <p className="text-white/60 text-xs font-semibold">{s.count}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}