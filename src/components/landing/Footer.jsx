import React from "react";
import { base44 } from "@/api/base44Client";

const W = { maxWidth: 1160, margin: "0 auto", padding: "0 30px" };

export default function Footer() {
  const handleStart = () => base44.auth.redirectToLogin("/dashboard");
  const handleSignIn = () => base44.auth.redirectToLogin();

  return (
    <>
      {/* Final CTA band */}
      <div style={{
        background: "#0a0a0b", textAlign: "center",
        borderTop: "1px solid #1e1e20", position: "relative", zIndex: 1, overflow: "hidden",
      }}>
        {/* Giant bg glyph */}
        <div style={{
          position: "absolute", inset: 0, display: "flex", alignItems: "center",
          justifyContent: "center", pointerEvents: "none", zIndex: 0,
        }}>
          <span style={{
            fontFamily: "'Fraunces', serif", fontSize: "clamp(16rem, 30vw, 28rem)",
            color: "#fff", opacity: 0.02, lineHeight: 1, userSelect: "none",
          }}>♞</span>
        </div>

        <section style={{ padding: "120px 0", position: "relative", zIndex: 1 }}>
          <div style={W}>
            <h2 style={{
              fontFamily: "'Fraunces', serif",
              fontSize: "clamp(2.4rem, 5.5vw, 4.2rem)", fontWeight: 600,
              letterSpacing: "-0.02em", lineHeight: 1.05,
              color: "#f4f0e8", marginBottom: 18,
            }}>
              Stop giving your work away.<br />
              Start charging for the{" "}
              <em style={{ fontStyle: "italic", color: "#c9a227", fontWeight: 500 }}>extras.</em>
            </h2>
            <p style={{
              fontFamily: "'Outfit', sans-serif", color: "#5a5a5e",
              fontSize: "1.16rem", marginBottom: 38, lineHeight: 1.6, fontWeight: 300,
            }}>
              Agree the scope once. Let the AI flag every extra. Turn the free work into paid work.
            </p>
            <button onClick={handleStart}
              style={{
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                padding: "18px 38px", fontSize: "1.05rem", fontWeight: 600,
                fontFamily: "'Outfit', sans-serif", cursor: "pointer", borderRadius: 2,
                border: "2px solid #a8381f", background: "#c8442f", color: "#fff",
                transition: "all 0.18s ease", boxShadow: "5px 5px 0 #c9a227",
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = "8px 8px 0 #c9a227"; e.currentTarget.style.transform = "translate(-3px,-3px)"; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = "5px 5px 0 #c9a227"; e.currentTarget.style.transform = ""; }}>
              Get started free — no card
            </button>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer style={{
        background: "#0a0a0b", color: "#5a5a5e",
        padding: "64px 0 40px", borderTop: "1px solid #1e1e20",
        position: "relative", zIndex: 1,
      }}>
        <div style={W}>
          <div style={{
            display: "grid", gridTemplateColumns: "1.7fr 1fr 1fr",
            gap: 40, paddingBottom: 44, borderBottom: "1px solid #1e1e20",
          }} className="t-foot-grid">
            <div>
              <a href="/" style={{
                fontFamily: "'Fraunces', serif", fontWeight: 700, fontSize: "1.45rem",
                letterSpacing: "-0.02em", display: "flex", alignItems: "center",
                gap: 6, color: "#f4f0e8", textDecoration: "none",
              }}>
                Term<span style={{ color: "#c8442f" }}>1</span>nus
              </a>
              <p style={{
                margin: "18px 0 12px", maxWidth: "36ch", fontSize: "0.92rem",
                fontFamily: "'Outfit', sans-serif", color: "#5a5a5e",
                lineHeight: 1.6, fontWeight: 300,
              }}>
                Scope protection for freelancers. Client-signed scope, AI that flags every extra, zero awkward conversations.
              </p>
              <p style={{ fontFamily: "'Fraunces', serif", color: "#c9a227", fontStyle: "italic", fontSize: "1rem" }}>
                You fought for this client. Stop working for them free.
              </p>
            </div>
            <div>
              <h5 style={{
                fontFamily: "'JetBrains Mono', monospace", fontSize: "0.64rem",
                letterSpacing: "0.16em", textTransform: "uppercase",
                color: "#3a3a3c", marginBottom: 18,
              }}>Product</h5>
              {[["#how", "How it works"], ["#pricing", "Pricing"]].map(([href, label]) => (
                <a key={label} href={href} style={{
                  display: "block", marginBottom: 12, fontSize: "0.92rem",
                  color: "#5a5a5e", textDecoration: "none", fontWeight: 300,
                  transition: "color 0.15s",
                }}
                  onMouseEnter={e => e.currentTarget.style.color = "#f4f0e8"}
                  onMouseLeave={e => e.currentTarget.style.color = "#5a5a5e"}>{label}</a>
              ))}
              <button onClick={handleSignIn} style={{
                display: "block", marginBottom: 12, fontSize: "0.92rem",
                color: "#5a5a5e", background: "none", border: "none", cursor: "pointer",
                padding: 0, fontFamily: "'Outfit', sans-serif", fontWeight: 300,
              }}
                onMouseEnter={e => e.currentTarget.style.color = "#f4f0e8"}
                onMouseLeave={e => e.currentTarget.style.color = "#5a5a5e"}>Sign in</button>
              <button onClick={handleStart} style={{
                display: "block", marginBottom: 12, fontSize: "0.92rem",
                color: "#5a5a5e", background: "none", border: "none", cursor: "pointer",
                padding: 0, fontFamily: "'Outfit', sans-serif", fontWeight: 300,
              }}
                onMouseEnter={e => e.currentTarget.style.color = "#f4f0e8"}
                onMouseLeave={e => e.currentTarget.style.color = "#5a5a5e"}>Sign up free</button>
            </div>
            <div>
              <h5 style={{
                fontFamily: "'JetBrains Mono', monospace", fontSize: "0.64rem",
                letterSpacing: "0.16em", textTransform: "uppercase",
                color: "#3a3a3c", marginBottom: 18,
              }}>Company</h5>
              {[["#", "Terms"], ["#", "Privacy"], ["/about", "About"], ["/contact", "Contact"]].map(([href, label]) => (
                <a key={label} href={href} style={{
                  display: "block", marginBottom: 12, fontSize: "0.92rem",
                  color: "#5a5a5e", textDecoration: "none", fontWeight: 300,
                  transition: "color 0.15s",
                }}
                  onMouseEnter={e => e.currentTarget.style.color = "#f4f0e8"}
                  onMouseLeave={e => e.currentTarget.style.color = "#5a5a5e"}>{label}</a>
              ))}
            </div>
          </div>
          <div style={{
            paddingTop: 26, fontSize: "0.82rem", fontWeight: 300,
            fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.04em",
            color: "#3a3a3c",
          }}>
            © {new Date().getFullYear()} Term1nus. All rights reserved.
          </div>
        </div>
        <style>{`@media(max-width:680px){.t-foot-grid{grid-template-columns:1fr !important;gap:28px !important}}`}</style>
      </footer>
    </>
  );
}