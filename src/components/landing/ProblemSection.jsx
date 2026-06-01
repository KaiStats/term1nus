import React from "react";

const S = { wrap: { maxWidth: 1140, margin: "0 auto", padding: "0 28px" } };

export default function ProblemSection() {
  return (
    <section style={{ padding: "96px 0", background: "#f4efe3" }}>
      <div style={S.wrap}>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: "0.14em", fontSize: "0.7rem", fontWeight: 500, color: "#d8431f", display: "inline-block", marginBottom: 18 }}>Sound familiar?</span>
        <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(2.1rem, 4.2vw, 3.3rem)", fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.02, maxWidth: "18ch", marginBottom: 18, color: "#11100c" }}>
          The real cost of scope creep.
        </h2>
        <p style={{ fontFamily: "'Spline Sans', sans-serif", fontSize: "1.12rem", color: "#34322b", maxWidth: "54ch", marginBottom: 50, lineHeight: 1.55 }}>
          It isn't only money. It's your confidence, your client relationships, and whether you still enjoy the work.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 0, border: "2px solid #11100c", background: "#11100c" }}
          className="prob-grid-responsive">
          {[
            { n: "01 / resentment", t: "The silent yes", p: `"Just one more revision." You do it. Then three more. You're quietly losing income and resenting everyone involved.` },
            { n: "02 / no proof", t: "The proof problem", p: `You finally try to charge. The client says "that was in scope." Neither of you has anything in writing — so you eat the cost.` },
            { n: "03 / fear", t: "The fear trap", p: `You want to say no, but you're afraid it'll hurt the relationship. So you say yes to everything and stop enjoying the work.` },
          ].map((c, i) => (
            <div key={i} style={{ background: "#fbf8f0", padding: "34px 30px" }}>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.72rem", letterSpacing: "0.16em", color: "#d8431f", marginBottom: 18 }}>{c.n}</div>
              <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: "1.42rem", marginBottom: 12, color: "#11100c" }}>{c.t}</h3>
              <p style={{ fontFamily: "'Spline Sans', sans-serif", color: "#403d34", fontSize: "0.97rem", lineHeight: 1.55 }}>{c.p}</p>
            </div>
          ))}
        </div>

        <div style={{ border: "2px solid #11100c", borderTop: "none", background: "#d6ff2e", padding: "24px 30px", fontFamily: "'Fraunces', serif", fontSize: "1.25rem", fontWeight: 600, color: "#11100c" }}>
          Term1nus is built to prevent all three — before they happen.
          <small style={{ display: "block", fontFamily: "'Spline Sans', sans-serif", fontWeight: 400, fontSize: "0.95rem", color: "#2c2a23", marginTop: 6 }}>
            Not by making you tougher. By giving you a system clients respect.
          </small>
        </div>

        <style>{`@media(max-width:820px){.prob-grid-responsive{grid-template-columns:1fr !important}}`}</style>
      </div>
    </section>
  );
}