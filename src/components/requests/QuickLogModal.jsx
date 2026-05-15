import React, { useState, useRef, useEffect } from "react";
import {
  X, Loader2, CheckCircle2, DollarSign, Clock, Copy, Check,
  Mic, MicOff, Upload, AlertTriangle, ChevronLeft
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import LogMethodTabs from "./LogMethodTabs";

const CLASSIFICATION_CONFIG = {
  out_of_scope: { label: "Out of scope", cls: "bg-red-500/15 text-red-400 border-red-500/20" },
  needs_review: { label: "Needs review", cls: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  in_scope: { label: "In scope", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
  minor_revision: { label: "Minor revision", cls: "bg-blue-500/15 text-blue-400 border-blue-500/20" },
};

export default function QuickLogModal({ onClose }) {
  const [step, setStep] = useState("input"); // input | analyzing | result | saved
  const [method, setMethod] = useState("manual");
  const [projectId, setProjectId] = useState("");
  const [text, setText] = useState("");
  const [dateReceived, setDateReceived] = useState(new Date().toISOString().slice(0, 16));
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(null);
  const [copied, setCopied] = useState(false);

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

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => base44.auth.me(),
  });

  const { data: projects } = useQuery({
    queryKey: ["active-projects"],
    queryFn: () => base44.entities.Project.filter({ status: "active" }),
  });

  const forwardingAddress = user?.id ? `log+${user.id}@scopeguard.app` : "log@scopeguard.app";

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
        if (!transcript) {
          setVoiceError("We couldn't understand. Try again or type it out.");
        } else {
          setText(transcript);
        }
      } catch (err) {
        setVoiceError("We couldn't understand. Try again or type it out.");
      } finally {
        setTranscribing(false);
      }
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
      if (!extracted) {
        setScreenshotError("Couldn't extract text from the screenshot. Try a clearer image or type it out.");
      } else {
        setText(extracted);
      }
    } catch (err) {
      setScreenshotError("Failed to process screenshot. Try again.");
    } finally {
      setUploading(false);
    }
  };

  // --- AI classify + save raw immediately ---
  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setStep("analyzing");

    // Save raw immediately so we never lose it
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

      // Update with AI result
      if (savedId) {
        await base44.entities.Request.update(savedId, {
          ai_classification: classification.classification,
          ai_confidence: classification.confidence,
          ai_reasoning: classification.reasoning,
          estimated_hours: classification.estimated_hours || 0,
          estimated_value: classification.estimated_value || 0,
        });
      }

      setResult({ ...classification, id: savedId });
      setStep("result");
    } catch (err) {
      // AI failed — already saved as needs_review
      setResult({
        id: savedId,
        classification: "needs_review",
        confidence: 0.5,
        reasoning: "We couldn't auto-classify this — your call.",
        estimated_hours: 0,
        estimated_value: 0,
      });
      setStep("result");
    }
  };

  const handleDecision = async (decision) => {
    setSaving(decision);
    try {
      if (result?.id) {
        await base44.entities.Request.update(result.id, {
          user_decision: decision,
          decided_at: new Date().toISOString(),
        });
      }
      setStep("saved");
      setTimeout(() => onClose(), 1200);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(null);
    }
  };

  const cfg = result ? (CLASSIFICATION_CONFIG[result.classification] || CLASSIFICATION_CONFIG.needs_review) : null;
  const canAnalyze = text.trim().length > 0;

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
              <p className="text-white/30 text-sm text-center max-w-xs">Checking against your project scope and deliverables.</p>
            </div>
          )}

          {/* INPUT */}
          {step === "input" && (
            <div className="space-y-4">
              {/* Method tabs */}
              <LogMethodTabs active={method} onChange={(m) => { setMethod(m); setText(""); setVoiceError(""); setScreenshotError(""); }} />

              {/* Project selector */}
              <div>
                <label className="text-white/40 text-xs font-medium mb-1.5 block">Project (optional)</label>
                <select
                  value={projectId}
                  onChange={e => setProjectId(e.target.value)}
                  className={inputCls}
                >
                  <option value="">No project selected</option>
                  {(projects || []).map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              {/* METHOD: Manual */}
              {method === "manual" && (
                <div className="space-y-3">
                  <div>
                    <label className="text-white/40 text-xs font-medium mb-1.5 block">What did the client ask for?</label>
                    <textarea
                      value={text}
                      onChange={e => setText(e.target.value)}
                      placeholder="Paste the client's exact message or describe the request…"
                      rows={5}
                      className={`${inputCls} resize-none`}
                    />
                  </div>
                  <div>
                    <label className="text-white/40 text-xs font-medium mb-1.5 block">Date received</label>
                    <input
                      type="datetime-local"
                      value={dateReceived}
                      onChange={e => setDateReceived(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>
              )}

              {/* METHOD: Email forward */}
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
                      <p>3. AI classification runs instantly</p>
                    </div>
                  </div>
                  <p className="text-white/30 text-xs text-center">Or paste the email content below to classify it now:</p>
                  <textarea
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="Paste the email body here…"
                    rows={4}
                    className={`${inputCls} resize-none`}
                  />
                </div>
              )}

              {/* METHOD: Voice */}
              {method === "voice_note" && (
                <div className="space-y-3">
                  <div className="flex flex-col items-center gap-4 py-4">
                    <button
                      onMouseDown={startRecording}
                      onMouseUp={stopRecording}
                      onTouchStart={startRecording}
                      onTouchEnd={stopRecording}
                      disabled={transcribing}
                      className={`w-20 h-20 rounded-full border-4 flex items-center justify-center transition-all ${
                        recording
                          ? "border-red-500 bg-red-500/20 scale-110 animate-pulse"
                          : "border-white/20 bg-white/5 hover:border-primary/50 hover:bg-primary/10"
                      } disabled:opacity-40`}
                    >
                      {transcribing ? (
                        <Loader2 className="w-8 h-8 text-white/60 animate-spin" />
                      ) : recording ? (
                        <MicOff className="w-8 h-8 text-red-400" />
                      ) : (
                        <Mic className="w-8 h-8 text-white/60" />
                      )}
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
                      <textarea
                        value={text}
                        onChange={e => setText(e.target.value)}
                        rows={4}
                        className={`${inputCls} resize-none`}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* METHOD: Screenshot */}
              {method === "screenshot" && (
                <div className="space-y-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={e => handleScreenshot(e.target.files[0])}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="w-full border-2 border-dashed border-white/15 hover:border-primary/40 rounded-xl p-8 flex flex-col items-center gap-3 transition-all disabled:opacity-40"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-8 h-8 text-primary animate-spin" />
                        <p className="text-white/50 text-sm">Extracting text from screenshot…</p>
                      </>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-white/20" />
                        <div className="text-center">
                          <p className="text-white/50 text-sm font-medium">Upload screenshot</p>
                          <p className="text-white/25 text-xs mt-1">Slack, iMessage, email — any conversation</p>
                        </div>
                      </>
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
                      <textarea
                        value={text}
                        onChange={e => setText(e.target.value)}
                        rows={4}
                        className={`${inputCls} resize-none`}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Analyze button */}
              <button
                onClick={handleAnalyze}
                disabled={!canAnalyze}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-30 text-white font-bold rounded-xl py-3.5 text-sm transition-all"
              >
                Analyze with AI →
              </button>
            </div>
          )}

          {/* RESULT */}
          {step === "result" && result && (
            <div className="space-y-4">
              {/* Classification badge */}
              <div className={`rounded-xl border p-4 space-y-2 ${cfg.cls}`}>
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-bold`}>{cfg.label}</span>
                  <span className="text-xs opacity-60">{Math.round((result.confidence || 0) * 100)}% confident</span>
                </div>
                <p className="text-sm leading-relaxed opacity-80">{result.reasoning}</p>
              </div>

              {/* Estimates */}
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

              {/* Original request */}
              <div className="bg-slate-800/60 rounded-xl p-3 border border-white/5">
                <p className="text-white/30 text-xs mb-1.5 font-medium">Your request</p>
                <p className="text-white/60 text-sm leading-relaxed line-clamp-3">{text}</p>
              </div>
            </div>
          )}
        </div>

        {/* Result action buttons */}
        {step === "result" && result && (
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