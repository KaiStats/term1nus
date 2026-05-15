import React, { useState } from "react";
import { Eye, Lock, Plus } from "lucide-react";

const BUILT_IN_TEMPLATES = [
  {
    key: "snapshot",
    label: "Scope Snapshot Reference",
    tag: "Best for protected items",
    tagColor: "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20",
    preview: `Hi [Client],\n\nYou requested [item] on [date]. As you'll see in the scope snapshot we both agreed to, this is in the "NOT INCLUDED" section.\n\nI'd love to bring this to life for an additional $[amount].\n\nLet me know if you'd like to proceed!\n\nBest,\n[Your Name]`,
  },
  {
    key: "friendly",
    label: "Friendly Extra Work",
    tag: "Casual & professional",
    tagColor: "text-blue-400 bg-blue-500/10 border border-blue-500/20",
    preview: `Hi [Client],\n\nGreat question about [item]. That's outside the original project scope, but I can definitely handle it.\n\nIt would take approximately [hours] hours and cost $[amount]. Happy to move forward if you'd like to add it on.\n\nInterested?\n\nBest,\n[Your Name]`,
  },
  {
    key: "formal",
    label: "Formal Change Order",
    tag: "Corporate clients",
    tagColor: "text-amber-400 bg-amber-500/10 border border-amber-500/20",
    preview: `Dear [Client],\n\nPlease find attached a formal change order for additional scope. As discussed, the following items were not included in the original project:\n\n• [item]\n\nEstimated hours: [hours]\nCost: $[amount]\n\nPlease review and confirm your approval to proceed.\n\nRegards,\n[Your Name]`,
  },
];

export default function SettingsEmailTemplates({ user }) {
  const isPro = user?.plan_tier === "pro" || user?.plan_tier === "agency";
  const [expanded, setExpanded] = useState(null);

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h2 className="text-white font-bold text-lg">Email Templates</h2>
        <p className="text-white/30 text-sm mt-0.5">Change order email templates used when billing clients for extra work</p>
      </div>

      <div className="space-y-3">
        {BUILT_IN_TEMPLATES.map(tmpl => (
          <div key={tmpl.key} className="bg-slate-900 border border-white/5 rounded-xl overflow-hidden">
            <button
              onClick={() => setExpanded(expanded === tmpl.key ? null : tmpl.key)}
              className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-white/[0.02] transition-colors">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-white font-semibold text-sm">{tmpl.label}</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${tmpl.tagColor}`}>{tmpl.tag}</span>
                </div>
              </div>
              <Eye className="w-4 h-4 text-white/30 flex-shrink-0" />
            </button>
            {expanded === tmpl.key && (
              <div className="px-4 pb-4">
                <pre className="bg-slate-800/60 rounded-xl p-4 text-white/50 text-xs leading-relaxed whitespace-pre-wrap font-mono">
                  {tmpl.preview}
                </pre>
              </div>
            )}
          </div>
        ))}

        {/* Pro: custom template CTA */}
        <div className={`rounded-xl border-2 border-dashed p-4 flex items-center gap-3 ${isPro ? "border-primary/20 cursor-pointer hover:border-primary/40 transition-colors" : "border-white/5 opacity-50"}`}>
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            {isPro ? <Plus className="w-4 h-4 text-primary" /> : <Lock className="w-4 h-4 text-white/30" />}
          </div>
          <div>
            <p className="text-white/60 text-sm font-semibold">
              {isPro ? "Add custom template" : "Custom templates — Pro feature"}
            </p>
            <p className="text-white/30 text-xs">
              {isPro ? "Create your own reusable email templates" : "Upgrade to Pro to create unlimited custom templates"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}