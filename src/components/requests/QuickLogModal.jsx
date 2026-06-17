import React, { useState, useRef } from "react";
import {
  X, Loader2, CheckCircle2, DollarSign, Clock, Copy, Check,
  Mic, MicOff, Upload, AlertTriangle, ChevronLeft, Shield, MessageSquare
} from "lucide-react";
import * as Sentry from "@sentry/react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import LogMethodTabs from "./LogMethodTabs";
import ChangeOrderWizard from "@/components/change-orders/ChangeOrderWizard";
import ProtectedMoment from "@/components/requests/ProtectedMoment";

const CLASSIFICATION_CONFIG = {
  out_of_scope: { label: "Out of scope", cls: "bg-red-500/15 text-red-400 border-red-500/20" },
  needs_review: { label: "Needs review", cls: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  in_scope: { label: "In scope", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
};

export default function QuickLogModal({ onClose }) {
  const [step, setStep] = useState("input");
  const [method, setMethod] = useState("manual");
  const [projectId, setProjectId] = useState("");
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(null);
  const [copied, setCopied] = useState(false);
  const [showChangeOrderWizard, setShowChangeOrderWizard] = useState(false);
  const [showProtectedMoment, setShowProtectedMoment] = useState(false);
  const [lowConfirmChecked, setLowConfirmChecked] = useState(false);
  const [diplomatDraft, setDiplomatDraft] = useState(null);
  const [draftLoading, setDraftLoading] = useState(false);
  const [draftTone, setDraftTone] = useState("friendly");
  const [draftCopied, setDraftCopied] = useState(false);

  // Voice
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Screenshot
  const [uploading, setUploading] = useState(false);
  const [screenshotError, setScreenshotError] = useState("");
  const fileInputRef = useRef(null);

  const { data: user } = useQuery({ queryKey: ["me"], queryFn: () => base44.auth.me() });
  const { data: projects } = useQuery({
    queryKey: ["active-projects"],
    queryFn: () => base44.entities.Project.filter({ status: "active" }),
  });

  const forwardingAddress = user?.id ? `log@terminus.app/${user.id}` : "log@terminus.app/[user_id]";

  const handleCopy = () => {
    navigator.clipboard.writeText(forwardingAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // --- Voice recording ---
  const startRecording = async () => {
    setVoiceError("");
    audioChunksRef.current = [];
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mr = new MediaRecorder(stream, { mimeType: "audio/webm" });
    mr.ondataavailable = (e) => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };
    mr.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      setTranscribing(true);
      try {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const file = new File([blob], "recording.webm", { type: "audio/webm" });
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        const res = await base44.functions.invoke("transcribeAudio", { audio_url: file_url });
        const transcript = res.data?.transcript || "";
        if (!transcript) { setVoiceError("We couldn't understand. Try again or type it out."); }
        else { setText(transcript); }
      } catch (err) {
        Sentry.captureException(err, { tags: { action: "transcribe_audio" } });
        setVoiceError("We couldn't understand. Try again or type it out.");
      } finally { setTranscribing(false); }
    };
    mediaRecorderRef.current = mr;
    mr.start();
    setRecording(true);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  // --- Screenshot ---
  const handleScreenshot = async (file) => {
    if (!file) return;
    setScreenshotError("");
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      const res = await base44.functions.invoke("extractScreenshot", { image_url: file_url });
      const extracted = res.data?.extracted_text || "";
      if (!extracted) { setScreenshotError("Couldn't extract text. Try a clearer image or type it out."); }
      else { setText(extracted); }
    } catch (err) {
      Sentry.captureException(err, { tags: { action: "extract_screenshot" } });
      setScreenshotError("Failed to process screenshot. Try again.");
    } finally { setUploading(false); }
  };

  // --- Analyze ---
  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setStep("analyzing");

    let savedId = null;
    try {
      const saved = await base44.entities.Request.create({
        project_id: projectId || undefined,
        raw_text: text.trim(),
        source: method,
        ai_classification: "needs_review",
        ai_confidence: 0,
        user_decision: "pending",
      });
      savedId = saved.id;
    } catch (_) {}

    try {
      const res = await base44.functions.invoke("classifyRequest", {
        raw_text: text.trim(),
        project_id: projectId || undefined,
      });
      const classification = res.data;

      if (savedId) {
        await base44.entities.Request.update(savedId, {
          ai_classification: classification.classification,
          ai_confidence: classification.confidence,
          ai_reasoning: classification.reasoning,
          estimated_hours: classification.estimated_hours || 0,
          estimated_value: classification.estimated_value || 0,
          was_in_snapshot: classification.was_in_snapshot || "not_in_snapshot",
          scope_snapshot_id: classification.scope_snapshot_id || undefined,
          snapshot_reference: classification.snapshot_reference || undefined,
        });
      }

      const fullResult = { ...classification, id: savedId };
      setResult(fullResult);
      // 10x UX moment — protected by scope snapshot
      if (classification.was_in_snapshot === "in_not_included") {
        setShowProtectedMoment(true);
      } else {
        setStep("result");
      }
    } catch (err) {
      Sentry.captureException(err, { tags: { action: "classify_request" } });
      setResult({ id: savedId, classification: "needs_review", confidence: 0.5, reasoning: "We couldn't auto-classify this — your call.", estimated_hours: 0, estimated_value: 0, was_in_snapshot: "not_in_snapshot" });
      setStep("result");
    }
  };

  const handleDecision = async (decision) => {
    if (decision === "billed") {
      // Save decision then open change order wizard
      try {
        if (result?.id) {
          await base44.entities.Request.update(result.id, { user_decision: "billed", decided_at: new Date().toISOString() });
        }
      } catch (err) {
        Sentry.captureException(err, { tags: { action: "request_decision_billed_quick" } });
      }
      setShowChangeOrderWizard(true);
      return;
    }
    setSaving(decision);
    try {
      if (result?.id) {
        await base44.entities.Request.update(result.id, { user_decision: decision, decided_at: new Date().toISOString() });
      }

      // #12 — Disagreement tracking
      const aiClass = result?.classification;
      const decisionToClass = { approved: "in_scope", billed: "out_of_scope", rejected: "out_of_scope" };
      const effectiveClass = decisionToClass[decision];
      if (effectiveClass && aiClass && effectiveClass !== aiClass) {
        Sentry.captureMessage("classification_disagreement", {
          level: "info",
          tags: { ai_classification: aiClass, user_decision: decision, effective_class: effectiveClass },
          extra: { request_id: result?.id, ai_confidence: result?.confidence, was_in_snapshot: result?.was_in_snapshot },
        });
      }

      setStep("saved");
      setTimeout(() => onClose(), 1200);
    } catch (err) {
      Sentry.captureException(err, { tags: { action: "request_decision_quick" } });
    } finally { setSaving(null); }
  };

  if (showProtectedMoment && result) {
    return (
      <ProtectedMoment
        request={{ raw_text: text }}
        snapshotTitle={result.scope_snapshot_title || "Your scope snapshot"}
        snapshotReference={result.snapshot_reference}
        onClose={() => { setShowProtectedMoment(false); setStep("result"); }}
        onBill={() => { setShowProtectedMoment(false); setShowChangeOrderWizard(true); }}
      />
    );
  }

  if (showChangeOrderWizard) {
    return (
      <ChangeOrderWizard
        projectId={projectId || undefined}
        requestIds={result?.id ? [result.id] : []}
        onClose={() => { setShowChangeOrderWizard(false); onClose(); }}
        onCreated={() => { setShowChangeOrderWizard(false); onClose(); }}
      />
    );
  }

  const handleDiplomatDraft = async (tone) => {
    setDraftTone(tone);
    setDraftLoading(true);
    setDiplomatDraft(null);
    try {
      const res = await base44.functions.invoke("diplomatDraft", {
        request_text: text,
        reasoning: result?.reasoning,
        snapshot_title: result?.scope_snapshot_title,
        estimated_value: result?.estimated_value,
        tone,
      });
      setDiplomatDraft(res.data?.draft || "");
    } catch (err) {
      // 403 = plan gate (not Pro), show upgrade prompt
      const status = err?.response?.status || err?.status;
      if (status === 403) {
        setDiplomatDraft("__upgrade__");
      } else {
        setDiplomatDraft("Could not generate draft. Try again.");
      }
    } finally {
      setDraftLoading(false);
    }
  };

  const handleCopyDraft = () => {
    if (diplomatDraft && diplomatDraft !== "__upgrade__") {
      navigator.clipboard.writeText(diplomatDraft);
      setDraftCopied(true);
      setTimeout(() => setDraftCopied(false), 2000);
    }
  };

  const cfg = result ? (CLASSIFICATION_CONFIG[result.classification] || CLASSIFICATION_CONFIG.needs_review) : null;
  const canAnalyze = text.trim().length > 0;
  const isProtected = result?.was_in_snapshot === "in_not_included";
  const isLowConfidence = (result?.confidence || 0) < 0.50;
  const inputCls = "w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-primary/50 placeholder-white/20";

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 flex-shrink-0">
          <div className="flex items-center gap-3">
            {step === "result" && (
              <button onClick={() => setStep("input")} className="text-white/30 hover:text-white transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <h2 className="text-white font-semibold text-base">
              {step === "input" && "Log a client request"}
              {step === "analyzing" && "Analyzing…"}
              {step === "result" && "AI Classification"}
              {step === "saved" && "Saved!"}
            </h2>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-5">
          {/* SAVED */}
          {step === "saved" && (
            <div className="flex flex-col items-center py-8 gap-3">
              <CheckCircle2 className="w-14 h-14 text-emerald-400" />
              <p className="text-white font-bold text-lg">Request logged!</p>
              <p className="text-white/40 text-sm">Head to Requests to review it.</p>
            </div>
          )}

          {/* ANALYZING */}
          {step === "analyzing" && (
            <div className="flex flex-col items-center py-12 gap-4">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
              </div>
              <p className="text-white font-semibold">Classifying with AI…</p>
              <p className="text-white/30 text-sm text-center max-w-xs">Checking against your scope snapshot and project deliverables.</p>
            </div>
          )}

          {/* INPUT */}
          {step === "input" && (
            <div className="space-y-4">
              <LogMethodTabs active={method} onChange={(m) => { setMethod(m); setText(""); setVoiceError(""); setScreenshotError(""); }} />

              <div>
                <label className="text-white/40 text-xs font-medium mb-1.5 block">Project (optional)</label>
                <select value={projectId} onChange={e => setProjectId(e.target.value)} className={inputCls}>
                  <option value="">No project selected</option>
                  {(projects || []).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>

              {method === "manual" && (
                <div>
                  <label className="text-white/40 text-xs font-medium mb-1.5 block">What did the client ask for?</label>
                  <textarea value={text} onChange={e => setText(e.target.value)}
                    placeholder="Paste the client's exact message or describe the request…"
                    rows={5} className={`${inputCls} resize-none`} />
                </div>
              )}

              {method === "email_forward" && (
                <div className="space-y-3">
                  <div className="bg-slate-800/60 border border-white/5 rounded-xl p-4 space-y-3">
                    <p className="text-white font-semibold text-sm">Your forwarding address</p>
                    <div className="flex items-center gap-2 bg-slate-700/60 border border-white/10 rounded-xl px-4 py-3">
                      <span className="text-primary font-mono text-sm flex-1 truncate">{forwardingAddress}</span>
                      <button onClick={handleCopy} className="text-white/40 hover:text-white transition-colors flex-shrink-0">
                        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <div className="space-y-1.5 text-white/40 text-xs">
                      <p>1. Forward any client email to this address</p>
                      <p>2. We'll match it to your project automatically</p>
                      <p>3. AI classification runs instantly against your scope snapshot</p>
                    </div>
                  </div>
                  <p className="text-white/30 text-xs text-center">Or paste the email content below to classify it now:</p>
                  <textarea value={text} onChange={e => setText(e.target.value)}
                    placeholder="Paste the email body here…" rows={4} className={`${inputCls} resize-none`} />
                </div>
              )}

              {method === "voice_note" && (
                <div className="space-y-3">
                  <div className="flex flex-col items-center gap-4 py-4">
                    <button onMouseDown={startRecording} onMouseUp={stopRecording}
                      onTouchStart={startRecording} onTouchEnd={stopRecording}
                      disabled={transcribing}
                      className={`w-20 h-20 rounded-full border-4 flex items-center justify-center transition-all ${recording ? "border-red-500 bg-red-500/20 scale-110 animate-pulse" : "border-white/20 bg-white/5 hover:border-primary/50 hover:bg-primary/10"} disabled:opacity-40`}>
                      {transcribing ? <Loader2 className="w-8 h-8 text-white/60 animate-spin" /> : recording ? <MicOff className="w-8 h-8 text-red-400" /> : <Mic className="w-8 h-8 text-white/60" />}
                    </button>
                    <p className="text-white/40 text-sm text-center">
                      {transcribing ? "Transcribing…" : recording ? "Recording — release to stop" : "Hold to record"}
                    </p>
                  </div>
                  {voiceError && (
                    <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                      <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                      <p className="text-amber-400 text-xs">{voiceError}</p>
                    </div>
                  )}
                  {text && (
                    <div className="space-y-1.5">
                      <p className="text-white/40 text-xs font-medium">Transcribed text — edit if needed</p>
                      <textarea value={text} onChange={e => setText(e.target.value)} rows={4} className={`${inputCls} resize-none`} />
                    </div>
                  )}
                </div>
              )}

              {method === "screenshot" && (
                <div className="space-y-3">
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                    onChange={e => handleScreenshot(e.target.files[0])} />
                  <button onClick={() => fileInputRef.current?.click()} disabled={uploading}
                    className="w-full border-2 border-dashed border-white/15 hover:border-primary/40 rounded-xl p-8 flex flex-col items-center gap-3 transition-all disabled:opacity-40">
                    {uploading ? (
                      <><Loader2 className="w-8 h-8 text-primary animate-spin" /><p className="text-white/50 text-sm">Extracting text…</p></>
                    ) : (
                      <><Upload className="w-8 h-8 text-white/20" />
                        <div className="text-center">
                          <p className="text-white/50 text-sm font-medium">Upload screenshot</p>
                          <p className="text-white/25 text-xs mt-1">Slack, iMessage, email — any conversation</p>
                        </div></>
                    )}
                  </button>
                  {screenshotError && (
                    <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                      <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                      <p className="text-amber-400 text-xs">{screenshotError}</p>
                    </div>
                  )}
                  {text && (
                    <div className="space-y-1.5">
                      <p className="text-white/40 text-xs font-medium">Extracted text — edit if needed</p>
                      <textarea value={text} onChange={e => setText(e.target.value)} rows={4} className={`${inputCls} resize-none`} />
                    </div>
                  )}
                </div>
              )}

              <button onClick={handleAnalyze} disabled={!canAnalyze}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-30 text-white font-bold rounded-xl py-3.5 text-sm transition-all">
                Analyze Request →
              </button>
            </div>
          )}

          {/* RESULT */}
          {step === "result" && result && cfg && (
            <div className="space-y-4">
              <div className={`rounded-xl border p-4 space-y-2 ${cfg.cls}`}>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">{cfg.label}</span>
                  <span className="text-xs opacity-60">{Math.round((result.confidence || 0) * 100)}% confident</span>
                </div>
                <p className="text-sm leading-relaxed opacity-80">{result.reasoning}</p>
              </div>

              {/* Protected badge */}
              {isProtected && (
                <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-3 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <p className="text-emerald-400 text-sm font-semibold">🛡️ Protected by your scope snapshot — you can charge with confidence.</p>
                </div>
              )}

              {(result.estimated_hours > 0 || result.estimated_value > 0) && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-800 rounded-xl p-3 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-white/20 flex-shrink-0" />
                    <div>
                      <p className="text-white font-bold text-lg leading-tight">{result.estimated_hours}h</p>
                      <p className="text-white/30 text-xs">Est. hours</p>
                    </div>
                  </div>
                  <div className="bg-slate-800 rounded-xl p-3 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-white/20 flex-shrink-0" />
                    <div>
                      <p className="text-white font-bold text-lg leading-tight">${(result.estimated_value || 0).toLocaleString()}</p>
                      <p className="text-white/30 text-xs">Est. value</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-slate-800/60 rounded-xl p-3 border border-white/5">
                <p className="text-white/30 text-xs mb-1.5 font-medium">Your request</p>
                <p className="text-white/60 text-sm leading-relaxed line-clamp-3">{text}</p>
              </div>

              {/* AI Diplomat */}
              {(result?.classification === "out_of_scope" || result?.classification === "needs_review") && (
                <div className="bg-slate-800/60 border border-primary/20 rounded-xl p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-primary flex-shrink-0" />
                    <p className="text-white/80 text-sm font-semibold">AI Diplomat — draft your reply</p>
                  </div>
                  <div className="flex gap-1.5">
                    {["friendly", "formal", "soft"].map(t => (
                      <button key={t} onClick={() => handleDiplomatDraft(t)} disabled={draftLoading}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all disabled:opacity-40 ${draftTone === t && diplomatDraft ? "bg-primary/30 text-primary border border-primary/40" : "bg-white/5 text-white/40 hover:text-white/70 border border-white/10"}`}>
                        {t}
                      </button>
                    ))}
                    {draftLoading && <Loader2 className="w-4 h-4 text-primary animate-spin ml-1 mt-1" />}
                  </div>
                  {diplomatDraft === "__upgrade__" && (
                    <p className="text-amber-400 text-xs">AI Diplomat is a <a href="/billing" className="underline font-semibold">Pro feature</a>. Upgrade to unlock.</p>
                  )}
                  {diplomatDraft && diplomatDraft !== "__upgrade__" && (
                    <div className="relative">
                      <pre className="bg-slate-900 rounded-xl p-3 text-white/60 text-xs leading-relaxed whitespace-pre-wrap font-sans max-h-40 overflow-y-auto">
                        {diplomatDraft}
                      </pre>
                      <button onClick={handleCopyDraft}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white/70 transition-all">
                        {draftCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Result action buttons */}
        {step === "result" && result && (
          <div className="p-4 border-t border-white/5 flex flex-col gap-3 flex-shrink-0">
            {/* Sub-50% — require acknowledgment */}
            {isLowConfidence && (
              <div className="bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3 space-y-2">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-red-400 text-xs leading-snug">
                    <strong>Very low confidence ({Math.round((result.confidence || 0) * 100)}%).</strong> The AI is not confident about this classification.
                  </p>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={lowConfirmChecked} onChange={e => setLowConfirmChecked(e.target.checked)} className="w-4 h-4 accent-red-500 rounded" />
                  <span className="text-red-300/80 text-xs">I've reviewed this and understand the AI is uncertain</span>
                </label>
              </div>
            )}
            {!isLowConfidence && (result.confidence || 0) < 0.70 && (
              <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/25 rounded-xl px-4 py-3">
                <span className="text-amber-400 text-xs leading-snug">⚠️ Low confidence ({Math.round((result.confidence || 0) * 100)}%). Review carefully before creating a change order.</span>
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