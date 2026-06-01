import React from "react";

const W = { maxWidth: 1160, margin: "0 auto", padding: "0 30px" };

export default function ProblemSection() {
  return (
    <section style={{ padding: "108px 0", background: "#0a0a0b", borderTop: "1px solid #1e1e20", position: "relative", zIndex: 1 }} id="problem">
      <div style={W}>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase",
          letterSpacing: "0.22em", fontSize: "0.68rem", color: "#c9a227",
          display: "inline-block", marginBottom: 20,
        }}>Sound familiar?</span>

        <div style={{ maxWidth: 760, marginBottom: 56 }}>
          <h2 style={{
            fontFamily: "'Fraunces', serif",
            fontSize: "clamp(2.1rem, 4.4vw, 3.4rem)", fontWeight: 600,
            lineHeight: 1.1, letterSpacing: "-0.015em", color: "#f4f0e8", margin: 0,
          }}>
            You don't have a backbone problem.
          </h2>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: "1.16rem",
            color: "#6b6b70", fontWeight: 300, marginTop: 16, lineHeight: 1.6,
          }}>
            You have a <em style={{ color: "#c9a227", fontStyle: "italic" }}>"sure, no problem!"</em> problem — and the right kind of client has learned to read it from the first email.
          </p>
        </div>

        <div style={{
          display: "grid", gridTemplateColumns: "repeat(3,1fr)",
          gap: 2, background: "#1e1e20", border: "1px solid #1e1e20",
          borderRadius: 6, overflow: "hidden",
        }} className="t-prob-grid">
          {[
            {
              tag: 'THE QUOTE SAID "LOGO + BRAND KIT"',
              title: '"Can you also just…"',
              body: '"Love it! Can you also do a few social templates? And maybe a quick one-pager?" It never takes long. Until it\'s six hours you didn\'t quote and won\'t get paid for.',
            },
            {
              tag: "YOU QUOTED TWO REVISION ROUNDS",
              title: "Round five. Still going.",
              body: '"Almost there — just a few more tweaks." Saying no feels like risking the review you fought a hundred proposals to earn. So you open the file again. And again.',
            },
            {
              tag: "THE STRAIGHT-FACED LINE",
              title: '"I thought that was included."',
              body: 'You finally try to charge. "Oh — I assumed that was part of it." Neither of you has it in writing. You don\'t want a fight, so you eat it. Again.',
            },
          ].map((c, i) => (
            <div key={i} style={{ background: "#111113", padding: "36px 32px" }}>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace", fontSize: "0.62rem",
                letterSpacing: "0.14em", textTransform: "uppercase",
                color: "#c9a227", marginBottom: 18,
              }}>{c.tag}</div>
              <h3 style={{
                fontFamily: "'Fraunces', serif", fontSize: "1.4rem",
                marginBottom: 12, fontWeight: 600, color: "#f4f0e8",
              }}>{c.title}</h3>
              <p style={{
                fontFamily: "'Outfit', sans-serif", color: "#6b6b70",
                fontSize: "0.98rem", lineHeight: 1.65, fontWeight: 300,
              }}>{c.body}</p>
            </div>
          ))}
        </div>
      </div>
      <style>{`@media(max-width:820px){.t-prob-grid{grid-template-columns:1fr !important}}`}</style>
    </section>
  );
}