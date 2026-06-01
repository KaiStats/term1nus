import React, { useState } from "react";
import { base44 } from "@/api/base44Client";

const S = { wrap: { maxWidth: 1140, margin: "0 auto", padding: "0 28px" } };

const PLANS = [
  {
    name: "Free",
    tagline: "Dip your toes in",
    monthlyPrice: 0,
    annualPrice: 0,
    features: ["2 active projects", "1 Scope Snapshot per project", "10 AI classifications / month", "Basic change-order generator", "Email notifications"],
    cta: "Start free",
    popular: false,
  },
  {
    name: "Core",
    tagline: "For growing freelancers",
    monthlyPrice: 12,
    annualPrice: 8,
    features: ["Unlimited projects & snapshots", "50 AI classifications / month", "Digital client signatures", "Voice & screenshot logging", "PDF change orders + invoices", "Email template library · CSV export"],
    cta: "Start 14-day trial",
    popular: false,
  },
  {
    name: "Pro",
    tagline: "For freelancers who mean business",
    monthlyPrice: 24,
    annualPrice: 16,
    badge: "Most popular",
    features: ["Everything in Core", "Unlimited AI classifications", "Stripe online payments (Pay Now)", "AI Diplomat reply drafts", "Advanced automation sequences", "Analytics & Creep Dashboard", "Priority support"],
    cta: "Start 14-day trial",
    popular: true,
  },
];

export default function Pricing() {
  const [billing, setBilling] = useState("monthly");

  const handleCTA = async () => {
    const isAuth = await base44.auth.isAuthenticated();
    if (isAuth) window.location.href = "/billing";
    else base44.auth.redirectToLogin("/billing");
  };

  const btnBase = { display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontFamily: "'Spline Sans', sans-serif", cursor: "pointer", border: "2px solid #11100c", width: "100%", padding: "14px 0", fontSize: "1.02rem", marginTop: "auto", transition: "transform 0.12s, box-shadow 0.12s" };

  return (
    <section id="pricing" style={{ padding: "96px 0", background: "#f4efe3" }}>
      <div style={S.wrap}>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: "0.14em", fontSize: "0.7rem", fontWeight: 500, color: "#d8431f", display: "inline-block", marginBottom: 18 }}>Pricing</span>
        <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(2.1rem, 4.2vw, 3.3rem)", fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.02, maxWidth: "18ch", marginBottom: 18, color: "#11100c" }}>
          Pay $24. Recover thousands.
        </h2>
        <p style={{ fontFamily: "'Spline Sans', sans-serif", fontSize: "1.12rem", color: "#34322b", maxWidth: "54ch", marginBottom: 36, lineHeight: 1.55 }}>
          One recovered change order usually covers the year. Start free — upgrade when it earns its keep.
        </p>

        {/* Toggle */}
        <div style={{ display: "flex", gap: 0, marginBottom: 36, border: "2px solid #11100c", width: "fit-content", background: "#fbf8f0" }}>
          {["monthly", "annual"].map(b => (
            <button key={b} onClick={() => setBilling(b)}
              style={{ padding: "10px 24px", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.78rem", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 700, cursor: "pointer", border: "none", background: billing === b ? "#11100c" : "transparent", color: billing === b ? "#f4efe3" : "#6b6657", display: "flex", alignItems: "center", gap: 8, transition: "all 0.15s" }}>
              {b}
              {b === "annual" && <span style={{ fontSize: "0.6rem", background: "#d6ff2e", color: "#11100c", padding: "2px 6px", borderRadius: 10, fontWeight: 700 }}>Save 33%</span>}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 18, alignItems: "stretch" }} className="price-grid-responsive">
          {PLANS.map(plan => {
            const price = billing === "annual" ? plan.annualPrice : plan.monthlyPrice;
            return (
              <div key={plan.name} style={{ border: "2px solid #11100c", background: plan.popular ? "#11100c" : "#fbf8f0", padding: "32px 28px", display: "flex", flexDirection: "column", position: "relative", boxShadow: plan.popular ? "6px 6px 0 #11100c" : "none" }}>
                {plan.badge && (
                  <div style={{ position: "absolute", top: -13, left: 28, background: "#d6ff2e", color: "#11100c", border: "2px solid #11100c", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.64rem", letterSpacing: "0.12em", textTransform: "uppercase", padding: "4px 12px", fontWeight: 700 }}>{plan.badge}</div>
                )}
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.74rem", letterSpacing: "0.14em", textTransform: "uppercase", color: plan.popular ? "#d6ff2e" : "#d8431f" }}>{plan.name}</div>
                <div style={{ fontFamily: "'Spline Sans', sans-serif", color: plan.popular ? "#bdb8a8" : "#6b6657", fontSize: "0.9rem", margin: "4px 0 18px" }}>{plan.tagline}</div>
                <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 900, fontSize: "2.8rem", lineHeight: 1, color: plan.popular ? "#f4efe3" : "#11100c" }}>
                  {price === 0 ? "$0" : `$${price}`}
                  <span style={{ fontFamily: "'Spline Sans', sans-serif", fontWeight: 500, fontSize: "1rem", color: plan.popular ? "#bdb8a8" : "#6b6657" }}>
                    {price === 0 ? " forever" : billing === "annual" ? " /mo" : " /month"}
                  </span>
                </div>
                {billing === "annual" && price > 0 && (
                  <div style={{ fontFamily: "'Spline Sans', sans-serif", fontSize: "0.78rem", color: plan.popular ? "#8e897a" : "#6b6657", marginTop: 4 }}>Billed annually · 2 months free</div>
                )}

                <ul style={{ listStyle: "none", margin: "24px 0", display: "flex", flexDirection: "column", gap: 11, flex: 1 }}>
                  {plan.features.map(f => (
                    <li key={f} style={{ fontFamily: "'Spline Sans', sans-serif", fontSize: "0.92rem", display: "flex", gap: 10, alignItems: "flex-start", color: plan.popular ? "#d6d2c4" : "#403d34" }}>
                      <span style={{ color: plan.popular ? "#d6ff2e" : "#d8431f", fontWeight: 700, flexShrink: 0 }}>→</span>
                      {f}
                    </li>
                  ))}
                </ul>

                <button onClick={handleCTA}
                  style={{ ...btnBase, background: plan.popular ? "#d6ff2e" : "#ece4d2", color: "#11100c", boxShadow: "3px 3px 0 #11100c" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translate(-2px,-2px)"; e.currentTarget.style.boxShadow = "5px 5px 0 #11100c"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "3px 3px 0 #11100c"; }}>
                  {plan.cta}
                </button>
              </div>
            );
          })}
        </div>

        <p style={{ fontFamily: "'Spline Sans', sans-serif", textAlign: "center", marginTop: 30, color: "#6b6657", fontSize: "0.92rem" }}>
          Annual plan saves 2 months · No card required to start · Cancel anytime.
        </p>
      </div>
      <style>{`@media(max-width:880px){.price-grid-responsive{grid-template-columns:1fr !important;max-width:420px;margin:0 auto}}`}</style>
    </section>
  );
}