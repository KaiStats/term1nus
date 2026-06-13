import React from "react";

export default function Footer() {
  return (
    <footer style={{
      borderTop: "1px solid rgba(255,255,255,0.05)",
      padding: "60px 24px 40px",
      background: "#0f1117",
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    }}>
      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        <div style={{
          display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr",
          gap: 40, marginBottom: 42,
        }} className="foot-grid">
          <div>
            <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: "-0.04em", marginBottom: 16 }}>
              <span style={{ color: "#e0e6ed" }}>Term</span>
              <span style={{ color: "#6ba39e" }}>1</span>
              <span style={{ color: "#e0e6ed" }}>nus</span>
            </div>
            <p style={{ fontSize: 14, color: "#4a5568", marginBottom: 14 }}>Scope protection for freelancers.</p>
            <p style={{ color: "#a0aec0", fontWeight: 600, fontSize: 15 }}>You fought to win the client. Now fight to get paid.</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            <h4 style={{ fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", color: "#4a5568", marginBottom: 16, fontWeight: 700 }}>Product</h4>
            {[["#pricing", "Pricing"], ["/about", "About"], ["/contact", "Contact"]].map(([href, label]) => (
              <a key={label} href={href} style={{ display: "block", fontSize: 14.5, color: "#4a5568", marginBottom: 11, textDecoration: "none", transition: "color 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.color = "#6ba39e"}
                onMouseLeave={e => e.currentTarget.style.color = "#4a5568"}>
                {label}
              </a>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <h4 style={{ fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", color: "#4a5568", marginBottom: 16, fontWeight: 700 }}>Company</h4>
            {[
              ["https://twitter.com", "Twitter"],
              ["https://linkedin.com", "LinkedIn"],
              ["mailto:hello@term1nus.com", "hello@term1nus.com"],
            ].map(([href, label]) => (
              <a key={label} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
                style={{ display: "block", fontSize: 14.5, color: "#4a5568", marginBottom: 11, textDecoration: "none", transition: "color 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.color = "#6ba39e"}
                onMouseLeave={e => e.currentTarget.style.color = "#4a5568"}>
                {label}
              </a>
            ))}
          </div>
        </div>

        <div style={{ fontSize: 12, color: "#4a5568", maxWidth: 680, marginBottom: 20, lineHeight: 1.6, opacity: 0.7 }}>
          Term1nus helps document agreed scope and reduce disputes. It is not legal advice. Always consult your own contracts and legal counsel.
        </div>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: 26, fontSize: 13, color: "#4a5568", letterSpacing: "0.02em" }}>
          © {new Date().getFullYear()} Term1nus. All rights reserved.
        </div>
      </div>
      <style>{`@media(max-width:900px){.foot-grid{grid-template-columns:1fr !important}}`}</style>
    </footer>
  );
}