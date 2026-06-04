import React from "react";
import { base44 } from "@/api/base44Client";

export default function FinalCTA() {
  const handleStart = async () => {
    const authed = await base44.auth.isAuthenticated();
    if (authed) {
      window.location.href = "/onboarding";
    } else {
      base44.auth.redirectToLogin("/");
    }
  };

  return (
    <section className="final-section">
      <div className="wrap">
        <div className="final reveal">
          <div className="board-floor" />
          <h2>
            Right now, your scope creep is funding someone else's business — by accident, and it's yours.
          </h2>
          <p>
            Stop delivering work you never quoted. Start billing for the line they crossed.
          </p>
          <button className="btn btn-primary btn-lg" onClick={handleStart}>
            Start Recovering Revenue — Free
          </button>
          <div className="final-meta">
            <span>no card · cancel anytime</span>
          </div>
        </div>
      </div>
      <style>{`
        .final-section { padding: 80px 0; }
        .final { 
          text-align: center; 
          border-radius: 28px; 
          padding: 80px 40px; 
          position: relative; 
          overflow: hidden; 
          background: radial-gradient(90% 120% at 50% 0%, rgba(43,214,255,0.14), transparent 60%), 
                      radial-gradient(90% 120% at 50% 120%, rgba(255,122,24,0.16), transparent 60%), 
                      var(--panel);
          opacity: 0;
          transform: translateY(26px);
          transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1);
        }
        .final.in { opacity: 1; transform: none; }
        .final .board-floor { 
          position: absolute; 
          left: 50%; 
          bottom: -6%; 
          width: 170%; 
          height: 48%; 
          transform: translateX(-50%) perspective(620px) rotateX(64deg); 
          background-image: linear-gradient(rgba(43,214,255,0.10) 1px, transparent 1px), 
                            linear-gradient(90deg, rgba(43,214,255,0.10) 1px, transparent 1px); 
          background-size: 62px 62px; 
          mask-image: radial-gradient(60% 80% at 50% 0%, #000 10%, transparent 75%); 
          opacity: 0.5; 
          z-index: 0; 
        }
        .final .board-floor::after { 
          content: ''; 
          position: absolute; 
          inset: 0; 
          background-image: linear-gradient(rgba(255,122,24,0.08) 1px, transparent 1px), 
                            linear-gradient(90deg, rgba(255,122,24,0.08) 1px, transparent 1px); 
          background-size: 62px 62px; 
          background-position: 31px 31px; 
        }
        .final h2 { 
          font-size: clamp(30px, 4.4vw, 52px); 
          margin: 18px 0 16px; 
          position: relative; 
          color: var(--text);
          line-height: 1.15;
        }
        .final p { 
          font-size: 18px; 
          color: var(--muted); 
          max-width: 560px; 
          margin: 0 auto 30px; 
          position: relative; 
        }
        .final .btn-lg {
          padding: 18px 32px;
          font-size: 16px;
          border-radius: 14px;
        }
        .final-meta {
          margin-top: 18px;
          font-size: 13px;
          color: var(--dim);
          font-family: var(--body);
        }
        @media (max-width: 900px) {
          .final { padding: 50px 24px; }
          .final h2 { font-size: 32px; }
        }
      `}</style>
    </section>
  );
}