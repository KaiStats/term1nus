import React from "react";
import { base44 } from "@/api/base44Client";

const W = { maxWidth: 1160, margin: "0 auto", padding: "0 30px" };

export default function Footer() {
  const handleStart = () => base44.auth.redirectToLogin("/dashboard");
  const handleSignIn = () => base44.auth.redirectToLogin();

  return (
    <>
      {/* CTA Band */}
      <div style={{ textAlign: "center", borderTop: "1px solid #26303d", background: "linear-gradient(180deg,#121821,#0e1216)", position: "relative", zIndex: 1, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.05, backgroundImage: "linear-gradient(45deg,#f2ede1 25%,transparent 25%,transparent 75%,#f2ede1 75%),linear-gradient(45deg,#f2ede1 25%,transparent 25%,transparent 75%,#f2ede1 75%)", backgroundSize: "80px 80px", backgroundPosition: "0 0,40px 40px", zIndex: 0 }} />
        <section style={{ padding: "108px 0", position: "relative", zIndex: 1 }}>
          <div style={W}>
            <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(2.2rem, 5vw, 3.6rem)", fontWeight: 500, letterSpacing: "-0.015em", lineHeight: 1.05, color: "#f2ede1", marginBottom: 16 }}>
              Stop giving your work away.<br />
              <em style={{ fontStyle: "italic", color: "#e0c489", fontWeight: 400 }}>Start charging for the extras.</em>
            </h2>
            <p style={{ fontFamily: "'Outfit', sans-serif", color: "#aab4c0", fontSize: "1.16rem", marginBottom: 34, lineHeight: 1.55, fontWeight: 300 }}>
              Agree the scope once. Let the AI flag every extra. Turn the free work into paid work.
            </p>
            <button onClick={handleStart}
              style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "17px 34px", fontSize: "1.03rem", fontWeight: 500, fontFamily: "'Outfit', sans-serif", cursor: "pointer", borderRadius: 2, border: "1px solid #c9a55c", background: "linear-gradient(180deg,#e0c489,#c9a55c)", color: "#1a140a", transition: "all 0.2s ease" }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 8px 30px rgba(201,165,92,0.3)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = ""; e.currentTarget.style.transform = ""; }}>
              Get started free — no card
            </button>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer style={{ background: "#121821", color: "#8b96a5", padding: "64px 0 40px", borderTop: "1px solid #26303d", position: "relative", zIndex: 1 }}>
        <div style={W}>
          <div style={{ display: "grid", gridTemplateColumns: "1.7fr 1fr 1fr", gap: 40, paddingBottom: 44, borderBottom: "1px solid #26303d" }} className="t-foot-grid">
            <div>
              <a href="/" style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, fontSize: "1.45rem", letterSpacing: "-0.02em", display: "flex", alignItems: "center", gap: 9, color: "#f2ede1", textDecoration: "none" }}>
                <span style={{ color: "#c9a55c" }}>♞</span> Term1nus
              </a>
              <p style={{ margin: "18px 0 12px", maxWidth: "36ch", fontSize: "0.92rem", fontFamily: "'Outfit', sans-serif", color: "#8b96a5", lineHeight: 1.55, fontWeight: 300 }}>
                Scope protection for designers and freelancers. Client-signed scope, AI that flags every extra, zero awkward conversations.
              </p>
              <p style={{ fontFamily: "'Fraunces', serif", color: "#e0c489", fontStyle: "italic", fontSize: "1.05rem" }}>You fought for this client. Stop working for them free.</p>
            </div>
            <div>
              <h5 style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.66rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "#8b96a5", marginBottom: 18 }}>Product</h5>
              {[["#how", "How it works"], ["#pricing", "Pricing"]].map(([href, label]) => (
                <a key={label} href={href} style={{ display: "block", marginBottom: 11, fontSize: "0.92rem", color: "#aab4c0", textDecoration: "none", fontWeight: 300, transition: "color 0.15s" }}
                  onMouseEnter={e => e.currentTarget.style.color = "#e0c489"}
                  onMouseLeave={e => e.currentTarget.style.color = "#aab4c0"}>{label}</a>
              ))}
              <button onClick={handleSignIn} style={{ display: "block", marginBottom: 11, fontSize: "0.92rem", color: "#aab4c0", background: "none", border: "none", cursor: "pointer", padding: 0, fontFamily: "'Outfit', sans-serif", fontWeight: 300 }}
                onMouseEnter={e => e.currentTarget.style.color = "#e0c489"}
                onMouseLeave={e => e.currentTarget.style.color = "#aab4c0"}>Sign in</button>
              <button onClick={handleStart} style={{ display: "block", marginBottom: 11, fontSize: "0.92rem", color: "#aab4c0", background: "none", border: "none", cursor: "pointer", padding: 0, fontFamily: "'Outfit', sans-serif", fontWeight: 300 }}
                onMouseEnter={e => e.currentTarget.style.color = "#e0c489"}
                onMouseLeave={e => e.currentTarget.style.color = "#aab4c0"}>Sign up free</button>
            </div>
            <div>
              <h5 style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.66rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "#8b96a5", marginBottom: 18 }}>Company</h5>
              {[["#", "Terms"], ["#", "Privacy"], ["mailto:hello@term1nus.com", "Contact"]].map(([href, label]) => (
                <a key={label} href={href} style={{ display: "block", marginBottom: 11, fontSize: "0.92rem", color: "#aab4c0", textDecoration: "none", fontWeight: 300, transition: "color 0.15s" }}
                  onMouseEnter={e => e.currentTarget.style.color = "#e0c489"}
                  onMouseLeave={e => e.currentTarget.style.color = "#aab4c0"}>{label}</a>
              ))}
            </div>
          </div>
          <div style={{ paddingTop: 26, fontSize: "0.82rem", fontWeight: 300, fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.04em", color: "#8b96a5" }}>
            © {new Date().getFullYear()} Term1nus. All rights reserved.
          </div>
        </div>
        <style>{`@media(max-width:680px){.t-foot-grid{grid-template-columns:1fr !important;gap:28px !important}}`}</style>
      </footer>
    </>
  );
}