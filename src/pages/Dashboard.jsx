import React, { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { ShieldCheck, ThumbsUp, AlertCircle, TrendingUp } from "lucide-react";
import { startOfMonth, endOfMonth } from "date-fns";
import MetricCard from "@/components/dashboard/MetricCard";
import ScopeSnapshotPanel from "@/components/dashboard/ScopeSnapshotPanel";
import IncomingRequestsPanel from "@/components/dashboard/IncomingRequestsPanel";
import QuickActions from "@/components/dashboard/QuickActions";
import ProjectsGrid from "@/components/dashboard/ProjectsGrid";
import UnprotectedBanner from "@/components/dashboard/UnprotectedBanner";
import QuickLogModal from "@/components/requests/QuickLogModal";
import NewProjectModal from "@/components/projects/NewProjectModal";
import { SkeletonMetricCards } from "@/components/ui/SkeletonCard";
import WinConfetti from "@/components/ui/WinConfetti";
import WinCard from "@/components/ui/WinCard";
import WinShareCard from "@/components/ui/WinShareCard";
import AnimatedCounter from "@/components/ui/AnimatedCounter";
import { EmptyProjects } from "@/components/dashboard/EmptyStates";
import SnapshotReminderBanner from "@/components/dashboard/SnapshotReminderBanner";
import NewUserChecklist from "@/components/dashboard/NewUserChecklist";
import PullToRefresh from "@/components/ui/PullToRefresh";
import InstallBanner from "@/components/pwa/InstallBanner";
import ScopeHealthScore from "@/components/dashboard/ScopeHealthScore";
import GithubPRsPanel from "@/components/dashboard/GithubPRsPanel";

const MILESTONE = 1000;

export default function Dashboard() {
  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [winCardAmount, setWinCardAmount] = useState(null);
  const [confettiTrigger, setConfettiTrigger] = useState(false);
  const [showShareCard, setShowShareCard] = useState(false);
  const prevRecoveredRef = useRef(null);

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => base44.auth.me(),
  });

  // Redirect to onboarding if not completed — only once user is fully loaded
  React.useEffect(() => {
    if (user !== undefined && user !== null && !user.onboarding_complete) {
      window.location.href = "/onboarding";
    }
  }, [user]);

  const { data: projects, isLoading: loadingProjects, refetch: refetchProjects } = useQuery({
    queryKey: ["projects"],
    queryFn: () => base44.entities.Project.list("-created_date", 100),
    refetchInterval: 60000,
    staleTime: 30000,
  });

  const { data: snapshots, isLoading: loadingSnapshots } = useQuery({
    queryKey: ["scope-snapshots"],
    queryFn: () => base44.entities.ScopeSnapshot.list("-created_date", 200),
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
    staleTime: 30000,
  });

  const { data: clients } = useQuery({
    queryKey: ["clients"],
    queryFn: () => base44.entities.Client.list(),
    staleTime: 60000,
  });

  const now = React.useMemo(() => new Date(), []);
  const monthStart = React.useMemo(() => startOfMonth(now), [now]);
  const monthEnd = React.useMemo(() => endOfMonth(now), [now]);

  // --- Metric calculations (memoized) ---
  const activeProjects = React.useMemo(() =>
    (projects || []).filter(p => p.status === "active"), [projects]);

  const snapshotProjectIds = React.useMemo(() =>
    new Set((snapshots || []).map(s => s.project_id)), [snapshots]);

  const projectsWithSnapshot = React.useMemo(() =>
    activeProjects.filter(p => snapshotProjectIds.has(p.id)), [activeProjects, snapshotProjectIds]);

  const snapshotsSentThisMonth = React.useMemo(() =>
    (snapshots || []).filter(s => {
      if (!s.created_date) return false;
      const d = new Date(s.created_date);
      return d >= monthStart && d <= monthEnd;
    }).length, [snapshots, monthStart, monthEnd]);

  const allProtected = React.useMemo(() =>
    activeProjects.length > 0 && projectsWithSnapshot.length === activeProjects.length,
    [activeProjects, projectsWithSnapshot]);

  const acknowledgedCount = React.useMemo(() =>
    (snapshots || []).filter(s => s.client_acknowledged).length, [snapshots]);

  const totalSnapshots = (snapshots || []).length;
  const ackPct = totalSnapshots > 0 ? Math.round((acknowledgedCount / totalSnapshots) * 100) : 0;

  const outOfScopeThisMonth = React.useMemo(() =>
    (requests || []).filter(r => {
      if (r.ai_classification !== "out_of_scope") return false;
      if (!r.created_date) return false;
      const d = new Date(r.created_date);
      return d >= monthStart && d <= monthEnd;
    }).length, [requests, monthStart, monthEnd]);

  const lifetimeRecovered = user?.total_recovered || user?.total_creep_recovered || 0;

  const unprotectedCount = React.useMemo(() =>
    activeProjects.filter(p => !snapshotProjectIds.has(p.id)).length,
    [activeProjects, snapshotProjectIds]);

  // Milestone confetti
  useEffect(() => {
    if (prevRecoveredRef.current === null) {
      prevRecoveredRef.current = lifetimeRecovered;
      return;
    }
    const prev = prevRecoveredRef.current;
    if (Math.floor(lifetimeRecovered / MILESTONE) > Math.floor(prev / MILESTONE) && lifetimeRecovered >= MILESTONE) {
      setConfettiTrigger(t => !t);
      setWinCardAmount(lifetimeRecovered);
    }
    // Show viral share card when user crosses $500
    if (prev < 500 && lifetimeRecovered >= 500) {
      setShowShareCard(true);
    }
    prevRecoveredRef.current = lifetimeRecovered;
  }, [lifetimeRecovered]);

  const isLoading = loadingProjects || loadingSnapshots || loadingRequests;

  const handleRefresh = React.useCallback(async () => {
    await Promise.all([refetchProjects(), refetchRequests()]);
  }, [refetchProjects, refetchRequests]);

  return (
    <>
    <PullToRefresh onRefresh={handleRefresh}>
    <div className="p-4 md:p-6 pb-24 md:pb-6 space-y-5 max-w-7xl mx-auto">
      <WinConfetti trigger={confettiTrigger} />
      {winCardAmount && <WinCard amount={winCardAmount} onClose={() => setWinCardAmount(null)} />}
      {showShareCard && <WinShareCard amount={lifetimeRecovered} onClose={() => setShowShareCard(false)} />}

      {/* Greeting */}
      <div>
        <h1 className="text-white font-extrabold text-2xl md:text-3xl">
          {user?.full_name ? `Hey, ${user.full_name.split(" ")[0]} 👋` : "Dashboard"}
        </h1>
        <p className="text-white/40 text-sm mt-1">Your scope protection at a glance.</p>
      </div>

      {/* New user checklist — shown until all 4 steps done */}
      {!isLoading && (projects || []).length < 3 && (
        <NewUserChecklist
          hasProjects={(projects || []).length > 0}
          hasSnapshots={(snapshots || []).length > 0}
          hasRequests={(requests || []).length > 0}
          hasChangeOrders={(changeOrders || []).length > 0}
          hasRecovered={lifetimeRecovered >= 500}
          onNewProject={() => setNewProjectOpen(true)}
          onLogRequest={() => setQuickLogOpen(true)}
        />
      )}

      {/* Snapshot reminder banners */}
      {!isLoading && snapshots && (
        <SnapshotReminderBanner
          snapshots={snapshots}
          projects={projects}
          clients={clients}
        />
      )}

      {/* Unprotected projects warning banner */}
      {!isLoading && unprotectedCount > 0 && (
        <UnprotectedBanner
          count={unprotectedCount}
          onNewSnapshot={() => { window.location.assign("/scope-snapshots"); }}
        />
      )}

      {/* Metric cards */}
      {isLoading ? <SkeletonMetricCards /> : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <MetricCard
            icon={ShieldCheck}
            label="Projects with Snapshots Sent"
            value={<AnimatedCounter value={projectsWithSnapshot.length} />}
            subtext={`${snapshotsSentThisMonth} snapshot${snapshotsSentThisMonth !== 1 ? "s" : ""} sent this month`}
            color={allProtected ? "emerald" : "amber"}
          />
          <MetricCard
            icon={ThumbsUp}
            label="Clients Who Acknowledged"
            value={<AnimatedCounter value={acknowledgedCount} />}
            subtext={`${ackPct}% of clients confirmed scope`}
            color="emerald"
          />
          <MetricCard
            icon={AlertCircle}
            label="Disputed Items Flagged"
            value={<AnimatedCounter value={outOfScopeThisMonth} />}
            subtext="This month"
            color={outOfScopeThisMonth > 0 ? "amber" : "gray"}
          />
          <MetricCard
            icon={TrendingUp}
            label="Total Recovered"
            value={<AnimatedCounter value={lifetimeRecovered} prefix="$" />}
            subtext="Via change orders from scope snapshots"
            color="emerald"
          />
        </div>
      )}

      {/* Quick actions */}
      <QuickActions
        onLogRequest={() => setQuickLogOpen(true)}
        onNewProject={() => setNewProjectOpen(true)}
        onSendChangeOrder={() => window.location.assign("/change-orders")}
      />

      {/* Scope Health Score */}
      {!isLoading && (projects || []).length > 0 && (
        <ScopeHealthScore
          projects={projects}
          snapshots={snapshots}
          changeOrders={changeOrders}
          requests={requests}
        />
      )}

      {/* Middle panels: Scope Snapshots + Incoming Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ScopeSnapshotPanel
          snapshots={snapshots}
          projects={projects}
          clients={clients}
        />
        <IncomingRequestsPanel
          requests={requests}
          projects={projects}
        />
      </div>

      {/* GitHub Pull Requests */}
      <GithubPRsPanel />

      {/* Active projects grid */}
      {!isLoading && (
        <div className="space-y-3">
          <h2 className="text-white font-semibold text-base">Your active projects</h2>
          {activeProjects.length === 0
            ? <EmptyProjects onNewProject={() => setNewProjectOpen(true)} hasProjects={(projects || []).length > 0} />
            : (
              <ProjectsGrid
                projects={activeProjects}
                clients={clients}
                snapshots={snapshots}
                requests={requests}
              />
            )
          }
        </div>
      )}

      {quickLogOpen && <QuickLogModal onClose={() => { setQuickLogOpen(false); refetchRequests(); }} />}
      {newProjectOpen && <NewProjectModal onClose={() => { setNewProjectOpen(false); refetchProjects(); }} />}
    </div>
    </PullToRefresh>
    <InstallBanner snapshotCount={(snapshots || []).length} />
    </>
  );
}