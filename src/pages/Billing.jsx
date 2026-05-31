import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Check, Zap, Shield, AlertTriangle, ExternalLink, Loader2, CheckCircle2, Building2 } from "lucide-react";

const PLANS = [
  {
    key: "free",
    name: "Free",
    tagline: "Dip your toes in",
    monthlyPrice: 0,
    annualPrice: 0,
    icon: Shield,
    color: "text-white/50",
    features: [
      "2 active projects",
      "1 Scope Snapshot per project",
      "10 AI classifications/month",
      "Basic change order generator",
      "Email notifications",
    ],
  },
  {
    key: "core",
    name: "Core",
    tagline: "For growing freelancers",
    monthlyPrice: 12,
    annualPrice: 8,
    icon: Zap,
    color: "text-primary",
    features: [
      "Unlimited projects",
      "Unlimited Scope Snapshots",
      "50 AI classifications/month",
      "Digital client signatures",
      "Voice & screenshot logging",
      "PDF change orders + invoices",
      "Email templates library",
      "CSV export",
    ],
  },
  {
    key: "pro",
    name: "Pro",
    tagline: "For freelancers who mean business",
    monthlyPrice: 24,
    annualPrice: 16,
    icon: Building2,
    color: "text-secondary",
    popular: true,
    features: [
      "Everything in Core",
      "Unlimited AI classifications",
      "Stripe online payments (Pay Now)",
      "AI Diplomat reply drafts",
      "Advanced automation sequences",
      "Analytics & Creep Dashboard",
      "Priority support",
    ],
  },
];

