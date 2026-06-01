import React from "react";

const W = { maxWidth: 1160, margin: "0 auto", padding: "0 30px" };

export default function CredibilityStrip() {
  const cards = [
    {
      stat: "$1.8–6.5k",
      desc: "What a solo designer loses to untracked extras in a year — revisions you didn't price, 'quick' asks that ate an afternoon.",
      sub: "PER YEAR · ESTIMATED",
      accent: "#c8442f",
    },
    {
      stat: "6–10 wks",
      desc: "How fast most freelancers recover that loss once they actually enforce scope instead of eating it.",
      sub: "TYPICAL RECOVERY WINDOW",
      accent: "#c9a227",
    },
    {
      stat: "2 min",
      desc: "To set a signed Scope Snapshot — versus 30 minutes hunting and re-editing a template the client won't read.",
      sub: "PER PROJECT · SETUP",
      accent: "#0a0a0b",
    },
  ];

  return (
    <section style={{ padding: "108px 0", background: "#f4f0e8", borderTop: "1px solid #d8d0b8", position: "relative", zIndex: 1 }}>
      <div style={W}>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase",
          letterSpacing: "0.22em", fontSize: "0.68rem", color: "#7a6520",
          display: "inline-block", marginBottom: 20,
        }}>The math nobody tracks</span>

        <h2 style={{
          fontFamily: "'Fraunces', serif",
          fontSize: "clamp(2.1rem, 4.4vw, 3.4rem)", fontWeight: 600,
          letterSpacing: "-0.015em", lineHeight: 1.08,
          color: "#0a0a0b", marginBottom: 52, maxWidth: "18ch",
        }}>
          Scope creep isn't bad luck. It's an unpriced line item.
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 2, background: "#d8d0b8" }} className="t-cred-grid">
          {cards.map((c, i) => (
            <div key={i} style={{
              background: "#f4f0e8", padding: "44px 38px",
              display: "flex", flexDirection: "column", gap: 14,
            }}>
              <div style={{
                fontFamily: "'Fraunces', serif", fontWeight: 700,
                fontSize: "clamp(2.4rem, 4vw, 3.2rem)", lineHeight: 1,
                color: c.accent, letterSpacing: "-0.02em",
              }}>{c.stat}</div>
              <p style={{
                fontFamily: "'Outfit', sans-serif", color: "#3a3a3c",
                fontSize: "1rem", lineHeight: 1.6, fontWeight: 300,
                margin: 0, flex: 1,
              }}>{c.desc}</p>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace", fontSize: "0.62rem",
                letterSpacing: "0.14em", textTransform: "uppercase",
                color: "#8a8a90", marginTop: 4,
                borderTop: "1px solid #d8d0b8", paddingTop: 14,
              }}>{c.sub}</div>
            </div>
          ))}
        </div>
      </div>
      <style>{`@media(max-width:820px){.t-cred-grid{grid-template-columns:1fr !important}}`}</style>
    </section>
  );
}