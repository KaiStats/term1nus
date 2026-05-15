import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Plus, Trash2, Loader2, Lock } from "lucide-react";

const DEFAULT_TEMPLATES = {
  designer: {
    included: ["UI/UX design for agreed screens", "Logo design (up to 3 revisions)", "Brand style guide", "Figma source files"],
    not_included: ["Copywriting", "Photography or custom illustration", "Print production", "Additional screens beyond agreed scope", "Motion design / animation"],
  },
  developer: {
    included: ["Frontend implementation of agreed pages", "Backend API development", "Database schema design", "Deployment to agreed hosting"],
    not_included: ["Third-party API integrations not listed", "Mobile app version", "Admin panel", "Ongoing maintenance", "SEO optimization", "Content migration"],
  },
  writer: {
    included: ["Agreed word count and content pieces", "Two rounds of revisions", "SEO keyword research", "Final proofreading"],
    not_included: ["Paid ad copywriting", "Translations", "Social media content", "Graphic design", "Publishing / CMS upload"],
  },
  consultant: {
    included: ["Strategy sessions (agreed hours)", "Written recommendations report", "Presentation deck", "Email Q&A support during project"],
    not_included: ["Implementation / execution", "Additional workshops", "Competitor analysis beyond agreed scope", "Ongoing retainer advisory"],
  },
  marketer: {
    included: ["Campaign strategy and planning", "Agreed ad creatives", "Campaign setup and launch", "Monthly performance report"],
    not_included: ["Ad spend / media budget", "Website redesign", "Video production", "Influencer management", "PR activities"],
  },
  other: {
    included: ["Deliverables listed in project brief", "Agreed number of revisions", "Final files in agreed formats"],
    not_included: ["Anything not explicitly listed above", "Rush fees not pre-agreed", "Additional revisions beyond limit"],
  },
};

export default function SettingsScopeTemplates({ user }) {
  const isPro = user?.plan_tier === "pro" || user?.plan_tier === "agency";
  const profession = user?.profession || "other";
  const [activeProf, setActiveProf] = useState(profession);
  const [included, setIncluded] = useState([]);
  const [notIncluded, setNotIncluded] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const tmpl = DEFAULT_TEMPLATES[activeProf] || DEFAULT_TEMPLATES.other;
    const saved_templates = user?.scope_templates ? JSON.parse(user.scope_templates || "{}") : {};
    const prof_saved = saved_templates[activeProf];
    setIncluded(prof_saved?.included || tmpl.included);
    setNotIncluded(prof_saved?.not_included || tmpl.not_included);
  }, [activeProf, user]);

  const handleSave = async () => {
    setSaving(true);
    const existing = user?.scope_templates ? JSON.parse(user.scope_templates || "{}") : {};
    existing[activeProf] = { included, not_included: notIncluded };
    await base44.auth.updateMe({ scope_templates: JSON.stringify(existing) });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const addItem = (list, setList) => setList(prev => [...prev, ""]);
  const updateItem = (list, setList, idx, val) => setList(prev => prev.map((v, i) => i === idx ? val : v));
  const removeItem = (list, setList, idx) => setList(prev => prev.filter((_, i) => i !== idx));

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h2 className="text-white font-bold text-lg">Scope Snapshot Templates</h2>
        <p className="text-white/30 text-sm mt-0.5">Default checklist items shown when creating a scope snapshot</p>
      </div>

      {/* Profession tabs */}
      <div className="flex gap-2 flex-wrap">
        {Object.keys(DEFAULT_TEMPLATES).map(prof => (
          <button key={prof} onClick={() => setActiveProf(prof)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all ${activeProf === prof ? "bg-primary/20 text-primary border border-primary/30" : "bg-white/5 text-white/40 hover:text-white/60"}`}>
            {prof}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Included */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-emerald-400 text-xs font-semibold uppercase tracking-wide">✓ IS Included</label>
            <button onClick={() => addItem(included, setIncluded)}
              className="text-emerald-400/70 hover:text-emerald-400 transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-1.5">
            {included.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input value={item} onChange={e => updateItem(included, setIncluded, idx, e.target.value)}
                  className="flex-1 bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-white text-xs outline-none focus:border-emerald-400/30 placeholder-white/20"
                  placeholder="Add item…" />
                <button onClick={() => removeItem(included, setIncluded, idx)} className="text-white/20 hover:text-red-400 transition-colors flex-shrink-0">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Not Included */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-red-400 text-xs font-semibold uppercase tracking-wide">✕ NOT Included</label>
            <button onClick={() => addItem(notIncluded, setNotIncluded)}
              className="text-red-400/70 hover:text-red-400 transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-1.5">
            {notIncluded.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input value={item} onChange={e => updateItem(notIncluded, setNotIncluded, idx, e.target.value)}
                  className="flex-1 bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-white text-xs outline-none focus:border-red-400/30 placeholder-white/20"
                  placeholder="Add item…" />
                <button onClick={() => removeItem(notIncluded, setNotIncluded, idx)} className="text-white/20 hover:text-red-400 transition-colors flex-shrink-0">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {!isPro && (
        <div className="flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-xl p-3">
          <Lock className="w-4 h-4 text-primary flex-shrink-0" />
          <p className="text-primary/80 text-xs">Custom templates for multiple professions are a <span className="font-semibold">Pro</span> feature. Upgrade to save templates per profession.</p>
        </div>
      )}

      <button onClick={handleSave} disabled={saving || (!isPro && activeProf !== profession)}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary font-semibold text-sm transition-all disabled:opacity-40">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        {saved ? "Saved!" : "Save template"}
      </button>
    </div>
  );
}