import React, { useState, useEffect, useRef } from "react";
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
import { SkeletonMetricCards } from "@/components/ui/SkeletonCard";
import WinConfetti from "@/components/ui/WinConfetti";
import WinCard from "@/components/ui/WinCard";
import AnimatedCounter from "@/components/ui/AnimatedCounter";
import { EmptyProjects } from "@/components/dashboard/EmptyStates";

const MILESTONE = 1000;

export default function Dashboard() {
  const outletCtx = useOutletContext() || {};
  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [winCardAmount, setWinCardAmount] = useState(null);
  const [confettiTrigger, setConfettiTrigger] = useState(false);
  const prevRecoveredRef = React.useRef(null);

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => base44.auth.me(),
  });

  const { data: projects, isLoading: loadingProjects, refetch: refetchProjects } = useQuery({
    queryKey: ["projects"],
    queryFn: () => base44.entities.Project.list("-created_date", 100),
    refetchInterval: 60000,
    staleTime: 30000,
  });

  const { data: requests, isLoading: loadingRequests, refetch: refetchRequests } = useQuery({
    queryKey: ["requests"],
    queryFn: () => base44.entities.Request.list("-created_date", 200),
    refetchInterval: 60000,
    staleTime: 30000,
  });

  const { data: changeOrders } = useQuery({
    queryKey: ["change-orders"],
    queryFn: () => base44.entities.ChangeOrder.list("-created_date", 200),
    refetchInterval: 60000,
    staleTime: 30000,
  });

  const { data: clients } = useQuery({
    queryKey: ["clients"],
    queryFn: () => base44.entities.Client.list(),
    staleTime: 60000,
  });

  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const approvedThisMonth = (changeOrders || []).filter(co => {
    if (co.status !== "approved" || !co.approved_at) return false;
    const d = new Date(co.approved_at);
    return d >= monthStart && d <= monthEnd;
  });
  const creepRecoveredMonth = approvedThisMonth.reduce((sum, co) => sum + (co.additional_amount || 0), 0);

  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
  const lastMonthTotal = (changeOrders || [])
    .filter(co => co.status === "approved" && co.approved_at)
    .filter(co => { const d = new Date(co.approved_at); return d >= lastMonthStart && d <= lastMonthEnd; })
    .reduce((sum, co) => sum + (co.additional_amount || 0), 0);
  const monthDelta = lastMonthTotal > 0 ? Math.round(((creepRecoveredMonth - lastMonthTotal) / lastMonthTotal) * 100) : null;

  const activeProjects = (projects || []).filter(p => p.status === "active");
  const uniqueClientIds = new Set(activeProjects.map(p => p.client_id).filter(Boolean));
  const totalContractValue = activeProjects.reduce((sum, p) => sum + (p.contract_amount || 0), 0);

  const pendingRequests = (requests || []).filter(r => r.user_decision === "pending");
  const outOfScope = pendingRequests.filter(r => r.ai_classification === "out_of_scope");

  const lifetimeRecovered = user?.total_creep_recovered || 0;

  // Detect $1k milestone crossing
  useEffect(() => {
    if (prevRecoveredRef.current === null) {
      prevRecoveredRef.current = lifetimeRecovered;
      return;
    }
    const prev = prevRecoveredRef.current;
    const prevMilestone = Math.floor(prev / MILESTONE);
    const newMilestone = Math.floor(lifetimeRecovered / MILESTONE);
    if (newMilestone > prevMilestone && lifetimeRecovered >= MILESTONE) {
      setConfettiTrigger(t => !t);
      setWinCardAmount(lifetimeRecovered);
    }
    prevRecoveredRef.current = lifetimeRecovered;
  }, [lifetimeRecovered]);

  const hasProjects = (projects || []).length > 0;
  const hasRequests = (requests || []).length > 0;
  const hasChangeOrders = (changeOrders || []).length > 0;
  const hasRecovered = lifetimeRecovered >= 500;
  const isNewUser = !hasProjects;
  const isLoading = loadingProjects && loadingRequests;

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6 space-y-6 max-w-7xl mx-auto">
      <WinConfetti trigger={confettiTrigger} />
      {winCardAmount && <WinCard amount={winCardAmount} onClose={() => setWinCardAmount(null)} />}

      {/* Greeting */}
      <div>
        <h1 className="text-white font-extrabold text-2xl md:text-3xl">
          {user?.full_name ? `Hey, ${user.full_name.split(" ")[0]} 👋` : "Dashboard"}
        </h1>
        <p className="text-white/40 text-sm mt-1">Here's your Terminus scope protection summary.</p>
      </div>

      {/* Metric cards — skeleton while loading */}
      {isLoading ? <SkeletonMetricCards /> : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <MetricCard
            icon={TrendingUp}
            label="Creep recovered (month)"
            value={<AnimatedCounter value={creepRecoveredMonth} prefix="$" />}
            subtext={monthDelta !== null ? `${monthDelta >= 0 ? "+" : ""}${monthDelta}% vs last month` : "First month — keep going!"}
            color="emerald"
          />
          <MetricCard
            icon={FolderOpen}
            label="Active projects"
            value={<AnimatedCounter value={activeProjects.length} />}
            subtext={`${uniqueClientIds.size} client${uniqueClientIds.size !== 1 ? "s" : ""}, $${totalContractValue.toLocaleString()} total`}
            color="indigo"
          />
          <MetricCard
            icon={Bell}
            label="Open requests"
            value={<AnimatedCounter value={pendingRequests.length} />}
            subtext={pendingRequests.length > 0 ? `${outOfScope.length} out-of-scope flagged` : "All caught up!"}
            color={pendingRequests.length > 0 ? "amber" : "gray"}
          />
          <MetricCard
            icon={ShieldCheck}
            label="Lifetime recovered"
            value={<AnimatedCounter value={lifetimeRecovered} prefix="$" />}
            subtext="Since you joined Terminus"
            color="emerald"
          />
        </div>
      )}

      {/* New user checklist */}
      {isNewUser && !isLoading && (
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
        <RecentAlerts requests={requests} projects={projects} onSelectRequest={() => {}} />
        <QuickActions
          onLogRequest={() => setQuickLogOpen(true)}
          onNewProject={() => setNewProjectOpen(true)}
          onSendChangeOrder={() => {}}
        />
      </div>

      {/* Active projects or empty state */}
      {!isLoading && (
        <div className="space-y-3">
          <h2 className="text-white font-semibold text-base">Active projects</h2>
          {activeProjects.length === 0
            ? <EmptyProjects onNewProject={() => setNewProjectOpen(true)} />
            : <ProjectsGrid projects={activeProjects} clients={clients} />}
        </div>
      )}

      {quickLogOpen && <QuickLogModal onClose={() => { setQuickLogOpen(false); refetchRequests(); }} />}
      {newProjectOpen && <NewProjectModal onClose={() => { setNewProjectOpen(false); refetchProjects(); }} />}
    </div>
  );
}