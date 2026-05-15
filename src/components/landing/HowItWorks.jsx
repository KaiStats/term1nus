import React from "react";
import { Camera, Send, ShieldCheck, FileText } from "lucide-react";

const steps = [
  {
    icon: Camera,
    number: "01",
    title: "Create a Scope Snapshot",
    desc: "Build a checklist of exactly what IS and what is NOT included in your project. Takes 2 minutes.",
  },
  {
    icon: Send,
    number: "02",
    title: "Send to your client",
    desc: "Your client receives the snapshot and acknowledges or signs it. You have documented, timestamped proof.",
  },
  {
    icon: ShieldCheck,
    number: "03",
    title: "Client asks for extras",
    desc: 'You calmly point to the Scope Snapshot you both agreed on. "That\'s not in our scope — here\'s proof."',
  },
  {
    icon: FileText,
    number: "04",
    title: "Create a change order with confidence",
    desc: "Generate a professional PDF change order in seconds. Client pays or negotiates knowingly — no more silent resentment.",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-slate-950 px-6 py-16 border-t border-white/5">
      <div className="max-w-2xl mx-auto">
        <p className="text-center text-white/40 text-sm uppercase tracking-widest mb-3 font-semibold">
          How it works
        </p>
        <h2 className="text-center text-3xl font-extrabold text-white mb-12">
          Four steps that protect your money.
        </h2>
        <div className="space-y-6">
          {steps.map(({ icon: Icon, number, title, desc }, i) => (
            <div key={number} className="flex gap-5">
              <div className="flex-shrink-0 flex flex-col items-center">
                <div className="w-11 h-11 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                {i < steps.length - 1 && <div className="w-px flex-1 bg-primary/10 mt-2" />}
              </div>
              <div className="pb-8">
                <p className="text-primary/60 text-xs font-bold tracking-widest mb-1">{number}</p>
                <h3 className="text-white font-semibold text-base mb-1">{title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}