import React, { useState } from "react";
import { X, Plus, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

const PROFESSIONS = ["designer", "developer", "writer", "consultant", "marketer", "other"];

const PRESETS = {
  designer:   { included: ["Logo concepts (3 rounds)", "Revisions (2 rounds)", "Final files (AI, PNG, SVG)", "Color palette"], excluded: ["Unlimited revisions", "Rush fees", "Print production", "Animation"] },
  developer:  { included: ["Custom development", "Mobile responsive", "Contact form", "2 rounds revisions"], excluded: ["Hosting/deployment", "Third-party integrations", "Post-launch bug fixes", "Training"] },
  writer:     { included: ["5 blog posts (1,500 words)", "Keyword research", "2 rounds of revisions", "Formatting"], excluded: ["Interviews", "Image sourcing", "Video creation", "Premium tools"] },
  consultant: { included: ["Strategic audit", "Recommendations report", "1 hour follow-up call", "30-day support"], excluded: ["Implementation", "Ongoing retainer", "Additional calls", "Custom frameworks"] },
  marketer:   { included: ["Campaign strategy", "3 ad creatives", "Performance report", "2 revisions"], excluded: ["Ad spend", "Platform fees", "Video production", "Influencer outreach"] },
  other:      { included: ["Primary deliverable #1", "Primary deliverable #2", "2 rounds of revisions", "Final delivery"], excluded: ["Unlimited revisions", "Rush delivery", "Out-of-scope tasks", "Additional stakeholders"] },
};

function ItemList({ items, onChange }) {
  const [newItem, setNewItem] = useState("");
  const add = () => {
    const v = newItem.trim();
    if (!v) return;
    onChange([...items, v]);
    setNewItem("");
  };
  return (
    <div className="space-y-1.5 mb-2">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-2 group">
          <span className="flex-1 text-white/70 text-sm py-1.5 px-2 bg-slate-800 rounded-lg">{item}</span>
          <button onClick={() => onChange(items.filter((_, idx) => idx !== i))}
            className="text-white/20 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
      <div className="flex gap-2">
        <input value={newItem} onChange={e => setNewItem(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          placeholder="Add item…"
          className="flex-1 bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-white/20 outline-none focus:border-primary/50" />
        <button onClick={add} disabled={!newItem.trim()}
          className="px-3 py-2 bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary rounded-lg transition-all disabled:opacity-30">
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default function NewSnapshotModal({ projects, onClose, onCreated }) {
  const [title, setTitle] = useState("");
  const [projectId, setProjectId] = useState(projects[0]?.id || "");
  const [profession, setProfession] = useState("developer");
  const [included, setIncluded] = useState([...PRESETS.developer.included]);
  const [excluded, setExcluded] = useState([...PRESETS.developer.excluded]);
  const [saving, setSaving] = useState(false);

  const handleProfessionChange = (p) => {
    setProfession(p);
    const preset = PRESETS[p] || PRESETS.other;
    setIncluded([...preset.included]);
    setExcluded([...preset.excluded]);
  };

  const handleSave = async () => {
    if (!title.trim() || included.length < 2 || excluded.length < 1) return;
    setSaving(true);
    try {
      const snap = await base44.entities.ScopeSnapshot.create({
        project_id: projectId || undefined,
        title: title.trim(),
        is_included_items: JSON.stringify(included),
        is_not_included_items: JSON.stringify(excluded),
        profession_template: profession,
      });
      onCreated(snap);
    } finally {
      setSaving(false);
    }
  };

  const inputCls = "w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-primary/50 placeholder-white/20";
  const isValid = title.trim() && included.length >= 2 && excluded.length >= 1;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-2xl shadow-2xl max-h-[93vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 flex-shrink-0">
          <h2 className="text-white font-semibold text-base">New Scope Snapshot</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-5 space-y-4">
          <div>
            <label className="text-white/40 text-xs font-medium block mb-1.5">Title *</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Acme Website — Scope Snapshot" className={inputCls} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-white/40 text-xs font-medium block mb-1.5">Project</label>
              <select value={projectId} onChange={e => setProjectId(e.target.value)} className={inputCls}>
                <option value="">No project</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-white/40 text-xs font-medium block mb-1.5">Profession template</label>
              <select value={profession} onChange={e => handleProfessionChange(e.target.value)} className={inputCls}>
                {PROFESSIONS.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-emerald-400 text-xs font-semibold block mb-2">✓ IS INCLUDED (min 2)</label>
              <ItemList items={included} onChange={setIncluded} />
            </div>
            <div>
              <label className="text-red-400 text-xs font-semibold block mb-2">✕ NOT INCLUDED (min 1)</label>
              <ItemList items={excluded} onChange={setExcluded} />
            </div>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-white/5 flex-shrink-0">
          <button onClick={handleSave} disabled={!isValid || saving}
            className="w-full bg-primary hover:bg-primary/90 disabled:opacity-30 text-white font-bold rounded-xl py-3 text-sm transition-all flex items-center justify-center gap-2">
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating…</> : "Create Scope Snapshot →"}
          </button>
        </div>
      </div>
    </div>
  );
}