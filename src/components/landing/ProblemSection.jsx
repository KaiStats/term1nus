import React from "react";
import { TrendingDown, DollarSign, EyeOff } from "lucide-react";

const stats = [
  {
    icon: TrendingDown,
    stat: "78%",
    label: "of freelancers do unpaid work every month.",
    source: "Freelancers Union survey, 2024",
    color: "text-destructive",
    bg: "bg-destructive/10",
  },
  {
    icon: DollarSign,
    stat: "$4,200",
    label: "average scope creep cost per freelancer, per year.",
    source: null,
    color: "text-warning",
    bg: "bg-warning/10",
  },
  {
    icon: EyeOff,
    stat: "Invisible",
    label: "Most of it goes unnoticed. Until it's too late.",
    source: null,
    color: "text-secondary",
    bg: "bg-secondary/10",
  },
];

export default function ProblemSection() {
  return (
    <section className="bg-slate-950 px-6 py-16">
      <div className="max-w-3xl mx-auto">
        <p className="text-center text-white/40 text-sm uppercase tracking-widest mb-10 font-semibold">
          The problem
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {stats.map(({ icon: Icon, stat, label, source, color, bg }) => (
            <div key={stat} className="bg-slate-900 rounded-2xl p-6 border border-white/5">
              <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-4`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <p className={`text-3xl font-extrabold ${color} mb-2`}>{stat}</p>
              <p className="text-white/70 text-sm leading-relaxed">{label}</p>
              {source && (
                <p className="text-white/30 text-xs mt-3">{source}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}