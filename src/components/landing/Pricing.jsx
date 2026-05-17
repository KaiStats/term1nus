import React from "react";
import { Check } from "lucide-react";
import { base44 } from "@/api/base44Client";

const plans = [
  {
    name: "Free",
    tagline: "Test drive Term1nus",
    price: "$0",
    period: "/month",
    description: "",
    features: [
      "1 project",
      "1 Scope Snapshot per project",
      "Basic change orders",
      "Email notifications",
    ],
    cta: "Try for free",
    popular: false,
  },
  {
    name: "Pro",
    tagline: "For serious freelancers",
    price: "$19",
    period: "/month",
    description: "Pro users typically recover their subscription cost in 1-2 projects.",
    features: [
      "Unlimited projects",
      "Unlimited Scope Snapshots",
      "Digital client signatures",
      "AI request classification",
      "Advanced email templates",
      "CSV export & analytics",
      "Priority support",
    ],
    cta: "Start 14-day trial",
    popular: true,
  },
];

export default function Pricing() {
  const handleCTA = async (plan) => {
    const isAuth = await base44.auth.isAuthenticated();
    if (isAuth) {
      window.location.href = "/billing";
    } else {
      base44.auth.redirectToLogin("/billing");
    }
  };

  return (
    <section id="pricing" className="py-24 px-4">
      <div className="max-w-5xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <h2 className="text-4xl md:text-5xl font-black text-white">Pricing</h2>
          <p className="text-xl text-white/60">
            Start free. Upgrade when you're serious about protecting all your projects.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-8 space-y-6 transition-all ${
                plan.popular
                  ? "bg-gradient-to-b from-primary/20 to-primary/5 border-2 border-primary/40 relative"
                  : "bg-slate-900/50 border border-white/5"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-primary px-3 py-1 rounded-full text-sm font-bold text-white">
                  Most Popular
                </div>
              )}

              <div>
                <h3 className="text-2xl font-bold text-white">{plan.name}</h3>
                <p className="text-white/60 text-sm mt-1">{plan.tagline}</p>
              </div>

              <div>
                <div className="text-4xl font-black text-white">
                  {plan.price}
                  <span className="text-lg text-white/60 font-normal">
                    {plan.period}
                  </span>
                </div>
                {plan.description && (
                  <p className="text-white/50 text-sm mt-2">{plan.description}</p>
                )}
              </div>

              <button
                onClick={() => handleCTA(plan)}
                className={`w-full py-3 rounded-xl font-bold text-lg transition-all ${
                  plan.popular
                    ? "bg-primary hover:bg-primary/90 text-white"
                    : "bg-white/5 hover:bg-white/10 text-white border border-white/10"
                }`}
              >
                {plan.cta}
              </button>

              <div className="space-y-3 pt-4 border-t border-white/10">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-primary flex-shrink-0" />
                    <span className="text-white/80">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-8 text-center space-y-4">
          <h3 className="text-2xl font-bold text-white">
            Your next project doesn't have to be a scope disaster
          </h3>
          <p className="text-white/60 max-w-xl mx-auto">
            30 days. One Scope Snapshot. See what prevents scope creep actually feels like.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => handleCTA(null)}
              className="px-8 py-3 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold transition-all"
            >
              Start free (1 project)
            </button>
            <a
              href="mailto:hello@term1nus.com?subject=Demo Request&body=Hi, I'd love to book a 15-minute demo of Term1nus."
              className="px-8 py-3 rounded-xl border border-white/10 hover:border-primary/40 text-white font-bold transition-all"
            >
              Book a 15-min demo
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}