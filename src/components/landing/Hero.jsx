import React from "react";
import { base44 } from "@/api/base44Client";

const W = { maxWidth: 1160, margin: "0 auto", padding: "0 30px" };

export default function Hero() {
  const handleStart = async () => {
    const isAuth = await base44.auth.isAuthenticated();
    if (isAuth) window.location.href = "/dashboard";
    else base44.auth.redirectToLogin("/dashboard");
  };

  const btnGold = { display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "17px 34px", fontSize: "1.03rem", fontWeight: 500, fontFamily: "'Outfit', sans-serif", cursor: "pointer", borderRadius: 2, border: "1px solid #c9a55c", background: "linear-gradient(180deg,#e0c489,#c9a55c)", color: "#1a140a", transition: "all 0.2s ease", textDecoration: "none" };
  const btnGhost = { display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "17px 34px", fontSize: "1.03rem", fontWeight: 500, fontFamily: "'Outfit', sans-serif", cursor: "pointer", borderRadius: 2, border: "1px solid #26303d", background: "transparent", color: "#f2ede1", textDecoration: "none", transition: "all 0.2s ease" };

  return (
    <div style={{ background: "#0e1216", overflow: "hidden", position: "relative" }}>
      {/* Atmosphere */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, background: "radial-gradient(900px 500px at 78% -5%, rgba(201,165,92,0.10), transparent 60%), radial-gradient(700px 600px at 5% 100%, rgba(58,74,63,0.22), transparent 55%)" }} />
      {/* Grain */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999, opacity: 0.03, backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }} />

      <header style={{ padding: "96px 0 0", position: "relative", zIndex: 1 }}>
        <div style={W}>
          <div style={{ display: "grid", gridTemplateColumns: "1.08fr 0.92fr", gap: 64, alignItems: "center" }} className="t-hero-grid">

            {/* Left */}
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 10, color: "#e0c489", marginBottom: 30, border: "1px solid #26303d", padding: "7px 16px", borderRadius: 30, background: "rgba(201,165,92,0.04)", fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: "0.22em", fontSize: "0.68rem" }}>
                <span style={{ display: "inline-grid", gridTemplateColumns: "repeat(2,5px)", gridTemplateRows: "repeat(2,5px)", gap: 1 }}>
                  {[1,2,3,4].map(n => <span key={n} style={{ display: "block", background: "#c9a55c", opacity: (n===2||n===3) ? 0.3 : 1 }} />)}
                </span>
                Scope protection for designers
              </div>

              <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(2.7rem, 5.6vw, 4.7rem)", fontWeight: 500, letterSpacing: "-0.025em", lineHeight: 1.05, color: "#f2ede1", margin: 0 }}>
                You fought for this client.<br />
                <em style={{ color: "#e0c489", fontStyle: "italic", fontWeight: 400 }}>Stop working for them free.</em>
              </h1>

              <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: "1.2rem", color: "#aab4c0", fontWeight: 300, margin: "30px 0 36px", maxWidth: "40ch", lineHeight: 1.6 }}>
                A hundred proposals to land the gig. A rate lower than you wanted. And now they want more — for free.{" "}
                <b style={{ color: "#f2ede1", fontWeight: 500 }}>Term1nus locks down what's included before you start,</b>{" "}
                reads every new ask against it, and turns the extras into a change order instead of unpaid hours.
              </p>

              <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                <button onClick={handleStart} style={btnGold}
                  onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 8px 30px rgba(201,165,92,0.3)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = ""; e.currentTarget.style.transform = ""; }}>
                  Start free — no card
                </button>
                <a href="#how" style={btnGhost}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "#c9a55c"; e.currentTarget.style.color = "#e0c489"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "#26303d"; e.currentTarget.style.color = "#f2ede1"; }}>
                  See how it works
                </a>
              </div>

              <div style={{ display: "flex", gap: 22, flexWrap: "wrap", marginTop: 26, color: "#8b96a5", fontSize: "0.86rem", fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.04em" }}>
                {["No credit card", "Free forever plan", "Cancel anytime"].map(t => (
                  <span key={t} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 5, height: 5, background: "#c9a55c", transform: "rotate(45deg)", display: "inline-block", flexShrink: 0 }} />
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Right — board card */}
            <div style={{ background: "linear-gradient(165deg,#161d27,#121821)", border: "1px solid #26303d", borderRadius: 8, boxShadow: "0 40px 80px -20px rgba(0,0,0,0.6)", overflow: "hidden" }}>
              <div style={{ display: "flex", alignItems: "center", padding: "14px 18px", borderBottom: "1px solid #26303d", background: "rgba(255,255,255,0.015)" }}>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.64rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "#8b96a5" }}>
                  Incoming request · <span style={{ color: "#e0c489" }}>checked against your scope</span>
                </span>
                <span style={{ marginLeft: "auto", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.12em", color: "#c0492f", textTransform: "uppercase" }}>out of scope</span>
              </div>
              <div style={{ padding: 22 }}>
                <div style={{ background: "#0e1216", border: "1px solid #26303d", borderLeft: "2px solid #8b96a5", borderRadius: 5, padding: "14px 16px", marginBottom: 16 }}>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "#8b96a5", display: "block", marginBottom: 7 }}>Client · email</span>
                  <p style={{ fontSize: "0.96rem", color: "#aab4c0", margin: 0 }}>"Can you also redesign the mobile app while you're in there? Shouldn't take long."</p>
                </div>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 14, background: "linear-gradient(180deg,rgba(192,73,47,0.12),rgba(192,73,47,0.04))", border: "1px solid rgba(192,73,47,0.4)", borderRadius: 5, padding: 16 }}>
                  <span style={{ fontSize: "1.7rem", lineHeight: 1, color: "#c0492f" }}>♟</span>
                  <div>
                    <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: "1.05rem", color: "#f2ede1" }}>Out of scope — not in what you signed</div>
                    <div style={{ fontSize: "0.85rem", color: "#aab4c0", marginTop: 2 }}>This wasn't included. Worth a change order, not free hours.</div>
                  </div>
                </div>
                <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
                  <span style={{ flex: 1, textAlign: "center", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.64rem", letterSpacing: "0.1em", textTransform: "uppercase", padding: 11, border: "1px solid #26303d", borderRadius: 4, color: "#aab4c0" }}>Let it slide</span>
                  <span style={{ flex: 1, textAlign: "center", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.64rem", letterSpacing: "0.1em", textTransform: "uppercase", padding: 11, border: "1px solid #c9a55c", borderRadius: 4, background: "linear-gradient(180deg,#e0c489,#c9a55c)", color: "#1a140a", cursor: "pointer", fontWeight: 500 }}>Send change order →</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Ticker */}
        <div style={{ borderTop: "1px solid #26303d", borderBottom: "1px solid #26303d", background: "#121821", overflow: "hidden", whiteSpace: "nowrap", marginTop: 64, position: "relative", zIndex: 1 }}>
          <div style={{ display: "inline-block", padding: "13px 0", animation: "tScroll 32s linear infinite" }}>
            {[
              <span key="a1">Agree it <b style={{ color: "#e0c489", fontWeight: 400 }}>once</b></span>, "◆",
              <span key="a2">AI flags <b style={{ color: "#e0c489", fontWeight: 400 }}>every</b> extra</span>, "◆",
              <span key="a3">Don't argue — <b style={{ color: "#e0c489", fontWeight: 400 }}>invoice</b></span>, "◆",
              "Signed before you start", "◆",
              <span key="a4">No more free <b style={{ color: "#e0c489", fontWeight: 400 }}>small things</b></span>, "◆",
              "Same page, both sides", "◆",
              <span key="b1">Agree it <b style={{ color: "#e0c489", fontWeight: 400 }}>once</b></span>, "◆",
              <span key="b2">AI flags <b style={{ color: "#e0c489", fontWeight: 400 }}>every</b> extra</span>, "◆",
              <span key="b3">Don't argue — <b style={{ color: "#e0c489", fontWeight: 400 }}>invoice</b></span>, "◆",
              "Signed before you start", "◆",
              <span key="b4">No more free <b style={{ color: "#e0c489", fontWeight: 400 }}>small things</b></span>, "◆",
              "Same page, both sides", "◆",
            ].map((t, i) => (
              <span key={i} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.72rem", letterSpacing: "0.16em", textTransform: "uppercase", margin: "0 24px", color: t === "◆" ? "#26303d" : "#8b96a5" }}>
                {t}
              </span>
            ))}
          </div>
        </div>
      </header>

      <style>{`
        @keyframes tScroll { to { transform: translateX(-50%); } }
        @media(max-width:920px) { .t-hero-grid { grid-template-columns: 1fr !important; gap: 48px !important; } }
      `}</style>
    </div>
  );
}