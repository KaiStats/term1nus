import React, { useState, useEffect } from "react";
import { X, ChevronLeft, ChevronRight, Loader2, CheckCircle2, FileText, Eye, Send, Mail } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

const TEMPLATES = {
  friendly: {
    label: "Friendly & Informative",
    desc: "Casual but professional. Great for long-term clients.",
    body: (clientName, projectName, date, total, items) =>
      `Hi ${clientName},\n\nI wanted to circle back on a few things that have come up during the project. The following items weren't part of our original scope — I've outlined them below along with the additional cost.\n\n${items}\n\nTotal additional cost: $${total}\n\nLet me know if you'd like me to proceed, and feel free to ask any questions!\n\nBest,`,
  },
  formal: {
    label: "Direct & Formal",
    desc: "Crisp and businesslike. Best for corporate clients.",
    body: (clientName, projectName, date, total, items) =>
      `Dear ${clientName},\n\nPlease find below a change order covering work that extends beyond the original project scope agreed on ${date}.\n\nProject: ${projectName}\n\n${items}\n\nTotal additional cost: $${total}\n\nApproval required before work can commence. Please reply to confirm your approval.\n\nRegards,`,
  },
  soft: {
    label: "Soft & Educational",
    desc: "Frames scope creep as new value. Best for non-technical clients.",
    body: (clientName, projectName, date, total, items) =>
      `Hi ${clientName},\n\nAs we've worked together, you've shared some great ideas that go beyond what we originally scoped — and I'd love to bring them to life!\n\nHere's what they'd add to the project:\n\n${items}\n\nInvestment to add these features: $${total}\n\nLet me know if you'd like to move forward — these additions will really elevate the final result.\n\nExcited to keep building with you,`,
  },
};

const STEPS = ["Items", "Details", "Template", "Email", "Send"];

