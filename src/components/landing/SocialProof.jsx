import React from "react";

const W = { maxWidth: 1160, margin: "0 auto", padding: "0 30px" };

export default function SocialProof() {
  return (
    <div style={{ background: "#161d27", borderTop: "1px solid #26303d", borderBottom: "1px solid #26303d", position: "relative", zIndex: 1 }}>
      <section style={{ padding: "80px 0" }}>
        <div style={W}>
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 38, alignItems: "flex-start", maxWidth: 860, margin: "0 auto" }} className="t-founder-grid">
            <div style={{ fontFamily: "'Fraunces', serif", fontSize: "5rem", color: "#c9a55c", lineHeight: 0.6 }}>♞</div>
            <div>
              <blockquote style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(1.3rem, 2.5vw, 1.6rem)", fontWeight: 400, lineHeight: 1.34, letterSpacing: "-0.01em", fontStyle: "italic", color: "#f2ede1", margin: 0 }}>
                I built Term1nus because I got tired of watching good freelancers — myself included — get taken advantage of for being accommodating. I didn't want a weapon to use on clients.{" "}
                <b style={{ fontStyle: "normal", color: "#e0c489", fontWeight: 500 }}>I wanted leverage, so both sides finally play the same game.</b>{" "}
                If that's you too: try it free, and tell me what breaks. I read everything.
              </blockquote>
              <div style={{ marginTop: 20, fontFamily: "'JetBrains Mono', monospace", fontSize: "0.72rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "#8b96a5" }}>
                — Founder, Term1nus · early access
              </div>
            </div>
          </div>
        </div>
      </section>
      <style>{`@media(max-width:680px){.t-founder-grid{grid-template-columns:1fr !important;gap:18px !important}}`}</style>
    </div>
  );
}