import React, { useState } from "react";
import { Clock, Send, X, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { differenceInDays } from "date-fns";

/**
 * Shows a one-click reminder prompt when a snapshot hasn't been acknowledged after 3 days.
 */
export default function SnapshotReminderBanner({ snapshots, projects, clients }) {
  const [dismissed, setDismissed] = useState(new Set());
  const [sending, setSending] = useState(null);
  const [sent, setSent] = useState(new Set());

  const projectMap = Object.fromEntries((projects || []).map(p => [p.id, p]));
  const clientMap = Object.fromEntries((clients || []).map(c => [c.id, c]));

  const stale = (snapshots || []).filter(s => {
    // Only show reminder if snapshot was actually sent to client (not still a draft)
    if (!s.client_signature_requested) return false;
    if (s.client_acknowledged || dismissed.has(s.id) || sent.has(s.id)) return false;
    if (!s.created_date) return false;
    return differenceInDays(new Date(), new Date(s.created_date)) >= 3;
  }).slice(0, 2);

  if (stale.length === 0) return null;

  const handleSendReminder = async (snap) => {
    const project = projectMap[snap.project_id];
    const client = project ? clientMap[project.client_id] : null;
    if (!client?.email) return;
    setSending(snap.id);
    try {
      await base44.integrations.Core.SendEmail({
        to: client.email,
        subject: `Reminder: Please acknowledge the scope snapshot for ${project?.name || "your project"}`,
        body: `Hi ${client.name || "there"},\n\nJust a quick reminder — I sent you a scope snapshot for ${project?.name || "our project"} a few days ago and haven't heard back.\n\nCould you please take a moment to review and acknowledge it? It just takes one click.\n\nThank you!\n`,
        from_name: "Term1nus",
      });
      setSent(prev => new Set([...prev, snap.id]));
    } catch (_) {}
    setSending(null);
  };

  return (
    <div className="space-y-2">
      {stale.map(snap => {
        const project = projectMap[snap.project_id];
        const client = project ? clientMap[project.client_id] : null;
        const days = differenceInDays(new Date(), new Date(snap.created_date));
        return (
          <div key={snap.id} className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-3">
            <Clock className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-white/80 text-sm font-semibold truncate">
                {client?.name || "Client"} hasn't acknowledged the snapshot for <span className="text-amber-400">{project?.name || "your project"}</span>
              </p>
              <p className="text-white/30 text-xs">{days} days ago · No response yet</p>
            </div>
            <button
              onClick={() => handleSendReminder(snap)}
              disabled={sending === snap.id}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 text-xs font-semibold transition-all disabled:opacity-50 flex-shrink-0"
            >
              {sending === snap.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
              Remind {client?.name?.split(" ")[0] || "client"}
            </button>
            <button onClick={() => setDismissed(prev => new Set([...prev, snap.id]))} className="text-white/20 hover:text-white/50 transition-colors flex-shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}