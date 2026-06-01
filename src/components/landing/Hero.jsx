import React from "react";
import { base44 } from "@/api/base44Client";

const W = { maxWidth: 1160, margin: "0 auto", padding: "0 30px" };

export default function Hero() {
  const handleStart = async () => {
    const isAuth = await base44.auth.isAuthenticated();
    if (isAuth) window.location.href = "/dashboard";
    else base44.auth.redirectToLogin("/dashboard");
  };

  const btnRed = {
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    padding: "17px 34px", fontSize: "1.03rem", fontWeight: 600,
    fontFamily: "'Outfit', sans-serif", cursor: "pointer", borderRadius: 2,
    border: "2px solid #a8381f", background: "#c8442f", color: "#fff",
    transition: "all 0.18s ease", textDecoration: "none",
    boxShadow: "4px 4px 0 #a8381f",
  };
  const btnGhost = {
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    padding: "17px 34px", fontSize: "1.03rem", fontWeight: 500,
    fontFamily: "'Outfit', sans-serif", cursor: "pointer", borderRadius: 2,
    border: "1.5px solid #2a2a2c", background: "transparent",
    color: "#0a0a0b", textDecoration: "none", transition: "all 0.18s ease",
  };

  return (
    <div style={{ background: "#f4f0e8", position: "relative", zIndex: 1 }}>
      <header style={{ padding: "96px 0 0", position: "relative", zIndex: 1 }}>
        <div style={W}>
          <div style={{ display: "grid", gridTemplateColumns: "1.08fr 0.92fr", gap: 64, alignItems: "center" }} className="t-hero-grid">

            {/* Left */}
            <div>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 10,
                color: "#7a6520", marginBottom: 30, border: "1px solid #d8cfa0",
                padding: "7px 16px", borderRadius: 2,
                background: "rgba(201,162,39,0.08)",
                fontFamily: "'JetBrains Mono', monospace",
                textTransform: "uppercase", letterSpacing: "0.22em", fontSize: "0.68rem",
              }}>
                <span style={{ display: "inline-grid", gridTemplateColumns: "repeat(2,5px)", gridTemplateRows: "repeat(2,5px)", gap: 1 }}>
                  {[1,2,3,4].map(n => <span key={n} style={{ display: "block", background: "#c9a227", opacity: (n===2||n===3) ? 0.3 : 1 }} />)}
                </span>
                Scope protection for freelancers
              </div>

              <h1 style={{
                fontFamily: "'Fraunces', serif",
                fontSize: "clamp(2.7rem, 5.6vw, 4.4rem)",
                fontWeight: 600, letterSpacing: "-0.025em", lineHeight: 1.05,
                color: "#0a0a0b", margin: 0,
              }}>
                Your template doesn't work.{" "}
                <span style={{ position: "relative", display: "inline-block" }}>
                  <span style={{
                    position: "absolute", top: "52%", left: 0, right: 0,
                    height: 3, background: "#c8442f", transform: "translateY(-50%)",
                    borderRadius: 1, zIndex: 1,
                  }} />
                  <span style={{ position: "relative", zIndex: 2, color: "#0a0a0b" }}>They never</span>
                </span>{" "}
                read{" "}
                <em style={{ color: "#c8442f", fontStyle: "italic", fontWeight: 500 }}>it.</em>
              </h1>

              <p style={{
                fontFamily: "'Outfit', sans-serif", fontSize: "1.18rem",
                color: "#3a3a3c", fontWeight: 300, margin: "30px 0 36px",
                maxWidth: "42ch", lineHeight: 1.65,
              }}>
                Your contract is fine. But clients skim page two and forget by Wednesday — then ask for extras anyway.{" "}
                <b style={{ color: "#0a0a0b", fontWeight: 600 }}>
                  Term1nus locks the scope in a 2-minute signed snapshot they actually read, then flags every "just one small thing" before you reply.
                </b>
              </p>

              <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                <button onClick={handleStart} style={btnRed}
                  onMouseEnter={e => { e.currentTarget.style.boxShadow = "6px 6px 0 #a8381f"; e.currentTarget.style.transform = "translate(-2px,-2px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = "4px 4px 0 #a8381f"; e.currentTarget.style.transform = ""; }}>
                  Start free — no card
                </button>
                <a href="#how" style={btnGhost}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "#0a0a0b"; e.currentTarget.style.background = "rgba(10,10,11,0.04)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "#2a2a2c"; e.currentTarget.style.background = "transparent"; }}>
                  See how it works
                </a>
              </div>

              <div style={{
                display: "flex", gap: 22, flexWrap: "wrap", marginTop: 26,
                color: "#6b6b70", fontSize: "0.86rem",
                fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.04em",
              }}>
                {["No credit card", "Free forever plan", "Cancel anytime"].map(t => (
                  <span key={t} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ color: "#c8442f", fontSize: "0.85rem" }}>♟</span>
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Right — demo card */}
            <div className="t-demo-card" style={{
              background: "#0a0a0b", border: "1px solid #1e1e20",
              borderRadius: 6, boxShadow: "8px 8px 0 #c9a227",
              overflow: "hidden", transform: "rotate(1deg)",
            }}>
              <div style={{
                display: "flex", alignItems: "center", padding: "14px 18px",
                borderBottom: "1px solid #1e1e20", background: "rgba(255,255,255,0.03)",
                gap: 8,
              }}>
                <span style={{
                  fontFamily: "'JetBrains Mono', monospace", fontSize: "0.62rem",
                  letterSpacing: "0.16em", textTransform: "uppercase", color: "#6b6b70",
                }}>
                  Incoming request · <span style={{ color: "#c9a227" }}>checked against your scope</span>
                </span>
                <span style={{
                  marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 5,
                  fontFamily: "'JetBrains Mono', monospace", fontSize: "0.6rem",
                  letterSpacing: "0.12em", color: "#c8442f", textTransform: "uppercase",
                  background: "rgba(200,68,47,0.12)", border: "1px solid rgba(200,68,47,0.3)",
                  padding: "3px 10px", borderRadius: 30,
                }}>
                  ◆ Out of scope
                </span>
              </div>
              <div style={{ padding: 22 }}>
                <div style={{
                  background: "#111113", border: "1px solid #1e1e20",
                  borderLeft: "2px solid #3a3a3c", borderRadius: 4,
                  padding: "14px 16px", marginBottom: 16,
                }}>
                  <span style={{
                    fontFamily: "'JetBrains Mono', monospace", fontSize: "0.58rem",
                    letterSpacing: "0.1em", textTransform: "uppercase", color: "#4a4a4e",
                    display: "block", marginBottom: 7,
                  }}>Client · email</span>
                  <p style={{ fontSize: "0.94rem", color: "#a0a0a8", margin: 0, lineHeight: 1.5 }}>
                    "Can you also redesign the mobile app while you're in there? Shouldn't take long."
                  </p>
                </div>
                <div style={{
                  display: "flex", alignItems: "flex-start", gap: 14,
                  background: "linear-gradient(180deg,rgba(200,68,47,0.14),rgba(200,68,47,0.05))",
                  border: "1px solid rgba(200,68,47,0.4)", borderRadius: 4, padding: 16,
                }}>
                  <span style={{ fontSize: "1.5rem", lineHeight: 1, color: "#c8442f" }}>♟</span>
                  <div>
                    <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: "1rem", color: "#f4f0e8" }}>
                      Not in what you signed.
                    </div>
                    <div style={{ fontSize: "0.85rem", color: "#7a7a82", marginTop: 3 }}>
                      Worth a change order, not free hours.
                    </div>
                  </div>
                </div>
                <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
                  <span style={{
                    flex: 1, textAlign: "center",
                    fontFamily: "'JetBrains Mono', monospace", fontSize: "0.62rem",
                    letterSpacing: "0.1em", textTransform: "uppercase",
                    padding: 11, border: "1px solid #1e1e20", borderRadius: 3,
                    color: "#4a4a4e", cursor: "pointer",
                  }}>Let it slide</span>
                  <span style={{
                    flex: 1, textAlign: "center",
                    fontFamily: "'JetBrains Mono', monospace", fontSize: "0.62rem",
                    letterSpacing: "0.1em", textTransform: "uppercase",
                    padding: 11, border: "1px solid #a8841a",
                    borderRadius: 3, background: "#c9a227",
                    color: "#0a0a0b", cursor: "pointer", fontWeight: 600,
                    boxShadow: "2px 2px 0 #a8841a",
                  }}>Send change order →</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Marquee */}
        <div style={{
          borderTop: "1px solid #d8d0b8", borderBottom: "1px solid #d8d0b8",
          background: "#0a0a0b", overflow: "hidden", whiteSpace: "nowrap",
          marginTop: 64, position: "relative", zIndex: 1,
        }}>
          <div style={{ display: "inline-block", padding: "13px 0", animation: "tScroll 32s linear infinite", userSelect: "none" }}>
            {[
              { text: "Agree it", bold: "once" }, { dot: true },
              { text: "AI flags", bold: "every extra" }, { dot: true },
              { text: "Don't argue —", bold: "invoice" }, { dot: true },
              { text: "Signed before you start" }, { dot: true },
              { text: "No more free", bold: "small things" }, { dot: true },
              { text: "Same page, both sides" }, { dot: true },
              { text: "Agree it", bold: "once" }, { dot: true },
              { text: "AI flags", bold: "every extra" }, { dot: true },
              { text: "Don't argue —", bold: "invoice" }, { dot: true },
              { text: "Signed before you start" }, { dot: true },
              { text: "No more free", bold: "small things" }, { dot: true },
              { text: "Same page, both sides" }, { dot: true },
            ].map((item, i) => (
              <span key={i} style={{
                fontFamily: "'JetBrains Mono', monospace", fontSize: "0.72rem",
                letterSpacing: "0.16em", textTransform: "uppercase",
                margin: "0 24px", color: item.dot ? "#2a2a2c" : "#6b6b70",
              }}>
                {item.dot ? "◆" : item.bold
                  ? <>{item.text} <b style={{ color: "#c9a227", fontWeight: 500 }}>{item.bold}</b></>
                  : item.text}
              </span>
            ))}
          </div>
        </div>
      </header>

      <style>{`
        @keyframes tScroll { to { transform: translateX(-50%); } }
        @media(max-width:880px) { .t-hero-grid { grid-template-columns: 1fr !important; gap: 48px !important; } }
        @media(max-width:880px) { .t-demo-card { transform: none !important; } }
      `}</style>
    </div>
  );
}