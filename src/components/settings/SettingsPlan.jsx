import React, { useState } from "react";
import { Check, Zap, Shield, Crown } from "lucide-react";

const PLANS = [
  {
    key: "pawn",
    name: "Pawn",
    price: "$9",
    period: "/month",
    icon: Shield,
    color: "text-white/50",
    features: ["5 AI classifications/month", "1 active project", "Email support", "Basic change orders"],
    missing: ["Unlimited projects", "Client-signed snapshots", "Automated follow-ups", "Stripe integration"],
  },
  {
    key: "knight",
    name: "Knight",
    price: "$19",
    period: "/month",
    icon: Zap,
    color: "text-primary",
    popular: true,
    features: ["50 AI classifications/month", "5 active projects", "Priority support", "Client-signed snapshots", "Automated follow-ups", "Stripe integration"],
    missing: ["Unlimited AI classifications", "Unlimited projects", "Custom templates", "API access"],
  },
  {
    key: "queen",
    name: "Queen",
    price: "$39",
    period: "/month",
    icon: Crown,
    color: "text-secondary",
    features: ["Unlimited AI classifications", "Unlimited projects", "Dedicated support", "Custom templates", "API access", "Team collaboration", "Advanced analytics"],
    missing: [],
  },
];

export default function SettingsPlan({ user }) {
  const currentPlan = user?.plan_tier || "pawn";
  const [upgradeLoading, setUpgradeLoading] = useState(null);

  const handleUpgrade = (plan) => {
    window.location.href = `/billing?plan=${plan}`;
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h2 className="text-white font-bold text-lg">Plan & Billing</h2>
        <p className="text-white/30 text-sm mt-0.5">Manage your subscription and billing</p>
      </div>

      <div className="grid md:grid-cols-3 gap-3">
        {PLANS.map(plan => {
          const Icon = plan.icon;
          const isCurrent = currentPlan === plan.key;
          return (
            <div key={plan.key} className={`bg-slate-900 border rounded-2xl p-5 relative ${isCurrent ? "border-primary/40" : "border-white/5"}`}>
              {plan.popular && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-bold px-3 py-0.5 rounded-full">
                  MOST POPULAR
                </span>
              )}
              <div className="flex items-center gap-2 mb-3">
                <Icon className={`w-5 h-5 ${plan.color}`} />
                <p className="text-white font-bold">{plan.name}</p>
                {isCurrent && <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full font-semibold ml-auto">CURRENT</span>}
              </div>
              <p className={`font-extrabold text-2xl ${plan.color}`}>{plan.price}<span className="text-white/30 text-sm font-normal">{plan.period}</span></p>

              <div className="mt-4 space-y-1.5">
                {plan.features.map(f => (
                  <div key={f} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                    <span className="text-white/60 text-xs">{f}</span>
                  </div>
                ))}
                {plan.missing.map(f => (
                  <div key={f} className="flex items-start gap-2 opacity-30">
                    <span className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-center text-[10px]">✕</span>
                    <span className="text-white/40 text-xs line-through">{f}</span>
                  </div>
                ))}
              </div>

              {!isCurrent && (
                <button
                  onClick={() => handleUpgrade(plan.key)}
                  disabled={upgradeLoading === plan.key}
                  className="w-full mt-4 py-2 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary text-sm font-semibold transition-all disabled:opacity-50"
                >
                  {upgradeLoading === plan.key ? "Loading…" : `Upgrade to ${plan.name}`}
                </button>
              )}
              {isCurrent && plan.key !== "pawn" && (
                <button onClick={() => window.location.href = '/billing'} className="w-full mt-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/30 text-xs font-medium">
                  Manage subscription
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}