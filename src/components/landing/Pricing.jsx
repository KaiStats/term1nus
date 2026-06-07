import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";

export default function Pricing() {
  const [annual, setAnnual] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
          }
        });
      },
      { threshold: 0.1, rootMargin: "-50px" }
    );

    document.querySelectorAll(".tier, .toggle, .sec-head").forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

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
    { 
      piece: "♟", 
      name: "Pawn", 
      desc: "Testing the waters", 
      monthlyPrice: 12, 
      annualPrice: 10,
      features: ["5 classifications/mo", "1 project"] 
    },
    { 
      piece: "♞", 
      name: "Knight", 
      desc: "Working freelancers", 
      monthlyPrice: 29, 
      annualPrice: 23,
      popular: true, 
      features: ["50 classifications", "5 projects", "Snapshots", "Stripe", "Follow-ups"] 
    },
    { 
      piece: "♛", 
      name: "Queen", 
      desc: "Agencies & power users", 
      monthlyPrice: 79, 
      annualPrice: 63,
      features: ["Unlimited everything", "Priority support", "Unlimited clients"] 
    },
  ];

  return (
    <section id="pricing">
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow fire">Pricing</span>
          <h2>Pays for itself on the <span className="grad">first change order</span></h2>
          <p>Annual saves 20%. One recovered change order covers a year of Knight.</p>
        </div>
        <div className="toggle reveal">
          <button className={!annual ? "on" : ""} onClick={() => setAnnual(false)}>Monthly</button>
          <button className={annual ? "on" : ""} onClick={() => setAnnual(true)}>Annual</button>
        </div>
        <div className="tiers reveal">
          {tiers.map((tier, i) => {
            const price = annual ? tier.annualPrice : tier.monthlyPrice;
            return (
              <div key={i} className={`tier ${tier.popular ? "pop" : ""}`} data-d={i + 1}>
                {tier.popular && <div className="popular">Most popular</div>}
                <div className="piece">{tier.piece}</div>
                <div className="tname">{tier.name}</div>
                <div className="tdesc">{tier.desc}</div>
                <div className="price">${price}<small>/mo</small></div>
                <div className="per">{annual ? "billed annually" : "billed monthly"}</div>
                <ul>
                  {tier.features.map((f, j) => (
                    <li key={j}><span className="pc">▸</span>{f}</li>
                  ))}
                </ul>
                <button className="btn btn-primary" onClick={() => handleSelect(tier.name.toLowerCase())}>
                  {tier.popular ? "Start Free — Most pick Knight" : "Get started"}
                </button>
              </div>
            );
          })}
        </div>
        <div className="pricing-cta reveal">
          <p>Freelancers report losing thousands of dollars per year to uncompensated scope creep. Term1nus pays for itself the first time you use it.</p>
        </div>
      </div>
    </section>
  );
}