import React, { useState } from "react";
import { X, Mic, Camera, Mail, Type, Loader2, CheckCircle2, DollarSign, Clock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";

const SOURCES = [
  { key: "manual", label: "Type it", icon: Type },
  { key: "email_forward", label: "Paste email", icon: Mail },
  { key: "voice_note", label: "Voice note", icon: Mic },
  { key: "screenshot", label: "Screenshot", icon: Camera },
];

const BADGE = {
  out_of_scope: { label: "Out of scope", cls: "bg-red-500/15 text-red-400 border-red-500/20" },
  needs_review: { label: "Needs review", cls: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  in_scope: { label: "In scope", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
  minor_revision: { label: "Minor revision", cls: "bg-blue-500/15 text-blue-400 border-blue-500/20" },
};

export default function QuickLogModal({ onClose }) {
  const [step, setStep] = useState(1); // 1=project, 2=source, 3=input, 4=result
  const [projectId, setProjectId] = useState("");
  const [source, setSource] = useState("manual");
  const [text, setText] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data: projects } = useQuery({
    queryKey: ["active-projects"],
    queryFn: () => base44.entities.Project.filter({ status: "active" }),
  });

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setAnalyzing(true);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a scope creep detection AI for freelancers. Analyze this client request and determine if it's within typical project scope.

Client request: "${text}"

Classify it as one of: in_scope, out_of_scope, needs_review, minor_revision
Estimate hours required (0.5-40).
Estimate dollar value assuming $100/hr rate.

Return JSON.`,
        response_json_schema: {
          type: "object",
          properties: {
            classification: { type: "string", enum: ["in_scope", "out_of_scope", "needs_review", "minor_revision"] },
            confidence: { type: "number" },
            estimated_hours: { type: "number" },
            estimated_value: { type: "number" },
            reasoning: { type: "string" },
          },
        },
      });
      setResult(res);
      setStep(4);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDecision = async (decision) => {
    setSaving(true);
    try {
      await base44.entities.Request.create({
        project_id: projectId || undefined,
        raw_text: text,
        source,
        ai_classification: result?.classification || "needs_review",
        ai_confidence: result?.confidence || 0,
        estimated_hours: result?.estimated_hours || 0,
        estimated_value: result?.estimated_value || 0,
        user_decision: decision,
        decided_at: new Date().toISOString(),
      });
      setSaved(true);
      setTimeout(() => onClose(), 1200);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const badge = result ? BADGE[result.classification] || BADGE.needs_review : null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
          <h2 className="text-white font-semibold text-base">Log a client request</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Step 1: Select project */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="text-white/60 text-xs font-medium mb-2 block">Which project is this for?</label>
                <select
                  value={projectId}
                  onChange={e => setProjectId(e.target.value)}
                  className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-primary/50"
                >
                  <option value="">Select a project...</option>
                  {(projects || []).map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => setStep(2)}
                disabled={!projectId}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-40 text-white font-semibold rounded-xl py-3 text-sm transition-all"
              >
                Continue →
              </button>
            </div>
          )}

          {/* Step 2: Source */}
          {step === 2 && (
            <div className="space-y-4">
              <label className="text-white/60 text-xs font-medium block">How are you capturing this?</label>
              <div className="grid grid-cols-2 gap-2">
                {SOURCES.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setSource(key)}
                    className={`flex items-center gap-2 p-3 rounded-xl border text-sm font-medium transition-all ${
                      source === key
                        ? "bg-primary/15 border-primary/30 text-primary"
                        : "bg-slate-800 border-white/5 text-white/50 hover:border-white/15"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setStep(3)}
                className="w-full bg-primary hover:bg-primary/90 text-white font-semibold rounded-xl py-3 text-sm transition-all"
              >
                Continue →
              </button>
            </div>
          )}

          {/* Step 3: Input */}
          {step === 3 && (
            <div className="space-y-4">
              <label className="text-white/60 text-xs font-medium block">Paste or type the client's request</label>
              <textarea
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="e.g. 'Can you also add a mobile app version of the dashboard we discussed?'"
                rows={5}
                className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-primary/50 resize-none placeholder-white/20"
              />
              <button
                onClick={handleAnalyze}
                disabled={!text.trim() || analyzing}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-40 text-white font-semibold rounded-xl py-3 text-sm transition-all flex items-center justify-center gap-2"
              >
                {analyzing ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</>
                ) : "Analyze with AI →"}
              </button>
            </div>
          )}

          {/* Step 4: Result */}
          {step === 4 && result && (
            <div className="space-y-4">
              {saved ? (
                <div className="flex flex-col items-center py-6 gap-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                  <p className="text-white font-semibold">Request logged!</p>
                </div>
              ) : (
                <>
                  <div className={`rounded-xl border p-4 flex flex-col gap-2 ${badge?.cls}`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${badge?.cls}`}>{badge?.label}</span>
                      <span className="text-white/40 text-xs">{result.confidence}% confidence</span>
                    </div>
                    <p className="text-white/60 text-xs leading-relaxed">{result.reasoning}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-800 rounded-xl p-3 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-white/30" />
                      <div>
                        <p className="text-white font-bold text-base">{result.estimated_hours}h</p>
                        <p className="text-white/30 text-xs">Est. hours</p>
                      </div>
                    </div>
                    <div className="bg-slate-800 rounded-xl p-3 flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-white/30" />
                      <div>
                        <p className="text-white font-bold text-base">${result.estimated_value}</p>
                        <p className="text-white/30 text-xs">Est. value</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleDecision("approved_in_scope")}
                      disabled={saving}
                      className="py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/20 text-emerald-400 text-sm font-semibold transition-all disabled:opacity-40"
                    >
                      ✓ Approve in-scope
                    </button>
                    <button
                      onClick={() => handleDecision("billed_extra")}
                      disabled={saving}
                      className="py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/20 text-amber-400 text-sm font-semibold transition-all disabled:opacity-40"
                    >
                      $ Bill extra
                    </button>
                    <button
                      onClick={() => handleDecision("pending")}
                      disabled={saving}
                      className="py-2.5 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/20 text-blue-400 text-sm font-semibold transition-all disabled:opacity-40"
                    >
                      ? Request review
                    </button>
                    <button
                      onClick={() => handleDecision("rejected")}
                      disabled={saving}
                      className="py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/40 text-sm font-semibold transition-all disabled:opacity-40"
                    >
                      ✕ Reject
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}