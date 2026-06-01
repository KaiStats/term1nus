import React from "react";
import { base44 } from "@/api/base44Client";

export default function Navbar() {
  return (
    <nav style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(14,18,22,0.82)", backdropFilter: "blur(14px)", borderBottom: "1px solid #26303d" }}>
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "0 30px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 72 }}>
        <a href="/" style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, fontSize: "1.45rem", letterSpacing: "-0.02em", display: "flex", alignItems: "center", gap: 9, color: "#f2ede1", textDecoration: "none" }}>
          <span style={{ color: "#c9a55c", fontSize: "1.2rem", lineHeight: 0 }}>♞</span>
          Term1nus
        </a>
        <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
          <a href="#how" className="t-nav-txt" style={{ fontSize: "0.93rem", fontWeight: 400, color: "#aab4c0", textDecoration: "none", display: "none" }}>How it works</a>
          <a href="#pricing" className="t-nav-txt" style={{ fontSize: "0.93rem", fontWeight: 400, color: "#aab4c0", textDecoration: "none", display: "none" }}>Pricing</a>
          <button onClick={() => base44.auth.redirectToLogin()} className="t-nav-txt"
            style={{ fontSize: "0.93rem", fontWeight: 400, background: "none", border: "none", cursor: "pointer", color: "#aab4c0", padding: 0, display: "none" }}>Sign in</button>
          <button onClick={() => base44.auth.redirectToLogin("/dashboard")}
            style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "10px 20px", fontSize: "0.9rem", fontWeight: 500, fontFamily: "'Outfit', sans-serif", cursor: "pointer", borderRadius: 2, border: "1px solid #c9a55c", background: "linear-gradient(180deg,#e0c489,#c9a55c)", color: "#1a140a", transition: "all 0.2s ease" }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 8px 30px rgba(201,165,92,0.3)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = ""; e.currentTarget.style.transform = ""; }}>
            Get started free
          </button>
        </div>
      </div>
      <style>{`@media(min-width:760px){.t-nav-txt{display:inline-flex !important}.t-nav-txt:hover{color:#f2ede1 !important}}`}</style>
    </nav>
  );
}