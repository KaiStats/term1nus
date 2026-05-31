import React from "react";
import { Shield, Mic, Camera, Mail, Type, Zap, Brain, FileSignature } from "lucide-react";

const MOAT_ITEMS = [
  {
    icon: FileSignature,
    title: "Signed. Timestamped. Undeniable.",
    description: "Every Scope Snapshot is dated, PDF-exportable, and client-acknowledged. When they say 'that was always part of the project' — you show them what they signed.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/20",
  },
  {
    icon: Brain,
    title: "AI enforces your boundary for you.",
    description: "Every inbound request gets classified against your snapshot in seconds. You see 'OUT OF SCOPE — Protected' before you even reply. No second-guessing. No guilt.",
    color: "text-primary",
    bg: "bg-primary/10 border-primary/20",
  },
  {
    icon: Zap,
    title: "Change order in 60 seconds. Paid.",
    description: "One click from classification to professional PDF with your legal snapshot reference baked in. Pre-written email. Automated follow-ups if they ghost you.",
    color: "text-amber-400",
    bg: "bg-amber-500/10 border-amber-500/20",
  },
];

const INPUTS = [
  { icon: Type, label: "Paste text" },
  { icon: Mail, label: "Forward email" },
  { icon: Mic, label: "Voice note" },
  { icon: Camera, label: "Screenshot" },
];

export default function ScopeSecuritySection() {
  return (
    <section className="py-28 px-4">
      <div className="max-w-5xl mx-auto space-y-20">

        {/* Moat pitch */}
        <div className="text-center space-y-4 mb-12">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest">Your moat</p>
          <h2 className="text-4xl md:text-5xl font-black text-white">
            The legal + psychological<br />
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">fortress</span>
          </h2>
          <p className="text-white/50 text-lg max-w-2xl mx-auto">
            Other tools help you react to scope creep. Term1nus prevents it, documents it, and turns it into paid work — automatically.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {MOAT_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className={`border rounded-2xl p-7 space-y-4 ${item.bg}`}>
                <div className={`w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <h3 className="text-white font-bold text-lg leading-snug">{item.title}</h3>
                <p className="text-white/55 text-sm leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>

        {/* Multi-modal fortress */}
        <div className="bg-slate-900/60 border border-white/6 rounded-3xl p-10 space-y-8">
          <div className="text-center space-y-3">
            <p className="text-primary font-semibold text-sm uppercase tracking-widest">Multi-modal fortress</p>
            <h3 className="text-3xl font-black text-white">
              Log requests any way they come in.
            </h3>
            <p className="text-white/45 text-base max-w-xl mx-auto">
              Clients don't send scope creep in one format. We catch it in all of them — instantly classified against your signed snapshot.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-xl mx-auto">
            {INPUTS.map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-3 bg-white/4 hover:bg-white/7 border border-white/8 rounded-2xl p-5 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/20 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <span className="text-white/60 text-sm font-medium">{label}</span>
              </div>
            ))}
          </div>

          {/* Protected moment preview */}
          <div className="max-w-lg mx-auto bg-slate-800/80 border border-white/8 rounded-2xl p-5 space-y-3">
            <p className="text-white/30 text-xs font-semibold uppercase tracking-wide">AI classification result</p>
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-red-400 text-sm font-bold">Out of scope</span>
                <span className="text-white/30 text-xs">94% confident</span>
              </div>
              <p className="text-white/50 text-xs leading-relaxed">"Can you also redesign the mobile app? Shouldn't take long."</p>
            </div>
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <p className="text-emerald-400 text-sm font-semibold">🛡️ Protected — listed in your NOT INCLUDED section. Charge with confidence.</p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}