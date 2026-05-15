import React from "react";
import { Plus, FolderPlus, FileText, CalendarDays } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function QuickActions({ onLogRequest, onNewProject, onSendChangeOrder }) {
  const navigate = useNavigate();

  const actions = [
    {
      icon: Plus,
      label: "+ Log a request",
      desc: "30-second capture flow",
      color: "bg-primary/10 hover:bg-primary/20 border-primary/20 text-primary",
      onClick: onLogRequest,
    },
    {
      icon: FolderPlus,
      label: "+ New project",
      desc: "Set up client & scope",
      color: "bg-indigo-500/10 hover:bg-indigo-500/20 border-indigo-500/20 text-indigo-400",
      onClick: onNewProject,
    },
    {
      icon: FileText,
      label: "Send change order",
      desc: "Draft & send instantly",
      color: "bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/20 text-amber-400",
      onClick: onSendChangeOrder,
    },
    {
      icon: CalendarDays,
      label: "View today's summary",
      desc: "Requests & flags digest",
      color: "bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/20 text-emerald-400",
      onClick: () => navigate("/requests"),
    },
  ];

  return (
    <div className="bg-slate-900 border border-white/5 rounded-2xl p-5 flex flex-col gap-4">
      <h2 className="text-white font-semibold text-base">Quick actions</h2>
      <div className="grid grid-cols-2 gap-3">
        {actions.map(({ icon: Icon, label, desc, color, onClick }) => (
          <button
            key={label}
            onClick={onClick}
            className={`flex flex-col gap-2 p-4 rounded-xl border text-left transition-all ${color}`}
          >
            <Icon className="w-5 h-5" />
            <div>
              <p className="text-sm font-semibold leading-tight">{label}</p>
              <p className="text-xs opacity-60 mt-0.5">{desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}