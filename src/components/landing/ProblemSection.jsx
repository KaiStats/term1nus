import React from "react";
import { TrendingDown, AlertTriangle, HeartCrack } from "lucide-react";

const problems = [
  {
    icon: TrendingDown,
    color: "text-red-400",
    bg: "bg-red-500/10 border-red-500/20",
    title: "The silent resentment",
    description:
      'Client says "just one more revision." You do it. Then three more. You\'re quietly losing $1,500 a month and resenting everyone involved.',
  },
  {
    icon: AlertTriangle,
    color: "text-amber-400",
    bg: "bg-amber-500/10 border-amber-500/20",
    title: "The proof problem",
    description:
      'You finally try to charge. Client says "that was in scope." You have no proof. They don\'t either. You lose the argument. You eat the cost.',
  },
  {
    icon: HeartCrack,
    color: "text-rose-400",
    bg: "bg-rose-500/10 border-rose-500/20",
    title: "The fear trap",
    description:
      "You want to say no. You're terrified it'll damage the relationship. So you say yes to everything, feel powerless, and stop enjoying client work.",
  },
];

export default function ProblemSection() {
  return (
    <section className="py-28 px-4">
      <div className="max-w-5xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest">Sound familiar?</p>
          <h2 className="text-4xl md:text-5xl font-black text-white text-balance">
            The real cost of scope creep
          </h2>
          <p className="text-white/50 text-lg max-w-xl mx-auto">
            It's not just money. It's your confidence, your relationships, and your enjoyment of the work.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {problems.map((problem) => {
            const Icon = problem.icon;
            return (
              <div key={problem.title} className={`border rounded-2xl p-7 space-y-4 ${problem.bg}`}>
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center bg-white/5`}>
                  <Icon className={`w-5 h-5 ${problem.color}`} />
                </div>
                <h3 className="text-xl font-bold text-white">{problem.title}</h3>
                <p className="text-white/60 leading-relaxed">
                  {problem.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Bridge statement */}
        <div className="text-center bg-gradient-to-r from-primary/10 via-primary/15 to-secondary/10 border border-primary/20 rounded-2xl p-8 space-y-3">
          <p className="text-2xl font-black text-white">
            Term1nus eliminates all three. Before they happen.
          </p>
          <p className="text-white/50">
            Not by making you tougher. By giving you a system clients respect.
          </p>
        </div>
      </div>
    </section>
  );
}