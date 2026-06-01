import React from "react";
import { base44 } from "@/api/base44Client";

const S = {
  wrap: { maxWidth: 1140, margin: "0 auto", padding: "0 28px" },
  btn: { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, fontWeight: 600, fontFamily: "'Spline Sans', sans-serif", cursor: "pointer", border: "2px solid #11100c", transition: "transform 0.12s ease, box-shadow 0.12s ease" },
};

export default function Hero() {
  const handleStart = async () => {
    const isAuth = await base44.auth.isAuthenticated();
    if (isAuth) window.location.href = "/dashboard";
    else base44.auth.redirectToLogin("/dashboard");
  };

  return (
    <div style={{ background: "#f4efe3" }}>
      {/* Grain overlay */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999, opacity: 0.045,
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }} />

      <header style={{ padding: "74px 0 0", overflow: "hidden", background: "#f4efe3" }}>
        <div style={S.wrap}>
          <div style={{ display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gap: 50, alignItems: "center", paddingTop: 58 }}
            className="hero-grid-responsive">

            {/* Left */}
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 9, border: "1.5px solid #11100c", padding: "6px 14px", borderRadius: 30, marginBottom: 26, background: "#fbf8f0" }}>
                <span style={{ width: 8, height: 8, background: "#d8431f", borderRadius: "50%", animation: "pulse 1.8s infinite" }} />
                <span style={{ fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: "0.14em", fontSize: "0.7rem", fontWeight: 500 }}>Scope protection for freelancers</span>
              </div>

              <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(3rem, 6.6vw, 5.4rem)", fontWeight: 600, lineHeight: 1.02, letterSpacing: "-0.02em", color: "#11100c" }}>
                Never work for{" "}
                <em style={{ fontStyle: "normal", color: "#d8431f" }}>free</em>{" "}
                again.{" "}
                <span style={{ position: "relative", display: "inline-block" }}>
                  With receipts.
                  <span style={{ position: "absolute", left: -4, right: -4, bottom: "0.07em", height: "0.34em", background: "#d6ff2e", zIndex: -1, transform: "skew(-3deg)" }} />
                </span>
              </h1>

              <p style={{ fontFamily: "'Spline Sans', sans-serif", fontSize: "1.18rem", color: "#34322b", margin: "26px 0 32px", maxWidth: "33ch", lineHeight: 1.55 }}>
                Clients sign your scope upfront. AI flags the extras the moment they land. Instead of negotiating, you invoice.
              </p>

              <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                <button onClick={handleStart}
                  style={{ ...S.btn, padding: "16px 30px", fontSize: "1.02rem", background: "#d6ff2e", boxShadow: "3px 3px 0 #11100c" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translate(-2px,-2px)"; e.currentTarget.style.boxShadow = "5px 5px 0 #11100c"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "3px 3px 0 #11100c"; }}>
                  Start free — no card needed
                </button>
                <a href="#how"
                  style={{ ...S.btn, padding: "16px 30px", fontSize: "1.02rem", background: "#fbf8f0", textDecoration: "none", color: "#11100c" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translate(-2px,-2px)"; e.currentTarget.style.boxShadow = "5px 5px 0 #11100c"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
                  See how it works
                </a>
              </div>

              <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 22, color: "#6b6657", fontSize: "0.86rem", fontFamily: "'Spline Sans', sans-serif" }}>
                {["No credit card", "Free forever plan", "Cancel anytime"].map(t => (
                  <span key={t} style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <span style={{ width: 6, height: 6, background: "#b6e000", borderRadius: "50%" }} />
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Right — demo card */}
            <div style={{ background: "#fbf8f0", border: "2px solid #11100c", boxShadow: "6px 6px 0 #11100c", transform: "rotate(1.4deg)", transition: "transform 0.3s ease" }}
              onMouseEnter={e => e.currentTarget.style.transform = "rotate(0)"}
              onMouseLeave={e => e.currentTarget.style.transform = "rotate(1.4deg)"}>
              <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "11px 15px", borderBottom: "2px solid #11100c", background: "#ece4d2" }}>
                <span style={{ width: 11, height: 11, borderRadius: "50%", border: "1.5px solid #11100c", background: "#d8431f" }} />
                <span style={{ width: 11, height: 11, borderRadius: "50%", border: "1.5px solid #11100c", background: "#d6ff2e" }} />
                <span style={{ marginLeft: "auto", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.66rem", letterSpacing: "0.1em", color: "#6b6657" }}>incoming request</span>
              </div>
              <div style={{ padding: 20 }}>
                <div style={{ fontSize: "0.95rem", background: "#f4efe3", border: "1.5px solid #11100c", padding: "13px 15px", borderRadius: 4, marginBottom: 16 }}>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.62rem", letterSpacing: "0.1em", color: "#6b6657", textTransform: "uppercase", display: "block", marginBottom: 6 }}>Client · email</span>
                  "Can you also redesign the mobile app? Shouldn't take long."
                </div>
                <div style={{ border: "2px solid #11100c", background: "#d8431f", color: "#fff", padding: "14px 16px", borderRadius: 4, display: "flex", alignItems: "center", gap: 13 }}>
                  <span style={{ fontSize: "1.5rem", lineHeight: 1 }}>🛡️</span>
                  <div>
                    <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, fontSize: "1.05rem", lineHeight: 1.1 }}>Out of scope — your call</div>
                    <div style={{ fontSize: "0.8rem", opacity: 0.92 }}>Not in what you both agreed to. Worth a change order.</div>
                  </div>
                </div>
                <div style={{ marginTop: 14, display: "flex", gap: 9 }}>
                  <span style={{ flex: 1, textAlign: "center", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.66rem", letterSpacing: "0.08em", textTransform: "uppercase", padding: 9, border: "1.5px solid #11100c", background: "#f4efe3" }}>Dismiss</span>
                  <span style={{ flex: 1, textAlign: "center", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.66rem", letterSpacing: "0.08em", textTransform: "uppercase", padding: 9, border: "1.5px solid #11100c", background: "#d6ff2e", cursor: "pointer" }}>Make change order →</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Facts strip */}
        <div style={{ borderTop: "2px solid #11100c", borderBottom: "2px solid #11100c", background: "#fbf8f0", marginTop: 48 }}>
          <div style={{ ...S.wrap, padding: 0 }}>
            <div className="facts-grid-responsive" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)" }}>
              {[
                { num: "2 min", lab: "to build a Scope Snapshot" },
                { num: "4 ways", lab: "to log a request — text, email, voice, screenshot" },
                { num: "~60 sec", lab: "from flagged extra to a sendable change order" },
              ].map((f, i) => (
                <div key={i} style={{ padding: "30px 26px", textAlign: "center", borderRight: i < 2 ? "2px solid #11100c" : "none" }}>
                  <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 900, fontSize: "2.6rem", lineHeight: 1, color: "#d8431f" }}>{f.num}</div>
                  <div style={{ marginTop: 8, color: "#6b6657", fontSize: "0.88rem", fontFamily: "'Spline Sans', sans-serif" }}>{f.lab}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Ticker */}
        <div style={{ borderTop: "2px solid #11100c", borderBottom: "2px solid #11100c", background: "#11100c", color: "#d6ff2e", overflow: "hidden", whiteSpace: "nowrap" }}>
          <div style={{ display: "inline-block", padding: "9px 0", animation: "tickerScroll 26s linear infinite" }}>
            {["Scope it once", "·", "AI flags every request", "·", "Don't negotiate — invoice", "·", "Acknowledged + timestamped", "·", "Zero awkward conversations", "·",
              "Scope it once", "·", "AI flags every request", "·", "Don't negotiate — invoice", "·", "Acknowledged + timestamped", "·", "Zero awkward conversations", "·"].map((t, i) => (
              <span key={i} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.78rem", letterSpacing: "0.1em", textTransform: "uppercase", margin: "0 26px" }}>{t}</span>
            ))}
          </div>
        </div>

        <style>{`
          @keyframes tickerScroll { to { transform: translateX(-50%); } }
          @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.3} }
          @media (max-width: 900px) { .hero-grid-responsive { grid-template-columns: 1fr !important; gap: 36px !important; } }
          @media (max-width: 680px) { .facts-grid-responsive { grid-template-columns: 1fr !important; } }
        `}</style>
      </header>
    </div>
  );
}