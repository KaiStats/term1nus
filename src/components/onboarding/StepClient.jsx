import React, { useState } from "react";
import { base44 } from "@/api/base44Client";

export default function StepClient({ onNext, onClientCreated }) {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({ name: "", email: "", company: "" });

  const validate = (field, value) => {
    const errs = { ...errors };
    if (field === "name") {
      if (!value.trim()) errs.name = "Client name is required";
      else delete errs.name;
    }
    if (field === "email") {
      if (!value.trim()) errs.email = "Email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errs.email = "Enter a valid email";
      else delete errs.email;
    }
    setErrors(errs);
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nameErr = validate("name", form.name);
    const emailErr = validate("email", form.email);
    if (nameErr.name || emailErr.email) return;

    setLoading(true);
    try {
      const client = await base44.entities.Client.create({
        name: form.name.trim(),
        email: form.email.trim(),
        company: form.company.trim() || undefined,
      });
      onClientCreated(client);
      onNext();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setLoading(false);
    }
  };

  const inputCls = (field) =>
    `w-full bg-slate-800 border rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all ${
      errors[field] ? "border-destructive" : "border-white/10"
    }`;

  return (
    <div>
      <h2 className="text-2xl font-extrabold text-white mb-2">Add your first client</h2>
      <p className="text-white/40 text-sm mb-7">Who are you working with first?</p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="block text-white/60 text-xs font-medium mb-1.5">Client name *</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
            onBlur={(e) => validate("name", e.target.value)}
            placeholder="e.g. Sarah Johnson"
            className={inputCls("name")}
          />
          {errors.name && <p className="text-destructive text-xs mt-1">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-white/60 text-xs font-medium mb-1.5">Client email *</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
            onBlur={(e) => validate("email", e.target.value)}
            placeholder="e.g. sarah@studioclient.com"
            className={inputCls("email")}
          />
          {errors.email && <p className="text-destructive text-xs mt-1">{errors.email}</p>}
        </div>

        <div>
          <label className="block text-white/60 text-xs font-medium mb-1.5">Company <span className="text-white/20">(optional)</span></label>
          <input
            type="text"
            value={form.company}
            onChange={(e) => setForm(f => ({ ...f, company: e.target.value }))}
            placeholder="e.g. Studio North, Acme Corp"
            className={inputCls("company")}
          />
        </div>

        {errors.submit && (
          <p className="text-destructive text-xs bg-destructive/10 rounded-lg px-3 py-2">{errors.submit}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary hover:bg-primary/90 disabled:opacity-60 text-white font-semibold rounded-xl py-3 text-sm transition-all flex items-center justify-center gap-2"
        >
          {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Save client & continue →"}
        </button>

        <button type="button" onClick={onNext} className="w-full text-white/30 hover:text-white/60 text-xs py-2 transition-colors">
          Skip for now
        </button>
      </form>
    </div>
  );
}