import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck, ShieldAlert, Clock, CheckCircle2,
  Send, Loader2, ArrowRight, FolderOpen
} from "lucide-react";
import { differenceInDays } from "date-fns";
import { base44 } from "@/api/base44Client";

const SNAP_STATUS = {
  unprotected: {
    label: "Unprotected",
    icon: ShieldAlert,
    pill: "bg-red-500/10 border-red-500/20 text-red-400",
    dot: "bg-red-400",
    canRemind: false,
  },
  ready: {
    label: "Snapshot Ready — Not Sent",
    icon: ShieldAlert,
    pill: "bg-amber-500/10 border-amber-500/20 text-amber-400",
    dot: "bg-amber-400",
    canRemind: false,
  },
  pending: {
    label: "Pending Acknowledgment",
    icon: Clock,
    pill: "bg-slate-700/60 border-white/10 text-white/50",
    dot: "bg-white/30",
    canRemind: true,
  },
  acknowledged: {
    label: "Acknowledged",
    icon: CheckCircle2,
    pill: "bg-blue-500/10 border-blue-500/20 text-blue-400",
    dot: "bg-blue-400",
    canRemind: false,
  },
  signed: {
    label: "Signed",
    icon: ShieldCheck,
    pill: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
    dot: "bg-emerald-400",
    canRemind: false,
  },
  changes_requested: {
    label: "Changes Requested",
    icon: ShieldAlert,
    pill: "bg-orange-500/10 border-orange-500/20 text-orange-400",
    dot: "bg-orange-400",
    canRemind: false,
  },
};

function getSnapshotStatus(project, snapshotMap, requests) {
  const snap = snapshotMap[project.id];
  if (!snap) return "unprotected";
  // If there are recent out-of-scope requests, surface "changes requested"
  const recentOutOfScope = (requests || []).some(
    r => r.project_id === project.id &&
      r.ai_classification === "out_of_scope" &&
      r.user_decision === "pending"
  );
  if (recentOutOfScope) return "changes_requested";
  if (snap.client_signed) return "signed";
  if (snap.client_acknowledged) return "acknowledged";
  if (snap.client_signature_requested) return "pending";
  return "ready";
}

