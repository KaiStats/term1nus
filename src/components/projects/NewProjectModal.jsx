import React, { useState } from "react";
import { X, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

const PROJECT_TEMPLATES = [
  {
    id: "web",
    emoji: "🌐",
    label: "Web Project",
    name: "Website Redesign",
    description: "Design and develop a responsive website. Includes up to 5 pages, 2 revision rounds. Excludes copywriting, stock photography, SEO, and ongoing maintenance.",
    hours: 40,
    amount: 4000,
  },
  {
    id: "brand",
    emoji: "✏️",
    label: "Brand Identity",
    name: "Brand Identity Design",
    description: "Logo design, color palette, typography system, and brand guidelines. Includes 3 logo concepts, 2 revision rounds. Excludes brand applications (business cards, signage, etc.).",
    hours: 20,
    amount: 2500,
  },
  {
    id: "app",
    emoji: "📱",
    label: "Mobile App",
    name: "Mobile App Design",
    description: "UI/UX design for iOS and Android. Includes wireframes, high-fidelity mockups, and prototype. Excludes development, backend, and app store submission.",
    hours: 60,
    amount: 6000,
  },
  {
    id: "custom",
    emoji: "⚡",
    label: "Custom",
    name: "",
    description: "",
    hours: "",
    amount: "",
  },
];

const STEPS = ["Template", "Project Details", "Client Info"];

export default function NewProjectModal({ onClose }) {
  const [step, setStep] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    contract_amount: "",
    contract_hours: "",
    start_date: new Date().toISOString().slice(0, 10),
    end_date: "",
    client_name: "",
    client_email: "",
    client_company: "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const update = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const applyTemplate = (tmpl) => {
    setSelectedTemplate(tmpl.id);
    setForm(f => ({
      ...f,
      name: tmpl.name,
      description: tmpl.description,
      contract_amount: tmpl.amount ? String(tmpl.amount) : f.contract_amount,
      contract_hours: tmpl.hours ? String(tmpl.hours) : f.contract_hours,
    }));
    setStep(1);
  };

  const handleSave = async () => {
    if (!form.name || !form.contract_amount || !form.start_date) return;
    setSaving(true);
    try {
      let clientId;
      if (form.client_name && form.client_email) {
        const client = await base44.entities.Client.create({
          name: form.client_name,
          email: form.client_email,
          company: form.client_company,
        });
        clientId = client.id;
      }
      await base44.entities.Project.create({
        name: form.name,
        description: form.description,
        contract_amount: parseFloat(form.contract_amount),
        contract_hours: form.contract_hours ? parseFloat(form.contract_hours) : undefined,
        start_date: form.start_date,
        end_date: form.end_date || undefined,
        client_id: clientId,
        status: "active",
      });
      setSaved(true);
      setTimeout(() => onClose(), 1200);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const inputCls = "w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-primary/50 placeholder-white/20";

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 sticky top-0 bg-slate-900 z-10">
          <div>
            <h2 className="text-white font-semibold text-base">New project</h2>
            {!saved && (
              <p className="text-white/30 text-xs mt-0.5">Step {step + 1} of {STEPS.length} — {STEPS[step]}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* Step dots */}
            {!saved && (
              <div className="flex gap-1.5">
                {STEPS.map((_, i) => (
                  <div key={i} className={`h-1.5 rounded-full transition-all ${
                    i === step ? "w-4 bg-yellow-400" : i < step ? "w-2 bg-yellow-400/50" : "w-2 bg-white/10"
                  }`} />
                ))}
              </div>
            )}
            <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {saved ? (
          <div className="flex flex-col items-center py-12 gap-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-400" />
            <p className="text-white font-semibold">Project created!</p>
          </div>
        ) : (
          <div className="p-5 space-y-4">

            {/* STEP 0: Template selector */}
            {step === 0 && (
              <div className="space-y-3">
                <p className="text-white/40 text-sm">Start from a template to pre-fill your project scope.</p>
                <div className="grid grid-cols-2 gap-2">
                  {PROJECT_TEMPLATES.map(tmpl => (
                    <button
                      key={tmpl.id}
                      onClick={() => applyTemplate(tmpl)}
                      className={`flex flex-col items-start gap-1.5 p-4 rounded-xl border text-left transition-all hover:border-yellow-400/40 hover:bg-yellow-400/5 ${
                        tmpl.id === "custom"
                          ? "border-white/10 bg-white/3"
                          : "border-white/10 bg-slate-800/50"
                      }`}
                    >
                      <span className="text-2xl">{tmpl.emoji}</span>
                      <span className="text-white font-semibold text-sm">{tmpl.label}</span>
                      {tmpl.amount ? (
                        <span className="text-white/30 text-xs">~${tmpl.amount.toLocaleString()} · {tmpl.hours}h</span>
                      ) : (
                        <span className="text-white/30 text-xs">Start from scratch</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 1: Project details */}
            {step === 1 && (
              <>
                <div>
                  <label className="text-white/50 text-xs font-medium mb-1.5 block">Project name *</label>
                  <input
                    value={form.name}
                    onChange={e => update("name", e.target.value)}
                    placeholder="e.g. Acme Website Redesign"
                    className={inputCls}
                    autoFocus
                  />
                </div>
                <div>
                  <label className="text-white/50 text-xs font-medium mb-1.5 block">Description / Scope summary</label>
                  <textarea
                    value={form.description}
                    onChange={e => update("description", e.target.value)}
                    rows={3}
                    className={`${inputCls} resize-none`}
                  />
                  <p className="text-white/30 text-xs mt-1">This helps the AI classify future client requests accurately.</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-white/50 text-xs font-medium mb-1.5 block">Contract amount ($) *</label>
                    <input type="number" value={form.contract_amount} onChange={e => update("contract_amount", e.target.value)} placeholder="5000" className={inputCls} />
                  </div>
                  <div>
                    <label className="text-white/50 text-xs font-medium mb-1.5 block">Estimated hours</label>
                    <input type="number" value={form.contract_hours} onChange={e => update("contract_hours", e.target.value)} placeholder="40" className={inputCls} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-white/50 text-xs font-medium mb-1.5 block">Start date *</label>
                    <input type="date" value={form.start_date} onChange={e => update("start_date", e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="text-white/50 text-xs font-medium mb-1.5 block">End date</label>
                    <input type="date" value={form.end_date} onChange={e => update("end_date", e.target.value)} className={inputCls} />
                  </div>
                </div>
                <div className="flex gap-3 pt-1">
                  <button onClick={() => setStep(0)} className="px-4 py-3 rounded-xl border border-white/10 text-white/50 text-sm hover:text-white transition-colors">← Back</button>
                  <button
                    onClick={() => setStep(2)}
                    disabled={!form.name || !form.contract_amount || !form.start_date}
                    className="flex-1 bg-primary hover:bg-primary/90 disabled:opacity-40 text-white font-semibold rounded-xl py-3 text-sm transition-all"
                  >
                    Continue → Client Info
                  </button>
                </div>
              </>
            )}

            {/* STEP 2: Client info + save */}
            {step === 2 && (
              <>
                <div className="space-y-3">
                  <p className="text-white/40 text-xs font-medium">Client info (optional — you can add later)</p>
                  <input value={form.client_name} onChange={e => update("client_name", e.target.value)} placeholder="Client name" className={inputCls} autoFocus />
                  <input value={form.client_email} onChange={e => update("client_email", e.target.value)} placeholder="client@company.com" className={inputCls} />
                  <input value={form.client_company} onChange={e => update("client_company", e.target.value)} placeholder="Company name" className={inputCls} />
                </div>
                <div className="flex gap-3 pt-1">
                  <button onClick={() => setStep(1)} className="px-4 py-3 rounded-xl border border-white/10 text-white/50 text-sm hover:text-white transition-colors">← Back</button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 bg-primary hover:bg-primary/90 disabled:opacity-40 text-white font-semibold rounded-xl py-3 text-sm transition-all flex items-center justify-center gap-2"
                  >
                    {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Create project →"}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}