import React from "react";
import { base44 } from "@/api/base44Client";

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div className="fcol">
            <div className="brand">Term<span style={{ color: "var(--cyan)" }}>1</span>nus</div>
            <p>Scope protection for freelancers.</p>
            <p className="punch">You fought to win the client. Now fight to get paid.</p>
          </div>
          <div className="fcol">
            <h4>Product</h4>
            <a href="#pricing">Pricing</a>
            <a href="/about">About</a>
            <a href="/contact">Contact</a>
          </div>
          <div className="fcol">
            <h4>Company</h4>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">Twitter</a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href="mailto:hello@term1nus.app">hello@term1nus.app</a>
          </div>
        </div>
        <div className="foot-disclaimer">
          Term1nus helps document agreed scope and reduce disputes. It is not legal advice. Always consult your own contracts and legal counsel.
        </div>
        <div className="foot-bot">
          © {new Date().getFullYear()} Term1nus. All rights reserved.
        </div>
      </div>
      <style>{`
        footer { 
          border-top: 1px solid var(--line); 
          padding: 60px 0 40px; 
          margin-top: 30px; 
        }
        .foot-grid { 
          display: grid; 
          grid-template-columns: 1.6fr 1fr 1fr; 
          gap: 40px; 
          margin-bottom: 42px; 
        }
        .fcol .brand { 
          font-size: 22px; 
          font-weight: 800; 
          letter-spacing: -0.01em; 
          margin-bottom: 16px; 
        }
        .fcol p { 
          font-size: 14px; 
          color: var(--muted); 
          max-width: 340px; 
          margin-bottom: 14px; 
        }
        .fcol .punch { 
          color: var(--text); 
          font-family: var(--body); 
          font-weight: 600; 
          font-size: 15px; 
        }
        .fcol h4 { 
          font-family: var(--body); 
          font-size: 12px; 
          letter-spacing: 0.08em; 
          text-transform: uppercase; 
          color: var(--dim); 
          margin-bottom: 16px; 
          font-weight: 700; 
        }
        .fcol a { 
          display: block; 
          font-size: 14.5px; 
          color: var(--muted); 
          margin-bottom: 11px; 
          transition: 0.2s; 
        }
        .fcol a:hover { 
          color: var(--cyan); 
        }
        .foot-disclaimer {
          font-size: 12px;
          color: var(--dim);
          font-family: var(--body);
          max-width: 680px;
          margin-bottom: 20px;
          line-height: 1.6;
          opacity: 0.7;
        }
        .foot-bot { 
          border-top: 1px solid var(--line); 
          padding-top: 26px; 
          font-size: 13px; 
          color: var(--dim); 
          font-family: var(--body); 
          letter-spacing: 0.02em; 
        }
        @media (max-width: 900px) {
          .foot-grid { grid-template-columns: 1fr; gap: 32px; }
        }
      `}</style>
    </footer>
  );
}