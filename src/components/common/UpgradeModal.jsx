import React from "react";
import { X, Check, Zap, Crown } from "lucide-react";

const PAWN_FEATURES = ["5 AI classifications/month", "1 active project", "Email support", "Basic change orders"];
const KNIGHT_FEATURES = ["50 AI classifications/month", "5 active projects", "Priority support", "Client-signed snapshots", "Automated follow-ups", "Stripe integration"];
const QUEEN_FEATURES = ["Unlimited AI classifications", "Unlimited projects", "Dedicated support", "Custom templates", "API access", "Team collaboration", "Advanced analytics"];

export default function UpgradeModal({ onClose, reason = "Upgrade to unlock this feature." }) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary/30 to-secondary/20 border-b border-white/5 px-6 py-5">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
              <Zap className="w-5 h-5 text-primary" />
              <span className="text-primary font-bold text-sm">Term1nus Pro</span>
              </div>
              <h2 className="text-white font-extrabold text-xl">Unlock unlimited protection</h2>
              <p className="text-white/50 text-sm mt-1">{reason}</p>
            </div>
            <button onClick={onClose} className="text-white/30 hover:text-white transition-colors flex-shrink-0 ml-4">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Comparison */}
          <div className="grid grid-cols-2 gap-3">
            {/* Pawn */}
            <div className="bg-slate-800/50 rounded-xl p-4">
              <p className="text-white/40 text-xs font-semibold uppercase mb-3">Pawn</p>
              <p className="text-white font-extrabold text-xl mb-3">$9<span className="text-white/30 text-sm font-normal">/mo</span></p>
              <div className="space-y-2">
                {PAWN_FEATURES.map(f => (
                  <div key={f} className="flex items-center gap-2">
                    <Check className="w-3 h-3 text-white/30 flex-shrink-0" />
                    <span className="text-white/40 text-xs">{f}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Knight */}
            <div className="bg-primary/10 border border-primary/30 rounded-xl p-4 relative">
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-bold px-3 py-0.5 rounded-full">MOST POPULAR</div>
              <p className="text-primary text-xs font-semibold uppercase mb-3">Knight</p>
              <p className="text-white font-extrabold text-xl mb-3">$19<span className="text-white/30 text-sm font-normal">/mo</span></p>
              <div className="space-y-2">
                {KNIGHT_FEATURES.map(f => (
                  <div key={f} className="flex items-center gap-2">
                    <Check className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                    <span className="text-white/70 text-xs">{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Queen tier */}
          <div className="bg-secondary/10 border border-secondary/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Crown className="w-4 h-4 text-secondary" />
              <p className="text-secondary text-xs font-semibold uppercase">Queen — For agencies</p>
            </div>
            <p className="text-white font-extrabold text-xl mb-3">$39<span className="text-white/30 text-sm font-normal">/mo</span></p>
            <div className="space-y-2">
              {QUEEN_FEATURES.map(f => (
                <div key={f} className="flex items-center gap-2">
                  <Check className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                  <span className="text-white/70 text-xs">{f}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => window.location.href = "/billing"}
            className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-sm transition-all flex items-center justify-center gap-2">
            <Zap className="w-4 h-4" />
            View Plans & Pricing
          </button>
          <p className="text-white/20 text-xs text-center">Cancel anytime · 14-day money-back guarantee</p>
        </div>
      </div>
    </div>
  );
}