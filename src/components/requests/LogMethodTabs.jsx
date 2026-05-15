import React from "react";
import { Type, Mail, Mic, Camera } from "lucide-react";

const METHODS = [
  { key: "manual", label: "Type", icon: Type },
  { key: "email_forward", label: "Email", icon: Mail },
  { key: "voice_note", label: "Voice", icon: Mic },
  { key: "screenshot", label: "Screenshot", icon: Camera },
];

export default function LogMethodTabs({ active, onChange }) {
  return (
    <div className="grid grid-cols-4 gap-1 bg-slate-800/60 rounded-xl p-1">
      {METHODS.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          onClick={() => onChange(key)}
          className={`flex flex-col items-center gap-1 py-2.5 px-1 rounded-lg text-xs font-medium transition-all ${
            active === key
              ? "bg-primary/20 text-primary"
              : "text-white/30 hover:text-white/60"
          }`}
        >
          <Icon className="w-4 h-4" />
          {label}
        </button>
      ))}
    </div>
  );
}