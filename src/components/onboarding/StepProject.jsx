import React, { useState } from "react";
import { base44 } from "@/api/base44Client";

export default function StepProject({ onNext, onProjectCreated }) {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: "",
    clientName: "",
    clientEmail: "",
    contractAmount: "",
    startDate: "",
    description: "",
  });

  const validate = (field, value) => {
    const newErrors = { ...errors };
    if (field === "name" && !value.trim()) newErrors.name = "Project name is required";
    else if (field === "name") delete newErrors.name;

    if (field === "clientEmail" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      newErrors.clientEmail = "Enter a valid email";
    } else if (field === "clientEmail") delete newErrors.clientEmail;

    if (field === "contractAmount" && value && isNaN(Number(value))) {
      newErrors.contractAmount = "Enter a valid amount";
    } else if (field === "contractAmount") delete newErrors.contractAmount;

    setErrors(newErrors);
  };

  const handleChange = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    validate("name", form.name);
    if (!form.name.trim()) return;
    if (form.clientEmail) validate("clientEmail", form.clientEmail);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      // Create client if provided
      let clientId = null;
      if (form.clientName || form.clientEmail) {
        const client = await base44.entities.Client.create({
          name: form.clientName || "Client",
          email: form.clientEmail || "",
        });
        clientId = client.id;
      }

      const project = await base44.entities.Project.create({
        name: form.name,
        client_id: clientId,
        contract_amount: form.contractAmount ? Number(form.contractAmount) : 0,
        start_date: form.startDate || new Date().toISOString().slice(0, 10),
        description: form.description,
        status: "active",
      });

      onProjectCreated(project);
      onNext();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: "name", label: "Project name *", placeholder: "Website Redesign", type: "text" },
    { key: "clientName", label: "Client name", placeholder: "Acme Corp", type: "text" },
    { key: "clientEmail", label: "Client email", placeholder: "client@example.com", type: "email" },
    { key: "contractAmount", label: "Contract amount ($)", placeholder: "5000", type: "number" },
    { key: "startDate", label: "Start date", placeholder: "", type: "date" },
  ];

  return (
    <div>
      <h2 className="text-2xl font-extrabold text-white mb-2">Add your first active project</h2>
      <p className="text-white/40 text-sm mb-7">Don't worry — you can add more projects later.</p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {fields.map(({ key, label, placeholder, type }) => (
          <div key={key}>
            <label className="block text-white/60 text-xs font-medium mb-1.5">{label}</label>
            <input
              type={type}
              value={form[key]}
              onChange={(e) => handleChange(key, e.target.value)}
              onBlur={(e) => validate(key, e.target.value)}
              placeholder={placeholder}
              className={`w-full bg-slate-800 border rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all ${errors[key] ? "border-destructive" : "border-white/10"}`}
            />
            {errors[key] && <p className="text-destructive text-xs mt-1">{errors[key]}</p>}
          </div>
        ))}

        {/* Description */}
        <div>
          <label className="block text-white/60 text-xs font-medium mb-1.5">
            What's included in this project? (brief scope)
          </label>
          <textarea
            value={form.description}
            onChange={(e) => handleChange("description", e.target.value)}
            placeholder="Design 5 pages, mobile responsive, up to 3 revision rounds..."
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
          {loading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : "Save project & continue →"}
        </button>

        <button
          type="button"
          onClick={onNext}
          className="w-full text-white/30 hover:text-white/60 text-xs py-2 transition-colors"
        >
          Skip for now
        </button>
      </form>
    </div>
  );
}