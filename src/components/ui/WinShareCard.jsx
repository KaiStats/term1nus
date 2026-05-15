import React from "react";
import { X, Share2, Twitter } from "lucide-react";

/**
 * Shareable "I just prevented $X of scope creep" win card.
 * Shown when user recovers $500+ via a change order.
 */
export default function WinShareCard({ amount, onClose }) {
  if (!amount) return null;

  const shareText = `I just prevented $${amount.toLocaleString()} of scope creep with @TerminusApp 🛡️\n\nFeel like a professional for once.\n\nTry it free 👇\nhttps://terminus.app`;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ text: shareText }).catch(() => {});
    } else {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`, "_blank");
    }
  };

  const handleTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`, "_blank");
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-primary/30 rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden">
        {/* Gradient card preview */}
        <div className="bg-gradient-to-br from-primary/40 via-secondary/20 to-emerald-500/20 p-8 text-center relative">
          <button onClick={onClose} className="absolute top-3 right-3 text-white/30 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
          <div className="text-5xl mb-2">🛡️</div>
          <p className="text-white/60 text-sm font-medium mb-1">I just prevented</p>
          <p className="text-white font-extrabold text-4xl">${amount.toLocaleString()}</p>
          <p className="text-white/60 text-sm font-medium mt-1">of scope creep</p>
          <div className="mt-4 inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5">
            <div className="w-4 h-4 rounded bg-primary/60 flex items-center justify-center">
              <span className="text-[8px] text-white font-bold">T</span>
            </div>
            <span className="text-white/70 text-xs font-semibold">Terminus</span>
          </div>
        </div>

        <div className="p-5 space-y-3">
          <p className="text-white/50 text-sm text-center">Share your win with fellow freelancers 🎉</p>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={handleTwitter}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#1DA1F2]/15 hover:bg-[#1DA1F2]/25 border border-[#1DA1F2]/20 text-[#1DA1F2] text-sm font-semibold transition-all">
              <Twitter className="w-4 h-4" /> Tweet it
            </button>
            <button onClick={handleShare}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary/15 hover:bg-primary/25 border border-primary/20 text-primary text-sm font-semibold transition-all">
              <Share2 className="w-4 h-4" /> Share
            </button>
          </div>
          <button onClick={onClose} className="w-full text-white/20 text-xs py-1 hover:text-white/40 transition-colors">
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}