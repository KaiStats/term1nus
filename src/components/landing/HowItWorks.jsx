import React from "react";
import { FileText, Mail, Zap, Send } from "lucide-react";

const steps = [
  {
    icon: FileText,
    number: "01",
    title: "Define your project scope in 60 seconds",
    desc: "Enter your deliverables, timeline, and contract amount. Terminus builds a scope baseline instantly.",
  },
  {
    icon: Mail,
    number: "02",
    title: "Forward client emails or log requests as they come in",
    desc: "Forward to your personal log address or type a quick note. Works from your phone in seconds.",
  },
  {
    icon: Zap,
    number: "03",
    title: "Terminus flags out-of-scope work instantly",
    desc: "Terminus AI compares every request against your defined scope and flags anything that falls outside it.",
  },
  {
    icon: Send,
    number: "04",
    title: "One tap generates a professional change order",
    desc: "A polished PDF with your rate, hours, and total is ready to send to your client immediately.",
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
          From request to invoice in minutes.
        </h2>

        <div className="space-y-6">
          {steps.map(({ icon: Icon, number, title, desc }) => (
            <div key={number} className="flex gap-5">
              <div className="flex-shrink-0 flex flex-col items-center">
                <div className="w-11 h-11 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                {number !== "04" && (
                  <div className="w-px flex-1 bg-primary/10 mt-2" />
                )}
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