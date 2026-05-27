import React from "react";
import { Check, Zap } from "lucide-react";
import { base44 } from "@/api/base44Client";

const plans = [
  {
    name: "Free",
    tagline: "Try it on one project",
    price: "$0",
    period: "forever",
    features: [
      "1 active project",
      "1 Scope Snapshot per project",
      "Basic change orders",
      "Email notifications",
    ],
    cta: "Start free",
    popular: false,
  },
  {
    name: "Pro",
    tagline: "For freelancers who are serious",
    price: "$19",
    period: "/month",
    features: [
      "Unlimited projects",
      "Unlimited Scope Snapshots",
      "Digital client signatures",
      "AI request classification",
      "Voice & screenshot logging",
      "Advanced email templates",
      "CSV export & analytics",
      "Priority support",
    ],
    cta: "Start 14-day free trial",
    popular: true,
  },
];

export default function Pricing() {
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
      <div className="max-w-4xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest">Pricing</p>
          <h2 className="text-4xl md:text-5xl font-black text-white">
            Simple, honest pricing
          </h2>
          <p className="text-white/50 text-lg">
            Pro users typically recover their subscription cost in a single project.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-3xl p-8 space-y-7 ${
                plan.popular
                  ? "bg-gradient-to-b from-primary/20 to-primary/5 border-2 border-primary/40 shadow-2xl shadow-primary/10"
                  : "bg-slate-900/60 border border-white/8"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-primary px-4 py-1 rounded-full text-xs font-bold text-white shadow-lg shadow-primary/40">
                  <Zap className="w-3 h-3" />
                  Most Popular
                </div>
              )}

              <div className="space-y-1">
                <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                <p className="text-white/40 text-sm">{plan.tagline}</p>
              </div>

              <div>
                <span className="text-5xl font-black text-white">{plan.price}</span>
                <span className="text-white/40 text-base ml-1">{plan.period}</span>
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
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center space-y-4 pt-4">
          <p className="text-white/40 text-sm">
            No credit card required to start. Cancel anytime.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={handleCTA}
              className="px-7 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold text-sm transition-all cursor-pointer"
            >
              Start free (1 project)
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