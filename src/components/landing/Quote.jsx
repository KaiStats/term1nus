import React from "react";

export default function Quote() {
  return (
    <section className="quote-section">
      <div className="wrap">
        <div className="quote reveal">
          <div className="knight">♞</div>
          <p>
            A client once asked for "just one small thing." Forty hours later I was working for free — again — and still afraid to bring up money.
            <br /><br />
            I was done choosing between being the nice freelancer and the paid one. Term1nus kills that choice. You get the signed record and an AI that watches the boundary so you don't have to play bad cop.
            <br /><br />
            We're in beta. No inflated stats, no invented recovery stories. What we can tell you: one recovered change order at your rate covers a year of Knight. Try it free and run the number yourself.
          </p>
          <div className="sig">— Kai, Founder</div>
        </div>
      </div>
      <style>{`
        .quote-section { padding: 80px 0; }
        .quote { 
          border: 1px solid var(--line); 
          border-radius: 24px; 
          padding: 54px 56px; 
          position: relative; 
          overflow: hidden; 
          background: radial-gradient(120% 140% at 0% 0%, rgba(43,214,255,0.08), transparent 55%), 
                      radial-gradient(120% 140% at 100% 100%, rgba(255,122,24,0.08), transparent 55%), 
                      var(--panel);
          opacity: 0;
          transform: translateY(26px);
          transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1);
        }
        .quote.in { opacity: 1; transform: none; }
        .quote .knight { 
          position: absolute; 
          top: -30px; 
          right: 30px; 
          font-size: 200px; 
          line-height: 1; 
          opacity: 0.06; 
          font-family: var(--disp); 
        }
        .quote p { 
          font-size: clamp(20px, 2.4vw, 27px); 
          font-family: var(--disp); 
          font-weight: 500; 
          line-height: 1.4; 
          color: #dfe5f5; 
          max-width: 880px; 
          position: relative; 
        }
        .quote .sig { 
          margin-top: 24px; 
          font-family: var(--body); 
          font-size: 12px; 
          letter-spacing: 0.08em; 
          color: var(--cyan); 
          text-transform: uppercase; 
          font-weight: 600; 
        }
        @media (max-width: 900px) {
          .quote { padding: 38px 28px; }
        }
      `}</style>
    </section>
  );
}