function ReminderButton({ snap, project, clients }) {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const clientMap = Object.fromEntries((clients || []).map(c => [c.id, c]));
  const client = project ? clientMap[project.client_id] : null;

  if (!client?.email) return null;

  const daysSinceSent = snap?.created_date
    ? differenceInDays(new Date(), new Date(snap.created_date))
    : 0;

  if (sent) {
    return (
      <span className="flex items-center gap-1 text-emerald-400 text-xs font-semibold">
        <CheckCircle2 className="w-3 h-3" /> Sent
      </span>
    );
  }

  const handleRemind = async (e) => {
    e.stopPropagation();
    setSending(true);
    try {
      await base44.integrations.Core.SendEmail({
        to: client.email,
        subject: `Reminder: Please acknowledge the scope snapshot for ${project?.name || "your project"}`,
        body: `Hi ${client.name || "there"},\n\nJust a quick reminder — I sent you a scope snapshot for ${project?.name || "our project"} and haven't heard back yet.\n\nCould you take a moment to review and acknowledge it?\n\nThank you!`,
        from_name: "Term1nus",
      });
      setSent(true);
    } catch (_) {}
    setSending(false);
  };

  return (
    <button
      onClick={handleRemind}
      disabled={sending}
      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 text-xs font-semibold transition-all disabled:opacity-50 flex-shrink-0"
      title={`Send reminder to ${client.name} (${daysSinceSent}d ago)`}
    >
      {sending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
      <span className="hidden sm:inline">Remind</span>
    </button>
  );
}

export default function ProjectsGrid({ projects, clients, snapshots, requests }) {
  const navigate = useNavigate();
  const clientMap = Object.fromEntries((clients || []).map(c => [c.id, c]));

  // Map project_id → latest snapshot
  const snapshotMap = {};
  (snapshots || []).forEach(s => {
    if (!snapshotMap[s.project_id] || new Date(s.created_date) > new Date(snapshotMap[s.project_id].created_date)) {
      snapshotMap[s.project_id] = s;
    }
  });

  if (!projects || projects.length === 0) {
    return (
      <div className="bg-slate-900 border border-white/5 rounded-2xl p-8 text-center">
        <FolderOpen className="w-8 h-8 text-white/15 mx-auto mb-3" />
        <p className="text-white/50 text-sm font-medium mb-1">No active projects yet</p>
        <p className="text-white/30 text-xs">Add your first project to start tracking scope.</p>
      </div>
    );
  }

  // Sort: changes_requested first, then unprotected, then pending, then rest
  const ORDER = ["changes_requested", "unprotected", "pending", "ready", "acknowledged", "signed"];
  const sorted = [...projects].sort((a, b) => {
    const ia = ORDER.indexOf(getSnapshotStatus(a, snapshotMap, requests));
    const ib = ORDER.indexOf(getSnapshotStatus(b, snapshotMap, requests));
    return ia - ib;
  });

  return (
    <div className="bg-slate-900 border border-white/5 rounded-2xl overflow-hidden">
      {/* Column headers */}
      <div className="hidden sm:grid grid-cols-[1fr_auto_auto_auto] gap-4 items-center px-5 py-2.5 border-b border-white/5">
        <span className="text-white/25 text-xs font-semibold uppercase tracking-wide">Project</span>
        <span className="text-white/25 text-xs font-semibold uppercase tracking-wide w-32 text-center">Status</span>
        <span className="text-white/25 text-xs font-semibold uppercase tracking-wide w-20 text-right">Value</span>
        <span className="text-white/25 text-xs font-semibold uppercase tracking-wide w-20 text-right">Action</span>
      </div>

      <div className="divide-y divide-white/5">
        {sorted.map(project => {
          const client = clientMap[project.client_id];
          const statusKey = getSnapshotStatus(project, snapshotMap, requests);
          const status = SNAP_STATUS[statusKey];
          const StatusIcon = status.icon;
          const snap = snapshotMap[project.id];

          return (
            <div
              key={project.id}
              onClick={() => navigate(`/projects/detail?id=${project.id}`)}
              className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_auto_auto] gap-3 sm:gap-4 items-center px-5 py-4 hover:bg-slate-800/50 cursor-pointer transition-colors group"
            >
              {/* Project name + client */}
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${status.dot}`} />
                  <p className="text-white font-semibold text-sm truncate group-hover:text-primary transition-colors">
                    {project.name}
                  </p>
                </div>
                {client && (
                  <p className="text-white/35 text-xs mt-0.5 ml-4 truncate">
                    {client.company || client.name}
                  </p>
                )}
                {/* Mobile: status pill inline */}
                <div className="sm:hidden mt-2 ml-4">
                  <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border font-medium ${status.pill}`}>
                    <StatusIcon style={{ width: "10px", height: "10px" }} />
                    {status.label}
                  </span>
                </div>
              </div>

              {/* Status pill — desktop */}
              <div className="hidden sm:flex justify-center w-32">
                <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium ${status.pill}`}>
                  <StatusIcon style={{ width: "10px", height: "10px" }} />
                  {status.label}
                </span>
              </div>

              {/* Contract value — desktop */}
              <div className="hidden sm:flex justify-end w-20">
                <span className="text-white/50 text-sm font-semibold">
                  ${(project.contract_amount || 0).toLocaleString()}
                </span>
              </div>

              {/* Action: reminder button or arrow */}
              <div className="flex justify-end items-center gap-2 w-20" onClick={e => e.stopPropagation()}>
                {status.canRemind && snap ? (
                  <ReminderButton snap={snap} project={project} clients={clients} />
                ) : (
                  <ArrowRight className="w-4 h-4 text-white/15 group-hover:text-white/40 transition-colors" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}