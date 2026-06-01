import React from "react";

const W = { maxWidth: 1160, margin: "0 auto", padding: "0 30px" };

export default function HowItWorks() {
  return (
    <div style={{ position: "relative", zIndex: 1 }}>
      {/* Three Moves */}
      <section id="how" style={{ padding: "108px 0", background: "#0e1216" }}>
        <div style={W}>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: "0.22em", fontSize: "0.68rem", color: "#e0c489", display: "inline-block", marginBottom: 20 }}>How it works</span>
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(2.1rem, 4.4vw, 3.4rem)", fontWeight: 500, letterSpacing: "-0.015em", lineHeight: 1.05, marginBottom: 20, color: "#f2ede1" }}>
            Set it once. <em style={{ fontStyle: "italic", color: "#e0c489", fontWeight: 400 }}>Never argue it again.</em>
          </h2>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: "1.14rem", color: "#aab4c0", fontWeight: 300, maxWidth: "56ch", lineHeight: 1.65, marginBottom: 50 }}>
            Most tools help you react after the unpaid work is already done. Term1nus draws the line before the project starts — then holds it for you on every request that comes in.
          </p>

          <div style={{ display: "grid", gap: 1, background: "#26303d", border: "1px solid #26303d", borderRadius: 8, overflow: "hidden" }}>
            {[
              { n: "01", role: "You — once · 2 minutes", t: "Agree what's included", p: 'A 2-minute checklist of exactly what\'s in the project and what isn\'t — "3 concepts, 2 revision rounds, final files" vs. "social templates, extra pages, copywriting." Built from a designer template. Your client reads it, signs it, and now it\'s dated and on the record.' },
              { n: "02", role: "AI — every request", t: "The AI flags the extras", p: "Every new ask a client sends gets checked against what you both signed — in seconds. You see likely out of scope before you reply, so you're not re-reading the agreement, not second-guessing, not feeling guilty for charging. You just know." },
              { n: "03", role: "One click · about a minute", t: "Send the change order", p: "One click turns the out-of-scope ask into a professional change order that points back to what you both signed — pre-written email included, automatic follow-ups if they go quiet. No awkward conversation. The extra work just becomes paid work." },
            ].map((s, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "90px 1.1fr 1fr", gap: 34, alignItems: "center", padding: "44px 38px", background: "#161d27" }} className="t-prow">
                <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 900, fontSize: "2.4rem", color: "#c9a55c", opacity: 0.85, lineHeight: 1 }}>{s.n}</div>
                <div>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.62rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "#8b96a5" }}>{s.role}</span>
                  <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: "1.6rem", fontWeight: 600, color: "#f2ede1", marginTop: 5 }}>{s.t}</h3>
                </div>
                <p style={{ fontFamily: "'Outfit', sans-serif", color: "#aab4c0", fontSize: "1.04rem", fontWeight: 300, lineHeight: 1.65, margin: 0 }}>{s.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Engine */}
      <section style={{ padding: "108px 0", background: "#121821", borderTop: "1px solid #26303d", borderBottom: "1px solid #26303d" }}>
        <div style={W}>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: "0.22em", fontSize: "0.68rem", color: "#e0c489", display: "inline-block", marginBottom: 20 }}>Under the hood</span>
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(2.1rem, 4.4vw, 3.4rem)", fontWeight: 500, letterSpacing: "-0.015em", lineHeight: 1.05, marginBottom: 20, color: "#f2ede1" }}>
            You set the rules <em style={{ fontStyle: "italic", color: "#e0c489", fontWeight: 400 }}>once.</em> Term1nus enforces them on every request.
          </h2>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: "1.14rem", color: "#aab4c0", fontWeight: 300, maxWidth: "56ch", lineHeight: 1.65, marginBottom: 8 }}>
            Two parts: you define what's included when you start the project, then AI checks every incoming ask against it.
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, marginTop: 28 }} className="t-eng-grid">
            <div style={{ border: "1px solid #26303d", background: "#161d27", padding: 32, borderRadius: 8 }}>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.64rem", letterSpacing: "0.16em", color: "#8b96a5", textTransform: "uppercase" }}>Step 1</div>
              <span style={{ display: "inline-block", margin: "10px 0 16px", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.62rem", letterSpacing: "0.12em", padding: "5px 12px", borderRadius: 30, textTransform: "uppercase", background: "rgba(201,165,92,0.14)", color: "#e0c489", border: "1px solid rgba(201,165,92,0.3)" }}>You — once</span>
              <h4 style={{ fontFamily: "'Fraunces', serif", fontSize: "1.35rem", fontWeight: 600, color: "#f2ede1", marginBottom: 16 }}>You define what's included</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[
                  { k: "INCLUDED", bg: "rgba(108,148,90,0.16)", col: "#a8c98e", bdr: "rgba(108,148,90,0.3)", txt: '"3 concepts", "2 revision rounds", "final files"' },
                  { k: "NOT INCLUDED", bg: "rgba(192,73,47,0.16)", col: "#e08b75", bdr: "rgba(192,73,47,0.3)", txt: '"Social templates", "extra pages", "copywriting", "logo redesign"' },
                ].map(r => (
                  <div key={r.k} style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: "0.94rem", color: "#aab4c0", fontWeight: 300 }}>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.58rem", letterSpacing: "0.06em", padding: "4px 9px", borderRadius: 4, flexShrink: 0, marginTop: 2, background: r.bg, color: r.col, border: `1px solid ${r.bdr}` }}>{r.k}</span>
                    <span>{r.txt}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ border: "1px solid #26303d", background: "#161d27", padding: 32, borderRadius: 8 }}>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.64rem", letterSpacing: "0.16em", color: "#8b96a5", textTransform: "uppercase" }}>Step 2</div>
              <span style={{ display: "inline-block", margin: "10px 0 16px", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.62rem", letterSpacing: "0.12em", padding: "5px 12px", borderRadius: 30, textTransform: "uppercase", background: "rgba(192,73,47,0.14)", color: "#e08b75", border: "1px solid rgba(192,73,47,0.3)" }}>AI — every move</span>
              <h4 style={{ fontFamily: "'Fraunces', serif", fontSize: "1.35rem", fontWeight: 600, color: "#f2ede1", marginBottom: 16 }}>AI checks every request</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[
                  { k: "IN", bg: "rgba(108,148,90,0.16)", col: "#a8c98e", bdr: "rgba(108,148,90,0.3)", txt: "Covered by what you signed — do the work." },
                  { k: "OUT", bg: "rgba(192,73,47,0.16)", col: "#e08b75", bdr: "rgba(192,73,47,0.3)", txt: "Outside scope — send a change order." },
                  { k: "REVIEW", bg: "rgba(201,165,92,0.16)", col: "#e0c489", bdr: "rgba(201,165,92,0.3)", txt: "Borderline — your call." },
                ].map(r => (
                  <div key={r.k} style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: "0.94rem", color: "#aab4c0", fontWeight: 300 }}>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.58rem", letterSpacing: "0.06em", padding: "4px 9px", borderRadius: 4, flexShrink: 0, marginTop: 2, background: r.bg, color: r.col, border: `1px solid ${r.bdr}` }}>{r.k}</span>
                    <span>{r.txt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 28, padding: "30px 34px", border: "1px solid rgba(201,165,92,0.35)", borderRadius: 8, background: "linear-gradient(165deg,rgba(201,165,92,0.07),transparent)" }}>
            <b style={{ fontFamily: "'Fraunces', serif", fontSize: "1.3rem", color: "#e0c489", display: "block", marginBottom: 8, fontWeight: 500 }}>Set it once. AI checks every request against it — for the life of the project.</b>
            <p style={{ fontFamily: "'Outfit', sans-serif", color: "#aab4c0", fontSize: "1rem", fontWeight: 300, lineHeight: 1.65, margin: 0 }}>No more re-reading the agreement. No more "wait, was that included?" doubt. Term1nus tells you instantly, with its reasoning attached — so the only thing left to decide is whether to charge for it.</p>
          </div>

          <div style={{ marginTop: 64 }}>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: "0.22em", fontSize: "0.68rem", color: "#e0c489", display: "inline-block", marginBottom: 10 }}>Every channel covered</span>
            <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: "1.7rem", fontWeight: 600, color: "#f2ede1", marginBottom: 8 }}>Scope creep arrives in every format.</h3>
            <p style={{ fontFamily: "'Outfit', sans-serif", color: "#aab4c0", fontSize: "1.02rem", fontWeight: 300, maxWidth: "54ch", marginBottom: 22, lineHeight: 1.65 }}>Clients don't send extra requests in one neat place. Term1nus catches them everywhere — each one checked against what you signed.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 13 }}>
              {[["📋","Paste text"],["✉️","Forward an email"],["🎙️","Drop a voice note"],["📸","Upload a screenshot"]].map(([ico, label]) => (
                <span key={label} style={{ display: "flex", alignItems: "center", gap: 11, border: "1px solid #26303d", background: "#161d27", padding: "14px 20px", borderRadius: 5, fontFamily: "'Outfit', sans-serif", fontWeight: 400, color: "#aab4c0", transition: "all 0.2s", cursor: "default" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "#c9a55c"; e.currentTarget.style.color = "#f2ede1"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "#26303d"; e.currentTarget.style.color = "#aab4c0"; e.currentTarget.style.transform = ""; }}>
                  <span style={{ fontSize: "1.1rem" }}>{ico}</span>{label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <style>{`
        @media(max-width:820px){
          .t-prow{grid-template-columns:1fr !important;gap:14px !important;padding:34px 28px !important}
          .t-eng-grid{grid-template-columns:1fr !important}
        }
      `}</style>
    </div>
  );
}