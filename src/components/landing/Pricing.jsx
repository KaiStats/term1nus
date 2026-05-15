import React from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "/month",
    tagline: "Try it, no strings.",
    features: [
      "1 active project",
      "Unlimited requests",
      "Basic change orders",
      "Email notifications",
    ],
    cta: "Start for free",
    href: "/signup",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "/month",
    tagline: "For serious freelancers.",
    features: [
      "Unlimited projects",
      "AI auto-classify requests",
      "Custom templates",
      "PDF invoices",
      "Priority support",
    ],
    cta: "Start Pro free trial",
    href: "/signup",
    highlighted: true,
    badge: "Most Popular",
  },
  {
    name: "Agency",
    price: "$49",
    period: "/month",
    tagline: "For teams and studios.",
    features: [
      "Everything in Pro",
      "Team members",
      "White-label change orders",
      "Zapier integration",
      "Custom branding",
    ],
    cta: "Start Agency trial",
    href: "/signup",
    highlighted: false,
  },
];

export default function Pricing() {
  return (
    <section className="bg-slate-950 px-6 py-16 border-t border-white/5" id="pricing">
      <div className="max-w-3xl mx-auto">
        <p className="text-center text-white/40 text-sm uppercase tracking-widest mb-3 font-semibold">
          Pricing
        </p>
        <h2 className="text-center text-3xl font-extrabold text-white mb-12">
          Simple pricing. Serious ROI.
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl p-6 flex flex-col border ${
                plan.highlighted
                  ? "bg-primary/10 border-primary/50 shadow-lg shadow-primary/10"
                  : "bg-slate-900 border-white/5"
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full">
                  {plan.badge}
                </div>
              )}
              <div className="mb-5">
                <p className={`text-sm font-semibold mb-1 ${plan.highlighted ? "text-primary" : "text-white/50"}`}>
                  {plan.name}
                </p>
                <div className="flex items-end gap-1 mb-1">
                  <span className="text-4xl font-extrabold text-white">{plan.price}</span>
                  <span className="text-white/40 text-sm mb-1">{plan.period}</span>
                </div>
                <p className="text-white/40 text-xs">{plan.tagline}</p>
              </div>

              <ul className="space-y-2.5 mb-6 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-white/70">
                    <Check className={`w-4 h-4 flex-shrink-0 ${plan.highlighted ? "text-primary" : "text-success"}`} />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                to={plan.href}
                className={`w-full text-center rounded-xl py-3 text-sm font-semibold transition-all duration-200 ${
                  plan.highlighted
                    ? "bg-primary text-white hover:bg-primary/90 shadow-md shadow-primary/30"
                    : "bg-white/10 text-white hover:bg-white/15"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}