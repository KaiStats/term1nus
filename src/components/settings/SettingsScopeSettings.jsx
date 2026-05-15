import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Lock, Loader2, Shield } from "lucide-react";

export default function SettingsScopeSettings({ user, onSaved }) {
  const isPro = user?.plan_tier === "pro" || user?.plan_tier === "agency";
  const [requireSignature, setRequireSignature] = useState(user?.require_client_signature || false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setRequireSignature(user?.require_client_signature || false);
  }, [user]);

  const handleSave = async () => {
    if (!isPro) return;
    setSaving(true);
    await base44.auth.updateMe({ require_client_signature: requireSignature });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    onSaved?.();
  };

  return (
    <div className="space-y-5 max-w-lg">
      <div>
        <h2 className="text-white font-bold text-lg">Scope Snapshot Settings</h2>
        <p className="text-white/30 text-sm mt-0.5">Configure how clients acknowledge your scope snapshots</p>
      </div>

      {/* Signature toggle */}
      <div className="bg-slate-900 border border-white/5 rounded-xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary flex-shrink-0" />
              <p className="text-white font-semibold text-sm">Require digital client signature</p>
              {!isPro && (
                <span className="text-[10px] bg-primary/15 text-primary px-2 py-0.5 rounded-full font-semibold border border-primary/20 flex items-center gap-1">
                  <Lock className="w-2.5 h-2.5" /> PRO
                </span>
              )}
            </div>
            <p className="text-white/40 text-sm mt-1">
              Clients must digitally sign the scope snapshot before work begins. Provides stronger legal protection.
            </p>
          </div>
          <button
            onClick={() => isPro && setRequireSignature(v => !v)}
            className={`relative w-12 h-6 rounded-full transition-all flex-shrink-0 ${!isPro ? "opacity-40 cursor-not-allowed" : "cursor-pointer"} ${requireSignature && isPro ? "bg-primary" : "bg-white/10"}`}>
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${requireSignature && isPro ? "left-7" : "left-1"}`} />
          </button>
        </div>

        {requireSignature && isPro && (
          <div className="bg-primary/10 border border-primary/20 rounded-xl p-3 space-y-1">
            <p className="text-primary text-xs font-semibold">How it works</p>
            <p className="text-white/50 text-xs">When enabled, clients will see a signature field when they open the scope snapshot link. They must type their name and click "I agree" before the snapshot is marked as acknowledged.</p>
          </div>
        )}

        {!isPro && (
          <div className="flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-xl p-3">
            <Lock className="w-4 h-4 text-primary flex-shrink-0" />
            <p className="text-primary/80 text-xs">Digital signatures are a <span className="font-semibold">Pro</span> feature. <button onClick={() => window.location.href = "/settings"} className="underline">Upgrade to Pro</button></p>
          </div>
        )}
      </div>

      {/* Acknowledgment method */}
      <div className="bg-slate-900 border border-white/5 rounded-xl p-5 space-y-3">
        <p className="text-white font-semibold text-sm">Acknowledgment method</p>
        <div className="space-y-2">
          {[
            { key: "link", label: "Shareable link", desc: "Client opens link and clicks 'I acknowledge'. No login required." },
            { key: "email", label: "Email + link", desc: "Auto-send acknowledgment email when you send the snapshot." },
          ].map(opt => (
            <div key={opt.key} className="flex items-start gap-3 p-3 rounded-xl border border-white/5 bg-slate-800/40">
              <div className="w-4 h-4 rounded-full border-2 border-primary mt-0.5 flex items-center justify-center flex-shrink-0">
                {opt.key === "link" && <div className="w-2 h-2 rounded-full bg-primary" />}
              </div>
              <div>
                <p className="text-white text-sm font-medium">{opt.label}</p>
                <p className="text-white/40 text-xs">{opt.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button onClick={handleSave} disabled={saving || !isPro}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary font-semibold text-sm transition-all disabled:opacity-40">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        {saved ? "Saved!" : "Save settings"}
      </button>
    </div>
  );
}