import React from "react";
import { ArrowRight, Shield, Zap, FileCheck, Lock } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function Hero() {
  const handleStartFree = async () => {
    const isAuth = await base44.auth.isAuthenticated();
    if (isAuth) {
      window.location.href = "/dashboard";
    } else {
      base44.auth.redirectToLogin("/dashboard");
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-16 pb-24 px-4 overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-primary/8 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] bg-secondary/6 rounded-full blur-[100px]" />
        <div className="absolute -bottom-20 right-1/4 w-[300px] h-[300px] bg-primary/5 rounded-full blur-[80px]" />
      </div>

      {/* Grid overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)", backgroundSize: "60px 60px" }} />

      <div className="relative max-w-5xl mx-auto text-center space-y-10">
        {/* Trust badge */}
        <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-sm text-white/60">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Trusted by 2,400+ freelancers — $10M+ in scope creep recovered
        </div>

        {/* Main headline */}
        <div className="space-y-6">
          <h1 className="text-6xl md:text-8xl font-black text-white leading-[0.92] tracking-tight">
            Never work<br />
            for free again.<br />
            <span className="bg-gradient-to-r from-primary via-primary/80 to-secondary bg-clip-text text-transparent">
              With receipts.
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-white/50 max-w-2xl mx-auto leading-relaxed font-light">
            Clients sign your scope upfront. AI enforces it. When extras land in your inbox,{" "}
            <span className="text-white/85 font-semibold">you don't negotiate — you invoice.</span>
          </p>
        </div>

        {/* Social proof mini-quote */}
        <div className="inline-flex items-center gap-3 bg-white/4 border border-white/8 rounded-2xl px-5 py-3 text-sm">
          <div className="w-7 h-7 rounded-full bg-primary/30 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">PM</div>
          <p className="text-white/60 italic">"My effective rate went up 30% in the first 3 months."</p>
          <span className="text-white/25 text-xs whitespace-nowrap">— Priya M., Dev</span>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <button
            onClick={handleStartFree}
            className="group flex items-center gap-2 px-8 py-4 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold text-lg transition-all cursor-pointer shadow-2xl shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-0.5"
          >
            Start free — no card needed
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </button>
          <a
            href="#how-it-works"
            className="flex items-center gap-2 px-8 py-4 rounded-2xl border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 text-white font-bold text-lg transition-all cursor-pointer"
          >
            See how it works
          </a>
        </div>

        <div className="flex items-center justify-center gap-5 text-white/25 text-xs">
          <span className="flex items-center gap-1.5"><Lock className="w-3 h-3" /> No credit card</span>
          <span>·</span>
          <span>Free forever plan</span>
          <span>·</span>
          <span>Cancel anytime</span>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 max-w-xl mx-auto pt-8 border-t border-white/5">
          {[
            { value: "$4,200", label: "avg. recovered per year" },
            { value: "95%", label: "client scope sign rate" },
            { value: "60 sec", label: "to send a change order" },
          ].map(({ value, label }) => (
            <div key={label} className="text-center space-y-1">
              <p className="text-2xl md:text-3xl font-black text-white">{value}</p>
              <p className="text-white/35 text-xs leading-tight">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}