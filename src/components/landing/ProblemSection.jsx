import React from "react";

const W = { maxWidth: 1160, margin: "0 auto", padding: "0 30px" };

export default function ProblemSection() {
  return (
    <section style={{ padding: "108px 0", background: "#121821", borderTop: "1px solid #26303d", position: "relative", zIndex: 1 }} id="problem">
      <div style={W}>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: "0.22em", fontSize: "0.68rem", color: "#e0c489", display: "inline-block", marginBottom: 20 }}>Sound familiar?</span>

        <div style={{ maxWidth: 760, marginBottom: 56 }}>
          <p style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(1.7rem, 3.4vw, 2.5rem)", fontWeight: 400, lineHeight: 1.28, letterSpacing: "-0.01em", color: "#f2ede1" }}>
            You don't have a backbone problem. You have a{" "}
            <em style={{ fontStyle: "italic", color: "#e0c489" }}>"sure, no problem!"</em>{" "}
            problem — and the right kind of client has learned to read it from the first email.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 1, background: "#26303d", border: "1px solid #26303d", borderRadius: 8, overflow: "hidden" }} className="t-prob-grid">
          {[
            { n: 'the quote said "logo + brand kit"', t: '"Can you also just…"', p: '"Love it! Can you also do a few social templates? And maybe a quick one-pager? Shouldn\'t take long." It never takes long. Until it\'s six hours you didn\'t quote and won\'t get paid for.' },
            { n: "you quoted two revision rounds", t: "Round five. Still going.", p: '"Almost there — just a few more tweaks." It\'s the fifth round. You priced two. Saying no feels like risking the review you fought a hundred proposals to earn, so you open the file again. And again.' },
            { n: '"I thought that was included"', t: "The straight-faced line.", p: "You finally try to charge for the extra work. \"Oh — I assumed that was part of it.\" Neither of you has it in writing. You don't want a fight, so you eat it. Again." },
          ].map((c, i) => (
            <div key={i} style={{ background: "#161d27", padding: "36px 32px" }}>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.72rem", letterSpacing: "0.14em", color: "#c9a55c", marginBottom: 18 }}>{c.n}</div>
              <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: "1.4rem", marginBottom: 12, fontWeight: 600, color: "#f2ede1" }}>{c.t}</h3>
              <p style={{ fontFamily: "'Outfit', sans-serif", color: "#aab4c0", fontSize: "0.98rem", lineHeight: 1.65, fontWeight: 300 }}>{c.p}</p>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 1, background: "#1b2430", border: "1px solid #26303d", borderTop: "none", borderRadius: "0 0 8px 8px", padding: "30px 34px" }}>
          <p style={{ fontFamily: "'Fraunces', serif", fontSize: "1.4rem", fontWeight: 500, lineHeight: 1.3, color: "#f2ede1" }}>
            You bled through 100 proposals and a rate lower than you wanted to{" "}
            <em style={{ fontStyle: "italic", color: "#e0c489" }}>land</em>{" "}
            this client. Don't bleed all over again to{" "}
            <em style={{ fontStyle: "italic", color: "#e0c489" }}>keep</em>{" "}
            them.
          </p>
          <p style={{ marginTop: 8, color: "#8b96a5", fontSize: "1rem", fontWeight: 300, fontFamily: "'Outfit', sans-serif" }}>
            Term1nus sets exactly what's in and what's out before the first file moves — so "just one small thing" has somewhere to land.
          </p>
        </div>
      </div>
      <style>{`@media(max-width:820px){.t-prob-grid{grid-template-columns:1fr !important}}`}</style>
    </section>
  );
}