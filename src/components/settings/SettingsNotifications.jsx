import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";

function Toggle({ checked, onChange, label, description }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
      <div>
        <p className="text-white/80 text-sm font-medium">{label}</p>
        {description && <p className="text-white/30 text-xs mt-0.5">{description}</p>}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-6 rounded-full transition-colors flex-shrink-0 ${checked ? "bg-primary" : "bg-white/15"}`}
      >
        <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${checked ? "left-5" : "left-1"}`} />
      </button>
    </div>
  );
}

export default function SettingsNotifications({ user, onSaved }) {
  const [prefs, setPrefs] = useState({
    notif_push: user?.notif_push ?? true,
    notif_daily: user?.notif_daily ?? true,
    notif_weekly: user?.notif_weekly ?? true,
    notif_sound: user?.notif_sound ?? true,
    reminders_enabled: user?.reminders_enabled ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) setPrefs({
      notif_push: user.notif_push ?? true,
      notif_daily: user.notif_daily ?? true,
      notif_weekly: user.notif_weekly ?? true,
      notif_sound: user.notif_sound ?? true,
      reminders_enabled: user.reminders_enabled ?? true,
    });
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    await base44.auth.updateMe(prefs);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    onSaved?.();
  };

  const set = (key) => (val) => setPrefs(p => ({ ...p, [key]: val }));

  return (
    <div className="space-y-5 max-w-lg">
      <div>
        <h2 className="text-white font-bold text-lg">Notifications</h2>
        <p className="text-white/30 text-sm mt-0.5">Control how and when you're notified</p>
      </div>

      <div className="bg-slate-900 border border-white/5 rounded-xl px-4">
        <Toggle checked={prefs.notif_push} onChange={set("notif_push")} label="Instant alerts" description="Get notified the moment a new scope creep request comes in" />
        <Toggle checked={prefs.notif_daily} onChange={set("notif_daily")} label="Daily digest email" description="Summary of all requests and pending actions" />
        <Toggle checked={prefs.notif_weekly} onChange={set("notif_weekly")} label="Weekly recap email" description="Weekly overview of recovered revenue and open items" />
        <Toggle checked={prefs.notif_sound} onChange={set("notif_sound")} label="Sound on new alert" description="Play a sound when a new request is flagged" />
        <Toggle checked={prefs.reminders_enabled} onChange={set("reminders_enabled")} label="Invoice reminders" description="Automatically send reminders for unpaid invoices" />
      </div>

      <button onClick={handleSave} disabled={saving}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary font-semibold text-sm transition-all disabled:opacity-50">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        {saved ? "Saved!" : "Save changes"}
      </button>
    </div>
  );
}