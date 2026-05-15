import React from "react";
import { FolderOpen, Bell, FileText, Receipt } from "lucide-react";

export function EmptyProjects({ onNewProject }) {
  return (
    <div className="bg-slate-900 border border-white/5 rounded-2xl p-10 text-center space-y-4">
      <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
        <FolderOpen className="w-7 h-7 text-primary/50" />
      </div>
      <div>
        <p className="text-white font-semibold text-base">Create your first project</p>
        <p className="text-white/40 text-sm mt-1 max-w-sm mx-auto">
          Then add a Scope Snapshot — it takes 2 minutes and protects you from unlimited scope creep from day one.
        </p>
      </div>
      {onNewProject && (
        <button onClick={onNewProject}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary text-sm font-semibold transition-all">
          + Create your first project
        </button>
      )}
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
          Forward client emails to <span className="text-primary font-mono text-xs">log@terminus.app/[id]</span>, use voice notes, or paste a message — Terminus classifies it in seconds.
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

export function EmptyChangeOrders() {
  return (
    <div className="bg-slate-900 border border-white/5 rounded-2xl p-10 text-center space-y-4">
      <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center mx-auto">
        <FileText className="w-7 h-7 text-indigo-500/50" />
      </div>
      <div>
        <p className="text-white font-semibold text-base">No change orders yet</p>
        <p className="text-white/40 text-sm mt-1 max-w-sm mx-auto">
          When you mark a request as "Bill as extra", your first professional change order will appear here — ready to send.
        </p>
      </div>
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
          Invoices are automatically generated when a client approves a change order. Your first one is just a "send" click away.
        </p>
      </div>
    </div>
  );
}