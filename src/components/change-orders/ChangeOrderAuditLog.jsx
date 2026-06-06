import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { format } from "date-fns";
import { Clock, CheckCircle2, Send, XCircle, FileText, Receipt, PlusCircle } from "lucide-react";

const ACTION_CONFIG = {
  created:         { icon: PlusCircle,   color: "text-white/40",   label: "Created" },
  sent:            { icon: Send,          color: "text-blue-400",   label: "Sent to client" },
  approved:        { icon: CheckCircle2,  color: "text-emerald-400", label: "Approved" },
  rejected:        { icon: XCircle,       color: "text-red-400",    label: "Rejected" },
  invoice_created: { icon: Receipt,       color: "text-amber-400",  label: "Invoice created" },
  pdf_generated:   { icon: FileText,      color: "text-primary",    label: "PDF generated" },
  reminder_sent:   { icon: Send,          color: "text-blue-300",   label: "Reminder sent" },
};

export default function ChangeOrderAuditLog({ changeOrderId }) {
  const { data: logs, isLoading } = useQuery({
    queryKey: ["audit-log", changeOrderId],
    queryFn: () => base44.entities.AuditLog.filter({ entity_id: changeOrderId }),
    enabled: !!changeOrderId,
  });

  if (isLoading) {
    return (
      <div className="space-y-2 animate-pulse">
        {[1, 2].map(i => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-white/5 flex-shrink-0" />
            <div className="flex-1 h-4 bg-white/5 rounded" />
          </div>
        ))}
      </div>
    );
  }

  const sorted = [...(logs || [])].sort((a, b) => new Date(a.created_date) - new Date(b.created_date));

  if (sorted.length === 0) {
    return <p className="text-white/20 text-xs italic">No activity yet.</p>;
  }

  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-3 top-3 bottom-3 w-px bg-white/5" />

      <div className="space-y-3">
        {sorted.map((log, i) => {
          const cfg = ACTION_CONFIG[log.action] || { icon: Clock, color: "text-white/30", label: log.action };
          const Icon = cfg.icon;
          const isLast = i === sorted.length - 1;
          return (
            <div key={log.id} className="flex items-start gap-3 relative">
              {/* Icon bubble */}
              <div className={`w-6 h-6 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center flex-shrink-0 z-10 ${isLast ? "border-white/20" : ""}`}>
                <Icon className={`w-3 h-3 ${cfg.color}`} />
              </div>
              {/* Content */}
              <div className="flex-1 min-w-0 pb-1">
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <span className={`text-xs font-semibold ${cfg.color}`}>{cfg.label}</span>
                  {log.created_date && (
                    <span className="text-white/20 text-[10px] flex-shrink-0">
                      {format(new Date(log.created_date), "MMM d 'at' h:mm a")}
                    </span>
                  )}
                </div>
                {log.detail && (
                  <p className="text-white/40 text-xs mt-0.5 leading-relaxed">{log.detail}</p>
                )}
                {log.user_name && (
                  <p className="text-white/20 text-[10px] mt-0.5">{log.user_name}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}