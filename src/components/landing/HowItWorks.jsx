import React from "react";
import { ClipboardList, Send, ShieldCheck, Receipt } from "lucide-react";

const steps = [
  {
    icon: ClipboardList,
    number: "01",
    title: "Create a Scope Snapshot",
    description: "A 2-minute checklist of exactly what IS and is NOT included. Uses templates built for your profession — designer, developer, writer, consultant.",
    detail: "Takes 2 minutes",
  },
  {
    icon: Send,
    number: "02",
    title: "Send to your client",
    description: "One click. Your client gets a professional email with your branding. They read, acknowledge, and sign. You have proof.",
    detail: "95% sign rate",
  },
  {
    icon: ShieldCheck,
    number: "03",
    title: "Extras? Point to the snapshot",
    description: 'When a client requests something out of scope, you calmly reply: "That\'s in the NOT INCLUDED section we both signed." No argument needed.',
    detail: "Zero awkward conversations",
  },
  {
    icon: Receipt,
    number: "04",
    title: "Change order → Get paid",
    description: "Generate a professional change order PDF in 60 seconds. Backed by the signed snapshot. Send it. Get paid. Move on.",
    detail: "60 seconds to send",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-28 px-4 bg-gradient-to-b from-slate-900/40 to-transparent">
      <div className="max-w-5xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest">How it works</p>
          <h2 className="text-4xl md:text-5xl font-black text-white">
            Your scope gets teeth.
          </h2>
          <p className="text-white/50 text-lg max-w-xl mx-auto">
            Four steps. Signed records. AI enforcement. No arguments. No resentment.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={step.number} className="group relative bg-slate-900/60 border border-white/6 hover:border-primary/30 rounded-2xl p-8 space-y-5 transition-all duration-300 hover:bg-slate-900/80">
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-primary/15 border border-primary/20 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-5xl font-black text-white/5 group-hover:text-white/8 transition-colors select-none">{step.number}</span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white">{step.title}</h3>
                  <p className="text-white/55 leading-relaxed">{step.description}</p>
                </div>
                <div className="inline-flex items-center gap-1.5 bg-primary/10 border border-primary/20 rounded-full px-3 py-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  <span className="text-primary text-xs font-semibold">{step.detail}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}