import React, { useState } from "react";
import { X, Clock, DollarSign, Mail, Mic, Camera, Type, Loader2, AlertTriangle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { format } from "date-fns";

const CLASSIFICATION_CONFIG = {
  out_of_scope: {
    label: "Out of scope",
    cls: "bg-red-500/15 text-red-400 border-red-500/20",
    dot: "bg-red-400",
  },
  needs_review: {
    label: "Needs review",
    cls: "bg-amber-500/15 text-amber-400 border-amber-500/20",
    dot: "bg-amber-400",
  },
  in_scope: {
    label: "In scope",
    cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
    dot: "bg-emerald-400",
  },
  minor_revision: {
    label: "Minor revision",
    cls: "bg-blue-500/15 text-blue-400 border-blue-500/20",
    dot: "bg-blue-400",
  },
};

const SOURCE_ICON = {
  manual: Type,
  email_forward: Mail,
  voice_note: Mic,
  screenshot: Camera,
};

const DECISION_CONFIG = {
  approved_in_scope: { label: "Approved in-scope", cls: "text-emerald-400" },
  billed_extra: { label: "Billed as extra", cls: "text-amber-400" },
  rejected: { label: "Rejected", cls: "text-red-400" },
  pending: { label: "Pending review", cls: "text-white/40" },
};

export default function RequestDetail({ request, project, client, onClose, onDecision }) {
  const [saving, setSaving] = useState(null);

  const cfg = CLASSIFICATION_CONFIG[request?.ai_classification] || CLASSIFICATION_CONFIG.needs_review;
  const SourceIcon = SOURCE_ICON[request?.source] || Type;
  const alreadyDecided = request?.user_decision && request.user_decision !== "pending";

  const handleDecision = async (decision) => {
    setSaving(decision);
    try {
      await base44.entities.Request.update(request.id, {
        user_decision: decision,
        decided_at: new Date().toISOString(),
      });
      onDecision?.(decision);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(null);
    }
  };

  if (!request) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 flex-shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`text-xs px-2.5 py-1 rounded-full border font-semibold ${cfg.cls}`}>{cfg.label}</span>
            <span className="text-white/20 text-xs flex items-center gap-1 flex-shrink-0">
              <SourceIcon className="w-3 h-3" />
              {request.source?.replace("_", " ")}
            </span>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors flex-shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          <div className="p-5 space-y-4">
            {/* Meta */}
            <div className="flex items-center gap-3 flex-wrap text-xs text-white/30">
              {project && <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-white/50">{project.name}</span>}
              {client && <span className="text-white/40">{client.name}</span>}
              {request.created_date && (
                <span className="ml-auto">{format(new Date(request.created_date), "MMM d, yyyy 'at' h:mm a")}</span>
              )}
            </div>

            {/* Raw request */}
            <div className="bg-slate-800/60 rounded-xl p-4 border border-white/5">
              <p className="text-white/30 text-xs font-medium mb-2">Client request</p>
              <p className="text-white text-sm leading-relaxed">{request.raw_text}</p>
            </div>

            {/* AI reasoning */}
            {request.ai_classification && (
              <div className={`rounded-xl border p-4 ${cfg.cls}`}>
                <p className="text-xs font-semibold mb-1.5 flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                  AI Analysis — {Math.round((request.ai_confidence || 0) * 100)}% confident
                </p>
                <p className="text-sm leading-relaxed opacity-90">
                  {request.ai_reasoning || "Classification applied based on project scope."}
                </p>
              </div>
            )}

            {/* Estimates */}
            {(request.estimated_hours > 0 || request.estimated_value > 0) && (
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-800 rounded-xl p-3 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-white/20 flex-shrink-0" />
                  <div>
                    <p className="text-white font-bold text-lg leading-tight">{request.estimated_hours}h</p>
                    <p className="text-white/30 text-xs">Estimated hours</p>
                  </div>
                </div>
                <div className="bg-slate-800 rounded-xl p-3 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-white/20 flex-shrink-0" />
                  <div>
                    <p className="text-white font-bold text-lg leading-tight">${(request.estimated_value || 0).toLocaleString()}</p>
                    <p className="text-white/30 text-xs">Estimated value</p>
                  </div>
                </div>
              </div>
            )}

            {/* Already decided */}
            {alreadyDecided && (
              <div className="bg-white/5 rounded-xl p-3 text-center">
                <p className="text-xs text-white/40">Decision: <span className={`font-semibold ${DECISION_CONFIG[request.user_decision]?.cls}`}>{DECISION_CONFIG[request.user_decision]?.label}</span></p>
                {request.decided_at && <p className="text-xs text-white/20 mt-0.5">{format(new Date(request.decided_at), "MMM d, yyyy")}</p>}
              </div>
            )}
          </div>
        </div>

        {/* Action buttons */}
        {!alreadyDecided && (
          <div className="p-4 border-t border-white/5 grid grid-cols-2 gap-2 flex-shrink-0">
            <button
              onClick={() => handleDecision("approved_in_scope")}
              disabled={!!saving}
              className="py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/20 text-emerald-400 text-sm font-semibold transition-all disabled:opacity-40 flex items-center justify-center gap-1.5"
            >
              {saving === "approved_in_scope" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "✓"} Approve in-scope
            </button>
            <button
              onClick={() => handleDecision("billed_extra")}
              disabled={!!saving}
              className="py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/20 text-amber-400 text-sm font-semibold transition-all disabled:opacity-40 flex items-center justify-center gap-1.5"
            >
              {saving === "billed_extra" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "$"} Bill as extra
            </button>
            <button
              onClick={() => handleDecision("rejected")}
              disabled={!!saving}
              className="py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/40 text-sm font-semibold transition-all disabled:opacity-40 flex items-center justify-center gap-1.5"
            >
              {saving === "rejected" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "✕"} Reject
            </button>
            <button
              onClick={() => handleDecision("pending")}
              disabled={!!saving}
              className="py-2.5 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/20 text-blue-400 text-sm font-semibold transition-all disabled:opacity-40 flex items-center justify-center gap-1.5"
            >
              {saving === "pending" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "?"} Think about it
            </button>
          </div>
        )}
      </div>
    </div>
  );
}