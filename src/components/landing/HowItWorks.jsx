import React from "react";
import { CheckCircle2 } from "lucide-react";

const steps = [
  {
    number: "1",
    emoji: "📋",
    title: "Create Scope Snapshot",
    description:
      "Checklist of what IS and is NOT included. Takes 2 minutes. Uses your profession template (designer, developer, writer, etc.).",
  },
  {
    number: "2",
    emoji: "✉️",
    title: "Send to client",
    description:
      "One click. Your client gets the Scope Snapshot via email with your professional branding. They acknowledge or sign it.",
  },
  {
    number: "3",
    emoji: "🛡️",
    title: "Client asks for extras",
    description:
      'Now when they request something outside scope, you calmly point to the snapshot you both agreed to. "That\'s in the NOT INCLUDED section."',
  },
  {
    number: "4",
    emoji: "📄",
    title: "Change order → Payment",
    description:
      "Generate a professional change order in seconds. Legal backing from the scope snapshot. Client pays or negotiates knowingly.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 px-4">
      <div className="max-w-5xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <h2 className="text-4xl md:text-5xl font-black text-white">
            How it works
          </h2>
          <p className="text-xl text-white/60">
            Prevention beats negotiation
          </p>
          <p className="text-lg text-white/50 max-w-2xl mx-auto">
            Terminus works because it prevents scope creep before it starts. Both parties have proof. No arguments. No resentment.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {steps.map((step) => (
            <div key={step.number} className="bg-slate-900/50 border border-white/5 rounded-2xl p-8 space-y-4">
              <div className="flex items-start gap-4">
                <div className="text-4xl">{step.emoji}</div>
                <div>
                  <h3 className="text-2xl font-bold text-white">{step.title}</h3>
                  <p className="text-white/60 mt-3 leading-relaxed text-lg">
                    {step.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}