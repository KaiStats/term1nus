import React from "react";

const W = { maxWidth: 1160, margin: "0 auto", padding: "0 30px" };

export default function SocialProof() {
  return (
    <div style={{
      background: "#f4f0e8", borderTop: "1px solid #d8d0b8",
      borderBottom: "1px solid #d8d0b8", position: "relative", zIndex: 1,
    }}>
      <section style={{ padding: "88px 0" }}>
        <div style={W}>
          <div style={{
            display: "grid", gridTemplateColumns: "auto 1fr",
            gap: 38, alignItems: "flex-start", maxWidth: 860, margin: "0 auto",
          }} className="t-founder-grid">
            <div style={{
              fontFamily: "'Fraunces', serif", fontSize: "5rem",
              color: "#0a0a0b", lineHeight: 0.6,
            }}>♞</div>
            <div>
              <blockquote style={{
                fontFamily: "'Fraunces', serif",
                fontSize: "clamp(1.25rem, 2.4vw, 1.55rem)",
                fontWeight: 400, lineHeight: 1.38, letterSpacing: "-0.01em",
                fontStyle: "italic", color: "#0a0a0b", margin: 0,
              }}>
                "I built Term1nus because I got tired of watching good freelancers — myself included — get taken advantage of for being accommodating. I didn't want a weapon to use on clients.{" "}
                <b style={{ fontStyle: "normal", color: "#c8442f", fontWeight: 600 }}>
                  I wanted leverage, so both sides finally play the same game.
                </b>{" "}
                Try it free, and tell me what breaks. I read everything."
              </blockquote>
              <div style={{
                marginTop: 24, fontFamily: "'JetBrains Mono', monospace",
                fontSize: "0.7rem", letterSpacing: "0.12em",
                textTransform: "uppercase", color: "#8a8a90",
              }}>
                — Founder, Term1nus · Early Access
              </div>
            </div>
          </div>
        </div>
      </section>
      <style>{`@media(max-width:680px){.t-founder-grid{grid-template-columns:1fr !important;gap:18px !important}}`}</style>
    </div>
  );
}