export default function Billing() {
  const [billing, setBilling] = useState("monthly");
  const [upgradeLoading, setUpgradeLoading] = useState(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const [successBanner, setSuccessBanner] = useState(false);

  const { data: user, refetch: refetchUser } = useQuery({ queryKey: ["me"], queryFn: () => base44.auth.me() });
  const currentPlan = user?.plan_tier || "free";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "true") {
      setSuccessBanner(true);
      refetchUser();
      window.history.replaceState({}, "", "/billing");
    }
  }, []);

  const handleUpgrade = async (plan) => {
    setUpgradeLoading(plan);
    try {
      const res = await base44.functions.invoke("stripeCheckout", { plan, billing });
      if (res.data?.url) window.location.href = res.data.url;
    } catch (err) {
      console.error(err);
    } finally {
      setUpgradeLoading(null);
    }
  };

  const handleManageBilling = async () => {
    setPortalLoading(true);
    try {
      const res = await base44.functions.invoke("stripePortal", {});
      if (res.data?.url) window.location.href = res.data.url;
    } catch (err) {
      console.error(err);
    } finally {
      setPortalLoading(false);
    }
  };

  const planOrder = ["free", "core", "pro"];
  const currentPlanIndex = planOrder.indexOf(currentPlan);

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6 space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-white font-extrabold text-2xl">Plan & Billing</h1>
        <p className="text-white/30 text-sm mt-0.5">Manage your subscription and payment details</p>
      </div>

      {/* Success banner */}
      {successBanner && (
        <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-2xl p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <p className="text-white font-semibold text-sm">Payment successful! Your plan has been upgraded.</p>
          <button onClick={() => setSuccessBanner(false)} className="ml-auto text-white/30 hover:text-white/60 text-xs">✕</button>
        </div>
      )}

      {/* Current plan banner for paid users */}
      {currentPlan !== "free" && (
        <div className="bg-primary/10 border border-primary/25 rounded-2xl p-4 flex items-center gap-4">
          <Zap className="w-6 h-6 text-primary flex-shrink-0" />
          <div className="flex-1">
            <p className="text-white font-bold">You're on the <span className="text-primary capitalize">{currentPlan}</span> plan</p>
            <p className="text-white/40 text-sm">Manage billing, cancel, or change plans via Stripe.</p>
          </div>
          <button onClick={handleManageBilling} disabled={portalLoading}
            className="flex items-center gap-1.5 text-primary text-xs font-semibold hover:text-primary/80 transition-colors disabled:opacity-50">
            {portalLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ExternalLink className="w-3.5 h-3.5" />}
            Manage billing
          </button>
        </div>
      )}

      {currentPlan === "free" && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-center gap-4">
          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
          <div>
            <p className="text-white font-semibold text-sm">You're on the Free plan</p>
            <p className="text-white/40 text-sm">Upgrade to Core or Pro to unlock the full feature set.</p>
          </div>
        </div>
      )}

      {/* AI usage meter */}
      {currentPlan !== "pro" && currentPlan !== "agency" && (
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-white/60 text-sm font-medium">AI Classifications this month</p>
            <p className="text-white text-sm font-bold">
              {user?.ai_classifications_this_month || 0} / {currentPlan === "core" ? 50 : 10}
            </p>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${Math.min(((user?.ai_classifications_this_month || 0) / (currentPlan === "core" ? 50 : 10)) * 100, 100)}%` }}
            />
          </div>
          <p className="text-white/25 text-xs mt-1.5">Resets on the 1st of each month</p>
        </div>
      )}

      {/* Billing toggle */}
      <div className="flex items-center justify-center gap-2">
        <button
          onClick={() => setBilling("monthly")}
          className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${billing === "monthly" ? "bg-white/10 text-white" : "text-white/30 hover:text-white/60"}`}
        >
          Monthly
        </button>
        <button
          onClick={() => setBilling("annual")}
          className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${billing === "annual" ? "bg-white/10 text-white" : "text-white/30 hover:text-white/60"}`}
        >
          Annual
          <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">2 months free</span>
        </button>
      </div>

      {/* Plan cards */}
      <div className="grid md:grid-cols-3 gap-4">
        {PLANS.map((plan) => {
          const Icon = plan.icon;
          const isCurrent = currentPlan === plan.key;
          const planIndex = planOrder.indexOf(plan.key);
          const isDowngrade = planIndex < currentPlanIndex;
          const price = billing === "annual" ? plan.annualPrice : plan.monthlyPrice;

          return (
            <div key={plan.key} className={`bg-slate-900 border rounded-2xl p-5 relative ${isCurrent ? "border-primary/40" : plan.popular ? "border-primary/20" : "border-white/5"}`}>
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full">
                  MOST POPULAR
                </span>
              )}

              <div className="flex items-center gap-2 mb-1">
                <Icon className={`w-5 h-5 ${plan.color}`} />
                <p className="text-white font-bold">{plan.name}</p>
                {isCurrent && <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full font-semibold ml-auto">CURRENT</span>}
              </div>
              <p className="text-white/30 text-xs mb-3">{plan.tagline}</p>

              <p className={`font-extrabold text-3xl mb-1 ${plan.color}`}>
                {price === 0 ? "$0" : `$${price}`}
                <span className="text-white/30 text-sm font-normal">
                  {price === 0 ? " forever" : billing === "annual" ? "/mo, billed annually" : "/month"}
                </span>
              </p>

              <div className="mt-4 space-y-1.5 mb-5">
                {plan.features.map(f => (
                  <div key={f} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                    <span className="text-white/60 text-xs">{f}</span>
                  </div>
                ))}
              </div>

              {isCurrent ? (
                <div className="w-full py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold text-center">
                  ✓ Active
                </div>
              ) : plan.key === "free" ? (
                <div className="w-full py-2 rounded-xl bg-white/5 border border-white/5 text-white/20 text-xs font-semibold text-center">
                  {isDowngrade ? "Downgrade via portal" : "Current"}
                </div>
              ) : (
                <button
                  onClick={() => handleUpgrade(plan.key)}
                  disabled={!!upgradeLoading}
                  className="w-full py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary text-sm font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {upgradeLoading === plan.key ? <><Loader2 className="w-4 h-4 animate-spin" /> Loading…</> : isDowngrade ? `Switch to ${plan.name}` : `Upgrade to ${plan.name}`}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Billing portal */}
      {currentPlan !== "free" && (
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-5 space-y-3">
          <p className="text-white font-bold">Payment & Billing History</p>
          <p className="text-white/40 text-sm">View invoices, update your payment method, or cancel your subscription via the Stripe customer portal.</p>
          <button onClick={handleManageBilling} disabled={portalLoading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 text-sm font-medium transition-all disabled:opacity-50">
            {portalLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ExternalLink className="w-4 h-4" />}
            Open Billing Portal
          </button>
        </div>
      )}
    </div>
  );
}