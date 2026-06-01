import React from "react";
import { base44 } from "@/api/base44Client";

export default function Navbar() {
  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100,
      background: "rgba(244,240,232,0.92)", backdropFilter: "blur(14px)",
      borderBottom: "1px solid #d8d0b8",
    }}>
      <div style={{
        maxWidth: 1160, margin: "0 auto", padding: "0 30px",
        display: "flex", alignItems: "center", justifyContent: "space-between", height: 68,
      }}>
        <a href="/" style={{
          fontFamily: "'Fraunces', serif", fontWeight: 700, fontSize: "1.45rem",
          letterSpacing: "-0.02em", display: "flex", alignItems: "center", gap: 6,
          color: "#0a0a0b", textDecoration: "none",
        }}>
          Term<span style={{ color: "#c8442f" }}>1</span>nus
        </a>
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <a href="#how" className="t-nav-txt" style={{ fontSize: "0.93rem", fontWeight: 400, color: "#4a4a4e", textDecoration: "none", display: "none" }}>
            How it works
          </a>
          <a href="#pricing" className="t-nav-txt" style={{ fontSize: "0.93rem", fontWeight: 400, color: "#4a4a4e", textDecoration: "none", display: "none" }}>
            Pricing
          </a>
          <button onClick={() => base44.auth.redirectToLogin()} className="t-nav-txt"
            style={{ fontSize: "0.93rem", fontWeight: 400, background: "none", border: "none", cursor: "pointer", color: "#4a4a4e", padding: 0, display: "none" }}>
            Sign in
          </button>
          <button onClick={() => base44.auth.redirectToLogin("/dashboard")}
            style={{
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              padding: "10px 22px", fontSize: "0.9rem", fontWeight: 600,
              fontFamily: "'Outfit', sans-serif", cursor: "pointer", borderRadius: 2,
              border: "2px solid #0a0a0b", background: "#0a0a0b", color: "#f4f0e8",
              transition: "all 0.18s ease", boxShadow: "3px 3px 0 #c9a227",
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translate(-2px,-2px)"; e.currentTarget.style.boxShadow = "5px 5px 0 #c9a227"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "3px 3px 0 #c9a227"; }}>
            Get started free
          </button>
        </div>
      </div>
      <style>{`@media(min-width:760px){.t-nav-txt{display:inline-flex !important}.t-nav-txt:hover{color:#0a0a0b !important}}`}</style>
    </nav>
  );
}