export default function ChangeOrderWizard({ projectId, requestIds = [], onClose, onCreated }) {
  const [step, setStep] = useState(0);
  const [selectedRequests, setSelectedRequests] = useState(new Set(requestIds));
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [template, setTemplate] = useState("friendly");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [savedCO, setSavedCO] = useState(null);
  const [done, setDone] = useState(false);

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

  const { data: allRequests } = useQuery({
    queryKey: ["requests", projectId],
    queryFn: () => base44.entities.Request.filter({ project_id: projectId }),
    enabled: !!projectId,
  });

  const { data: allCOs } = useQuery({
    queryKey: ["change-orders", projectId],
    queryFn: () => base44.entities.ChangeOrder.filter({ project_id: projectId }),
    enabled: !!projectId,
  });

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => base44.auth.me(),
  });

  const pendingRequests = (allRequests || []).filter(
    r => r.user_decision === "billed_extra" || r.user_decision === "pending"
  );

  // Init items from selected requests
  useEffect(() => {
    if (requestIds.length > 0 && allRequests) {
      const reqs = allRequests.filter(r => requestIds.includes(r.id));
      const initItems = reqs.map(r => ({
        id: r.id,
        description: r.raw_text?.slice(0, 100) || "Additional work",
        hours: r.estimated_hours || 1,
        rate: user?.hourly_rate || 100,
        subtotal: (r.estimated_hours || 1) * (user?.hourly_rate || 100),
      }));
      setItems(initItems);
    }
  }, [allRequests, requestIds, user]);

  // Auto-populate title + description when project loaded
  useEffect(() => {
    if (project && !title) {
      const coNum = (allCOs?.length || 0) + 1;
      const num = String(coNum).padStart(3, "0");
      setTitle(`Change Order #${num} for ${project.name}`);
    }
  }, [project, allCOs]);

  // Build email from template
  const buildEmail = () => {
    const clientName = client?.name || "Client";
    const projectName = project?.name || "our project";
    const date = format(new Date(), "MMMM d, yyyy");
    const total = items.reduce((s, i) => s + (i.hours * i.rate), 0);
    const itemsList = items.map(i => `• ${i.description} — ${i.hours}h @ $${i.rate}/hr = $${i.hours * i.rate}`).join("\n");
    const tmpl = TEMPLATES[template];
    const body = tmpl.body(clientName, projectName, date, total.toLocaleString(), itemsList);
    setEmailSubject(`Change Order: ${title}`);
    setEmailBody(body + `\n${user?.full_name || "Your Freelancer"}`);
  };

  const handleNextStep = () => {
    if (step === 1 && items.length === 0) return;
    if (step === 2) buildEmail();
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

  const toggleRequest = (id) => {
    setSelectedRequests(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        setItems(prev2 => prev2.filter(i => i.id !== id));
      } else {
        next.add(id);
        const req = allRequests?.find(r => r.id === id);
        if (req) {
          const rate = user?.hourly_rate || 100;
          setItems(prev2 => [...prev2, {
            id: req.id,
            description: req.raw_text?.slice(0, 100) || "Additional work",
            hours: req.estimated_hours || 1,
            rate,
            subtotal: (req.estimated_hours || 1) * rate,
          }]);
        }
      }
      return next;
    });
  };

  const addBlankItem = () => {
    setItems(prev => [...prev, { id: `custom-${Date.now()}`, description: "", hours: 1, rate: user?.hourly_rate || 100, subtotal: user?.hourly_rate || 100 }]);
  };

  const totalAmount = items.reduce((s, i) => s + (i.hours * i.rate), 0);

  const handleSaveAndGenerate = async () => {
    setGenerating(true);
    try {
      const coNum = String((allCOs?.length || 0) + 1).padStart(3, "0");
      const orderNumber = `CO-${new Date().getFullYear()}-${coNum}`;

      const co = await base44.entities.ChangeOrder.create({
        project_id: projectId || undefined,
        title,
        description,
        items_json: JSON.stringify(items),
        additional_hours: items.reduce((s, i) => s + (i.hours || 0), 0),
        additional_amount: totalAmount,
        status: "draft",
        order_number: orderNumber,
        template,
        email_subject: emailSubject,
        email_body: emailBody,
      });

      setSavedCO(co);

      // Generate PDF
      await base44.functions.invoke("generateChangeOrderPDF", { change_order_id: co.id });

      setStep(4);
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const handleSend = async () => {
    if (!savedCO) return;
    setSending(true);
    try {
      await base44.functions.invoke("sendChangeOrder", { change_order_id: savedCO.id });
      setDone(true);
      onCreated?.();
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const handleOpenMailClient = () => {
    if (!savedCO) return;
    const mailto = `mailto:${client?.email || ""}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    window.open(mailto, "_blank");
    // Also mark as sent
    base44.entities.ChangeOrder.update(savedCO.id, { status: "sent", sent_at: new Date().toISOString() });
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
            {/* Step dots */}
            <div className="flex gap-1.5">
              {STEPS.map((_, i) => (
                <div key={i} className={`w-2 h-2 rounded-full transition-all ${i === step ? "bg-primary w-4" : i < step ? "bg-primary/50" : "bg-white/10"}`} />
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
              <p className="text-white/40 text-sm text-center max-w-sm">The client will receive your change order. You'll be notified when they respond.</p>
              <button onClick={onClose} className="mt-2 bg-primary/20 hover:bg-primary/30 text-primary px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors">
                Done
              </button>
            </div>
          )}

          {/* STEP 0: Select items */}
          {step === 0 && !done && (
            <div className="space-y-4">
              <p className="text-white/40 text-sm">Select client requests to include in this change order.</p>

              {pendingRequests.length === 0 ? (
                <div className="bg-slate-800/50 border border-white/5 rounded-xl p-6 text-center">
                  <p className="text-white/30 text-sm">No billed/pending requests for this project.</p>
                  <p className="text-white/20 text-xs mt-1">You can still add custom line items in the next step.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {pendingRequests.map(req => (
                    <div
                      key={req.id}
                      onClick={() => toggleRequest(req.id)}
                      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        selectedRequests.has(req.id)
                          ? "border-primary/30 bg-primary/10"
                          : "border-white/5 bg-slate-800/40 hover:border-white/15"
                      }`}
                    >
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${selectedRequests.has(req.id) ? "border-primary bg-primary" : "border-white/20"}`}>
                        {selectedRequests.has(req.id) && <span className="text-white text-xs">✓</span>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white/70 text-sm line-clamp-2">{req.raw_text}</p>
                        <div className="flex gap-3 mt-1">
                          {req.estimated_hours > 0 && <span className="text-white/30 text-xs">{req.estimated_hours}h</span>}
                          {req.estimated_value > 0 && <span className="text-amber-400 text-xs font-semibold">${req.estimated_value}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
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
                <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} className={`${inputCls} resize-none`} placeholder="Brief context for this change order…" />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-white/40 text-xs font-medium">Line items</label>
                  <button onClick={addBlankItem} className="text-primary text-xs font-semibold hover:text-primary/80 transition-colors">+ Add item</button>
                </div>

                <div className="space-y-2">
                  {items.map((item, idx) => (
                    <div key={item.id} className="bg-slate-800/60 border border-white/5 rounded-xl p-3 space-y-2">
                      <input
                        value={item.description}
                        onChange={e => updateItem(idx, "description", e.target.value)}
                        placeholder="Item description"
                        className="w-full bg-transparent text-white text-sm outline-none placeholder-white/20 border-b border-white/10 pb-1"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-white/20 text-xs">Hours</label>
                          <input type="number" step="0.5" value={item.hours} onChange={e => updateItem(idx, "hours", e.target.value)}
                            className="w-full bg-transparent text-white text-sm outline-none" />
                        </div>
                        <div>
                          <label className="text-white/20 text-xs">Rate ($/hr)</label>
                          <input type="number" value={item.rate} onChange={e => updateItem(idx, "rate", e.target.value)}
                            className="w-full bg-transparent text-white text-sm outline-none" />
                        </div>
                        <div className="text-right">
                          <label className="text-white/20 text-xs">Subtotal</label>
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
              {Object.entries(TEMPLATES).map(([key, tmpl]) => (
                <div
                  key={key}
                  onClick={() => setTemplate(key)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${template === key ? "border-primary/40 bg-primary/10" : "border-white/5 bg-slate-800/40 hover:border-white/15"}`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${template === key ? "border-primary" : "border-white/20"}`}>
                      {template === key && <div className="w-2 h-2 rounded-full bg-primary" />}
                    </div>
                    <span className="text-white font-semibold text-sm">{tmpl.label}</span>
                  </div>
                  <p className="text-white/40 text-xs ml-6">{tmpl.desc}</p>
                  <div className="mt-2 ml-6 bg-slate-700/40 rounded-lg p-2">
                    <p className="text-white/30 text-xs italic line-clamp-2">
                      {tmpl.body("Client", "Project", "today", "X", "• Items…").split("\n").slice(0, 2).join(" ")}
                    </p>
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
                <button onClick={() => setShowPreview(!showPreview)} className="flex items-center gap-1.5 text-primary text-xs font-medium hover:text-primary/80 transition-colors">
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
                    <textarea value={emailBody} onChange={e => setEmailBody(e.target.value)} rows={12} className={`${inputCls} resize-none font-mono text-xs`} />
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
                    <div>
                      <p className="text-white font-semibold text-sm">PDF generated successfully</p>
                      <p className="text-white/40 text-xs">{savedCO.title}</p>
                    </div>
                    {savedCO.pdf_url && (
                      <a href={savedCO.pdf_url} target="_blank" rel="noreferrer"
                        className="ml-auto text-primary text-xs font-semibold hover:underline">View PDF →</a>
                    )}
                  </div>

                  <div>
                    <p className="text-white/40 text-sm mb-3">How would you like to send it?</p>
                    <div className="space-y-2">
                      <button
                        onClick={handleSend}
                        disabled={sending}
                        className="w-full flex items-center gap-3 p-4 rounded-xl border border-primary/30 bg-primary/10 hover:bg-primary/20 transition-colors text-left"
                      >
                        <Send className="w-5 h-5 text-primary flex-shrink-0" />
                        <div>
                          <p className="text-white font-semibold text-sm">Send via ScopeGuard</p>
                          <p className="text-white/30 text-xs">Delivered instantly, with open tracking</p>
                        </div>
                        {sending && <Loader2 className="w-4 h-4 text-primary animate-spin ml-auto" />}
                      </button>

                      <button
                        onClick={handleOpenMailClient}
                        className="w-full flex items-center gap-3 p-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors text-left"
                      >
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

        {/* Footer buttons */}
        {!done && (
          <div className="px-5 py-4 border-t border-white/5 flex-shrink-0">
            {step === 0 && (
              <button onClick={handleNextStep} className="w-full bg-primary hover:bg-primary/90 text-white font-bold rounded-xl py-3 text-sm transition-all">
                Continue → {selectedRequests.size > 0 ? `(${selectedRequests.size} item${selectedRequests.size !== 1 ? "s" : ""} selected)` : "(no items — add custom)"}
              </button>
            )}
            {step === 1 && (
              <button onClick={handleNextStep} disabled={items.length === 0 && totalAmount === 0} className="w-full bg-primary hover:bg-primary/90 disabled:opacity-30 text-white font-bold rounded-xl py-3 text-sm transition-all">
                Continue → Choose template
              </button>
            )}
            {step === 2 && (
              <button onClick={handleNextStep} className="w-full bg-primary hover:bg-primary/90 text-white font-bold rounded-xl py-3 text-sm transition-all">
                Continue → Edit email
              </button>
            )}
            {step === 3 && (
              <button onClick={handleSaveAndGenerate} disabled={generating || !emailSubject} className="w-full bg-primary hover:bg-primary/90 disabled:opacity-30 text-white font-bold rounded-xl py-3 text-sm transition-all flex items-center justify-center gap-2">
                {generating ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating PDF…</> : <><FileText className="w-4 h-4" /> Generate PDF & Preview</>}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}