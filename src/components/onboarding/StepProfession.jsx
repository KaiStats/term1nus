import React from "react";
import { Paintbrush, Code, PenLine, Briefcase, BarChart2, MoreHorizontal } from "lucide-react";

const professions = [
  { id: "designer", label: "Designer", icon: Paintbrush },
  { id: "developer", label: "Developer", icon: Code },
  { id: "writer", label: "Writer", icon: PenLine },
  { id: "consultant", label: "Consultant", icon: Briefcase },
  { id: "marketer", label: "Marketer", icon: BarChart2 },
  { id: "other", label: "Other", icon: MoreHorizontal },
];

export default function StepProfession({ value, onChange, onNext }) {
  const handleSelect = (id) => {
    onChange(id);
    setTimeout(() => onNext(), 200);
  };

  return (
    <div>
      <h2 className="text-2xl font-extrabold text-white mb-2">What do you do?</h2>
      <p className="text-white/40 text-sm mb-8">We'll personalize ScopeGuard for your work style.</p>

      <div className="grid grid-cols-2 gap-3">
        {professions.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => handleSelect(id)}
            className={`flex flex-col items-center gap-3 rounded-2xl p-5 border transition-all duration-150 ${
              value === id
                ? "bg-primary/15 border-primary text-white"
                : "bg-slate-800 border-white/5 text-white/60 hover:bg-slate-700 hover:text-white hover:border-white/20"
            }`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${value === id ? "bg-primary/20" : "bg-white/5"}`}>
              <Icon className={`w-5 h-5 ${value === id ? "text-primary" : "text-white/50"}`} />
            </div>
            <span className="text-sm font-semibold">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}