import React from "react";
import { base44 } from "@/api/base44Client";

export default function Navbar() {
  const handleStart = async () => {
    const authed = await base44.auth.isAuthenticated();
    window.location.href = authed ? "/dashboard" : "/login";
  };

  const handleSignIn = () => base44.auth.redirectToLogin();

  return (
    <nav>
      <div className="nav-in">
        <a href="#top" className="brand">
          <b>Term<span>1</span>nus</b>
        </a>
        <div className="nav-links">
          <a href="#how">How it works</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
        </div>
        <div className="nav-cta">
          <button onClick={handleSignIn} className="btn btn-ghost btn-sm">Sign in</button>
          <button onClick={handleStart} className="btn btn-primary btn-sm">Get started</button>
        </div>
      </div>
      <style>{`
        @media(min-width:900px) { .nav-links { display: flex !important; } }
      `}</style>
    </nav>
  );
}