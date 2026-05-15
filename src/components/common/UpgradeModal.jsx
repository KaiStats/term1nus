import React from "react";
import { X, Check, Zap } from "lucide-react";

const FREE_FEATURES = ["1 active project", "10 requests/month", "Basic AI classification", "Email forwarding"];
const PRO_FEATURES = ["Unlimited projects", "Unlimited requests", "AI classification + voice", "Stripe payments", "Digital signatures", "Custom templates", "Invoice reminders", "Advanced analytics"];

export default function UpgradeModal({ onClose, reason = "Upgrade to Pro to unlock this feature." }) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary/30 to-secondary/20 border-b border-white/5 px-6 py-5">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Zap className="w-5 h-5 text-primary" />
                <span className="text-primary font-bold text-sm">Terminus Pro</span>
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
            {/* Free */}
            <div className="bg-slate-800/50 rounded-xl p-4">
              <p className="text-white/40 text-xs font-semibold uppercase mb-3">Free</p>
              <p className="text-white font-extrabold text-xl mb-3">$0<span className="text-white/30 text-sm font-normal">/mo</span></p>
              <div className="space-y-2">
                {FREE_FEATURES.map(f => (
                  <div key={f} className="flex items-center gap-2">
                    <Check className="w-3 h-3 text-white/30 flex-shrink-0" />
                    <span className="text-white/40 text-xs">{f}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pro */}
            <div className="bg-primary/10 border border-primary/30 rounded-xl p-4 relative">
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-bold px-3 py-0.5 rounded-full">RECOMMENDED</div>
              <p className="text-primary text-xs font-semibold uppercase mb-3">Pro</p>
              <p className="text-white font-extrabold text-xl mb-3">$19<span className="text-white/30 text-sm font-normal">/mo</span></p>
              <div className="space-y-2">
                {PRO_FEATURES.map(f => (
                  <div key={f} className="flex items-center gap-2">
                    <Check className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                    <span className="text-white/70 text-xs">{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={() => window.location.href = "/billing"}
            className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-sm transition-all flex items-center justify-center gap-2">
            <Zap className="w-4 h-4" />
            Upgrade to Pro — $19/month
          </button>
          <p className="text-white/20 text-xs text-center">Cancel anytime · 14-day money-back guarantee</p>
        </div>
      </div>
    </div>
  );
}