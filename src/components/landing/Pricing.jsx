import React, { useState } from "react";
import { base44 } from "@/api/base44Client";

export default function Pricing() {
  const [annual, setAnnual] = useState(true);

  const handleSelect = async (plan) => {
    const authed = await base44.auth.isAuthenticated();
    if (authed) {
      const res = await base44.functions.invoke("stripeCheckout", { plan, billing: annual ? "annual" : "monthly" });
      if (res.data?.url) window.location.href = res.data.url;
    } else {
      base44.auth.redirectToLogin("/billing");
    }
  };

  const tiers = [
    { piece: "♟", name: "Pawn", desc: "For freelancers starting out", price: annual ? "$9" : "$12", per: "per month", features: ["5 AI classifications/month", "1 active project", "Email support", "Basic change orders"] },
    { piece: "♞", name: "Knight", desc: "Most popular for growing freelancers", price: annual ? "$19" : "$24", per: "per month", popular: true, features: ["50 AI classifications/month", "5 active projects", "Priority support", "Client-signed snapshots", "Automated follow-ups", "Stripe integration"] },
    { piece: "♛", name: "Queen", desc: "For agencies & power freelancers", price: annual ? "$39" : "$49", per: "per month", features: ["Unlimited AI classifications", "Unlimited projects", "Dedicated support", "Custom templates", "API access", "Team collaboration", "Advanced analytics"] },
  ];

  return (
    <section id="pricing">
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow fire">Pricing</span>
          <h2>Less than <span className="fire-grad">one hour</span> of recovered work</h2>
          <p>Pay for itself in the first change order</p>
        </div>
        <div className="toggle reveal">
          <button className={!annual ? "on" : ""} onClick={() => setAnnual(false)}>Monthly</button>
          <button className={annual ? "on" : ""} onClick={() => setAnnual(true)}>Annual</button>
        </div>
        {annual && <div className="save-tag reveal">Save 20% with annual billing</div>}
        <div className="tiers reveal">
          {tiers.map((tier, i) => (
            <div key={i} className={`tier ${tier.popular ? "pop" : ""}`} data-d={i + 1}>
              {tier.popular && <div className="popular">Most popular</div>}
              <div className="piece">{tier.piece}</div>
              <div className="tname">{tier.name}</div>
              <div className="tdesc">{tier.desc}</div>
              <div className="price">{tier.price}<small>/mo</small></div>
              <div className="per">{tier.per}</div>
              <ul>
                {tier.features.map((f, j) => (
                  <li key={j}><span className="pc">▸</span>{f}</li>
                ))}
              </ul>
              <button className="btn btn-primary" onClick={() => handleSelect(tier.name.toLowerCase())}>
                {tier.popular ? "Start free trial" : "Get started"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}