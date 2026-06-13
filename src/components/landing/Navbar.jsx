import React from "react";
import { base44 } from "@/api/base44Client";

export default function Navbar() {
  const handleStart = async () => {
    const authed = await base44.auth.isAuthenticated();
    window.location.href = authed ? "/dashboard" : "/login";
  };

  const handleSignIn = () => base44.auth.redirectToLogin();

  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "16px 24px",
      background: "rgba(15,17,23,0.92)", backdropFilter: "blur(12px)",
      borderBottom: "1px solid rgba(255,255,255,0.05)",
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    }}>
      <a href="/" style={{ textDecoration: "none" }}>
        <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "-0.04em" }}>
          <span style={{ color: "#e0e6ed" }}>Term</span>
          <span style={{ color: "#6ba39e" }}>1</span>
          <span style={{ color: "#e0e6ed" }}>nus</span>
        </span>
      </a>

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button
          onClick={handleSignIn}
          style={{
            padding: "8px 16px", fontSize: "0.875rem", fontWeight: 600,
            background: "transparent", color: "#a0aec0",
            border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8,
            cursor: "pointer", transition: "all 0.2s",
            fontFamily: 'Inter, sans-serif',
          }}
          onMouseEnter={e => e.currentTarget.style.color = "#e0e6ed"}
          onMouseLeave={e => e.currentTarget.style.color = "#a0aec0"}
        >
          Sign in
        </button>
        <button
          onClick={handleStart}
          style={{
            padding: "8px 16px", fontSize: "0.875rem", fontWeight: 700,
            background: "#6ba39e", color: "#0f1117",
            border: "none", borderRadius: 8,
            cursor: "pointer", transition: "all 0.2s",
            fontFamily: 'Inter, sans-serif',
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = "0.9"}
          onMouseLeave={e => e.currentTarget.style.opacity = "1"}
        >
          Start Free Trial
        </button>
      </div>
    </nav>
  );
}