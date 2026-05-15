import React, { useState } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

const PRESETS = {
  designer: {
    included: ["Logo concepts (3 rounds)", "Revisions (2 rounds)", "Final files (AI, PNG, SVG)", "Color palette document"],
    excluded: ["Unlimited revisions", "Rush fees", "Print production", "Animation"],
  },
  developer: {
    included: ["5 pages of custom development", "Mobile responsive", "Contact form with validation", "2 rounds of revisions"],
    excluded: ["Hosting/deployment", "Third-party integrations", "Bug fixes after launch", "Training"],
  },
  writer: {
    included: ["5 blog posts (1,500 words each)", "Keyword research", "2 rounds of revisions", "Formatting and publishing"],
    excluded: ["Interviews", "Image sourcing", "Video creation", "Premium tools"],
  },
  consultant: {
    included: ["Strategic audit", "Recommendations report", "1 hour follow-up call", "30-day support"],
    excluded: ["Implementation", "Ongoing retainer", "Additional calls beyond scope", "Custom frameworks"],
  },
  marketer: {
    included: ["Campaign strategy document", "3 ad creatives", "Performance report", "2 rounds of revisions"],
    excluded: ["Ad spend", "Platform management fees", "Video production", "Influencer outreach"],
  },
  other: {
    included: ["Primary deliverable #1", "Primary deliverable #2", "2 rounds of revisions", "Final delivery"],
    excluded: ["Unlimited revisions", "Rush delivery", "Out-of-scope tasks", "Additional stakeholders"],
  },
};

function ItemList({ items, onChange, label, minItems }) {
  const [newItem, setNewItem] = useState("");

  const add = () => {
    const val = newItem.trim();
    if (!val) return;
    onChange([...items, val]);
    setNewItem("");
  };

  const remove = (i) => onChange(items.filter((_, idx) => idx !== i));

  const handleKey = (e) => {
    if (e.key === "Enter") { e.preventDefault(); add(); }
  };

  const isUnderMin = items.length < minItems;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-white/60 text-xs font-medium">{label}</label>
        {isUnderMin && (
          <span className="text-destructive text-xs">Min {minItems} items required</span>
        )}
      </div>
      <div className="space-y-2 mb-3">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2 bg-slate-800 border border-white/10 rounded-xl px-3 py-2.5 group">
            <span className="flex-1 text-white/80 text-sm">{item}</span>
            <button onClick={() => remove(i)} className="text-white/20 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Add item…"
          className="flex-1 bg-slate-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
        <button
          onClick={add}
          disabled={!newItem.trim()}
          className="bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary rounded-xl px-3 py-2 transition-all disabled:opacity-30"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default function StepScopeSnapshot({ profession, project, onNext, onSnapshotCreated }) {
  const preset = PRESETS[profession] || PRESETS.other;
  const [included, setIncluded] = useState([...preset.included]);
  const [excluded, setExcluded] = useState([...preset.excluded]);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const isValid = included.length >= 3 && excluded.length >= 2;

  const handleGenerate = async () => {
    if (!isValid) {
      setError("Add at least 3 included items and 2 not-included items.");
      return;
    }
    setError("");
    setGenerating(true);
    try {
      const snapshot = await base44.entities.ScopeSnapshot.create({
        project_id: project?.id || undefined,
        title: project?.name ? `${project.name} — Scope Snapshot` : "Scope Snapshot",
        is_included_items: JSON.stringify(included),
        is_not_included_items: JSON.stringify(excluded),
        profession_template: profession,
      });
      onSnapshotCreated(snapshot);
      onNext();
    } catch (err) {
      setError(err.message || "Failed to create snapshot.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-extrabold text-white mb-1">Define your scope.</h2>
      <p className="text-white/40 text-sm mb-6">This is what prevents creep. Edit the pre-filled items for your project.</p>

      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-success" />
            <p className="text-white font-semibold text-sm">What IS included in this project?</p>
          </div>
          <ItemList items={included} onChange={setIncluded} label="Included items (min 3)" minItems={3} />
        </div>

        <div className="border-t border-white/5 pt-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-destructive" />
            <p className="text-white font-semibold text-sm">What is NOT included?</p>
          </div>
          <ItemList items={excluded} onChange={setExcluded} label="Not included items (min 2)" minItems={2} />
        </div>
      </div>

      {error && (
        <p className="text-destructive text-xs bg-destructive/10 rounded-xl px-3 py-2 mt-4">{error}</p>
      )}

      <button
        onClick={handleGenerate}
        disabled={!isValid || generating}
        className="w-full mt-6 bg-primary hover:bg-primary/90 disabled:opacity-40 text-white font-bold rounded-xl py-3.5 text-sm transition-all flex items-center justify-center gap-2"
      >
        {generating ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Generating Scope Snapshot…</>
        ) : (
          "Generate Scope Snapshot →"
        )}
      </button>
    </div>
  );
}