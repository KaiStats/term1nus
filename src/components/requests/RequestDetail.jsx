import React, { useState, useEffect } from "react";
import { X, Clock, DollarSign, Mail, Mic, Camera, Type, Loader2, Shield, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { format } from "date-fns";
import ChangeOrderWizard from "@/components/change-orders/ChangeOrderWizard";
import * as Sentry from "@sentry/react";

const CLASSIFICATION_CONFIG = {
  out_of_scope: { label: "Out of scope", cls: "bg-red-500/15 text-red-400 border-red-500/20", dot: "bg-red-400" },
  needs_review: { label: "Needs review", cls: "bg-amber-500/15 text-amber-400 border-amber-500/20", dot: "bg-amber-400" },
  in_scope: { label: "In scope", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20", dot: "bg-emerald-400" },
};

const SOURCE_ICON = { manual: Type, email_forward: Mail, voice_note: Mic, screenshot: Camera };

const DECISION_CONFIG = {
  approved: { label: "Approved in-scope", cls: "text-emerald-400" },
  approved_in_scope: { label: "Approved in-scope", cls: "text-emerald-400" },
  billed: { label: "Billed as extra", cls: "text-amber-400" },
  billed_extra: { label: "Billed as extra", cls: "text-amber-400" },
  rejected: { label: "Rejected", cls: "text-red-400" },
  pending: { label: "Pending review", cls: "text-white/40" },
};

export default function RequestDetail({ request, project, client, onClose, onDecision }) {
  const [saving, setSaving] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [showChangeOrderWizard, setShowChangeOrderWizard] = useState(false);
  const [lowConfirmChecked, setLowConfirmChecked] = useState(false);

  useEffect(() => {
    if (request?.scope_snapshot_id) {
      base44.entities.ScopeSnapshot.filter({ id: request.scope_snapshot_id })
        .then(res => { if (res[0]) setSnapshot(res[0]); })
        .catch(() => {});
    }
  }, [request?.scope_snapshot_id]);

  const cfg = CLASSIFICATION_CONFIG[request?.ai_classification] || CLASSIFICATION_CONFIG.needs_review;
  const SourceIcon = SOURCE_ICON[request?.source] || Type;
  const alreadyDecided = request?.user_decision && request.user_decision !== "pending";

  const isProtected = request?.was_in_snapshot === "in_not_included";
  const confidencePct = Math.round((request?.ai_confidence || 0) * 100);

  const isLowConfidence = (request?.ai_confidence || 0) < 0.50;

  const handleDecision = async (decision) => {
    if (decision === "billed") {
      try {
        await base44.entities.Request.update(request.id, {
          user_decision: "billed",
          decided_at: new Date().toISOString(),
        });
        toast.success("Request marked as billed", { description: "Creating change order..." });
        onDecision?.(decision);
      } catch (err) {
        Sentry.captureException(err, { tags: { action: "request_decision_billed" } });
      }
      setShowChangeOrderWizard(true);
      return;
    }
    setSaving(decision);
    try {
      await base44.entities.Request.update(request.id, {
        user_decision: decision,
        decided_at: new Date().toISOString(),
      });

      // #12 — Classification accuracy tracking: log disagreements as labeled examples
      const aiClass = request?.ai_classification;
      const decisionToClass = { approved: "in_scope", billed: "out_of_scope", rejected: "out_of_scope" };
      const effectiveClass = decisionToClass[decision];
      if (effectiveClass && aiClass && effectiveClass !== aiClass) {
        Sentry.captureMessage("classification_disagreement", {
          level: "info",
          tags: { ai_classification: aiClass, user_decision: decision, effective_class: effectiveClass },
          extra: {
            request_id: request.id,
            ai_confidence: request?.ai_confidence,
            was_in_snapshot: request?.was_in_snapshot,
            raw_text_length: request?.raw_text?.length,
          },
        });
      }

      toast.success("Decision saved", { 
        description: decision === "approved" ? "Marked as in-scope" : 
                     decision === "rejected" ? "Request rejected" : "Marked for review" 
      });
      onDecision?.(decision);
      onClose();
    } catch (err) {
      Sentry.captureException(err, { tags: { action: "request_decision" } });
      toast.error("Failed to save decision", { description: "Please try again" });
    } finally {
      setSaving(null);
    }
  };

  if (!request) return null;

  if (showChangeOrderWizard) {
    return (
      <ChangeOrderWizard
        projectId={request.project_id}
        requestId={request.id}
        onClose={() => { setShowChangeOrderWizard(false); onClose(); }}
        onCreated={() => { setShowChangeOrderWizard(false); onDecision?.("billed"); onClose(); }}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 flex-shrink-0">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className={`text-xs px-2.5 py-1 rounded-full border font-semibold ${cfg.cls}`}>{cfg.label}</span>
            <span className="text-white/30 text-xs">{confidencePct}% confidence</span>
            {isProtected && (
              <span className="flex items-center gap-1 text-xs bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-semibold">
                <Shield className="w-3 h-3" /> Protected by snapshot
              </span>
            )}
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors flex-shrink-0 ml-2">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          <div className="p-5 space-y-4">
            {/* Meta: project, client, date, source */}
            <div className="flex items-center gap-2 flex-wrap text-xs text-white/30">
              {project && <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-white/50 font-medium">{project.name}</span>}
              {client && <span className="text-white/40">{client.name || client.company}</span>}
              <span className="flex items-center gap-1 ml-auto">
                <SourceIcon className="w-3 h-3" />
                {request.source?.replace(/_/g, " ")}
              </span>
              {request.created_date && !isNaN(new Date(request.created_date)) && (
                <span>{format(new Date(request.created_date), "MMM d, yyyy 'at' h:mm a")}</span>
              )}
            </div>

            {/* Raw request */}
            <div className="bg-slate-800/60 rounded-xl p-4 border border-white/5">
              <p className="text-white/30 text-xs font-medium mb-2">Client request</p>
              <p className="text-white text-sm leading-relaxed">{request.raw_text}</p>
            </div>

            {/* AI reasoning */}
            <div className={`rounded-xl border p-4 ${cfg.cls}`}>
              <p className="text-xs font-semibold mb-1.5 flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                AI Analysis — {confidencePct}% confident
              </p>
              <p className="text-sm leading-relaxed opacity-90">
                {request.ai_reasoning || "Classification applied based on project scope."}
              </p>
            </div>

            {/* Scope snapshot reference — protected item */}
            {isProtected && snapshot && (
              <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-4 flex items-start gap-3">
                <Shield className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-emerald-400 font-semibold text-sm">Protected by your scope snapshot</p>
                  <p className="text-emerald-300/70 text-xs mt-1">
                    📌 This item is in your <strong>"NOT INCLUDED"</strong> section of the scope snapshot
                    {snapshot.created_date ? ` sent on ${format(new Date(snapshot.created_date), "MMM d, yyyy")}` : ""}.
                    You have clear backing to charge extra.
                  </p>
                  {request.snapshot_reference && (
                    <p className="text-emerald-400/60 text-xs mt-1.5 italic">Matched: "{request.snapshot_reference}"</p>
                  )}
                </div>
              </div>
            )}

            {/* Out-of-scope but NOT in snapshot */}
            {request.ai_classification === "out_of_scope" && request.was_in_snapshot === "not_in_snapshot" && (
              <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl p-4 flex items-start gap-3">
                <span className="text-amber-400 text-lg flex-shrink-0">⚠️</span>
                <div>
                  <p className="text-amber-400 font-semibold text-sm">Scope creep — not in snapshot</p>
                  <p className="text-amber-300/70 text-xs mt-1">
                    This looks out-of-scope but isn't explicitly listed in a scope snapshot. Consider creating a snapshot to protect yourself on future disputes.
                  </p>
                </div>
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
                <p className="text-xs text-white/40">
                  Decision: <span className={`font-semibold ${DECISION_CONFIG[request.user_decision]?.cls}`}>{DECISION_CONFIG[request.user_decision]?.label}</span>
                </p>
                {request.decided_at && !isNaN(new Date(request.decided_at)) && <p className="text-xs text-white/20 mt-0.5">{format(new Date(request.decided_at), "MMM d, yyyy")}</p>}
              </div>
            )}
          </div>
        </div>

        {/* Action buttons */}
        {!alreadyDecided && (
          <div className="p-4 border-t border-white/5 flex flex-col gap-3 flex-shrink-0">
            {/* Sub-50% confidence — require acknowledgment before any action */}
            {isLowConfidence && (
              <div className="bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3 space-y-2">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-red-400 text-xs leading-snug">
                    <strong>Very low confidence ({Math.round((request?.ai_confidence || 0) * 100)}%).</strong> The AI is not confident about this classification. Review carefully before taking action.
                  </p>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lowConfirmChecked}
                    onChange={e => setLowConfirmChecked(e.target.checked)}
                    className="w-4 h-4 accent-red-500 rounded"
                  />
                  <span className="text-red-300/80 text-xs">I've reviewed this and understand the AI is uncertain</span>
                </label>
              </div>
            )}
            {/* 50–70% warning (no block) */}
            {!isLowConfidence && (request?.ai_confidence || 0) < 0.70 && (
              <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/25 rounded-xl px-4 py-3">
                <span className="text-amber-400 text-xs leading-snug">⚠️ Low confidence ({Math.round((request?.ai_confidence || 0) * 100)}%). Review carefully before creating a change order.</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
            <button onClick={() => handleDecision("approved")} disabled={!!saving || (isLowConfidence && !lowConfirmChecked)}
              className="py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/20 text-emerald-400 text-sm font-semibold transition-all disabled:opacity-40 flex items-center justify-center gap-1.5">
              {saving === "approved" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "✓"} This is in-scope
            </button>
            <button onClick={() => handleDecision("billed")} disabled={!!saving || (isLowConfidence && !lowConfirmChecked)}
              className="py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/20 text-amber-400 text-sm font-semibold transition-all disabled:opacity-40 flex items-center justify-center gap-1.5">
              {saving === "billed" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "$"} Bill as extra work
            </button>
            <button onClick={() => handleDecision("rejected")} disabled={!!saving || (isLowConfidence && !lowConfirmChecked)}
              className="py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/40 text-sm font-semibold transition-all disabled:opacity-40 flex items-center justify-center gap-1.5">
              {saving === "rejected" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "✕"} Reject / ignore
            </button>
            <button onClick={() => handleDecision("pending")} disabled={!!saving}
              className="py-2.5 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/20 text-blue-400 text-sm font-semibold transition-all disabled:opacity-40 flex items-center justify-center gap-1.5">
              {saving === "pending" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "?"} I need to review
            </button>
          </div>
            <p className="text-white/30 text-xs text-center mt-1">AI classifications are suggestions, not legal determinations. Always review before sending to a client.</p>
          </div>
        )}
      </div>
    </div>
  );
}