import React, { useState, useEffect } from "react";
import * as Sentry from "@sentry/react";
import { X, ChevronLeft, Loader2, CheckCircle2, FileText, Eye, Send, Mail, Shield } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

const TEMPLATES = {
  snapshot: {
    label: "Scope Snapshot Reference",
    desc: "Best when protected by snapshot — invokes your legal backing.",
    preview: "As you'll see in the scope snapshot we agreed to, this is in the 'NOT INCLUDED' section…",
    body: (clientName, itemText, date, total, hours, snapshotDate) =>
      `Hi ${clientName},\n\nYou requested ${itemText} on ${date}. As you'll see in the scope snapshot we both agreed to${snapshotDate ? ` (sent ${snapshotDate})` : ""}, this is in the "NOT INCLUDED" section.\n\nI'd love to bring this to life for an additional $${total}.\n\nLet me know if you'd like to proceed — I can get started right away.\n\nBest,`,
  },
  friendly: {
    label: "Friendly Extra Work",
    desc: "Casual but professional. Great for reasonable add-ons.",
    preview: "Great question about [item]. That's outside the original scope, but I can definitely handle it…",
    body: (clientName, itemText, date, total, hours) =>
      `Hi ${clientName},\n\nGreat question about ${itemText}. That's outside the original project scope, but I can definitely handle it.\n\nIt would take me approximately ${hours} hours and cost $${total}. Happy to move forward if you'd like to add it on.\n\nInterested?\n\nBest,`,
  },
  formal: {
    label: "Formal Change Order",
    desc: "Professional and direct. Best for larger additions.",
    preview: "Please find attached a formal change order for additional scope…",
    body: (clientName, itemText, date, total, hours) =>
      `Dear ${clientName},\n\nPlease find attached a formal change order for additional scope. As discussed, the following items were not included in the original project:\n\n• ${itemText}\n\nEstimated hours: ${hours}\nCost: $${total}\n\nPlease review and confirm your approval to proceed. Work will commence upon receipt of confirmation.\n\nRegards,`,
  },
};

const STEPS = ["Confirm", "Details", "Template", "Email", "Send"];

