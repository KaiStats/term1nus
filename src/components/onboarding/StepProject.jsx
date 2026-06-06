import React, { useState } from "react";
import { base44 } from "@/api/base44Client";

export default function StepProject({ client, onNext, onProjectCreated }) {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: "",
    contractAmount: "",
    description: "",
  });

  const validate = (field, value) => {
    const errs = { ...errors };
    if (field === "name") {
      if (!value.trim()) errs.name = "Project name is required";
      else delete errs.name;
    }
    if (field === "contractAmount") {
      if (value && isNaN(Number(value))) errs.contractAmount = "Enter a valid amount";
      else delete errs.contractAmount;
    }
    setErrors(errs);
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate("name", form.name);
    if (errs.name) return;

    setLoading(true);
    try {
      const project = await base44.entities.Project.create({
        name: form.name.trim(),
        client_id: client?.id || undefined,
        contract_amount: form.contractAmount ? Number(form.contractAmount) : 0,
        description: form.description.trim(),
        status: "active",
        start_date: new Date().toISOString().slice(0, 10),
      });
      onProjectCreated(project);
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
      <h2 className="text-2xl font-extrabold text-white mb-2">Create your first project</h2>
      <p className="text-white/40 text-sm mb-7">
        {client ? `For ${client.name}${client.company ? ` at ${client.company}` : ""}` : "You can link a client later."}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="block text-white/60 text-xs font-medium mb-1.5">Project name *</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
            onBlur={(e) => validate("name", e.target.value)}
            placeholder="e.g. Homepage redesign — 3 pages, mobile responsive"
            className={inputCls("name")}
          />
          {errors.name && <p className="text-destructive text-xs mt-1">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-white/60 text-xs font-medium mb-1.5">Contract amount ($)</label>
          <input
            type="number"
            value={form.contractAmount}
            onChange={(e) => setForm(f => ({ ...f, contractAmount: e.target.value }))}
            onBlur={(e) => validate("contractAmount", e.target.value)}
            placeholder="e.g. 4500"
            className={inputCls("contractAmount")}
          />
          {errors.contractAmount && <p className="text-destructive text-xs mt-1">{errors.contractAmount}</p>}
        </div>

        <div>
          <label className="block text-white/60 text-xs font-medium mb-1.5">Brief description of what's included</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="e.g. Design 3 pages (Home, About, Contact), mobile responsive, up to 2 revision rounds. Excludes copywriting and stock photos."
            rows={3}
            className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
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
          {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Save project & continue →"}
        </button>

        <button type="button" onClick={onNext} className="w-full text-white/30 hover:text-white/60 text-xs py-2 transition-colors">
          Skip for now
        </button>
      </form>
    </div>
  );
}