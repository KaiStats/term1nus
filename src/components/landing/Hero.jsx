import React from "react";
import { ArrowRight, Play } from "lucide-react";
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
    <section className="relative min-h-[90vh] flex items-center justify-center pt-20 pb-20 px-4">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />

      <div className="relative max-w-4xl mx-auto text-center space-y-8">
        {/* Trust badge */}
        <div className="flex items-center justify-center gap-2 text-white/50 text-sm">
          <span>✓ Trusted by 2,400+ freelancers</span>
        </div>

        {/* Main headline */}
        <h1 className="text-5xl md:text-7xl font-black text-white leading-tight">
          Stop proving scope creep happened.<br />
          <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Start preventing it.
          </span>
        </h1>

        {/* Subheadline */}
        <p className="text-xl text-white/60 max-w-2xl mx-auto leading-relaxed">
          Scope Snapshots are signed proof. Clients agree upfront what's included. When they ask for extras, you don't negotiate — you charge.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={handleStartFree}
            className="px-8 py-4 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-lg transition-all"
          >
            Start free (1 project)
          </button>
          <a href="#how-it-works" className="flex items-center gap-2 px-8 py-4 rounded-xl border border-white/10 hover:border-primary/40 text-white font-bold text-lg transition-all group">
            <Play className="w-5 h-5" />
            See it in action
          </a>
        </div>

        {/* Subtext */}
        <p className="text-white/40 text-sm">
          No credit card. No commitment. 30 days to prevent your first scope creep.
        </p>
      </div>
    </section>
  );
}