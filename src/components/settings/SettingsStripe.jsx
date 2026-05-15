import React, { useState } from "react";
import { CreditCard, ExternalLink, Lock, CheckCircle2, Loader2, Zap } from "lucide-react";

export default function SettingsStripe({ user }) {
  const isPro = user?.plan_tier === "pro" || user?.plan_tier === "agency";
  const isConnected = user?.stripe_connected || false;
  const [connecting, setConnecting] = useState(false);

  const handleConnect = () => {
    setConnecting(true);
    // Stripe Connect Express OAuth URL (placeholder)
    setTimeout(() => {
      window.open("https://connect.stripe.com/oauth/authorize?response_type=code&client_id=ca_placeholder&scope=read_write", "_blank");
      setConnecting(false);
    }, 500);
  };

  if (!isPro) {
    return (
      <div className="space-y-5 max-w-lg">
        <div>
          <h2 className="text-white font-bold text-lg">Stripe Integration</h2>
          <p className="text-white/30 text-sm mt-0.5">Accept payments directly on invoices</p>
        </div>
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7 text-primary/50" />
          </div>
          <div>
            <p className="text-white font-semibold">Stripe Integration is a Pro feature</p>
            <p className="text-white/40 text-sm mt-1 max-w-xs mx-auto">
              Connect your Stripe account to let clients pay invoices directly via card or ACH.
            </p>
          </div>
          <button onClick={() => window.location.href = "/settings?section=plan"}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary text-sm font-semibold transition-all">
            <Zap className="w-4 h-4" /> Upgrade to Pro
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-lg">
      <div>
        <h2 className="text-white font-bold text-lg">Stripe Integration</h2>
        <p className="text-white/30 text-sm mt-0.5">Accept card and ACH payments directly on invoices</p>
      </div>

      {isConnected ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <div>
              <p className="text-white font-semibold text-sm">Stripe Connected</p>
              <p className="text-white/40 text-xs">Clients can pay invoices via card or ACH</p>
            </div>
          </div>

          <div className="bg-slate-900 border border-white/5 rounded-xl divide-y divide-white/5">
            <div className="flex items-center justify-between px-4 py-3">
              <p className="text-white/50 text-sm">Stripe balance</p>
              <p className="text-white font-bold text-sm">{user?.stripe_balance ? `$${user.stripe_balance.toLocaleString()}` : "—"}</p>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <p className="text-white/50 text-sm">Payout schedule</p>
              <p className="text-white/70 text-sm">{user?.stripe_payout_schedule || "Automatic"}</p>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <p className="text-white/50 text-sm">Account ID</p>
              <p className="text-white/30 text-xs font-mono">{user?.stripe_account_id || "—"}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <a href="https://dashboard.stripe.com" target="_blank" rel="noreferrer"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/50 text-sm font-medium transition-all">
              Open Stripe Dashboard <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button className="px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/15 text-red-400 text-sm font-medium transition-all">
              Disconnect
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-white/5 rounded-xl p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#635BFF]/15 border border-[#635BFF]/20 flex items-center justify-center flex-shrink-0">
                <CreditCard className="w-5 h-5 text-[#635BFF]" />
              </div>
              <div>
                <p className="text-white font-semibold">Connect Stripe Express</p>
                <p className="text-white/40 text-sm mt-0.5">Your clients pay via Stripe. Funds go directly to your bank account.</p>
              </div>
            </div>
            <div className="space-y-2">
              {[
                "Each invoice gets a unique 'Pay Now' link",
                "Clients pay by card or ACH bank transfer",
                "Payouts direct to your bank account",
                "Automatic payment status tracking",
              ].map(f => (
                <div key={f} className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  <p className="text-white/60 text-sm">{f}</p>
                </div>
              ))}
            </div>
          </div>

          <button onClick={handleConnect} disabled={connecting}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#635BFF]/20 hover:bg-[#635BFF]/30 border border-[#635BFF]/30 text-[#635BFF] font-semibold text-sm transition-all disabled:opacity-50">
            {connecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ExternalLink className="w-4 h-4" />}
            Connect Stripe Account
          </button>
          <p className="text-white/20 text-xs text-center">You'll be redirected to Stripe to authorize access. Free to connect.</p>
        </div>
      )}
    </div>
  );
}