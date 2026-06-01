import React, { useState } from "react";
import { base44 } from "@/api/base44Client";

const W = { maxWidth: 1160, margin: "0 auto", padding: "0 30px" };

const PLANS = [
  {
    key: "pawn", glyph: "♟", name: "Pawn", tagline: "Dip your toes in",
    monthlyPrice: 0, annualPrice: 0,
    features: ["2 active projects", "1 Scope Snapshot per project", "10 AI checks / month", "Basic change-order generator", "Email notifications"],
    cta: "Start free", popular: false,
  },
  {
    key: "knight", glyph: "♞", name: "Knight", tagline: "For growing freelancers",
    monthlyPrice: 12, annualPrice: 8,
    features: ["Unlimited projects & snapshots", "50 AI checks / month", "Digital client signatures", "Voice & screenshot logging", "PDF change orders + invoices", "Email template library + CSV export"],
    cta: "Start 14-day trial", popular: false,
  },
  {
    key: "queen", glyph: "♛", name: "Queen", tagline: "For freelancers who mean business",
    monthlyPrice: 24, annualPrice: 16, badge: "Most Popular",
    features: ["Everything in Knight", "Unlimited AI checks", "Stripe online payments (Pay Now)", "AI Diplomat reply drafts", "Advanced automation sequences", "Analytics & Creep Dashboard", "Priority support"],
    cta: "Start 14-day trial", popular: true,
  },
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
    <section id="pricing" style={{ padding: "108px 0", background: "#f4f0e8", borderTop: "1px solid #d8d0b8", position: "relative", zIndex: 1 }}>
      <div style={W}>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase",
          letterSpacing: "0.22em", fontSize: "0.68rem", color: "#7a6520",
          display: "inline-block", marginBottom: 20,
        }}>Pricing</span>

        <h2 style={{
          fontFamily: "'Fraunces', serif",
          fontSize: "clamp(2.1rem, 4.4vw, 3.4rem)", fontWeight: 600,
          letterSpacing: "-0.015em", lineHeight: 1.05,
          color: "#0a0a0b", marginBottom: 12,
        }}>
          Pay $24.{" "}
          <em style={{ fontStyle: "italic", color: "#c8442f", fontWeight: 500 }}>Win back thousands.</em>
        </h2>

        <p style={{
          fontFamily: "'Outfit', sans-serif", fontSize: "1.12rem",
          color: "#3a3a3c", fontWeight: 300, maxWidth: "50ch", lineHeight: 1.65, marginBottom: 28,
        }}>
          One recovered change order usually covers the year.
        </p>

        {/* ROI bar */}
        <div style={{
          background: "#0a0a0b", padding: "22px 30px", borderRadius: 4,
          marginBottom: 32, border: "1px solid #1e1e20",
        }}>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: "1.04rem",
            color: "#6b6b70", fontWeight: 300, lineHeight: 1.6, margin: 0,
          }}>
            A single $400 change order pays for{" "}
            <b style={{ color: "#c9a227", fontWeight: 600 }}>16 months</b> of Queen. The scope creep you're already losing —{" "}
            <b style={{ color: "#c8442f", fontWeight: 600 }}>$1,800 to $6,500 a year</b> — pays for it 6 to 22 times over.
          </p>
        </div>

        {/* Billing toggle */}
        <div style={{
          display: "flex", gap: 0, marginBottom: 28,
          border: "1.5px solid #d8d0b8", width: "fit-content", background: "#ece8dc",
        }}>
          {["monthly", "annual"].map(b => (
            <button key={b} onClick={() => setBilling(b)}
              style={{
                padding: "10px 24px", fontFamily: "'JetBrains Mono', monospace",
                fontSize: "0.78rem", letterSpacing: "0.12em", textTransform: "uppercase",
                fontWeight: 400, cursor: "pointer", border: "none",
                background: billing === b ? "#0a0a0b" : "transparent",
                color: billing === b ? "#f4f0e8" : "#6b6b70",
                display: "flex", alignItems: "center", gap: 8, transition: "all 0.15s",
              }}>
              {b}
              {b === "annual" && <span style={{
                fontSize: "0.58rem", background: "#c9a227", color: "#0a0a0b",
                padding: "2px 6px", fontWeight: 600,
              }}>Save 33%</span>}
            </button>
          ))}
        </div>

        <div style={{
          display: "grid", gridTemplateColumns: "repeat(3,1fr)",
          gap: 2, background: "#d8d0b8", alignItems: "stretch",
        }} className="t-price-grid">
          {PLANS.map(plan => {
            const price = billing === "annual" ? plan.annualPrice : plan.monthlyPrice;
            return (
              <div key={plan.key} style={{
                background: plan.popular ? "#0a0a0b" : "#f4f0e8",
                padding: "38px 32px", display: "flex",
                flexDirection: "column", position: "relative",
              }}>
                {plan.badge && (
                  <div style={{
                    position: "absolute", top: -14, left: 28,
                    background: "#c9a227", color: "#0a0a0b",
                    fontFamily: "'JetBrains Mono', monospace", fontSize: "0.6rem",
                    letterSpacing: "0.12em", textTransform: "uppercase",
                    padding: "5px 13px", fontWeight: 700,
                  }}>{plan.badge}</div>
                )}

                <div style={{
                  fontFamily: "'JetBrains Mono', monospace", fontSize: "0.72rem",
                  letterSpacing: "0.16em", textTransform: "uppercase",
                  color: plan.popular ? "#c9a227" : "#7a6520",
                  display: "flex", alignItems: "center", gap: 8,
                }}>
                  <span style={{ fontSize: "1.1rem" }}>{plan.glyph}</span>
                  {plan.name}
                </div>

                <div style={{
                  fontFamily: "'Outfit', sans-serif",
                  color: plan.popular ? "#6b6b70" : "#5a5a5e",
                  fontSize: "0.9rem", margin: "5px 0 20px", fontWeight: 300,
                }}>{plan.tagline}</div>

                <div style={{
                  fontFamily: "'Fraunces', serif", fontWeight: 700,
                  fontSize: "2.8rem", lineHeight: 1,
                  color: plan.popular ? "#f4f0e8" : "#0a0a0b",
                }}>
                  {price === 0 ? "$0" : `$${price}`}
                  <span style={{
                    fontFamily: "'Outfit', sans-serif", fontWeight: 300,
                    fontSize: "1rem", color: plan.popular ? "#5a5a5e" : "#8a8a90",
                  }}>{price === 0 ? " forever" : billing === "annual" ? " /mo" : " /month"}</span>
                </div>

                {billing === "annual" && price > 0 && (
                  <div style={{
                    fontFamily: "'Outfit', sans-serif", fontSize: "0.78rem",
                    color: plan.popular ? "#5a5a5e" : "#8a8a90", marginTop: 4,
                  }}>Billed annually · 2 months free</div>
                )}

                <ul style={{
                  listStyle: "none", margin: "28px 0", padding: 0,
                  display: "flex", flexDirection: "column", gap: 13, flex: 1,
                }}>
                  {plan.features.map(f => (
                    <li key={f} style={{
                      fontFamily: "'Outfit', sans-serif", fontSize: "0.93rem",
                      display: "flex", gap: 11, alignItems: "flex-start",
                      color: plan.popular ? "#a0a0a8" : "#3a3a3c", fontWeight: 300,
                    }}>
                      <span style={{
                        color: plan.popular ? "#c9a227" : "#c8442f",
                        fontSize: "0.85rem", marginTop: 1, flexShrink: 0,
                      }}>{plan.popular ? "♛" : "♟"}</span>
                      {f}
                    </li>
                  ))}
                </ul>

                <button onClick={() => handleCTA(plan)}
                  style={{
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    fontWeight: 600, fontFamily: "'Outfit', sans-serif", cursor: "pointer",
                    width: "100%", padding: "14px 0", fontSize: "1rem", marginTop: "auto",
                    transition: "all 0.18s",
                    border: plan.popular ? "2px solid #a8381f" : "2px solid #0a0a0b",
                    background: plan.popular ? "#c8442f" : "#0a0a0b",
                    color: "#f4f0e8",
                    boxShadow: plan.popular ? "4px 4px 0 #a8381f" : "4px 4px 0 #c9a227",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translate(-2px,-2px)"; e.currentTarget.style.boxShadow = plan.popular ? "6px 6px 0 #a8381f" : "6px 6px 0 #c9a227"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = plan.popular ? "4px 4px 0 #a8381f" : "4px 4px 0 #c9a227"; }}>
                  {plan.cta}
                </button>
              </div>
            );
          })}
        </div>

        <p style={{
          fontFamily: "'JetBrains Mono', monospace", textAlign: "center",
          marginTop: 32, color: "#8a8a90", fontSize: "0.84rem",
          letterSpacing: "0.04em",
        }}>
          Annual plan saves 2 months · No card to start · Cancel anytime
        </p>
      </div>
      <style>{`@media(max-width:880px){.t-price-grid{grid-template-columns:1fr !important;max-width:440px;margin:0 auto}}`}</style>
    </section>
  );
}