import React, { useState } from "react";
import { Copy, Check, Gift, Users } from "lucide-react";

export default function SettingsReferral({ user }) {
  const [copied, setCopied] = useState(false);

  const referralLink = `https://term1nus.com?ref=${user?.id?.slice(0, 8) || "share"}`;
  const referralCount = user?.referral_count || 0;

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareText = `I've been using Term1nus to prevent scope creep with clients — it pays for itself. Try it free: ${referralLink}`;

  return (
    <div className="space-y-5 max-w-lg">
      <div>
        <h2 className="text-white font-bold text-lg">Refer a Friend</h2>
        <p className="text-white/30 text-sm mt-0.5">Refer a friend, get 1 free month of Pro</p>
      </div>

      {/* Reward banner */}
      <div className="bg-gradient-to-r from-primary/20 to-secondary/10 border border-primary/25 rounded-2xl p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center flex-shrink-0">
          <Gift className="w-6 h-6 text-primary" />
        </div>
        <div>
          <p className="text-white font-bold">Give 1 month free. Get 1 month free.</p>
          <p className="text-white/50 text-sm mt-0.5">Your friend gets their first month of Pro free. You get 1 month free when they subscribe.</p>
        </div>
      </div>

      {/* Referral link */}
      <div className="space-y-2">
        <label className="text-white/40 text-xs font-medium">Your referral link</label>
        <div className="flex items-center gap-2 bg-slate-800 border border-white/10 rounded-xl px-4 py-3">
          <p className="text-primary text-sm font-mono flex-1 truncate">{referralLink}</p>
          <button onClick={handleCopy} className="text-white/30 hover:text-white transition-colors flex-shrink-0">
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 bg-slate-900 border border-white/5 rounded-xl p-4">
        <Users className="w-5 h-5 text-white/20 flex-shrink-0" />
        <div>
          <p className="text-white font-bold text-lg">{referralCount}</p>
          <p className="text-white/30 text-xs">Friends referred</p>
        </div>
        <div className="ml-auto">
          <p className="text-emerald-400 font-bold text-lg">{referralCount}</p>
          <p className="text-white/30 text-xs">Months earned</p>
        </div>
      </div>

      {/* Share buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`, "_blank")}
          className="py-2.5 rounded-xl bg-[#1DA1F2]/15 hover:bg-[#1DA1F2]/25 border border-[#1DA1F2]/20 text-[#1DA1F2] text-sm font-semibold transition-all">
          Share on Twitter
        </button>
        <button
          onClick={() => {
            if (navigator.share) navigator.share({ url: referralLink, text: shareText });
            else handleCopy();
          }}
          className="py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 text-sm font-semibold transition-all">
          Share via...
        </button>
      </div>
    </div>
  );
}