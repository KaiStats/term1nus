import React from "react";
import { base44 } from "@/api/base44Client";

const W = { maxWidth: 1160, margin: "0 auto", padding: "0 30px" };

const templateItems = [
  "15 pages the client skims on page two and forgets by Wednesday",
  "Re-edited by hand for every new project — 30 minutes you'll never bill",
  "Sits in a folder. Does nothing when the extra request actually arrives",
  "Reads like a legal threat, not a working agreement",
  "You still re-read it, second-guess, and eat the work anyway",
];

const snapshotItems = [
  "Short, signed, dated — clear enough the client actually reads it",
  "Built from a designer template in 2 minutes, not 30",
  "AI checks every incoming ask against it, in seconds",
  "Reads like a kickoff agreement both sides respect",
  "One click turns the extra into a professional change order",
];

export default function TemplateVsSnapshot() {
  const handleStart = async () => {
    const isAuth = await base44.auth.isAuthenticated();
    if (isAuth) window.location.href = "/dashboard";
    else base44.auth.redirectToLogin("/dashboard");
  };

  return (
    <section style={{ padding: "108px 0", background: "#f4f0e8", borderTop: "1px solid #d8d0b8", position: "relative", zIndex: 1 }}>
      <div style={W}>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase",
          letterSpacing: "0.22em", fontSize: "0.68rem", color: "#7a6520",
          display: "inline-block", marginBottom: 20,
        }}>Why not just use a contract template?</span>

        <h2 style={{
          fontFamily: "'Fraunces', serif",
          fontSize: "clamp(2.1rem, 4.4vw, 3.4rem)", fontWeight: 600,
          letterSpacing: "-0.015em", lineHeight: 1.08,
          color: "#0a0a0b", marginBottom: 16, maxWidth: "22ch",
        }}>
          Templates protect documents. Snapshots protect{" "}
          <em style={{ fontStyle: "italic", color: "#c8442f", fontWeight: 500 }}>you.</em>
        </h2>

        <p style={{
          fontFamily: "'Outfit', sans-serif", fontSize: "1.12rem",
          color: "#3a3a3c", fontWeight: 300, maxWidth: "58ch",
          lineHeight: 1.65, marginBottom: 52,
        }}>
          A 15-page template fails the same way every time: the client skims it, forgets it, and asks for extras anyway. A Scope Snapshot is short enough to actually read — and clear enough that "just one small thing" has somewhere to land.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, background: "#d8d0b8" }} className="t-vsn-grid">
          {/* Left — template */}
          <div style={{ background: "#f4f0e8", padding: "44px 42px" }}>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace", fontSize: "0.64rem",
              letterSpacing: "0.16em", textTransform: "uppercase",
              color: "#8a8a90", marginBottom: 6,
            }}>What you're using now</div>
            <div style={{
              fontFamily: "'Fraunces', serif", fontSize: "1.3rem",
              fontWeight: 600, color: "#0a0a0b", marginBottom: 32,
            }}>The contract template</div>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 18 }}>
              {templateItems.map((item, i) => (
                <li key={i} style={{
                  display: "flex", gap: 14, alignItems: "flex-start",
                  fontFamily: "'Outfit', sans-serif", fontSize: "0.97rem",
                  color: "#3a3a3c", fontWeight: 300, lineHeight: 1.5,
                }}>
                  <span style={{
                    color: "#c8442f", fontSize: "0.85rem", flexShrink: 0,
                    marginTop: 2, fontWeight: 700,
                  }}>✕</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Right — snapshot */}
          <div style={{ background: "#0a0a0b", padding: "44px 42px" }}>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace", fontSize: "0.64rem",
              letterSpacing: "0.16em", textTransform: "uppercase",
              color: "#5a5a5e", marginBottom: 6,
            }}>What Term1nus does</div>
            <div style={{
              fontFamily: "'Fraunces', serif", fontSize: "1.3rem",
              fontWeight: 600, color: "#f4f0e8", marginBottom: 32,
            }}>The Scope Snapshot</div>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 18 }}>
              {snapshotItems.map((item, i) => (
                <li key={i} style={{
                  display: "flex", gap: 14, alignItems: "flex-start",
                  fontFamily: "'Outfit', sans-serif", fontSize: "0.97rem",
                  color: "#a0a0a8", fontWeight: 300, lineHeight: 1.5,
                }}>
                  <span style={{
                    color: "#c9a227", fontSize: "0.85rem", flexShrink: 0,
                    marginTop: 2,
                  }}>♛</span>
                  {item}
                </li>
              ))}
            </ul>
            <button onClick={handleStart}
              style={{
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                marginTop: 36, padding: "14px 28px", fontSize: "0.97rem",
                fontWeight: 600, fontFamily: "'Outfit', sans-serif", cursor: "pointer",
                borderRadius: 2, border: "2px solid #a8381f",
                background: "#c8442f", color: "#fff",
                transition: "all 0.18s ease", boxShadow: "4px 4px 0 #a8381f",
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = "6px 6px 0 #a8381f"; e.currentTarget.style.transform = "translate(-2px,-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = "4px 4px 0 #a8381f"; e.currentTarget.style.transform = ""; }}>
              Try the snapshot — free
            </button>
          </div>
        </div>
      </div>
      <style>{`@media(max-width:820px){.t-vsn-grid{grid-template-columns:1fr !important}}`}</style>
    </section>
  );
}