import React from "react";
import { FolderOpen, Bell, FileText, Receipt, Shield, ChevronRight, Camera, Send } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";

// Steps shown in the empty projects state to guide first-timers
const FIRST_TIME_STEPS = [
  { icon: FolderOpen, label: "Create a project", done: false },
  { icon: Camera,     label: "Add a Scope Snapshot", done: false },
  { icon: Send,       label: "Send it to your client", done: false },
];

export function EmptyProjects({ onNewProject, hasProjects }) {
  // If user has been here before (projects existed but no active ones), show simpler state
  if (hasProjects) {
    return (
      <div className="bg-slate-900 border border-white/5 rounded-2xl p-10 text-center space-y-4">
        <FolderOpen className="w-8 h-8 text-white/15 mx-auto" />
        <div>
          <p className="text-white font-semibold text-base">No active projects</p>
          <p className="text-white/40 text-sm mt-1">All your projects are completed or paused.</p>
        </div>
        {onNewProject && (
          <button onClick={onNewProject}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary text-sm font-semibold transition-all">
            + New project
          </button>
        )}
      </div>
    );
  }

  // First-time user — full guided experience
  return (
    <div className="bg-slate-900 border border-primary/20 rounded-2xl overflow-hidden">
      {/* Hero banner */}
      <div className="bg-gradient-to-r from-primary/20 to-secondary/10 border-b border-white/5 px-6 py-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-primary/25 flex items-center justify-center flex-shrink-0">
          <Shield className="w-6 h-6 text-primary" />
        </div>
        <div>
          <p className="text-white font-bold text-base">Protect your first project in 2 minutes</p>
          <p className="text-white/50 text-sm mt-0.5">Set up scope protection before your next client asks for "just one more thing."</p>
        </div>
      </div>

      {/* Steps */}
      <div className="px-6 py-5 space-y-3">
        {FIRST_TIME_STEPS.map(({ icon: Icon, label }, i) => (
          <div key={label} className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
              <span className="text-primary text-xs font-bold">{i + 1}</span>
            </div>
            <Icon className="w-4 h-4 text-white/30" />
            <span className="text-white/60 text-sm">{label}</span>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="px-6 pb-6">
        <button
          onClick={onNewProject}
          className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-semibold rounded-xl py-3 text-sm transition-all"
        >
          Start with your first project
          <ChevronRight className="w-4 h-4" />
        </button>
        <p className="text-white/20 text-xs text-center mt-2">Takes under 2 minutes · No credit card needed</p>
      </div>
    </div>
  );
}

export function EmptyRequests({ onLog }) {
  return (
    <div className="bg-slate-900 border border-white/5 rounded-2xl p-10 text-center space-y-4">
      <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center mx-auto">
        <Bell className="w-7 h-7 text-amber-500/50" />
      </div>
      <div>
        <p className="text-white font-semibold text-base">No requests logged yet</p>
        <p className="text-white/40 text-sm mt-1 max-w-sm mx-auto">
          Forward client emails, paste a message, or use voice notes — Term1nus classifies it in seconds.
        </p>
      </div>
      {onLog && (
        <button onClick={onLog}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/20 text-amber-400 text-sm font-semibold transition-all">
          Log your first request
        </button>
      )}
    </div>
  );
}

export function EmptyChangeOrders({ onLogRequest }) {
  return (
    <div className="bg-slate-900 border border-white/5 rounded-2xl p-10 text-center space-y-4">
      <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center mx-auto">
        <FileText className="w-7 h-7 text-indigo-500/50" />
      </div>
      <div>
        <p className="text-white font-semibold text-base">No change orders yet</p>
        <p className="text-white/40 text-sm mt-1 max-w-sm mx-auto">
          When you mark a request as "Bill as extra", a professional change order appears here — ready to send.
        </p>
      </div>
      <button
        onClick={onLogRequest}
        className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/20 text-indigo-400 text-sm font-semibold transition-all"
      >
        <Bell className="w-4 h-4" />
        Log a client request
      </button>
    </div>
  );
}

export function EmptyInvoices() {
  return (
    <div className="bg-slate-900 border border-white/5 rounded-2xl p-10 text-center space-y-4">
      <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto">
        <Receipt className="w-7 h-7 text-emerald-500/50" />
      </div>
      <div>
        <p className="text-white font-semibold text-base">No invoices yet</p>
        <p className="text-white/40 text-sm mt-1 max-w-sm mx-auto">
          Invoices are automatically created when a client approves a change order. Your first one is a click away.
        </p>
      </div>
      <Link
        to="/change-orders"
        className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/20 text-emerald-400 text-sm font-semibold transition-all"
      >
        <FileText className="w-4 h-4" />
        View change orders
      </Link>
    </div>
  );
}