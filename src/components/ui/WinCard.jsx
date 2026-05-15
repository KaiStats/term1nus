import React from "react";
import { Share2, X, Download } from "lucide-react";

export default function WinCard({ amount, onClose }) {
  const handleShare = () => {
    const text = `I just recovered $${amount.toLocaleString()} in scope creep using ScopeGuard 🛡️\n\nIf you're a freelancer getting scope-crept, you need this → scopeguard.app`;
    if (navigator.share) {
      navigator.share({ text, url: "https://scopeguard.app" });
    } else {
      const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
      window.open(url, "_blank");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
        {/* Win card visual */}
        <div className="bg-gradient-to-br from-primary/30 via-secondary/20 to-emerald-500/20 p-8 text-center space-y-3 relative">
          <div className="text-4xl">🛡️</div>
          <p className="text-white/60 text-sm font-medium uppercase tracking-widest">Scope Creep Defeated</p>
          <p className="text-white font-extrabold text-5xl">${amount.toLocaleString()}</p>
          <p className="text-white/50 text-sm">recovered with ScopeGuard</p>
          <p className="text-white/30 text-xs">scopeguard.app</p>
        </div>

        <div className="p-5 space-y-3">
          <p className="text-white font-semibold text-center text-sm">Share your win 🎉</p>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={handleShare}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary/15 hover:bg-primary/25 border border-primary/30 text-primary text-sm font-semibold transition-all">
              <Share2 className="w-4 h-4" /> Share on X
            </button>
            <button onClick={handleShare}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/50 text-sm font-semibold transition-all">
              <Share2 className="w-4 h-4" /> Share
            </button>
          </div>
          <button onClick={onClose} className="w-full text-white/25 text-xs hover:text-white/50 transition-colors py-1">
            Maybe later
          </button>
        </div>

        <button onClick={onClose} className="absolute top-3 right-3 text-white/30 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}