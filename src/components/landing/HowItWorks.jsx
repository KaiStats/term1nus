import React from "react";

const W = { maxWidth: 1160, margin: "0 auto", padding: "0 30px" };

export default function HowItWorks() {
  return (
    <section id="how" style={{ padding: "108px 0", background: "#f4f0e8", borderTop: "1px solid #d8d0b8", position: "relative", zIndex: 1 }}>
      <div style={W}>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase",
          letterSpacing: "0.22em", fontSize: "0.68rem", color: "#7a6520",
          display: "inline-block", marginBottom: 20,
        }}>How it works</span>

        <h2 style={{
          fontFamily: "'Fraunces', serif",
          fontSize: "clamp(2.1rem, 4.4vw, 3.4rem)", fontWeight: 600,
          letterSpacing: "-0.015em", lineHeight: 1.08,
          color: "#0a0a0b", marginBottom: 16,
        }}>
          Set it once.{" "}
          <em style={{ fontStyle: "italic", color: "#c8442f", fontWeight: 500 }}>Never argue it again.</em>
        </h2>

        <p style={{
          fontFamily: "'Outfit', sans-serif", fontSize: "1.14rem",
          color: "#3a3a3c", fontWeight: 300, maxWidth: "56ch",
          lineHeight: 1.65, marginBottom: 52,
        }}>
          Most tools help you react after the unpaid work is already done. Term1nus draws the line before the project starts — then holds it for you on every request that comes in.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 2, background: "#d8d0b8" }}>
          {[
            {
              n: "01",
              role: "YOU · ONCE · 2 MINUTES",
              title: "Agree what's included",
              body: "A 2-minute checklist of exactly what's in and what isn't — '3 concepts, 2 rounds, final files' vs. 'social templates, extra pages, copywriting.' Your client reads it, signs it, and now it's dated and on the record.",
            },
            {
              n: "02",
              role: "AI · EVERY REQUEST",
              title: "The AI flags the extras",
              body: "Every new ask gets checked against what you both signed — in seconds. You see 'likely out of scope' before you reply. No re-reading, no second-guessing, no guilt for charging. You just know.",
            },
            {
              n: "03",
              role: "ONE CLICK · ABOUT A MINUTE",
              title: "Send the change order",
              body: "One click turns the out-of-scope ask into a professional change order that points back to what you both signed. Pre-written email, automatic follow-ups if they go quiet. The extra work just becomes paid work.",
            },
          ].map((s, i) => (
            <div key={i} style={{
              display: "grid", gridTemplateColumns: "80px 1.1fr 1.2fr",
              gap: 38, alignItems: "center", padding: "46px 40px",
              background: "#f4f0e8",
            }} className="t-prow">
              <div style={{
                fontFamily: "'Fraunces', serif", fontWeight: 900,
                fontSize: "2.6rem", color: "#c9a227", lineHeight: 1,
                opacity: 0.7,
              }}>{s.n}</div>
              <div>
                <span style={{
                  fontFamily: "'JetBrains Mono', monospace", fontSize: "0.6rem",
                  letterSpacing: "0.14em", textTransform: "uppercase", color: "#8a8a90",
                }}>{s.role}</span>
                <h3 style={{
                  fontFamily: "'Fraunces', serif", fontSize: "1.55rem",
                  fontWeight: 600, color: "#0a0a0b", marginTop: 6,
                }}>{s.title}</h3>
              </div>
              <p style={{
                fontFamily: "'Outfit', sans-serif", color: "#3a3a3c",
                fontSize: "1.02rem", fontWeight: 300, lineHeight: 1.65, margin: 0,
              }}>{s.body}</p>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @media(max-width:820px){
          .t-prow{grid-template-columns:1fr !important;gap:14px !important;padding:34px 28px !important}
        }
      `}</style>
    </section>
  );
}