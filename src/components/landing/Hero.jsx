import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Shield } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 text-white px-6 pt-20 pb-16">
      {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-secondary/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-2xl mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-primary/20 border border-primary/30 rounded-full px-4 py-1.5 text-sm text-primary-foreground/80 mb-6">
          <Shield className="w-3.5 h-3.5 text-primary" />
          <span>Trusted by 2,400+ freelancers</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight tracking-tight mb-5">
          The boundary is here.{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
            Your scope. Protected.
          </span>
        </h1>

        <p className="text-lg text-white/70 max-w-lg mx-auto mb-8 leading-relaxed">
          Terminus watches every client request, flags anything out of scope, and generates
          professional change orders — instantly.
        </p>

        <Link
          to="/signup"
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white font-semibold rounded-pill px-7 py-3.5 text-base transition-all duration-200 shadow-lg shadow-primary/30 hover:shadow-primary/50"
        >
          Start free — recover your first $500
          <ArrowRight className="w-4 h-4" />
        </Link>
        <p className="mt-3 text-sm text-white/40">Free forever for 1 project. No credit card.</p>

        {/* Phone mockup */}
        <div className="mt-14 mx-auto max-w-[280px]">
          <div className="relative rounded-[2rem] bg-slate-900 border-2 border-white/10 shadow-2xl shadow-black/60 overflow-hidden p-3">
            {/* Status bar */}
            <div className="flex justify-between items-center px-3 pb-2 text-white/30 text-[10px]">
              <span>9:41</span>
              <div className="w-20 h-4 bg-slate-800 rounded-full mx-auto absolute left-1/2 -translate-x-1/2 top-3" />
              <span>●●●</span>
            </div>
            {/* App UI mockup */}
            <div className="bg-slate-950 rounded-[1.5rem] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-white/70 text-xs font-semibold">Dashboard</span>
                <div className="w-6 h-6 rounded-full bg-primary/30" />
              </div>
              {/* Alert card */}
              <div className="bg-warning/15 border border-warning/30 rounded-xl p-3">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full bg-warning animate-pulse" />
                  <span className="text-warning text-[11px] font-bold">Scope Creep Detected</span>
                </div>
                <p className="text-white/60 text-[10px]">"Can you also add a blog section?"</p>
                <div className="mt-2 flex gap-2">
                  <div className="bg-primary/80 text-white text-[9px] font-semibold rounded-md px-2 py-1">Bill it</div>
                  <div className="bg-white/10 text-white/60 text-[9px] rounded-md px-2 py-1">Review</div>
                </div>
              </div>
              {/* Stats */}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-white/5 rounded-xl p-3">
                  <p className="text-success text-base font-bold">$1,240</p>
                  <p className="text-white/40 text-[9px]">Recovered</p>
                </div>
                <div className="bg-white/5 rounded-xl p-3">
                  <p className="text-primary text-base font-bold">3</p>
                  <p className="text-white/40 text-[9px]">Change orders</p>
                </div>
              </div>
            </div>
          </div>
          {/* Glow under phone */}
          <div className="h-4 bg-primary/20 blur-xl rounded-full mx-8 mt-1" />
        </div>
      </div>
    </section>
  );
}