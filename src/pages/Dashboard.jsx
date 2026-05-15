import React, { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { TrendingUp, FolderOpen, Bell, ShieldCheck } from "lucide-react";
import { startOfMonth, endOfMonth } from "date-fns";
import MetricCard from "@/components/dashboard/MetricCard";
import RecentAlerts from "@/components/dashboard/RecentAlerts";
import QuickActions from "@/components/dashboard/QuickActions";
import ProjectsGrid from "@/components/dashboard/ProjectsGrid";
import NewUserChecklist from "@/components/dashboard/NewUserChecklist";
import QuickLogModal from "@/components/requests/QuickLogModal";
import NewProjectModal from "@/components/projects/NewProjectModal";

export default function Dashboard() {
  const outletCtx = useOutletContext() || {};
  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const [newProjectOpen, setNewProjectOpen] = useState(false);

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => base44.auth.me(),
  });

  const { data: projects, refetch: refetchProjects } = useQuery({
    queryKey: ["projects"],
    queryFn: () => base44.entities.Project.list("-created_date", 100),
    refetchInterval: 60000,
  });

  const { data: requests, refetch: refetchRequests } = useQuery({
    queryKey: ["requests"],
    queryFn: () => base44.entities.Request.list("-created_date", 200),
    refetchInterval: 60000,
  });

  const { data: changeOrders } = useQuery({
    queryKey: ["change-orders"],
    queryFn: () => base44.entities.ChangeOrder.list("-created_date", 200),
    refetchInterval: 60000,
  });

  const { data: clients } = useQuery({
    queryKey: ["clients"],
    queryFn: () => base44.entities.Client.list(),
    refetchInterval: 60000,
  });

  // Derived metrics
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const approvedThisMonth = (changeOrders || []).filter(co => {
    if (co.status !== "approved") return false;
    if (!co.approved_at) return false;
    const d = new Date(co.approved_at);
    return d >= monthStart && d <= monthEnd;
  });
  const creepRecoveredMonth = approvedThisMonth.reduce((sum, co) => sum + (co.additional_amount || 0), 0);

  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
  const approvedLastMonth = (changeOrders || []).filter(co => {
    if (co.status !== "approved") return false;
    if (!co.approved_at) return false;
    const d = new Date(co.approved_at);
    return d >= lastMonthStart && d <= lastMonthEnd;
  });
  const lastMonthTotal = approvedLastMonth.reduce((sum, co) => sum + (co.additional_amount || 0), 0);
  const monthDelta = lastMonthTotal > 0
    ? Math.round(((creepRecoveredMonth - lastMonthTotal) / lastMonthTotal) * 100)
    : null;

  const activeProjects = (projects || []).filter(p => p.status === "active");
  const uniqueClientIds = new Set(activeProjects.map(p => p.client_id).filter(Boolean));
  const totalContractValue = activeProjects.reduce((sum, p) => sum + (p.contract_amount || 0), 0);

  const pendingRequests = (requests || []).filter(r => r.user_decision === "pending");
  const outOfScope = pendingRequests.filter(r => r.ai_classification === "out_of_scope");

  const lifetimeRecovered = user?.total_creep_recovered || 0;

  const hasProjects = (projects || []).length > 0;
  const hasRequests = (requests || []).length > 0;
  const hasChangeOrders = (changeOrders || []).length > 0;
  const hasRecovered = lifetimeRecovered >= 500;
  const isNewUser = !hasProjects;

  const openCreepThisMonth = approvedThisMonth.length === 0 && (changeOrders || []).filter(co => {
    if (!co.created_date) return false;
    const d = new Date(co.created_date);
    return d >= monthStart && d <= monthEnd;
  }).length > 0;

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6 space-y-6 max-w-7xl mx-auto">
      {/* Greeting */}
      <div>
        <h1 className="text-white font-extrabold text-2xl md:text-3xl">
          {user?.full_name ? `Hey, ${user.full_name.split(" ")[0]} 👋` : "Dashboard"}
        </h1>
        <p className="text-white/40 text-sm mt-1">Here's your scope protection summary.</p>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <MetricCard
          icon={TrendingUp}
          label="Creep recovered (month)"
          value={`$${creepRecoveredMonth.toLocaleString()}`}
          subtext={monthDelta !== null
            ? `${monthDelta >= 0 ? "+" : ""}${monthDelta}% vs last month`
            : "First month — keep going!"}
          color="emerald"
        />
        <MetricCard
          icon={FolderOpen}
          label="Active projects"
          value={activeProjects.length}
          subtext={`${uniqueClientIds.size} client${uniqueClientIds.size !== 1 ? "s" : ""}, $${totalContractValue.toLocaleString()} total`}
          color="indigo"
        />
        <MetricCard
          icon={Bell}
          label="Open requests"
          value={pendingRequests.length}
          subtext={pendingRequests.length > 0
            ? `${outOfScope.length} out-of-scope, ${pendingRequests.length - outOfScope.length} awaiting review`
            : "All caught up!"}
          color={pendingRequests.length > 0 ? "amber" : "gray"}
        />
        <MetricCard
          icon={ShieldCheck}
          label="Lifetime recovered"
          value={`$${lifetimeRecovered.toLocaleString()}`}
          subtext="Since you joined ScopeGuard"
          color="emerald"
        />
      </div>

      {/* New user checklist */}
      {isNewUser && (
        <NewUserChecklist
          hasProjects={hasProjects}
          hasRequests={hasRequests}
          hasChangeOrders={hasChangeOrders}
          hasRecovered={hasRecovered}
          onLogRequest={() => setQuickLogOpen(true)}
          onNewProject={() => setNewProjectOpen(true)}
        />
      )}

      {/* Middle panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <RecentAlerts
          requests={requests}
          projects={projects}
          onSelectRequest={() => {}}
        />
        <QuickActions
          onLogRequest={() => setQuickLogOpen(true)}
          onNewProject={() => setNewProjectOpen(true)}
          onSendChangeOrder={() => {}}
        />
      </div>

      {/* Active projects */}
      {!isNewUser && (
        <div className="space-y-3">
          <h2 className="text-white font-semibold text-base">Active projects</h2>
          <ProjectsGrid projects={activeProjects} clients={clients} />
        </div>
      )}

      {quickLogOpen && (
        <QuickLogModal
          onClose={() => { setQuickLogOpen(false); refetchRequests(); }}
        />
      )}
      {newProjectOpen && (
        <NewProjectModal
          onClose={() => { setNewProjectOpen(false); refetchProjects(); }}
        />
      )}
    </div>
  );
}