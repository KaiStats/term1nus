import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Check, Zap, Building2, Shield, CreditCard, AlertTriangle, ExternalLink } from "lucide-react";
import { format } from "date-fns";

const PLANS = [
  {
    key: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    icon: Shield,
    color: "text-white/50",
    features: ["1 active project", "10 requests/month", "Basic AI classification", "Email forwarding", "Scope snapshots"],
    missing: ["Unlimited projects", "Stripe payments", "Digital signatures", "Custom templates", "Advanced analytics"],
  },
  {
    key: "pro",
    name: "Pro",
    price: "$19",
    period: "/month",
    icon: Zap,
    color: "text-primary",
    popular: true,
    features: [
      "Unlimited projects",
      "Unlimited requests",
      "AI classification + voice + screenshot",
      "Stripe payments on invoices",
      "Digital client signatures",
      "Custom scope templates",
      "Advanced analytics",
      "Invoice reminders",
      "Change order follow-ups",
    ],
    missing: ["Team members", "Custom webhook", "White-label invoices"],
  },
  {
    key: "agency",
    name: "Agency",
    price: "$49",
    period: "/month",
    icon: Building2,
    color: "text-secondary",
    features: [
      "Everything in Pro",
      "Up to 10 team members",
      "Per-member project access",
      "Custom webhook URL",
      "Team analytics",
      "White-label invoices",
      "Priority support",
    ],
    missing: [],
  },
];

const MOCK_BILLING_HISTORY = [
  { date: "2026-04-01", description: "Pro Plan — Monthly", amount: 19, status: "paid" },
  { date: "2026-03-01", description: "Pro Plan — Monthly", amount: 19, status: "paid" },
  { date: "2026-02-01", description: "Pro Plan — Monthly", amount: 19, status: "paid" },
];

export default function Billing() {
  const [upgradeLoading, setUpgradeLoading] = useState(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const { data: user } = useQuery({ queryKey: ["me"], queryFn: () => base44.auth.me() });
  const currentPlan = user?.plan_tier || "free";

  const handleUpgrade = (plan) => {
    setUpgradeLoading(plan);
    // Would integrate with Stripe Checkout
    setTimeout(() => {
      setUpgradeLoading(null);
      alert(`Stripe Checkout for ${plan} plan would open here.`);
    }, 800);
  };

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6 space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-white font-extrabold text-2xl">Plan & Billing</h1>
        <p className="text-white/30 text-sm mt-0.5">Manage your subscription and payment details</p>
      </div>

      {/* Current plan banner */}
      {currentPlan !== "free" && (
        <div className="bg-primary/10 border border-primary/25 rounded-2xl p-4 flex items-center gap-4">
          <Zap className="w-6 h-6 text-primary flex-shrink-0" />
          <div className="flex-1">
            <p className="text-white font-bold">You're on the <span className="text-primary">{currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)}</span> plan</p>
            <p className="text-white/40 text-sm">Next billing date: June 1, 2026</p>
          </div>
          <button onClick={() => setShowCancelConfirm(true)} className="text-white/30 text-xs hover:text-white/60 transition-colors">
            Cancel subscription
          </button>
        </div>
      )}

      {currentPlan === "free" && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-center gap-4">
          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
          <div>
            <p className="text-white font-semibold text-sm">You're on the Free plan</p>
            <p className="text-white/40 text-sm">Upgrade to Pro to unlock unlimited projects, Stripe payments, and digital signatures.</p>
          </div>
        </div>
      )}

      {/* Plan cards */}
      <div className="grid md:grid-cols-3 gap-4">
        {PLANS.map(plan => {
          const Icon = plan.icon;
          const isCurrent = currentPlan === plan.key;
          return (
            <div key={plan.key} className={`bg-slate-900 border rounded-2xl p-5 relative ${isCurrent ? "border-primary/40" : "border-white/5"}`}>
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full">
                  MOST POPULAR
                </span>
              )}
              <div className="flex items-center gap-2 mb-3">
                <Icon className={`w-5 h-5 ${plan.color}`} />
                <p className="text-white font-bold">{plan.name}</p>
                {isCurrent && <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full font-semibold ml-auto">CURRENT</span>}
              </div>
              <p className={`font-extrabold text-3xl ${plan.color}`}>
                {plan.price}<span className="text-white/30 text-sm font-normal">{plan.period}</span>
              </p>

              <div className="mt-4 space-y-1.5">
                {plan.features.map(f => (
                  <div key={f} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                    <span className="text-white/60 text-xs">{f}</span>
                  </div>
                ))}
                {plan.missing.map(f => (
                  <div key={f} className="flex items-start gap-2 opacity-30">
                    <span className="w-3.5 text-center text-[10px] mt-0.5 flex-shrink-0">✕</span>
                    <span className="text-white/40 text-xs line-through">{f}</span>
                  </div>
                ))}
              </div>

              {!isCurrent && plan.key !== "free" && (
                <button
                  onClick={() => handleUpgrade(plan.key)}
                  disabled={!!upgradeLoading}
                  className="w-full mt-5 py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary text-sm font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                  {upgradeLoading === plan.key ? "Loading…" : `Upgrade to ${plan.name}`}
                </button>
              )}
              {isCurrent && plan.key !== "free" && (
                <div className="w-full mt-5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold text-center">
                  ✓ Active
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Payment method */}
      {currentPlan !== "free" && (
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-5 space-y-4">
          <p className="text-white font-bold">Payment Method</p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-8 bg-white/5 rounded-lg flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-white/40" />
            </div>
            <div>
              <p className="text-white/70 text-sm">Visa ending in 4242</p>
              <p className="text-white/30 text-xs">Expires 12/27</p>
            </div>
            <button className="ml-auto text-primary text-xs font-semibold hover:text-primary/80 transition-colors">Update</button>
          </div>
        </div>
      )}

      {/* Billing history */}
      {currentPlan !== "free" && (
        <div className="bg-slate-900 border border-white/5 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/5">
            <p className="text-white font-bold">Billing History</p>
          </div>
          <div className="divide-y divide-white/5">
            {MOCK_BILLING_HISTORY.map((item, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-3">
                <p className="text-white/40 text-sm">{format(new Date(item.date), "MMM d, yyyy")}</p>
                <p className="text-white/70 text-sm flex-1">{item.description}</p>
                <p className="text-white font-semibold text-sm">${item.amount}</p>
                <span className="text-[10px] bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20 capitalize">{item.status}</span>
                <button className="text-white/20 hover:text-white/50 transition-colors">
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cancel confirm */}
      {showCancelConfirm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-sm w-full space-y-4">
            <p className="text-white font-bold text-lg">Cancel subscription?</p>
            <p className="text-white/40 text-sm">You'll lose access to Pro features at the end of your billing period. Your data will be kept.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowCancelConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 text-sm font-semibold transition-all">
                Keep Pro
              </button>
              <button
                className="flex-1 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/20 text-red-400 text-sm font-semibold transition-all">
                Yes, cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}