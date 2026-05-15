import React from "react";
import { Link } from "react-router-dom";
import { Shield } from "lucide-react";

export default function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-white/5">
      <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center">
            <Shield className="w-4 h-4 text-primary" />
          </div>
          <span className="text-white font-bold text-base tracking-tight">Terminus</span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="text-white/60 hover:text-white text-sm font-medium transition-colors"
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            className="bg-primary hover:bg-primary/90 text-white text-sm font-semibold rounded-xl px-4 py-2 transition-all"
          >
            Get started free
          </Link>
        </div>
      </div>
    </header>
  );
}