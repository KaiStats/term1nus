import React, { useState } from "react";
import { base44 } from "@/api/base44Client";

const W = { maxWidth: 1160, margin: "0 auto", padding: "0 30px" };

const PLANS = [
  { key: "pawn", name: "Pawn", tagline: "Dip your toes in", monthlyPrice: 0, annualPrice: 0, features: ["2 active projects", "1 Scope Snapshot per project", "10 AI checks / month", "Basic change-order generator", "Email notifications"], cta: "Start free", popular: false },
  { key: "knight", name: "Knight", tagline: "For growing freelancers", monthlyPrice: 12, annualPrice: 8, features: ["Unlimited projects & snapshots", "50 AI checks / month", "Digital client signatures", "Voice & screenshot logging", "PDF change orders + invoices", "Email template library · CSV export"], cta: "Start 14-day trial", popular: false },
  { key: "queen", name: "Queen", tagline: "For freelancers who mean business", monthlyPrice: 24, annualPrice: 16, badge: "Most popular", features: ["Everything in Knight", "Unlimited AI checks", "Stripe online payments (Pay Now)", "AI Diplomat reply drafts", "Advanced automation sequences", "Analytics & Creep Dashboard", "Priority support"], cta: "Start 14-day trial", popular: true },
];

export default function Pricing() {
  const [billing, setBilling] = useState("monthly");

  const handleCTA = async (plan) => {
    const isAuth = await base44.auth.isAuthenticated();
    if (plan.monthlyPrice === 0) {
      isAuth ? window.location.href = "/dashboard" : base44.auth.redirectToLogin("/dashboard");
    } else {
      isAuth ? window.location.href = "/billing" : base44.auth.redirectToLogin("/billing");
    }
  };

  return (
    <section id="pricing" style={{ padding: "108px 0", background: "#0e1216", position: "relative", zIndex: 1 }}>
      <div style={W}>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: "0.22em", fontSize: "0.68rem", color: "#e0c489", display: "inline-block", marginBottom: 20 }}>Pricing</span>
        <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(2.1rem, 4.4vw, 3.4rem)", fontWeight: 500, letterSpacing: "-0.015em", lineHeight: 1.05, marginBottom: 20, color: "#f2ede1" }}>
          Pay $24. <em style={{ fontStyle: "italic", color: "#e0c489", fontWeight: 400 }}>Win back thousands.</em>
        </h2>
        <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: "1.14rem", color: "#aab4c0", fontWeight: 300, maxWidth: "56ch", lineHeight: 1.65, marginBottom: 8 }}>
          One recovered change order usually covers the year. Start free — upgrade when it earns its place.
        </p>

        <div style={{ display: "flex", gap: 0, margin: "28px 0 8px", border: "1px solid #26303d", width: "fit-content", background: "#121821" }}>
          {["monthly", "annual"].map(b => (
            <button key={b} onClick={() => setBilling(b)}
              style={{ padding: "10px 24px", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.78rem", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 400, cursor: "pointer", border: "none", background: billing === b ? "#f2ede1" : "transparent", color: billing === b ? "#0e1216" : "#8b96a5", display: "flex", alignItems: "center", gap: 8, transition: "all 0.15s" }}>
              {b}
              {b === "annual" && <span style={{ fontSize: "0.6rem", background: "#c9a55c", color: "#1a140a", padding: "2px 6px", borderRadius: 10, fontWeight: 500 }}>Save 33%</span>}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20, alignItems: "stretch", marginTop: 8 }} className="t-price-grid">
          {PLANS.map(plan => {
            const price = billing === "annual" ? plan.annualPrice : plan.monthlyPrice;
            return (
              <div key={plan.key} style={{ border: plan.popular ? "1px solid #c9a55c" : "1px solid #26303d", background: plan.popular ? "linear-gradient(170deg,#1b2430,#161d27)" : "#161d27", padding: "34px 30px", borderRadius: 8, display: "flex", flexDirection: "column", position: "relative", boxShadow: plan.popular ? "0 30px 60px -25px rgba(201,165,92,0.25)" : "none" }}>
                {plan.badge && <div style={{ position: "absolute", top: -12, left: 30, background: "linear-gradient(180deg,#e0c489,#c9a55c)", color: "#1a140a", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.12em", textTransform: "uppercase", padding: "5px 13px", fontWeight: 500, borderRadius: 3 }}>{plan.badge}</div>}
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.72rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "#e0c489" }}>{plan.name}</div>
                <div style={{ fontFamily: "'Outfit', sans-serif", color: "#8b96a5", fontSize: "0.9rem", margin: "5px 0 20px", fontWeight: 300 }}>{plan.tagline}</div>
                <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, fontSize: "2.9rem", lineHeight: 1, color: "#f2ede1" }}>
                  {price === 0 ? "$0" : `$${price}`}
                  <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: "1rem", color: "#8b96a5" }}>{price === 0 ? " forever" : billing === "annual" ? " /mo" : " /month"}</span>
                </div>
                {billing === "annual" && price > 0 && <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: "0.78rem", color: "#8b96a5", marginTop: 4 }}>Billed annually · 2 months free</div>}
                <ul style={{ listStyle: "none", margin: "26px 0", display: "flex", flexDirection: "column", gap: 13, flex: 1, padding: 0 }}>
                  {plan.features.map(f => (
                    <li key={f} style={{ fontFamily: "'Outfit', sans-serif", fontSize: "0.93rem", display: "flex", gap: 11, alignItems: "flex-start", color: "#aab4c0", fontWeight: 300 }}>
                      <span style={{ color: "#c9a55c", fontSize: "0.85rem", marginTop: 1, flexShrink: 0 }}>{plan.popular ? "♛" : "♟"}</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button onClick={() => handleCTA(plan)}
                  style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 500, fontFamily: "'Outfit', sans-serif", cursor: "pointer", borderRadius: 2, width: "100%", padding: "14px 0", fontSize: "1rem", marginTop: "auto", transition: "all 0.2s", border: plan.popular ? "1px solid #c9a55c" : "1px solid #26303d", background: plan.popular ? "linear-gradient(180deg,#e0c489,#c9a55c)" : "transparent", color: plan.popular ? "#1a140a" : "#f2ede1" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = plan.popular ? "0 8px 30px rgba(201,165,92,0.3)" : "0 4px 16px rgba(0,0,0,0.3)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
                  {plan.cta}
                </button>
              </div>
            );
          })}
        </div>

        <p style={{ fontFamily: "'JetBrains Mono', monospace", textAlign: "center", marginTop: 34, color: "#8b96a5", fontSize: "0.92rem", fontWeight: 300, letterSpacing: "0.04em" }}>
          Annual plan saves 2 months · No card to start · Cancel anytime.
        </p>
      </div>
      <style>{`@media(max-width:880px){.t-price-grid{grid-template-columns:1fr !important;max-width:420px;margin:8px auto 0 !important}}`}</style>
    </section>
  );
}