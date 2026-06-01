import React from "react";
import { base44 } from "@/api/base44Client";

export default function Navbar() {
  return (
    <nav style={{ position: "sticky", top: 0, zIndex: 100, background: "#f4efe3", borderBottom: "2px solid #11100c" }}>
      <div style={{ maxWidth: 1140, margin: "0 auto", padding: "0 28px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 66 }}>
        <a href="/" style={{ fontFamily: "'Fraunces', serif", fontWeight: 900, fontSize: "1.5rem", letterSpacing: "-0.03em", display: "flex", alignItems: "center", gap: 8, color: "#11100c", textDecoration: "none" }}>
          Term1nus
          <span style={{ width: 11, height: 11, background: "#d8431f", borderRadius: "50%", display: "inline-block" }} />
        </a>

        {/* Desktop nav links */}
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <a href="#how" style={{ fontSize: "0.92rem", fontWeight: 500, color: "#11100c", textDecoration: "none", display: "none" }}
            className="md-nav-link">How it works</a>
          <a href="#pricing" style={{ fontSize: "0.92rem", fontWeight: 500, color: "#11100c", textDecoration: "none", display: "none" }}
            className="md-nav-link">Pricing</a>
          <button onClick={() => base44.auth.redirectToLogin()}
            style={{ fontSize: "0.92rem", fontWeight: 500, background: "none", border: "none", cursor: "pointer", color: "#11100c", display: "none" }}
            className="md-nav-link">Sign in</button>
          <button onClick={() => base44.auth.redirectToLogin("/dashboard")}
            style={{ display: "inline-flex", alignItems: "center", padding: "9px 18px", fontSize: "0.9rem", fontWeight: 600, fontFamily: "'Spline Sans', sans-serif", cursor: "pointer", border: "2px solid #11100c", background: "#11100c", color: "#f4efe3", transition: "transform 0.12s ease, box-shadow 0.12s ease" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translate(-2px,-2px)"; e.currentTarget.style.boxShadow = "5px 5px 0 #d8431f"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
            Get started free
          </button>
        </div>
        <style>{`@media(min-width:760px){.md-nav-link{display:inline-flex !important}.md-nav-link:hover{color:#d8431f}}`}</style>
      </div>
    </nav>
  );
}