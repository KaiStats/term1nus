import React from "react";
import { Shield, Twitter, Linkedin } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-white/5 px-6 py-12">
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-8 mb-8">
          <div className="flex flex-col items-center sm:items-start gap-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center">
                <Shield className="w-4 h-4 text-primary" />
              </div>
              <span className="text-white font-bold text-lg tracking-tight">Terminus</span>
            </div>
            <p className="text-white/30 text-xs max-w-[200px] text-center sm:text-left leading-relaxed">
              Scope protection for freelancers who are done giving work away for free.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm text-white/40">
            <div className="space-y-2">
              <p className="text-white/60 font-semibold text-xs uppercase tracking-wider mb-3">Product</p>
              <a href="#pricing" className="block hover:text-white/70 transition-colors">Pricing</a>
              <button onClick={() => base44.auth.redirectToLogin()} className="block hover:text-white/70 transition-colors text-left">Sign up</button>
              <button onClick={() => base44.auth.redirectToLogin()} className="block hover:text-white/70 transition-colors text-left">Sign in</button>
            </div>
            <div className="space-y-2">
              <p className="text-white/60 font-semibold text-xs uppercase tracking-wider mb-3">Legal</p>
              <a href="#" className="block hover:text-white/70 transition-colors">Terms</a>
              <a href="#" className="block hover:text-white/70 transition-colors">Privacy</a>
              <a href="mailto:hello@terminus.app" className="block hover:text-white/70 transition-colors">Contact</a>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-white/5">
          <p className="text-white/20 text-xs">© {new Date().getFullYear()} Terminus. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="https://twitter.com/terminusapp" target="_blank" rel="noreferrer" className="text-white/20 hover:text-white/50 transition-colors">
              <Twitter className="w-4 h-4" />
            </a>
            <a href="https://linkedin.com/company/terminusapp" target="_blank" rel="noreferrer" className="text-white/20 hover:text-white/50 transition-colors">
              <Linkedin className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}