import React from "react";
import { User, Cpu, CheckCircle2, XCircle, HelpCircle } from "lucide-react";

const steps = [
  {
    step: "Step 1",
    who: "You (manual)",
    icon: User,
    iconColor: "text-primary",
    iconBg: "bg-primary/15 border-primary/25",
    title: "You define the scope once",
    description: "Fill in two simple lists when creating a Scope Snapshot. Takes 2 minutes using templates built for your profession.",
    items: [
      { icon: CheckCircle2, color: "text-emerald-400", label: "IS included", examples: '"3 page designs", "2 revision rounds", "mobile layout"' },
      { icon: XCircle, color: "text-red-400", label: "NOT included", examples: '"Copywriting", "SEO", "logo design", "backend dev"' },
    ],
  },
  {
    step: "Step 2",
    who: "AI (automatic)",
    icon: Cpu,
    iconColor: "text-secondary",
    iconBg: "bg-secondary/15 border-secondary/25",
    title: "AI polices every request",
    description: "Every time a client request comes in, AI reads it and instantly compares it against your Scope Snapshot — so you never have to re-read the contract yourself.",
    items: [
      { icon: CheckCircle2, color: "text-emerald-400", label: "In scope", examples: "No action needed. Do the work." },
      { icon: XCircle, color: "text-red-400", label: "Out of scope", examples: "You're protected. Charge for it." },
      { icon: HelpCircle, color: "text-amber-400", label: "Needs review", examples: "Edge case. Your call." },
    ],
  },
];

export default function AIExplainer() {
  return (
    <section className="py-28 px-4">
      <div className="max-w-5xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest">Under the hood</p>
          <h2 className="text-4xl md:text-5xl font-black text-white text-balance">
            How Term1nus knows what's in or out of scope
          </h2>
          <p className="text-white/50 text-lg max-w-2xl mx-auto">
            It's two parts: <span className="text-white font-semibold">you set the rules once</span>, then <span className="text-white font-semibold">AI enforces them automatically</span> on every single client request.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {steps.map((s) => {
            const StepIcon = s.icon;
            return (
              <div key={s.step} className="bg-slate-900/60 border border-white/8 rounded-3xl p-8 space-y-6">
                {/* Header */}
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${s.iconBg}`}>
                    <StepIcon className={`w-5 h-5 ${s.iconColor}`} />
                  </div>
                  <div>
                    <p className="text-white/35 text-xs font-semibold uppercase tracking-wider">{s.step}</p>
                    <p className={`text-sm font-bold ${s.iconColor}`}>{s.who}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white">{s.title}</h3>
                  <p className="text-white/50 text-sm leading-relaxed">{s.description}</p>
                </div>

                <div className="space-y-3">
                  {s.items.map((item) => {
                    const ItemIcon = item.icon;
                    return (
                      <div key={item.label} className="flex items-start gap-3 bg-white/5 rounded-xl p-3.5 border border-white/5">
                        <ItemIcon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${item.color}`} />
                        <div>
                          <p className={`text-sm font-bold ${item.color}`}>{item.label}</p>
                          <p className="text-white/40 text-xs mt-0.5 leading-relaxed">{item.examples}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Key insight callout */}
        <div className="bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10 border border-primary/20 rounded-2xl p-8 text-center space-y-3">
          <div className="inline-flex items-center gap-2 text-primary font-semibold text-sm">
            <Cpu className="w-4 h-4" />
            The key insight
          </div>
          <p className="text-2xl font-black text-white max-w-xl mx-auto text-balance">
            You set the boundaries once. AI enforces them on every request — forever.
          </p>
          <p className="text-white/45 max-w-lg mx-auto text-sm leading-relaxed">
            No more re-reading contracts. No more "was that in scope?" debates. Term1nus knows, and it tells you instantly with a confidence score and reasoning.
          </p>
        </div>
      </div>
    </section>
  );
}