import React, { useState } from "react";
import { Check, Zap } from "lucide-react";
import { base44 } from "@/api/base44Client";

const PLANS = [
  {
    name: "Free",
    tagline: "Dip your toes in",
    monthlyPrice: 0,
    annualPrice: 0,
    badge: null,
    features: [
      "2 active projects",
      "1 Scope Snapshot per project",
      "10 AI classifications/month",
      "Basic change order generator",
      "Email notifications",
    ],
    cta: "Start free",
    popular: false,
  },
  {
    name: "Core",
    tagline: "For growing freelancers",
    monthlyPrice: 12,
    annualPrice: 8,
    badge: null,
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
    cta: "Start 14-day free trial",
    popular: false,
  },
  {
    name: "Pro",
    tagline: "For freelancers who mean business",
    monthlyPrice: 24,
    annualPrice: 16,
    badge: "Most Popular",
    features: [
      "Everything in Core",
      "Unlimited AI classifications",
      "Stripe online payments (Pay Now)",
      "AI Diplomat reply drafts",
      "Advanced automation sequences",
      "Analytics & Creep Dashboard",
      "Priority support",
    ],
    cta: "Start 14-day free trial",
    popular: true,
  },
];

export default function Pricing() {
  const [billing, setBilling] = useState("monthly");

  const handleCTA = async () => {
    const isAuth = await base44.auth.isAuthenticated();
    if (isAuth) {
      window.location.href = "/billing";
    } else {
      base44.auth.redirectToLogin("/billing");
    }
  };

  return (
    <section id="pricing" className="py-28 px-4 bg-gradient-to-b from-slate-900/40 to-transparent">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-4">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest">Pricing</p>
          <h2 className="text-4xl md:text-5xl font-black text-white">
            Pay $24. Recover thousands.
          </h2>
          <p className="text-white/50 text-lg">
            Pro users recover their first <span className="text-white font-bold">$500+ in the first month.</span> The math is obvious.
          </p>
        </div>

        {/* Billing toggle */}
        <div className="flex items-center justify-center gap-1 bg-white/5 border border-white/8 rounded-2xl p-1 w-fit mx-auto">
          <button
            onClick={() => setBilling("monthly")}
            className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all ${billing === "monthly" ? "bg-white/10 text-white" : "text-white/30 hover:text-white/60"}`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBilling("annual")}
            className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${billing === "annual" ? "bg-white/10 text-white" : "text-white/30 hover:text-white/60"}`}
          >
            Annual
            <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">Save 33%</span>
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-5 max-w-4xl mx-auto">
          {PLANS.map((plan) => {
            const price = billing === "annual" ? plan.annualPrice : plan.monthlyPrice;
            return (
              <div
                key={plan.name}
                className={`relative rounded-3xl p-8 space-y-7 ${
                  plan.popular
                    ? "bg-gradient-to-b from-primary/20 to-primary/5 border-2 border-primary/40 shadow-2xl shadow-primary/10"
                    : "bg-slate-900/60 border border-white/8"
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-primary px-4 py-1 rounded-full text-xs font-bold text-white shadow-lg shadow-primary/40">
                    <Zap className="w-3 h-3" />
                    {plan.badge}
                  </div>
                )}

                <div className="space-y-0.5">
                  <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                  <p className="text-white/40 text-sm">{plan.tagline}</p>
                </div>

                <div>
                  <span className="text-5xl font-black text-white">
                    {price === 0 ? "$0" : `$${price}`}
                  </span>
                  <span className="text-white/40 text-base ml-1">
                    {price === 0 ? " forever" : billing === "annual" ? "/mo" : "/month"}
                  </span>
                  {billing === "annual" && price > 0 && (
                    <p className="text-white/25 text-xs mt-0.5">Billed annually · 2 months free</p>
                  )}
                </div>

                <button
                  onClick={handleCTA}
                  className={`w-full py-3.5 rounded-2xl font-bold text-base transition-all cursor-pointer ${
                    plan.popular
                      ? "bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/30"
                      : "bg-white/8 hover:bg-white/12 text-white border border-white/10"
                  }`}
                >
                  {plan.cta}
                </button>

                <div className="space-y-3 pt-2 border-t border-white/8">
                  {plan.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-primary" />
                      </div>
                      <span className="text-white/70 text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="text-center space-y-5 pt-4">
          <div className="inline-flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl px-6 py-3">
            <span className="text-emerald-400 text-sm font-semibold">🎉 Annual plan saves 2 months</span>
            <span className="text-white/30 text-sm">·</span>
            <span className="text-white/50 text-sm">Refer a friend, get 2 months free</span>
          </div>
          <p className="text-white/30 text-sm">No credit card required to start. Cancel anytime.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={handleCTA}
              className="px-7 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold text-sm transition-all cursor-pointer"
            >
              Start free — 2 projects
            </button>
            <a
              href="mailto:hello@term1nus.com?subject=Demo Request"
              className="px-7 py-3 rounded-2xl text-white/50 hover:text-white font-semibold text-sm transition-colors"
            >
              Book a 15-min demo →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}