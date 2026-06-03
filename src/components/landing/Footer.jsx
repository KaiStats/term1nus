import React from "react";
import { base44 } from "@/api/base44Client";

export default function Footer() {
  const handleStart = async () => {
    const authed = await base44.auth.isAuthenticated();
    if (authed) {
      window.location.href = "/dashboard";
    } else {
      base44.auth.redirectToLogin("/dashboard");
    }
  };

  const handleSignIn = () => base44.auth.redirectToLogin();

  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <a href="#top" className="brand">
              <span>♞</span>
              <b>Term<span>1</span>nus</b>
            </a>
            <p>Scope protection for freelancers. Client-signed scope, AI that flags every extra, zero awkward conversations.</p>
            <p className="punch">You fought for this client. Stop working for them free.</p>
          </div>
          <div className="fcol">
            <h4>Product</h4>
            <a href="#how">How it works</a>
            <a href="#pricing">Pricing</a>
            <button onClick={handleSignIn} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, font: "inherit", color: "inherit", textAlign: "left" }}>Sign in</button>
            <button onClick={handleStart} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, font: "inherit", color: "inherit", textAlign: "left" }}>Sign up free</button>
          </div>
          <div className="fcol">
            <h4>Company</h4>
            <a href="#">Terms</a>
            <a href="#">Privacy</a>
            <a href="/about">About</a>
            <a href="/contact">Contact</a>
          </div>
        </div>
        <div className="foot-bot">
          © {new Date().getFullYear()} Term1nus. All rights reserved.
        </div>
      </div>
    </footer>
  );
}