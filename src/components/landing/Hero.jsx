import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Shield } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 text-white px-6 pt-20 pb-20">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-primary/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-secondary/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-2xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 bg-primary/20 border border-primary/30 rounded-full px-4 py-1.5 text-sm text-primary-foreground/80 mb-6">
          <Shield className="w-3.5 h-3.5 text-primary" />
          <span>Trusted by 2,400+ freelancers</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight tracking-tight mb-5">
          Scope creep is killing your margins.{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
            Terminus prevents it.
          </span>
        </h1>

        <p className="text-lg text-white/70 max-w-xl mx-auto mb-8 leading-relaxed">
          Create a Scope Snapshot before you start. Your client agrees to what's included.
          When they ask for extras, you have proof.
        </p>

        <Link
          to="/signup"
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white font-semibold rounded-pill px-7 py-3.5 text-base transition-all duration-200 shadow-lg shadow-primary/30 hover:shadow-primary/50"
        >
          Start free — prevent your first scope creep
          <ArrowRight className="w-4 h-4" />
        </Link>
        <p className="mt-3 text-sm text-white/40">Free for 1 project. No credit card.</p>
      </div>
    </section>
  );
}