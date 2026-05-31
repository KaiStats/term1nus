import React from "react";
import { Shield, Twitter, Linkedin, Mail } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 px-6 py-16">
      <div className="max-w-5xl mx-auto">
        <div className="grid md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <span className="text-white font-extrabold text-lg tracking-tight">Term1nus</span>
            </div>
            <p className="text-white/30 text-sm leading-relaxed max-w-xs">
              Scope security for freelancers. Client-signed records, AI enforcement, zero awkward conversations.
            </p>
            <p className="text-white/15 text-xs font-semibold uppercase tracking-widest">Never work for free again. With receipts.</p>
            <div className="flex items-center gap-3">
              <a href="https://twitter.com/term1nus" target="_blank" rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/30 hover:text-white/70 transition-all">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="https://linkedin.com/company/term1nus" target="_blank" rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/30 hover:text-white/70 transition-all">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="mailto:hello@term1nus.com"
                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/30 hover:text-white/70 transition-all">
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Product */}
          <div className="space-y-4">
            <p className="text-white/60 font-semibold text-xs uppercase tracking-wider">Product</p>
            <div className="space-y-3">
              <a href="#pricing" className="block text-white/35 hover:text-white/70 text-sm transition-colors">Pricing</a>
              <button onClick={() => base44.auth.redirectToLogin()} className="block text-white/35 hover:text-white/70 text-sm transition-colors cursor-pointer text-left">Sign in</button>
              <button onClick={() => base44.auth.redirectToLogin("/dashboard")} className="block text-white/35 hover:text-white/70 text-sm transition-colors cursor-pointer text-left">Sign up free</button>
            </div>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <p className="text-white/60 font-semibold text-xs uppercase tracking-wider">Company</p>
            <div className="space-y-3">
              <a href="#" className="block text-white/35 hover:text-white/70 text-sm transition-colors">Terms</a>
              <a href="#" className="block text-white/35 hover:text-white/70 text-sm transition-colors">Privacy</a>
              <a href="mailto:hello@term1nus.com" className="block text-white/35 hover:text-white/70 text-sm transition-colors">Contact</a>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-white/5">
          <p className="text-white/20 text-xs">© {new Date().getFullYear()} Term1nus. All rights reserved.</p>
          <p className="text-white/15 text-xs">Built for freelancers who value their work.</p>
        </div>
      </div>
    </footer>
  );
}