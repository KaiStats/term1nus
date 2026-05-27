import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Upload } from "lucide-react";

const PROFESSIONS = ["designer", "developer", "writer", "consultant", "marketer", "other"];
const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "JPY"];

export default function SettingsProfile({ user, onSaved }) {
  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    profession: user?.profession || "",
    hourly_rate: user?.hourly_rate || "",
    currency: user?.currency || "USD",
    business_name: user?.business_name || "",
    business_address: user?.business_address || "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) setForm({
      full_name: user.full_name || "",
      profession: user.profession || "",
      hourly_rate: user.hourly_rate || "",
      currency: user.currency || "USD",
      business_name: user.business_name || "",
      business_address: user.business_address || "",
    });
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({
        profession: form.profession,
        hourly_rate: parseFloat(form.hourly_rate) || 0,
        currency: form.currency,
        business_name: form.business_name,
        business_address: form.business_address,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      onSaved?.();
    } finally {
      setSaving(false);
    }
  };

  const inputCls = "w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-primary/50 placeholder-white/20";

  return (
    <div className="space-y-5 max-w-lg">
      <div>
        <h2 className="text-white font-bold text-lg">Profile</h2>
        <p className="text-white/30 text-sm mt-0.5">Your personal and business information</p>
      </div>

      {/* Avatar */}
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center">
          <span className="text-primary font-bold text-xl">{(user?.full_name || "U")[0].toUpperCase()}</span>
        </div>
        <div>
          <p className="text-white font-semibold text-sm">{user?.full_name}</p>
          <p className="text-white/30 text-xs">{user?.email}</p>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="text-white/40 text-xs font-medium block mb-1.5">Profession</label>
          <select value={form.profession} onChange={e => setForm(f => ({ ...f, profession: e.target.value }))} className={inputCls}>
            <option value="">Select profession</option>
            {PROFESSIONS.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-white/40 text-xs font-medium block mb-1.5">Hourly rate</label>
            <input type="number" value={form.hourly_rate} onChange={e => setForm(f => ({ ...f, hourly_rate: e.target.value }))}
              placeholder="75" className={inputCls} />
          </div>
          <div>
            <label className="text-white/40 text-xs font-medium block mb-1.5">Currency</label>
            <select value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))} className={inputCls}>
              {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="text-white/40 text-xs font-medium block mb-1.5">Business name</label>
          <input value={form.business_name} onChange={e => setForm(f => ({ ...f, business_name: e.target.value }))}
            placeholder="Acme Design Studio" className={inputCls} />
        </div>

        <div>
          <label className="text-white/40 text-xs font-medium block mb-1.5">Business address</label>
          <textarea value={form.business_address} onChange={e => setForm(f => ({ ...f, business_address: e.target.value }))}
            placeholder="123 Main St, City, State 12345" rows={3} className={`${inputCls} resize-none`} />
        </div>
      </div>

      <button onClick={handleSave} disabled={saving}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary font-semibold text-sm transition-all disabled:opacity-50">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        {saved ? "Saved!" : "Save changes"}
      </button>
    </div>
  );
}