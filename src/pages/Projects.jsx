import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { Plus, FolderOpen } from "lucide-react";
import NewProjectModal from "@/components/projects/NewProjectModal";
import UpgradeModal from "@/components/common/UpgradeModal";

const STATUS_STYLES = {
  active: "bg-emerald-500/15 text-emerald-400",
  paused: "bg-amber-500/15 text-amber-400",
  completed: "bg-blue-500/15 text-blue-400",
  cancelled: "bg-red-500/15 text-red-400",
};

export default function Projects() {
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  const { data: user } = useQuery({ queryKey: ["me"], queryFn: () => base44.auth.me() });

  const { data: projects, isLoading, refetch } = useQuery({
    queryKey: ["all-projects"],
    queryFn: () => base44.entities.Project.list("-created_date", 50),
    staleTime: 30000,
  });

  const { data: clients } = useQuery({
    queryKey: ["clients"],
    queryFn: () => base44.entities.Client.list(),
    staleTime: 60000,
  });

  const clientMap = React.useMemo(() =>
    Object.fromEntries((clients || []).map(c => [c.id, c])), [clients]);

  const activeProjects = React.useMemo(() =>
    (projects || []).filter(p => p.status === "active").length, [projects]);
  const planLimits = { pawn: 1, knight: 5, queen: Infinity, free: 1 };
  const userPlan = user?.plan_tier || "free";
  const projectLimit = planLimits[userPlan] || 1;
  const atPlanLimit = projectLimit !== Infinity && activeProjects >= projectLimit;

  const handleNewProject = () => {
    if (atPlanLimit) {
      setUpgradeModalOpen(true);
      return;
    }
    setNewProjectOpen(true);
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white font-extrabold text-2xl">Projects</h1>
          <p className="text-white/40 text-sm mt-1">{(projects || []).length} total</p>
        </div>
        <button
          onClick={handleNewProject}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-slate-900 border border-white/5 rounded-xl p-5 animate-pulse h-24" />
          ))}
        </div>
      ) : (projects || []).length === 0 ? (
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
            <FolderOpen className="w-7 h-7 text-primary/50" />
          </div>
          <p className="text-white font-semibold">No projects yet</p>
          <p className="text-white/40 text-sm">Create your first project to get started.</p>
          <button
            onClick={handleNewProject}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary text-sm font-semibold transition-all"
          >
            + New Project
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {(projects || []).map(project => {
            const client = clientMap[project.client_id];
            return (
              <Link
                key={project.id}
                to={`/projects/detail?id=${project.id}`}
                className="block bg-slate-900 border border-white/5 hover:border-white/10 rounded-xl p-5 transition-all group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold group-hover:text-primary transition-colors truncate">{project.name}</p>
                    {client && <p className="text-white/40 text-sm mt-0.5">{client.name}{client.company ? ` · ${client.company}` : ""}</p>}
                    {project.description && <p className="text-white/30 text-sm mt-1 truncate">{project.description}</p>}
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-white font-semibold text-sm">${(project.contract_amount || 0).toLocaleString()}</span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_STYLES[project.status] || STATUS_STYLES.active}`}>
                      {project.status}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {newProjectOpen && <NewProjectModal onClose={() => { setNewProjectOpen(false); refetch(); }} />}
      {upgradeModalOpen && <UpgradeModal onClose={() => setUpgradeModalOpen(false)} reason={`Upgrade to Knight or Queen to protect more projects. You're limited to ${projectLimit} active project${projectLimit === 1 ? '' : 's'} on your current plan.`} />}
    </div>
  );
}