export default function ChangeOrderWizard({ projectId, requestId, requestIds = [], onClose, onCreated }) {
  const [step, setStep] = useState(0);
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [template, setTemplate] = useState("friendly");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [savedCO, setSavedCO] = useState(null);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);

  // Determine the primary triggering request id
  const primaryRequestId = requestId || (requestIds.length > 0 ? requestIds[0] : null);

  const { data: project } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => base44.entities.Project.filter({ id: projectId }).then(r => r[0]),
    enabled: !!projectId,
  });

  const { data: client } = useQuery({
    queryKey: ["client", project?.client_id],
    queryFn: () => base44.entities.Client.filter({ id: project.client_id }).then(r => r[0]),
    enabled: !!project?.client_id,
  });

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => base44.auth.me(),
  });

  const { data: allCOs } = useQuery({
    queryKey: ["change-orders-count", projectId],
    queryFn: () => projectId ? base44.entities.ChangeOrder.filter({ project_id: projectId }) : Promise.resolve([]),
    enabled: true,
  });

  // Fetch the triggering request
  const { data: triggeringRequest } = useQuery({
    queryKey: ["request", primaryRequestId],
    queryFn: () => base44.entities.Request.filter({ id: primaryRequestId }).then(r => r[0]),
    enabled: !!primaryRequestId,
  });

  // Fetch the linked scope snapshot
  const { data: linkedSnapshot } = useQuery({
    queryKey: ["snapshot", triggeringRequest?.scope_snapshot_id],
    queryFn: () => base44.entities.ScopeSnapshot.filter({ id: triggeringRequest.scope_snapshot_id }).then(r => r[0]),
    enabled: !!triggeringRequest?.scope_snapshot_id,
  });

  const isProtected = triggeringRequest?.was_in_snapshot === "in_not_included";

  // Init items from request
  useEffect(() => {
    if (triggeringRequest && user) {
      const rate = user?.hourly_rate || 100;
      const hrs = triggeringRequest.estimated_hours || 1;
      setItems([{
        id: triggeringRequest.id,
        description: triggeringRequest.raw_text?.slice(0, 120) || "Additional work",
        hours: hrs,
        rate,
        subtotal: hrs * rate,
      }]);
      // Auto-select snapshot template if protected
      if (triggeringRequest.was_in_snapshot === "in_not_included") {
        setTemplate("snapshot");
      }
    }
  }, [triggeringRequest, user]);

  useEffect(() => {
    if (project && !title) {
      const coNum = String((allCOs?.length || 0) + 1).padStart(3, "0");
      setTitle(`Change Order #${coNum} for ${project.name}`);
    }
  }, [project, allCOs]);

  const totalAmount = items.reduce((s, i) => s + (i.hours * i.rate), 0);

  const buildEmail = () => {
    const clientName = client?.name || "Client";
    const date = format(new Date(), "MMMM d, yyyy");
    const itemText = items[0]?.description || "additional work";
    const hours = items.reduce((s, i) => s + (i.hours || 0), 0);
    const snapshotDate = linkedSnapshot?.created_date ? format(new Date(linkedSnapshot.created_date), "MMMM d, yyyy") : null;
    const tmpl = TEMPLATES[template];
    const body = tmpl.body(clientName, itemText, date, totalAmount.toLocaleString(), hours, snapshotDate);
    setEmailSubject(`Change Order: ${title}`);
    setEmailBody(body + `\n${user?.full_name || "Your Freelancer"}`);
  };

  const handleNextStep = () => {
    if (step === 2) buildEmail();
    setError(null);
    setStep(s => s + 1);
  };

  const updateItem = (idx, field, val) => {
    setItems(prev => prev.map((item, i) => {
      if (i !== idx) return item;
      const updated = { ...item, [field]: field === "description" ? val : parseFloat(val) || 0 };
      updated.subtotal = (updated.hours || 0) * (updated.rate || 0);
      return updated;
    }));
  };

  const addBlankItem = () => {
    setItems(prev => [...prev, { id: `custom-${Date.now()}`, description: "", hours: 1, rate: user?.hourly_rate || 100, subtotal: user?.hourly_rate || 100 }]);
  };

  const removeItem = (idx) => setItems(prev => prev.filter((_, i) => i !== idx));

  const handleSaveAndGenerate = async () => {
    setError(null);
    setGenerating(true);
    try {
      const coNum = String((allCOs?.length || 0) + 1).padStart(3, "0");
      const orderNumber = `CO-${new Date().getFullYear()}-${coNum}`;

      const co = await base44.entities.ChangeOrder.create({
        project_id: projectId || undefined,
        request_id: primaryRequestId || undefined,
        scope_snapshot_id: triggeringRequest?.scope_snapshot_id || undefined,
        title,
        description,
        items_json: JSON.stringify(items),
        amount: totalAmount,
        additional_amount: totalAmount,
        status: "draft",
        order_number: orderNumber,
        template,
        email_subject: emailSubject,
        email_body: emailBody,
      });

      // Generate PDF then re-fetch CO so pdf_url is populated in local state
      await base44.functions.invoke("generateChangeOrderPDF", { change_order_id: co.id });
      const refreshed = await base44.entities.ChangeOrder.filter({ id: co.id });
      setSavedCO(refreshed[0] || co);

      // Audit log — created + pdf generated
      const me = await base44.auth.me();
      await base44.entities.AuditLog.create({
        entity_type: "ChangeOrder",
        entity_id: co.id,
        user_id: me?.id,
        user_name: me?.full_name || me?.email || "Unknown",
        action: "created",
        detail: `Change order created: "${title}" for $${totalAmount.toLocaleString()}`,
        project_id: projectId || null,
      });
      await base44.entities.AuditLog.create({
        entity_type: "ChangeOrder",
        entity_id: co.id,
        user_id: me?.id,
        user_name: me?.full_name || me?.email || "Unknown",
        action: "pdf_generated",
        detail: "PDF generated and ready to send",
        project_id: projectId || null,
      });

      setStep(4);
    } catch (err) {
      console.error(err);
      Sentry.captureException(err, {
        tags: { action: "generate_co_pdf" },
        extra: { userEmail: user?.email }
      });
      setError("Failed to generate the change order PDF. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSend = async () => {
    if (!savedCO) return;
    setError(null);
    setSending(true);
    try {
      await base44.functions.invoke("sendChangeOrder", { change_order_id: savedCO.id });
      setDone(true);
      onCreated?.();
    } catch (err) {
      console.error(err);
      Sentry.captureException(err, {
        tags: { action: "send_change_order" },
        extra: { changeOrderId: savedCO?.id, userEmail: user?.email }
      });
      setError("Failed to send. Check the client's email address and try again.");
    } finally {
      setSending(false);
    }
  };

  const handleOpenMailClient = async () => {
    if (!savedCO) return;
    const mailto = `mailto:${client?.email || ""}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    window.open(mailto, "_blank");
    const sentAt = new Date().toISOString();
    await base44.entities.ChangeOrder.update(savedCO.id, {
      status: "sent",
      sent_at: sentAt,
      followup_1_at: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      followup_2_at: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(),
    });
    setDone(true);
    onCreated?.();
  };

  const inputCls = "w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-primary/50 placeholder-white/20";

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-2xl shadow-2xl max-h-[93vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 flex-shrink-0">
          <div className="flex items-center gap-3">
            {step > 0 && step < 4 && !generating && (
              <button onClick={() => setStep(s => s - 1)} className="text-white/30 hover:text-white transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <h2 className="text-white font-semibold text-base">
              {done ? "Change Order Sent!" : `New Change Order — ${STEPS[step]}`}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              {STEPS.map((_, i) => (
                <div key={i} className={`h-2 rounded-full transition-all ${i === step ? "bg-primary w-4" : i < step ? "bg-primary/50 w-2" : "bg-white/10 w-2"}`} />
              ))}
            </div>
            <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto flex-1 p-5">
          {/* DONE */}
          {done && (
            <div className="flex flex-col items-center py-10 gap-4">
              <CheckCircle2 className="w-16 h-16 text-emerald-400" />
              <p className="text-white font-bold text-xl">Change order sent!</p>
              <p className="text-white/40 text-sm text-center max-w-sm">Follow-up reminders are scheduled automatically. You'll be notified when they respond.</p>
              <button onClick={onClose} className="mt-2 bg-primary/20 hover:bg-primary/30 text-primary px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors">Done</button>
            </div>
          )}

          {/* STEP 0: Confirm item */}
          {step === 0 && !done && (
            <div className="space-y-4">
              <p className="text-white/50 text-sm">Review the request that triggered this change order.</p>

              {triggeringRequest ? (
                <div className="space-y-3">
                  {/* Protected badge */}
                  {isProtected && (
                    <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-3">
                      <Shield className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      <p className="text-emerald-400 text-sm font-semibold">🛡️ This is in your "NOT INCLUDED" section — you have clear backing to charge.</p>
                    </div>
                  )}

                  {/* Request card */}
                  <div className="bg-slate-800/60 border border-white/5 rounded-xl p-4 space-y-2">
                    <p className="text-white/30 text-xs font-semibold uppercase">Client request</p>
                    <p className="text-white text-sm leading-relaxed">{triggeringRequest.raw_text}</p>
                    <div className="flex gap-3 mt-2">
                      {triggeringRequest.estimated_hours > 0 && (
                        <span className="text-white/30 text-xs">{triggeringRequest.estimated_hours}h estimated</span>
                      )}
                      {triggeringRequest.estimated_value > 0 && (
                        <span className="text-amber-400 text-xs font-semibold">${triggeringRequest.estimated_value.toLocaleString()} estimated value</span>
                      )}
                    </div>
                  </div>

                  {/* Snapshot reference */}
                  {linkedSnapshot && (
                    <div className="bg-slate-800/40 border border-white/5 rounded-xl p-4 space-y-1.5">
                      <p className="text-white/30 text-xs font-semibold uppercase">Scope snapshot reference</p>
                      <p className="text-white/60 text-sm font-medium">{linkedSnapshot.title}</p>
                      {linkedSnapshot.created_date && (
                        <p className="text-white/30 text-xs">Sent on {format(new Date(linkedSnapshot.created_date), "MMMM d, yyyy")}</p>
                      )}
                      {triggeringRequest.snapshot_reference && (
                        <div className="mt-2 bg-red-500/10 border border-red-500/20 rounded-lg p-2">
                          <p className="text-red-400 text-xs">📌 NOT INCLUDED item matched: "{triggeringRequest.snapshot_reference}"</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-slate-800/50 rounded-xl p-6 text-center">
                  <p className="text-white/40 text-sm">No specific request linked. You can add custom line items in the next step.</p>
                </div>
              )}
            </div>
          )}

          {/* STEP 1: Edit line items */}
          {step === 1 && !done && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-white/40 text-xs font-medium block">Change order title</label>
                <input value={title} onChange={e => setTitle(e.target.value)} className={inputCls} />
              </div>
              <div className="space-y-2">
                <label className="text-white/40 text-xs font-medium block">Description (optional)</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2}
                  className={`${inputCls} resize-none`} placeholder="Brief context for this change order…" />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-white/40 text-xs font-medium">Line items</label>
                  <button onClick={addBlankItem} className="text-primary text-xs font-semibold hover:text-primary/80 transition-colors">+ Add item</button>
                </div>
                <div className="space-y-2">
                  {items.map((item, idx) => (
                    <div key={item.id} className="bg-slate-800/60 border border-white/5 rounded-xl p-3 space-y-2">
                      <div className="flex items-start gap-2">
                        <input value={item.description} onChange={e => updateItem(idx, "description", e.target.value)}
                          placeholder="Item description"
                          className="flex-1 bg-transparent text-white text-sm outline-none placeholder-white/20 border-b border-white/10 pb-1" />
                        <button onClick={() => removeItem(idx)} className="text-white/20 hover:text-red-400 text-xs flex-shrink-0 mt-1 transition-colors">✕</button>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="text-white/20 text-xs block mb-0.5">Hours</label>
                          <input type="number" step="0.5" min="0" value={item.hours} onChange={e => updateItem(idx, "hours", e.target.value)}
                            className="w-full bg-transparent text-white text-sm outline-none border-b border-white/10 pb-0.5" />
                        </div>
                        <div>
                          <label className="text-white/20 text-xs block mb-0.5">Rate ($/hr)</label>
                          <input type="number" min="0" value={item.rate} onChange={e => updateItem(idx, "rate", e.target.value)}
                            className="w-full bg-transparent text-white text-sm outline-none border-b border-white/10 pb-0.5" />
                        </div>
                        <div className="text-right">
                          <label className="text-white/20 text-xs block mb-0.5">Subtotal</label>
                          <p className="text-emerald-400 font-bold text-sm">${((item.hours || 0) * (item.rate || 0)).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3">
                  <span className="text-white/40 text-sm">Total</span>
                  <span className="text-white font-extrabold text-xl">${totalAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Template */}
          {step === 2 && !done && (
            <div className="space-y-3">
              <p className="text-white/40 text-sm">Choose the tone for your email.</p>
              {isProtected && (
                <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  <p className="text-emerald-400 text-xs">"Scope Snapshot Reference" is recommended — this item is protected.</p>
                </div>
              )}
              {Object.entries(TEMPLATES).map(([key, tmpl]) => (
                <div key={key} onClick={() => setTemplate(key)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${template === key ? "border-primary/40 bg-primary/10" : "border-white/5 bg-slate-800/40 hover:border-white/15"}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${template === key ? "border-primary" : "border-white/20"}`}>
                      {template === key && <div className="w-2 h-2 rounded-full bg-primary" />}
                    </div>
                    <span className="text-white font-semibold text-sm">{tmpl.label}</span>
                    {key === "snapshot" && isProtected && (
                      <span className="text-xs bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 rounded-full">Recommended</span>
                    )}
                  </div>
                  <p className="text-white/40 text-xs ml-6">{tmpl.desc}</p>
                  <div className="mt-2 ml-6 bg-slate-700/40 rounded-lg p-2">
                    <p className="text-white/30 text-xs italic line-clamp-2">{tmpl.preview}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* STEP 3: Email */}
          {step === 3 && !done && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-white/40 text-xs font-medium">Email to {client?.name || "client"}</label>
                <button onClick={() => setShowPreview(!showPreview)}
                  className="flex items-center gap-1.5 text-primary text-xs font-medium hover:text-primary/80 transition-colors">
                  <Eye className="w-3.5 h-3.5" />
                  {showPreview ? "Edit" : "Preview"}
                </button>
              </div>

              {showPreview ? (
                <div className="bg-white rounded-xl p-5 text-slate-800 text-sm leading-relaxed whitespace-pre-wrap max-h-80 overflow-y-auto">
                  <p className="font-bold mb-1">{emailSubject}</p>
                  <hr className="my-2 border-slate-200" />
                  {emailBody}
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="text-white/30 text-xs mb-1 block">Subject</label>
                    <input value={emailSubject} onChange={e => setEmailSubject(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="text-white/30 text-xs mb-1 block">Body</label>
                    <textarea value={emailBody} onChange={e => setEmailBody(e.target.value)}
                      rows={12} className={`${inputCls} resize-none font-mono text-xs`} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: Generate + Send */}
          {step === 4 && !done && (
            <div className="space-y-4">
              {generating ? (
                <div className="flex flex-col items-center py-10 gap-4">
                  <div className="relative w-14 h-14">
                    <div className="absolute inset-0 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                    <FileText className="absolute inset-0 m-auto w-6 h-6 text-primary/60" />
                  </div>
                  <p className="text-white font-semibold">Generating PDF…</p>
                  <p className="text-white/30 text-sm">Creating your professional change order document</p>
                </div>
              ) : savedCO ? (
                <div className="space-y-4">
                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold text-sm">PDF generated</p>
                      <p className="text-white/40 text-xs truncate">{savedCO.title}</p>
                    </div>
                    {savedCO.pdf_url && (
                      <a href={savedCO.pdf_url} target="_blank" rel="noreferrer"
                        className="text-primary text-xs font-semibold hover:underline flex-shrink-0">View →</a>
                    )}
                  </div>

                  {isProtected && (
                    <div className="flex items-start gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3">
                      <Shield className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <p className="text-emerald-400 text-xs">Legal backing included in PDF — the scope snapshot reference is noted in the document.</p>
                    </div>
                  )}

                  <div>
                    <p className="text-white/40 text-sm mb-3">How would you like to send it?</p>
                    <div className="space-y-2">
                      <button onClick={handleSend} disabled={sending}
                        className="w-full flex items-center gap-3 p-4 rounded-xl border border-primary/30 bg-primary/10 hover:bg-primary/20 transition-colors text-left">
                        <Send className="w-5 h-5 text-primary flex-shrink-0" />
                        <div className="flex-1">
                          <p className="text-white font-semibold text-sm">Send via Term1nus</p>
                          <p className="text-white/30 text-xs">Sent instantly · Follow-up reminders auto-scheduled at 5 & 12 days</p>
                        </div>
                        {sending && <Loader2 className="w-4 h-4 text-primary animate-spin" />}
                      </button>

                      <button onClick={handleOpenMailClient}
                        className="w-full flex items-center gap-3 p-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors text-left">
                        <Mail className="w-5 h-5 text-white/40 flex-shrink-0" />
                        <div>
                          <p className="text-white font-semibold text-sm">Send via my email client</p>
                          <p className="text-white/30 text-xs">Opens your default mail app pre-filled</p>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-white/40 text-sm">Ready to generate your change order PDF.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {!done && (
          <div className="px-5 py-4 border-t border-white/5 flex-shrink-0">
            {error && (
              <div className="mb-3 flex items-start gap-2 bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3">
                <span className="text-red-400 text-sm leading-snug">{error}</span>
              </div>
            )}
            {step === 0 && (
              <button onClick={handleNextStep}
                className="w-full bg-primary hover:bg-primary/90 text-white font-bold rounded-xl py-3 text-sm transition-all">
                Continue → Edit Details
              </button>
            )}
            {step === 1 && (
              <button onClick={handleNextStep} disabled={items.length === 0}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-30 text-white font-bold rounded-xl py-3 text-sm transition-all">
                Continue → Choose Template
              </button>
            )}
            {step === 2 && (
              <button onClick={handleNextStep}
                className="w-full bg-primary hover:bg-primary/90 text-white font-bold rounded-xl py-3 text-sm transition-all">
                Continue → Customize Email
              </button>
            )}
            {step === 3 && (
              <button onClick={handleSaveAndGenerate} disabled={generating || !emailSubject}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-30 text-white font-bold rounded-xl py-3 text-sm transition-all flex items-center justify-center gap-2">
                {generating
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating PDF…</>
                  : <><FileText className="w-4 h-4" /> Generate PDF & Preview</>}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}