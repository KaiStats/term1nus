import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Shield } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-slate-950/95 backdrop-blur-md border-b border-white/10 shadow-xl shadow-black/20" : "bg-transparent"}`}>
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/30">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="text-white font-extrabold text-lg tracking-tight">Term1nus</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <a href="#how-it-works" className="text-white/50 hover:text-white text-sm font-medium transition-colors cursor-pointer">How it works</a>
          <a href="#pricing" className="text-white/50 hover:text-white text-sm font-medium transition-colors cursor-pointer">Pricing</a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => base44.auth.redirectToLogin()}
            className="text-white/60 hover:text-white text-sm font-medium transition-colors cursor-pointer px-3 py-2"
          >
            Sign in
          </button>
          <button
            onClick={() => base44.auth.redirectToLogin("/dashboard")}
            className="bg-primary hover:bg-primary/90 text-white text-sm font-bold rounded-xl px-5 py-2.5 transition-all cursor-pointer shadow-lg shadow-primary/25"
          >
            Get started free
          </button>
        </div>
      </div>
    </header>
  );
}