import React from "react";
import { base44 } from "@/api/base44Client";

const S = { wrap: { maxWidth: 1140, margin: "0 auto", padding: "0 28px" } };

export default function Footer() {
  return (
    <>
      {/* CTA Band */}
      <div style={{ background: "#d8431f", borderTop: "2px solid #11100c", borderBottom: "2px solid #11100c", textAlign: "center" }}>
        <section style={{ padding: "96px 0" }}>
          <div style={S.wrap}>
            <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(2.2rem, 5vw, 3.6rem)", fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.02, color: "#fff", marginBottom: 14 }}>
              Stop doing free work.<br />Start sending receipts.
            </h2>
            <p style={{ fontFamily: "'Spline Sans', sans-serif", color: "#ffe6df", fontSize: "1.15rem", marginBottom: 30, lineHeight: 1.55 }}>
              Scope it once. Let the AI hold the line. Invoice the rest.
            </p>
            <button onClick={() => base44.auth.redirectToLogin("/dashboard")}
              style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "16px 30px", fontSize: "1.02rem", fontWeight: 600, fontFamily: "'Spline Sans', sans-serif", cursor: "pointer", border: "2px solid #11100c", background: "#d6ff2e", color: "#11100c", boxShadow: "5px 5px 0 #11100c", transition: "transform 0.12s, box-shadow 0.12s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translate(-2px,-2px)"; e.currentTarget.style.boxShadow = "7px 7px 0 #11100c"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "5px 5px 0 #11100c"; }}>
              Get started free — no card
            </button>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer style={{ background: "#11100c", color: "#bdb8a8", padding: "60px 0 36px" }}>
        <div style={S.wrap}>
          <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr", gap: 36, paddingBottom: 40, borderBottom: "1px solid #34322b" }} className="foot-grid-responsive">
            <div>
              <a href="/" style={{ fontFamily: "'Fraunces', serif", fontWeight: 900, fontSize: "1.5rem", letterSpacing: "-0.03em", display: "flex", alignItems: "center", gap: 8, color: "#f4efe3", textDecoration: "none" }}>
                Term1nus
                <span style={{ width: 11, height: 11, background: "#d8431f", borderRadius: "50%", display: "inline-block" }} />
              </a>
              <p style={{ margin: "16px 0 10px", maxWidth: "34ch", fontSize: "0.92rem", fontFamily: "'Spline Sans', sans-serif", color: "#bdb8a8", lineHeight: 1.55 }}>
                Scope protection for freelancers. Client-acknowledged records, AI enforcement, zero awkward conversations.
              </p>
              <p style={{ fontFamily: "'Fraunces', serif", color: "#f4efe3", fontStyle: "italic", fontSize: "1.05rem" }}>Never work for free again. With receipts.</p>
            </div>
            <div>
              <h5 style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.7rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "#8e897a", marginBottom: 16 }}>Product</h5>
              {[["#how", "How it works"], ["#pricing", "Pricing"]].map(([href, label]) => (
                <a key={label} href={href} style={{ display: "block", marginBottom: 10, fontSize: "0.92rem", color: "#bdb8a8", textDecoration: "none" }}
                  onMouseEnter={e => e.currentTarget.style.color = "#d6ff2e"}
                  onMouseLeave={e => e.currentTarget.style.color = "#bdb8a8"}>{label}</a>
              ))}
              <button onClick={() => base44.auth.redirectToLogin()} style={{ display: "block", marginBottom: 10, fontSize: "0.92rem", color: "#bdb8a8", background: "none", border: "none", cursor: "pointer", padding: 0, fontFamily: "'Spline Sans', sans-serif" }}
                onMouseEnter={e => e.currentTarget.style.color = "#d6ff2e"}
                onMouseLeave={e => e.currentTarget.style.color = "#bdb8a8"}>Sign in</button>
              <button onClick={() => base44.auth.redirectToLogin("/dashboard")} style={{ display: "block", marginBottom: 10, fontSize: "0.92rem", color: "#bdb8a8", background: "none", border: "none", cursor: "pointer", padding: 0, fontFamily: "'Spline Sans', sans-serif" }}
                onMouseEnter={e => e.currentTarget.style.color = "#d6ff2e"}
                onMouseLeave={e => e.currentTarget.style.color = "#bdb8a8"}>Sign up free</button>
            </div>
            <div>
              <h5 style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.7rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "#8e897a", marginBottom: 16 }}>Company</h5>
              {[["#", "Terms"], ["#", "Privacy"], ["mailto:hello@term1nus.com", "Contact"]].map(([href, label]) => (
                <a key={label} href={href} style={{ display: "block", marginBottom: 10, fontSize: "0.92rem", color: "#bdb8a8", textDecoration: "none" }}
                  onMouseEnter={e => e.currentTarget.style.color = "#d6ff2e"}
                  onMouseLeave={e => e.currentTarget.style.color = "#bdb8a8"}>{label}</a>
              ))}
            </div>
          </div>
          <div style={{ paddingTop: 24, fontSize: "0.82rem", color: "#8e897a", fontFamily: "'Spline Sans', sans-serif" }}>
            © {new Date().getFullYear()} Term1nus. All rights reserved.
          </div>
        </div>
        <style>{`@media(max-width:680px){.foot-grid-responsive{grid-template-columns:1fr !important;gap:26px !important}}`}</style>
      </footer>
    </>
  );
}