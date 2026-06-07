import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";

export default function Pricing() {
  const [annual, setAnnual] = useState(true);

  React.useEffect(() => {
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

    document.querySelectorAll(".tier").forEach((el) => observer.observe(el));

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
      price: "$9", 
      features: ["5 classifications/mo", "1 project"] 
    },
    { 
      piece: "♞", 
      name: "Knight", 
      desc: "Working freelancers", 
      price: "$19", 
      popular: true, 
      features: ["50 classifications", "5 projects", "Snapshots", "Stripe", "Follow-ups"] 
    },
    { 
      piece: "♛", 
      name: "Queen", 
      desc: "Agencies & power users", 
      price: "$39", 
      features: ["Unlimited everything", "API", "Team"] 
    },
  ];

  return (
    <section className="pricing-section">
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
          {tiers.map((tier, i) => (
            <div key={i} className={`tier ${tier.popular ? "pop" : ""}`} data-d={i + 1}>
              {tier.popular && <div className="popular">Most popular</div>}
              <div className="piece">{tier.piece}</div>
              <div className="tname">{tier.name}</div>
              <div className="tdesc">{tier.desc}</div>
              <div className="price">{tier.price}<small>/mo</small></div>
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
          ))}
        </div>
      </div>
      <style>{`
        .pricing-section { padding: 80px 0; }
        .toggle { 
          display: inline-flex; 
          align-items: center; 
          gap: 6px; 
          border: 1px solid var(--line); 
          border-radius: 12px; 
          padding: 5px; 
          margin: 0 auto 14px; 
          background: rgba(255,255,255,0.03); 
        }
        .toggle button { 
          font-family: var(--body); 
          font-weight: 600; 
          font-size: 14px; 
          border: none; 
          background: transparent; 
          color: var(--muted); 
          padding: 9px 18px; 
          border-radius: 8px; 
          cursor: pointer; 
          transition: 0.2s; 
        }
        .toggle button.on { 
          color: #04111f; 
          background: linear-gradient(100deg, var(--cyan), #8fd0ff); 
        }
        .tiers { 
          display: grid; 
          grid-template-columns: repeat(3, 1fr); 
          gap: 22px; 
          align-items: stretch; 
        }
        .tier { 
          border: 1px solid var(--line); 
          border-radius: 22px; 
          padding: 32px 28px; 
          background: linear-gradient(170deg, rgba(255,255,255,0.03), rgba(255,255,255,0.005)); 
          display: flex; 
          flex-direction: column; 
          position: relative; 
          transition: 0.3s;
          opacity: 0;
          transform: translateY(26px);
          transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1), border-color 0.3s;
        }
        .tier[data-d="1"] { transition-delay: 0.08s; }
        .tier[data-d="2"] { transition-delay: 0.16s; }
        .tier[data-d="3"] { transition-delay: 0.24s; }
        .tier.in { opacity: 1; transform: none; }
        .tier:hover { transform: translateY(-5px); }
        .tier.pop { 
          border-color: transparent; 
          background: linear-gradient(170deg, rgba(43,214,255,0.1), rgba(255,122,24,0.06)); 
          box-shadow: 0 0 0 1px rgba(255,194,77,0.5), 0 40px 90px -40px rgba(255,122,24,0.55), 0 0 70px -30px rgba(43,214,255,0.5); 
          transform: translateY(-12px); 
        }
        .tier.pop:hover { transform: translateY(-16px); }
        .popular { 
          position: absolute; 
          top: -13px; 
          left: 50%; 
          transform: translateX(-50%); 
          font-family: var(--body); 
          font-size: 11px; 
          letter-spacing: 0.08em; 
          text-transform: uppercase; 
          color: #04111f; 
          background: linear-gradient(100deg, var(--gold), var(--fire)); 
          padding: 6px 16px; 
          border-radius: 20px; 
          font-weight: 700; 
          white-space: nowrap; 
        }
        .tier .piece { 
          font-size: 40px; 
          line-height: 1; 
          margin-bottom: 14px; 
        }
        .tier:nth-child(1) .piece { color: var(--cyan); }
        .tier:nth-child(2) .piece { color: #9fb4e0; }
        .tier.pop .piece { 
          background: linear-gradient(120deg, var(--cyan), var(--gold)); 
          -webkit-background-clip: text; 
          background-clip: text; 
          color: transparent; 
          filter: drop-shadow(0 0 18px rgba(255,194,77,0.5)); 
        }
        .tier .tname { 
          font-family: var(--disp); 
          font-weight: 700; 
          font-size: 24px; 
          margin-bottom: 4px; 
        }
        .tier .tdesc { 
          font-size: 13.5px; 
          color: var(--muted); 
          margin-bottom: 20px; 
        }
        .tier .price { 
          font-family: var(--disp); 
          font-weight: 700; 
          font-size: 42px; 
          line-height: 1; 
          margin-bottom: 2px; 
        }
        .tier .price small { 
          font-size: 15px; 
          color: var(--muted); 
          font-weight: 500; 
        }
        .tier .per { 
          font-family: var(--body); 
          font-size: 12px; 
          color: var(--dim); 
          letter-spacing: 0.05em; 
          margin-bottom: 24px; 
          min-height: 16px; 
          font-weight: 500; 
        }
        .tier ul { 
          list-style: none; 
          display: flex; 
          flex-direction: column; 
          gap: 11px; 
          margin-bottom: 26px; 
          flex: 1; 
        }
        .tier li { 
          display: flex; 
          gap: 10px; 
          font-size: 14px; 
          color: var(--muted); 
        }
        .tier.pop li { color: #d8dff2; }
        .tier.pop li .pc { color: var(--gold); }
        .tier .btn { width: 100%; justify-content: center; }
        @media (max-width: 900px) {
          .tiers { grid-template-columns: 1fr; }
          .tier.pop { transform: none; }
          .tier.pop:hover { transform: translateY(-5px); }
        }
      `}</style>
    </section>
  );
}