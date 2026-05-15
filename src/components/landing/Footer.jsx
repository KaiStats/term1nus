import React from "react";
import { Link } from "react-router-dom";
import { Shield } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-white/5 px-6 py-10">
      <div className="max-w-2xl mx-auto flex flex-col items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center">
            <Shield className="w-4 h-4 text-primary" />
          </div>
          <span className="text-white font-bold text-lg tracking-tight">Terminus</span>
        </div>

        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-white/40">
          <a href="#pricing" className="hover:text-white/70 transition-colors">Pricing</a>
          <Link to="/login" className="hover:text-white/70 transition-colors">Sign in</Link>
          <a href="#" className="hover:text-white/70 transition-colors">Terms</a>
          <a href="#" className="hover:text-white/70 transition-colors">Privacy</a>
          <a href="mailto:hello@terminus.app" className="hover:text-white/70 transition-colors">Contact</a>
          <a href="https://twitter.com" target="_blank" rel="noreferrer" className="hover:text-white/70 transition-colors">Twitter</a>
        </nav>

        <p className="text-white/20 text-xs">© {new Date().getFullYear()} Terminus. All rights reserved.</p>
      </div>
    </footer>
  );
}