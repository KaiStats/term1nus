import React from "react";
import { DollarSign, AlertCircle, HeartCrack } from "lucide-react";

const problems = [
  {
    icon: DollarSign,
    color: "text-destructive",
    bg: "bg-destructive/10",
    quote: '"Your client asked for "just one more thing" three times this month. You didn\'t charge. You lost $1,500."',
  },
  {
    icon: AlertCircle,
    color: "text-warning",
    bg: "bg-warning/10",
    quote: '"You tried to bill extra. Client said "that was in the original scope." You had no proof. You lost the argument."',
  },
  {
    icon: HeartCrack,
    color: "text-secondary",
    bg: "bg-secondary/10",
    quote: '"You want to say no to scope creep. But you\'re afraid of losing the client. So you eat the cost."',
  },
];

export default function ProblemSection() {
  return (
    <section className="bg-slate-950 px-6 py-16 border-t border-white/5">
      <div className="max-w-3xl mx-auto">
        <p className="text-center text-white/40 text-sm uppercase tracking-widest mb-3 font-semibold">
          Sound familiar?
        </p>
        <h2 className="text-center text-3xl font-extrabold text-white mb-12">
          Every freelancer knows this pain.
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {problems.map(({ icon: Icon, color, bg, quote }, i) => (
            <div key={i} className="bg-slate-900 rounded-2xl p-6 border border-white/5 flex flex-col gap-4">
              <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <p className="text-white/70 text-sm leading-relaxed italic">{quote}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}