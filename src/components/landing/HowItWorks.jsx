import React from "react";

const S = { wrap: { maxWidth: 1140, margin: "0 auto", padding: "0 28px" } };

export default function HowItWorks() {
  return (
    <div id="how" style={{ background: "#11100c", color: "#f4efe3", borderTop: "2px solid #11100c", borderBottom: "2px solid #11100c" }}>
      <div style={S.wrap}>
        {/* Head */}
        <div style={{ padding: "64px 0 40px", borderBottom: "1px solid #34322b" }}>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: "0.14em", fontSize: "0.7rem", fontWeight: 500, color: "#d6ff2e", display: "inline-block", marginBottom: 18 }}>Your moat</span>
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(2.1rem, 4.2vw, 3.3rem)", fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.02, maxWidth: "18ch", marginBottom: 18, color: "#f4efe3" }}>
            Your scope gets teeth.
          </h2>
          <p style={{ fontFamily: "'Spline Sans', sans-serif", fontSize: "1.12rem", color: "#bdb8a8", maxWidth: "54ch", lineHeight: 1.55 }}>
            Most tools help you react to scope creep. Term1nus is built to prevent it, document it, and turn it into paid work — in three moves.
          </p>
        </div>

        {/* Steps */}
        <div>
          {[
            { n: "01", t: "Acknowledged & timestamped", chip: "2-min Scope Snapshot", p: "A short checklist of what IS and ISN'T included — from templates for your trade. Your client reads it, acknowledges it, and now you both have it dated in writing." },
            { n: "02", t: "AI flags the boundary for you", chip: "checked in seconds", p: "Every inbound request gets checked against your snapshot. You see likely out of scope before you even reply — no re-reading the contract, no second-guessing, no guilt." },
            { n: "03", t: "Change order → get paid", chip: "about a minute", p: "One click turns a flagged request into a professional PDF that references the snapshot you both agreed to — pre-written email included, with follow-ups if they go quiet." },
          ].map((s, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "64px 1fr 1fr", gap: 30, alignItems: "start", padding: "42px 0", borderBottom: "1px solid #34322b" }}
              className="mrow-responsive">
              <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 900, fontSize: "2rem", color: "#d6ff2e" }}>{s.n}</div>
              <div>
                <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: "1.55rem", color: "#f4efe3", marginBottom: 4 }}>{s.t}</h3>
                <span style={{ display: "inline-block", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.64rem", letterSpacing: "0.12em", textTransform: "uppercase", background: "#26241d", border: "1px solid rgba(69,65,53,0.22)", padding: "5px 11px", borderRadius: 20, marginTop: 14, color: "#d6ff2e" }}>{s.chip}</span>
              </div>
              <p style={{ fontFamily: "'Spline Sans', sans-serif", color: "#cbc6b6", fontSize: "1.02rem", paddingTop: 6, lineHeight: 1.55 }}>{s.p}</p>
            </div>
          ))}
        </div>

        {/* Engine explainer */}
        <div style={{ paddingTop: 46 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }} className="eng-grid-responsive">
            <div style={{ border: "1px solid #3a372e", background: "#1a1813", padding: 28, borderRadius: 6 }}>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.66rem", letterSpacing: "0.14em", color: "#8e897a", textTransform: "uppercase" }}>Step 1</div>
              <span style={{ display: "inline-block", margin: "8px 0 14px", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.64rem", letterSpacing: "0.1em", padding: "4px 10px", borderRadius: 20, background: "#d6ff2e", color: "#11100c" }}>You — once</span>
              <h4 style={{ fontFamily: "'Fraunces', serif", color: "#f4efe3", fontSize: "1.3rem", fontWeight: 600, marginBottom: 14 }}>You define the scope</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: "0.92rem", color: "#d6d2c4" }}>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.08em", padding: "3px 8px", borderRadius: 4, flexShrink: 0, marginTop: 1, background: "#1f3d12", color: "#d6ff2e", border: "1px solid #2f5c1c" }}>IS</span>
                  <span>"3 page designs", "2 revision rounds", "mobile layout"</span>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: "0.92rem", color: "#d6d2c4" }}>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.08em", padding: "3px 8px", borderRadius: 4, flexShrink: 0, marginTop: 1, background: "#3d1410", color: "#ff9b87", border: "1px solid #5c201c" }}>NOT</span>
                  <span>"Copywriting", "SEO", "logo design", "backend dev"</span>
                </div>
              </div>
            </div>
            <div style={{ border: "1px solid #3a372e", background: "#1a1813", padding: 28, borderRadius: 6 }}>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.66rem", letterSpacing: "0.14em", color: "#8e897a", textTransform: "uppercase" }}>Step 2</div>
              <span style={{ display: "inline-block", margin: "8px 0 14px", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.64rem", letterSpacing: "0.1em", padding: "4px 10px", borderRadius: 20, background: "#d8431f", color: "#fff" }}>AI — every time</span>
              <h4 style={{ fontFamily: "'Fraunces', serif", color: "#f4efe3", fontSize: "1.3rem", fontWeight: 600, marginBottom: 14 }}>AI checks every request</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  { k: "IN", bg: "#1f3d12", col: "#d6ff2e", bdr: "#2f5c1c", txt: "No action needed — do the work." },
                  { k: "OUT", bg: "#3d1410", col: "#ff9b87", bdr: "#5c201c", txt: "You're covered — charge for it." },
                  { k: "REVIEW", bg: "#3d3410", col: "#ffe08a", bdr: "#5c4f1c", txt: "Edge case — your call." },
                ].map(r => (
                  <div key={r.k} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: "0.92rem", color: "#d6d2c4" }}>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.08em", padding: "3px 8px", borderRadius: 4, flexShrink: 0, marginTop: 1, background: r.bg, color: r.col, border: `1px solid ${r.bdr}` }}>{r.k}</span>
                    <span>{r.txt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 26, padding: "24px 28px", border: "2px solid #d6ff2e", borderRadius: 6, background: "#1f2010" }}>
            <b style={{ fontFamily: "'Fraunces', serif", fontSize: "1.2rem", color: "#d6ff2e", display: "block", marginBottom: 6 }}>Set the boundaries once. AI checks them on every request — forever.</b>
            <p style={{ fontFamily: "'Spline Sans', sans-serif", color: "#cbc6b6", fontSize: "0.97rem", lineHeight: 1.55 }}>No more re-reading contracts. No more "was that in scope?" debates. Term1nus tells you instantly, with its reasoning attached.</p>
          </div>
        </div>

        {/* Multimodal */}
        <div style={{ paddingTop: 46, paddingBottom: 64 }}>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: "0.14em", fontSize: "0.7rem", fontWeight: 500, color: "#d6ff2e", display: "inline-block", marginBottom: 18 }}>Multi-modal</span>
          <h3 style={{ fontFamily: "'Fraunces', serif", color: "#f4efe3", fontSize: "1.7rem", marginBottom: 8 }}>Scope creep arrives in every format.</h3>
          <p style={{ fontFamily: "'Spline Sans', sans-serif", color: "#bdb8a8", fontSize: "1.02rem", marginBottom: 24, lineHeight: 1.55, maxWidth: "54ch" }}>Catch it in all of them — each one checked against your signed snapshot automatically.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            {[["📋","Paste text"],["✉️","Forward an email"],["🎙️","Drop a voice note"],["📸","Upload a screenshot"]].map(([ico, label]) => (
              <span key={label} style={{ display: "flex", alignItems: "center", gap: 9, border: "2px solid #3a372e", background: "#1a1813", padding: "12px 18px", fontFamily: "'Spline Sans', sans-serif", fontWeight: 600, color: "#f4efe3", transition: "transform 0.12s, box-shadow 0.12s", boxShadow: "3px 3px 0 #3a372e", cursor: "default" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translate(-2px,-2px)"; e.currentTarget.style.boxShadow = "5px 5px 0 #d8431f"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "3px 3px 0 #3a372e"; }}>
                <span style={{ fontSize: "1.15rem" }}>{ico}</span> {label}
              </span>
            ))}
          </div>
        </div>
      </div>
      <style>{`
        @media(max-width:820px){.mrow-responsive{grid-template-columns:1fr !important;gap:14px !important}.eng-grid-responsive{grid-template-columns:1fr !important}}
      `}</style>
    </div>
  );
}