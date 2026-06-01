import React from "react";

const S = { wrap: { maxWidth: 1140, margin: "0 auto", padding: "0 28px" } };

// Honest founder note replacing fabricated testimonials
export default function SocialProof() {
  return (
    <div style={{ background: "#ece4d2", borderTop: "2px solid #11100c", borderBottom: "2px solid #11100c" }}>
      <section style={{ padding: "74px 0" }}>
        <div style={S.wrap}>
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 34, alignItems: "center", maxWidth: 880, margin: "0 auto" }}
            className="founder-grid-responsive">
            <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 900, fontSize: "4.5rem", color: "#d8431f", lineHeight: 0.7 }}>"</div>
            <div>
              <blockquote style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(1.2rem, 2.5vw, 1.55rem)", fontWeight: 500, lineHeight: 1.28, letterSpacing: "-0.01em", color: "#11100c" }}>
                I built Term1nus because I spent years doing unpaid "quick favors" and calling it good client service. If that's you too — try it free, and tell me what breaks. I read everything.
              </blockquote>
              <div style={{ marginTop: 18, fontFamily: "'JetBrains Mono', monospace", fontSize: "0.74rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "#6b6657" }}>
                — Founder, Term1nus · early access
              </div>
            </div>
          </div>
        </div>
      </section>
      <style>{`@media(max-width:680px){.founder-grid-responsive{grid-template-columns:1fr !important;gap:18px !important}}`}</style>
    </div>
  );
}